import { availability } from "@/lib/carerformat";
import type { CarerTeaser } from "@/lib/carers";

export default function CarerChips({ c }: { c: CarerTeaser }) {
  return (
    <ul className="chips carerchips">
      <li className="chip">Niemiecki: {c.german[0].toLowerCase() + c.german.slice(1)}</li>
      <li className="chip">Doświadczenie: {c.experience.toLowerCase()}</li>
      <li className="chip ok">{availability(c.availableFrom)}</li>
      {c.driving && <li className="chip">Prawo jazdy</li>}
    </ul>
  );
}
