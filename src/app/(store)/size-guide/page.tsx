import type { Metadata } from "next";
import { whatsappLink } from "@/lib/site";
import { PageIntro } from "@/components/store/page-intro";

export const metadata: Metadata = { title: "Size guide", description: "CLASSICCC measurements for tops, bottoms and footwear, and how to measure yourself." };

const TABLES = [
  {
    title: "Tops, shirts & outerwear",
    note: "Body measurements in centimetres. Our shirts and tees are cut relaxed — size down for a closer fit.",
    head: ["Size", "Chest", "Waist", "Shoulder", "Sleeve"],
    rows: [
      ["XS", "84–88", "70–74", "42", "60"],
      ["S", "88–94", "74–80", "44", "61"],
      ["M", "94–100", "80–86", "46", "62"],
      ["L", "100–106", "86–92", "48", "63"],
      ["XL", "106–112", "92–98", "50", "64"],
      ["XXL", "112–120", "98–106", "52", "65"],
    ],
  },
  {
    title: "Trousers, denim & shorts",
    note: "Waist and hip in centimetres; inside leg is for full-length styles.",
    head: ["Size", "UK / waist (in)", "Waist", "Hip", "Inside leg"],
    rows: [
      ["XS", "28", "70–74", "86–90", "80"],
      ["S", "30", "74–80", "90–96", "81"],
      ["M", "32", "80–86", "96–102", "82"],
      ["L", "34", "86–92", "102–108", "83"],
      ["XL", "36", "92–98", "108–114", "84"],
      ["XXL", "38", "98–106", "114–122", "85"],
    ],
  },
  {
    title: "Dresses, skirts & tops (women)",
    note: "Body measurements in centimetres.",
    head: ["Size", "UK", "Bust", "Waist", "Hip"],
    rows: [
      ["XS", "6", "78–82", "60–64", "86–90"],
      ["S", "8–10", "82–88", "64–70", "90–96"],
      ["M", "12", "88–94", "70–76", "96–102"],
      ["L", "14", "94–100", "76–82", "102–108"],
      ["XL", "16", "100–106", "82–88", "108–114"],
      ["XXL", "18", "106–114", "88–96", "114–122"],
    ],
  },
  {
    title: "Footwear",
    note: "We use EU sizes. Foot length in centimetres, heel to longest toe.",
    head: ["EU", "UK", "US (men)", "Foot length"],
    rows: [
      ["39", "5.5", "6.5", "24.6"],
      ["40", "6.5", "7.5", "25.3"],
      ["41", "7", "8", "26.0"],
      ["42", "8", "9", "26.7"],
      ["43", "9", "10", "27.3"],
      ["44", "9.5", "10.5", "28.0"],
      ["45", "10.5", "11.5", "28.7"],
    ],
  },
];

export default function SizeGuidePage() {
  return (
    <>
      <PageIntro eyebrow="Fit" title="Size guide." intro="Measure over light clothing with a soft tape. If you fall between two sizes, choose the larger for our signature relaxed fit." />
      <div className="container-x mt-14 grid lg:grid-cols-[1fr_340px] gap-12 items-start">
        <div className="space-y-14 min-w-0">
          {TABLES.map((t) => (
            <section key={t.title}>
              <h2 className="font-display text-3xl font-semibold">{t.title}</h2>
              <p className="mt-2 text-[0.85rem] text-muted">{t.note}</p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[520px] text-[0.9rem] border-t-2 border-ink">
                  <thead>
                    <tr>{t.head.map((h) => <th key={h} className="text-left py-3 pr-4 eyebrow">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {t.rows.map((r) => (
                      <tr key={r[0]} className="border-t border-ink/15 hover:bg-stone transition-colors">
                        {r.map((c, i) => <td key={i} className={i === 0 ? "py-3 pr-4 font-display text-lg font-semibold" : "py-3 pr-4 tabular-nums"}>{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
        <aside className="lg:sticky lg:top-36 space-y-4">
          <div className="border border-line p-7">
            <h2 className="eyebrow">How to measure</h2>
            <ol className="mt-4 space-y-4 text-[0.85rem] leading-relaxed">
              <li><strong className="font-medium">Chest / bust</strong> — around the fullest part, under the arms, tape level.</li>
              <li><strong className="font-medium">Waist</strong> — around your natural waist, the narrowest point.</li>
              <li><strong className="font-medium">Hip</strong> — around the fullest part of your hips, feet together.</li>
              <li><strong className="font-medium">Inside leg</strong> — from the top of the inner thigh to the ankle.</li>
              <li><strong className="font-medium">Foot</strong> — stand on paper, mark heel and longest toe, measure between.</li>
            </ol>
          </div>
          <div className="bg-ink text-paper p-7">
            <p className="font-display text-3xl font-semibold leading-none">Still unsure?</p>
            <p className="mt-3 text-[0.85rem] text-paper/70">Send your height, weight and usual size — a stylist will recommend yours.</p>
            <a href={whatsappLink("Hi CLASSICCC, can you help me with sizing?")} target="_blank" rel="noreferrer" className="btn bg-paper text-ink mt-5 w-full">Ask a stylist</a>
          </div>
        </aside>
      </div>
    </>
  );
}
