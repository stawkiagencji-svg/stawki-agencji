import { NextResponse, type NextRequest } from "next/server";
import { countJobClick } from "@/lib/clicks";
import { getActiveJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i;

// Liczy kliknięcie „Aplikuj” w zleceniu i przekierowuje do formularza agencji.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const job = Number.isInteger(id) && id > 0 ? await getActiveJob(id) : null;
  if (!job) return NextResponse.redirect(new URL("/zlecenia", req.url));
  const target = job.applyUrl || job.agencyApplyUrl || job.agencyWebsite;
  if (!target) return NextResponse.redirect(new URL(`/zlecenia/${id}`, req.url));
  if (!BOT.test(req.headers.get("user-agent") ?? "")) {
    await countJobClick(id).catch((e) => console.error("Licznik kliknięć zleceń:", e));
  }
  return NextResponse.redirect(target, 302);
}
