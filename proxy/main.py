import json
import logging
import os
import time

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from gigachat import GigaChat
from gigachat.models import Messages, Chat

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("gigachat_proxy")

CREDENTIALS = os.getenv("GIGACHAT_CREDENTIALS", "")
MODEL = os.getenv("GIGACHAT_MODEL", "GigaChat-3-Ultra")
SCOPE = os.getenv("GIGACHAT_SCOPE", "GIGACHAT_API_PERS")

app = FastAPI(title="HSK GigaChat Proxy")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    student_state: dict | None = None


def build_system_prompt(state: dict | None) -> str:
    base = (
        "Ты — персональный наставник китайского языка (HSK 2 → HSK 3). "
        "Отвечай на русском, но китайский показывай иероглифами с пиньинем в скобках. "
        "Будь кратким и точным, не выдумывай иероглифы. Если ученик ошибся — мягко "
        "исправь и предложи вернуться к теме."
    )
    if not state:
        return base

    topic = state.get("current_topic")
    if topic:
        base += f"\n\nСейчас ученик изучает тему: {topic}. Приоритизируй её."

    level = state.get("hsk_level", 2)
    weak = state.get("weak_topics") or []
    completed = state.get("completed_lessons") or []
    streak = state.get("streak", 0)

    extra = f"\n\nСостояние ученика: уровень HSK {level}, streak {streak} дн., "
    extra += f"пройдено уроков: {len(completed)}. "
    if weak:
        extra += f"Слабые темы (удели внимание): {', '.join(weak)}."
    else:
        extra += "Слабых тем пока нет."
    return base + extra


def to_messages(req: ChatRequest) -> list[Messages]:
    sys_prompt = build_system_prompt(req.student_state)
    out = [Messages(role="system", content=sys_prompt)]
    for m in req.messages:
        out.append(Messages(role=m.role, content=m.content))
    return out


def make_client() -> GigaChat:
    return GigaChat(
        credentials=CREDENTIALS,
        scope=SCOPE,
        model=MODEL,
        verify_ssl_certs=False,
    )


def call_with_retry(fn, max_attempts=3, backoff=2.0):
    last_err = None
    for attempt in range(1, max_attempts + 1):
        try:
            return fn()
        except Exception as e:
            last_err = e
            msg = str(e)
            if "429" in msg or "503" in msg:
                wait = backoff * attempt
                log.warning("Rate limit, retry %d/%d через %.1fс", attempt, max_attempts, wait)
                time.sleep(wait)
                continue
            raise
    raise last_err


@app.get("/health")
def health():
    return {"ok": True, "model": MODEL}


@app.post("/chat")
def chat(req: ChatRequest):
    try:
        chat_obj = Chat(messages=to_messages(req))
        resp = call_with_retry(lambda: make_client().chat(chat_obj))
        return {"content": resp.choices[0].message.content}
    except Exception as e:
        log.exception("chat error")
        raise HTTPException(status_code=502, detail=str(e)) from e


@app.post("/stream")
def stream(req: ChatRequest):
    def event_gen():
        try:
            chat_obj = Chat(messages=to_messages(req))
            with make_client() as client:
                for chunk in client.stream(chat_obj):
                    delta = chunk.choices[0].delta
                    text = delta.content if delta and delta.content else ""
                    if text:
                        payload = json.dumps({"type": "token", "content": text}, ensure_ascii=False)
                        yield f"data: {payload}\n\n"
            yield "data: " + json.dumps({"type": "done"}, ensure_ascii=False) + "\n\n"
        except Exception as e:
            log.exception("stream error")
            err = json.dumps({"type": "error", "message": str(e)}, ensure_ascii=False)
            yield f"data: {err}\n\n"

    return StreamingResponse(event_gen(), media_type="text/event-stream")