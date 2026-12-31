import { currentAgency } from "@/lib/access";
import { cvResponse } from "@/lib/cvresponse";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const agency = await currentAgency();
  return agency ? cvResponse(Number((await params).id) || 0, agency.offerId) : new Response("Zaloguj się", { status: 403 });
}
