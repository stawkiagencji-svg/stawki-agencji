import { currentCarerId } from "@/lib/access";
import { cvResponse } from "@/lib/cvresponse";

export async function GET() {
  const id = await currentCarerId();
  return id ? cvResponse(id, null) : new Response("Zaloguj się", { status: 403 });
}
