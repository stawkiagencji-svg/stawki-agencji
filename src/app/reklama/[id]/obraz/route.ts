import { getAdImage } from "@/lib/ads";
import { isAdmin } from "@/lib/auth";

// Zdjęcie z reklamy agencji, serwowane z naszej bazy.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const img = await getAdImage(Number((await params).id) || 0, await isAdmin());
  if (!img) return new Response("Nie znaleziono", { status: 404 });
  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.type,
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
