import { education } from "@/data/education";

export default function Education() {
  return (
    <section
      id="parcours"
      aria-labelledby="parcours-titre"
      className="mx-auto w-full max-w-6xl px-6 py-24"
    >
      <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">
        04 — Parcours
      </p>
      <h2
        id="parcours-titre"
        className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
      >
        Formation et certifications
      </h2>

      <ol className="mt-12 max-w-3xl space-y-10 border-l border-muted/40 pl-8">
        {education.map((item) => (
          <li key={item.title} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[39px] top-1.5 h-3 w-3 rounded-full bg-accent"
            />
            <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">
              <time>{item.period}</time>
            </p>
            <h3 className="font-display mt-2 text-xl font-bold text-foreground">
              {item.title}
            </h3>
            <p className="mt-1 text-foreground/80">{item.place}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
