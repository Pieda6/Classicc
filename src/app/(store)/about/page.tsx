import Link from "next/link";
import type { Metadata } from "next";
import { site, whatsappLink } from "@/lib/site";
import { Reveal } from "@/components/store/motion";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "CLASSICCC is more than a fashion label — an expression of identity, confidence and individuality, built around class, timeless elegance and poise. Move in silence. Let your presence speak.",
};

const principles = [
  { n: "01", title: "Class", copy: "A standard that values simplicity, quality and character." },
  { n: "02", title: "Timeless elegance", copy: "Pieces that go beyond the moment and become part of a lasting personal style." },
  { n: "03", title: "Poise", copy: "Every detail matters. Every piece carries intention." },
  { n: "04", title: "Individuality", copy: "An expression of identity, confidence and individuality." },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="container-x pt-10 md:pt-16">
        <p className="eyebrow text-muted">The story of CLASSICCC</p>
        <h1 className="mt-4 font-display font-semibold leading-[0.9] tracking-tight text-[clamp(2.6rem,7vw,6rem)]">
          Something<br />
          <span className="text-clay">that lasts.</span>
        </h1>
      </section>

      {/* Story */}
      <section className="container-x mt-12 grid md:grid-cols-2 gap-4">
        <div className="relative card overflow-hidden aspect-[4/5] md:aspect-auto md:min-h-[560px] bg-stone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hero-model.webp" alt="The CLASSICCC Timeless Elegance shirt" className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[92%] w-auto max-w-none object-contain" />
        </div>
        <div className="card p-8 md:p-14 flex flex-col justify-center">
          <p className="font-display text-2xl md:text-3xl font-medium leading-snug normal-case">
            Instead of chasing trends, we believe in creating something that lasts. Something meaningful. Something that speaks
            through its presence rather than its volume.
          </p>
          <div className="mt-8 space-y-5 text-muted leading-relaxed">
            <p>
              CLASSICCC is more than a fashion label. It is an expression of identity, confidence and individuality. Built around the
              principles of class, timeless elegance and poise, our vision is to create pieces that go beyond the moment and become part
              of a lasting personal style.
            </p>
            <p>
              We draw inspiration from the beauty of the past and the possibilities of the future, bringing together vintage influence and
              modern expression to create a distinctive aesthetic.
            </p>
            <p>
              Every detail matters. Every piece carries intention. Every collection reflects our commitment to a standard that values
              simplicity, quality and character.
            </p>
          </div>
          <Link href="/shop" className="btn btn-dark mt-10 self-start">Shop the collection</Link>
        </div>
      </section>

      {/* Statement */}
      <section className="container-x mt-20 md:mt-28">
        <Reveal>
          <p className="font-display font-semibold leading-[1.08] tracking-tight text-[clamp(1.8rem,3.6vw,3.2rem)] max-w-5xl">
            We don&apos;t believe in dressing to be noticed. We believe in dressing with a <span className="text-clay">presence</span> that
            cannot be ignored.
          </p>
        </Reveal>
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {principles.map((p, i) => (
            <Reveal key={p.n} delay={i * 80} className="card p-7">
              <p className="font-display text-4xl font-semibold text-clay">{p.n}</p>
              <p className="mt-4 text-lg font-medium">{p.title}</p>
              <p className="mt-2 text-sm text-muted leading-relaxed">{p.copy}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* GHOST */}
      <section className="bg-ink text-paper mt-20 md:mt-28 overflow-hidden">
        <div className="container-x py-20 md:py-28 relative">
          <p
            aria-hidden
            className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display font-semibold leading-none tracking-[0.04em] text-outline text-ember/25 text-[22vw] md:text-[17vw]"
          >
            GHOST
          </p>
          <div className="relative max-w-3xl mx-auto text-center">
            <p className="eyebrow text-paper/50">Behind CLASSICCC</p>
            <h2 className="mt-6 font-display text-5xl md:text-6xl font-semibold tracking-[0.12em]">GHOST</h2>
            <p className="mt-8 text-lg md:text-2xl text-paper/85 leading-relaxed">
              An identity built around mystery, individuality and quiet confidence.
            </p>
            <p className="mt-6 text-paper/65 leading-relaxed">
              GHOST represents the idea that presence doesn&apos;t always need an introduction. It is about leaving an impression without
              seeking attention, standing apart without demanding recognition.
            </p>
            <p className="mt-6 text-ember font-medium tracking-[0.04em]">It reflects the spirit of CLASSICCC: subtle, distinctive and unforgettable.</p>
          </div>
        </div>
      </section>

      {/* Sign-off */}
      <section className="container-x mt-20">
        <div className="bg-paper border border-line px-6 py-16 md:py-24 text-center">
          <p className="font-display text-4xl leading-none md:text-5xl font-semibold tracking-[0.06em]">CLASSICCC<span className="text-clay">.</span></p>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed">
            CLASSICCC exists for those who appreciate more than fashion — those who understand that true style is a reflection of character.
          </p>
          <p className="mt-6 eyebrow text-muted">{site.tagline}</p>
          <Link href="/shop" className="btn btn-dark mt-10">Discover the collection</Link>
        </div>
      </section>

      {/* Contact */}
      <section className="container-x mt-6">
        <div className="card p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="eyebrow text-muted">Get in touch</p>
            <p className="mt-3 text-sm text-muted">
              <a href={`mailto:${site.email}`} className="hover:text-ink">{site.email}</a> ·{" "}
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className="hover:text-ink">WhatsApp {site.phone.replace("+234 ", "0")}</a>
            </p>
          </div>
          <div className="flex gap-3">
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn btn-dark">WhatsApp us</a>
            <Link href="/contact" className="btn btn-light">Contact</Link>
          </div>
        </div>
      </section>
    </>
  );
}
