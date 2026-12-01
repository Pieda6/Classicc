import { Reveal } from "./motion";

/** Editorial page opener shared by the static pages. */
export function PageIntro({ eyebrow, title, intro, children }: { eyebrow: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="container-x pt-8 md:pt-16">
      <Reveal><p className="eyebrow text-muted">{eyebrow}</p></Reveal>
      <Reveal delay={80}>
        <h1 className="mt-4 font-display text-6xl md:text-8xl lg:text-9xl font-semibold leading-[0.86]">{title}</h1>
      </Reveal>
      {intro && (
        <Reveal delay={160}>
          <p className="mt-6 max-w-2xl text-[0.95rem] font-light leading-[1.9] tracking-[0.06em] text-ink/80">{intro}</p>
        </Reveal>
      )}
      {children}
    </header>
  );
}
