import type { Metadata } from "next";
import { PageIntro } from "@/components/store/page-intro";
import { Reveal } from "@/components/store/motion";

export const metadata: Metadata = { title: "Garment care", description: "How to wash, dry and store your CLASSICCC pieces so they last for years." };

const CARE = [
  ["Cotton & tees", "Wash inside out at 30°C with similar colours. Reshape while damp and dry flat or on a hanger, out of direct sun. Iron inside out on medium."],
  ["Printed pieces", "Always inside out, cold wash, gentle cycle. Never iron directly on a print and never tumble dry — heat cracks the ink."],
  ["Knitwear", "Hand wash cold or use the wool cycle. Press out water in a towel; never wring. Dry flat and fold, never hang, so knits keep their shape."],
  ["Outerwear & trench coats", "Spot clean where possible. Dry clean when needed. Re-proof water-repellent fabric once a season."],
  ["Denim", "Wash rarely, cold and inside out, to keep the colour. Hang to dry."],
  ["Suede & leather", "Keep dry. Brush suede with a soft brush; condition leather twice a year. Store in the dust bag provided."],
  ["Satin & delicates", "Hand wash cold in mild detergent or dry clean. Dry in the shade. Steam rather than iron."],
  ["Storing", "Hang shirts and coats on wide wooden hangers. Fold knits. Keep everything clean before storing — and away from damp."],
];

export default function CarePage() {
  return (
    <>
      <PageIntro eyebrow="Made to last" title="Garment care." intro="Pieces that speak without saying too much deserve to be kept. A few habits keep colour deep, prints sharp and shapes true." />
      <div className="container-x mt-14 grid sm:grid-cols-2 border-t-2 border-ink">
        {CARE.map(([t, c], i) => (
          <Reveal key={t} delay={(i % 2) * 80} className="border-b border-ink/15 py-8 sm:pr-10 sm:odd:border-r sm:even:pl-10">
            <p className="font-display text-sm font-semibold tracking-[0.16em] text-muted">{String(i + 1).padStart(2, "0")}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">{t}</h2>
            <p className="mt-3 text-[0.88rem] leading-[1.85] text-muted max-w-md">{c}</p>
          </Reveal>
        ))}
      </div>
    </>
  );
}
