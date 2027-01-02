import { connection } from "next/server";
import { readBoard } from "@/services/radar/radar";

const PUSH_MS = 1_500;

/** Siaran papan sinyal ke browser. Dikirim cuma kalau isinya berubah. */
export async function GET(request: Request) {
  await connection();
  const encoder = new TextEncoder();
  let timer: NodeJS.Timeout;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let previous = "";
      const push = () => {
        const next = JSON.stringify(readBoard());
        if (next === previous) return;
        previous = next;
        controller.enqueue(encoder.encode(`data: ${next}\n\n`));
      };
      push();
      timer = setInterval(push, PUSH_MS);
      request.signal.addEventListener("abort", () => clearInterval(timer));
    },
    cancel() {
      clearInterval(timer);
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" },
  });
}
