import { NextRequest } from "next/server";
import { Client } from "pg";
import { currentUser, SESSION_COOKIE } from "@/lib/auth";
import { hashToken } from "@/lib/password";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// NOTIFY is delivered only after commit, across app instances. No private data in events.
export async function GET(request: NextRequest) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sesi berakhir." }, { status: 401 });
  const sessionId = hashToken(request.cookies.get(SESSION_COOKIE)!.value);
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 8000,
  });
  const encoder = new TextEncoder();
  let disposed = false;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let closeStream: (() => void) | undefined;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    clearInterval(heartbeat);
    void client.end().catch(() => {});
    closeStream?.();
  };
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      closeStream = () => {
        try {
          controller.close();
        } catch {
          /* already cancelled */
        }
      };
      const send = (event: string) => {
        if (!disposed)
          controller.enqueue(encoder.encode(`event: ${event}\ndata: {}\n\n`));
      };
      request.signal.addEventListener("abort", dispose, { once: true });
      client.on("error", dispose);
      client.on("notification", () => send("change"));
      try {
        await client.connect();
        if (disposed) return;
        await client.query("LISTEN workshop_changes");
        send("ready");
        heartbeat = setInterval(async () => {
          try {
            const session = await db.session.findUnique({
              where: { id: sessionId },
              select: { expiresAt: true, user: { select: { status: true } } },
            });
            if (
              !session ||
              session.expiresAt <= new Date() ||
              session.user.status !== "ACTIVE"
            ) {
              send("expired");
              dispose();
              return;
            }
            send("heartbeat");
          } catch {
            dispose();
          }
        }, 20000);
      } catch {
        dispose();
      }
    },
    cancel: dispose,
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
