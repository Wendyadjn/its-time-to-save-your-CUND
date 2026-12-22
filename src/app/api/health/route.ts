export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ app: "cantonese-tools", instance: process.env.CANTO_LAUNCH_ID ?? null }, { headers: { "Cache-Control": "no-store" } });
}
