"use client";

import { useCallback, useRef, useState } from "react";

export type ChatMsg = { role: "user" | "assistant"; content: string };
export type StreamStatus = "idle" | "streaming" | "error";

// Дефолтное состояние ученика. На Шаге 4 заменим на реальное из БД.
const DEFAULT_STATE = {
  hsk_level: 2,
  streak: 4,
  completed_lessons: [] as number[],
  weak_topics: [] as string[],
};

export function useChatStream() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (text: string, topic?: string) => {
      const clean = text.trim();
      if (!clean || status === "streaming") return;
      setError(null);

      const history: ChatMsg[] = [...messages, { role: "user", content: clean }];
      // Резервируем пустой ассистентский слот — в него прилетают токены.
      setMessages([...history, { role: "assistant", content: "" }]);
      setStatus("streaming");

      abortRef.current = new AbortController();

      try {
        const res = await fetch("/api/chat/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history,
            student_state: { ...DEFAULT_STATE, current_topic: topic },
          }),
          signal: abortRef.current.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let acc = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let sep: number;
          // SSE-события разделены двойным переводом строки.
          while ((sep = buffer.indexOf("\n\n")) !== -1) {
            const rawEvent = buffer.slice(0, sep);
            buffer = buffer.slice(sep + 2);

            const line = rawEvent.split("\n").find((l) => l.startsWith("data:"));
            if (!line) continue;
            try {
              const evt = JSON.parse(line.slice(5).trim());
              if (evt.type === "token") {
                acc += evt.content;
                setMessages((prev) => {
                  const copy = [...prev];
                  copy[copy.length - 1] = { role: "assistant", content: acc };
                  return copy;
                });
              } else if (evt.type === "done") {
                setStatus("idle");
              } else if (evt.type === "error") {
                setError(evt.message);
                setStatus("error");
              }
            } catch {
              /* игнорируем битые чанки */
            }
          }
        }
        setStatus("idle");
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError((e as Error).message);
          setStatus("error");
        }
      }
    },
    [messages, status]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setStatus("idle");
  }, []);

  return { messages, status, error, send, stop };
}