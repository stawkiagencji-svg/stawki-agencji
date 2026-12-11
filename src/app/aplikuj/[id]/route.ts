import { NextResponse, type NextRequest } from "next/server";
import { countApplyClick } from "@/lib/clicks";
import { getOffer } from "@/lib/offers";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i;

// Liczy kliknięcie „Aplikuj” i przekierowuje do formularza agencji.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const offer = Number.isInteger(id) && id > 0 ? await getOffer(id) : null;
  if (!offer?.applyUrl) return NextResponse.redirect(new URL("/", req.url));
  if (!BOT.test(req.headers.get("user-agent") ?? "")) {
    await countApplyClick(id).catch((e) => console.error("Licznik kliknięć:", e));
  }
  return NextResponse.redirect(offer.applyUrl, 302);
}
