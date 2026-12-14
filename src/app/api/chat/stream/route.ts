import { NextRequest } from "next/server";
import { getState } from "@/lib/student-state";

const PROXY = process.env.GIGACHAT_PROXY_URL ?? "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const realState = getState();
  const incoming = body.student_state ?? {};
  const mergedState = { ...realState, ...incoming };

  const upstream = await fetch(`${PROXY}/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, student_state: mergedState }),
  });

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text().catch(() => "");
    return new Response(
      `data: ${JSON.stringify({ type: "error", message: `proxy ${upstream.status}: ${text}` })}\n\n`,
      { status: 502, headers: { "Content-Type": "text/event-stream" } }
    );
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}