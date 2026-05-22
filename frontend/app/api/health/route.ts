export const runtime = "nodejs";
export const dynamic = "force-dynamic";


export async function GET() {

  const backend = process.env.BACKEND_URL ?? "http://backend:8000";

  try {

    const r = await fetch(`${backend}/api/health`, { cache: "no-store" });
    const data = await r.json();

    return Response.json(data, {
      headers: { "Cache-Control": "no-store" },
    });

  } catch {

    return Response.json(
      { backend: "down", ollama: "down" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}
