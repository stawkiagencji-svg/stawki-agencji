import { NextResponse, type NextRequest } from "next/server";
import { adTarget, countAdClick } from "@/lib/ads";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i;

// Liczy kliknięcie reklamy i przekierowuje tam, gdzie chce agencja.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const target = Number.isInteger(id) && id > 0 ? await adTarget(id) : null;
  if (!target) return NextResponse.redirect(new URL("/", req.url));
  if (!BOT.test(req.headers.get("user-agent") ?? "")) {
    await countAdClick(id).catch((e) => console.error("Licznik kliknięć reklam:", e));
  }
  return NextResponse.redirect(new URL(target, req.url), 302);
}
