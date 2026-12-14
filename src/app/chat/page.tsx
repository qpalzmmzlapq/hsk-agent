"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/app-layout";
import { useChatStream } from "@/hooks/use-chat-stream";
import { Send, Square, Mic } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useRequireAuth } from "@/hooks/use-require-auth";

function ChatContent() {
  const { loading } = useRequireAuth();
  const { messages, status, error, send, stop } = useChatStream();
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState(false);
  const topic = useSearchParams().get("topic") ?? undefined;

  const submit = () => {
    send(input, topic);
    setInput("");
  };

  const handleVoice = async () => {
    if (recording) {
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      rec.start();
      setRecording(true);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        send("[Голосовой ответ — распознавание скоро]", topic);
      };
      setTimeout(() => rec.state === "recording" && rec.stop(), 2000);
    } catch {
      setRecording(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-4rem)] flex-col">
        {topic && (
          <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground">
            <span>Тема:</span>
            <span className="font-medium text-foreground">{topic}</span>
          </div>
        )}

        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="text-lg font-medium text-foreground">Начните диалог с агентом</div>
              <div className="mt-2 text-sm text-muted-foreground">
                {topic ? `Спросите про «${topic}»` : "Задайте вопрос по теме урока"}
              </div>
            </div>
          )}

          {messages.map((m, i) => {
            const isLastAssistant =
              m.role === "assistant" && status === "streaming" && i === messages.length - 1;
            return (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-4 py-2 text-sm ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-foreground"
                  }`}
                >
                  {m.content}
                  {isLastAssistant && !m.content && <Skeleton className="h-4 w-32" />}
                </div>
              </div>
            );
          })}

          {error && <div className="text-sm text-destructive">Ошибка: {error}</div>}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={recording ? "Запись..." : "Напишите сообщение..."}
            disabled={status === "streaming"}
            className="flex-1 rounded-lg border border-border bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
          />
          <button
            onClick={handleVoice}
            className={`rounded-lg border px-4 py-2 transition-colors ${
              recording
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-border text-foreground hover:bg-secondary"
            }`}
            aria-label="Голос"
          >
            <Mic className="h-4 w-4" strokeWidth={1.5} />
          </button>
          {status === "streaming" ? (
            <button
              onClick={stop}
              className="rounded-lg border border-border px-4 py-2 text-foreground transition-colors hover:bg-secondary"
              aria-label="Остановить"
            >
              <Square className="h-4 w-4" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              onClick={submit}
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-[var(--primary-hover)]"
              aria-label="Отправить"
            >
              <Send className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <AppLayout>
        <div className="flex h-screen items-center justify-center">
          <div className="text-muted-foreground">Загрузка чата...</div>
        </div>
      </AppLayout>
    }>
      <ChatContent />
    </Suspense>
  );
}