import { getCv } from "./carers";

/** Plik CV zawsze jako pobranie i bez zapisywania w pamięci podręcznej. */
export async function cvResponse(carerId: number, offerId: number | null): Promise<Response> {
  const cv = await getCv(carerId, offerId);
  if (!cv) return new Response("Nie znaleziono", { status: 404 });
  return new Response(new Uint8Array(cv.data), {
    headers: {
      "Content-Type": cv.type, "Content-Disposition": `attachment; filename="cv-profil-${carerId}.${cv.ext}"`,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
