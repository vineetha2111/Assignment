export const runtime = "nodejs";
export const dynamic = "force-dynamic";


export async function POST(req: Request) {

  const backend = process.env.BACKEND_URL ?? "http://backend:8000";

  const upstream = await fetch(`${backend}/api/summarize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await req.text(),
    // @ts-expect-error - undici-only option, required for streaming bodies in Node fetch
    duplex: "half",
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
