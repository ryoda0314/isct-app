import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The same one-file meter also works when opened from disk at the intersection.
// Only the application route needs the per-request nonce set by middleware.
export const dynamic = "force-dynamic";

export async function GET(request) {
  const nonce = request.headers.get("x-nonce");
  const source = await readFile(join(process.cwd(), "app/signal-meter/index.html"), "utf8");
  const html = nonce && /^[a-zA-Z0-9+/=]+$/.test(nonce)
    ? source.replace("<script>", '<script nonce="' + nonce + '">')
    : source;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
    },
  });
}
