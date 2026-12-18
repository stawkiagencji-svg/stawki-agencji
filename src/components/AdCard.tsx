import type { Ad } from "@/lib/ads";

/** Baner reklamowy agencji. Zawsze z oznaczeniem „Reklama”. */
export default function AdCard({ ad, preview = false }: { ad: Ad; preview?: boolean }) {
  const href = preview ? undefined : `/reklama/${ad.id}`;
  return (
    <aside className={`adcard ad-${ad.theme}${ad.image ? " withimg" : ""}`} aria-label={`Reklama: ${ad.agencyName}`}>
      <span className="adlabel">Reklama</span>
      {ad.image && <img className="adimg" src={ad.image} alt="" loading="lazy" />}
      <div className="adbody">
        <div className="adagency">
          {ad.agencyLogo && <img src={ad.agencyLogo} alt="" width={36} height={36} />}
          <span>{ad.agencyName}</span>
        </div>
        <p className="adhead">{ad.headline}</p>
        {ad.body && <p className="adtext">{ad.body}</p>}
        <a className="adcta" href={href} rel="sponsored noopener" target={ad.url.startsWith("http") ? "_blank" : undefined}>{ad.cta} →</a>
      </div>
    </aside>
  );
}
