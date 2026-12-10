import { skillCategories } from "@/data/skills";

export default function Skills() {
  return (
    <section
      id="competences"
      aria-labelledby="competences-titre"
      className="mx-auto w-full max-w-6xl px-6 py-24"
    >
      <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">
        03 — Compétences
      </p>
      <h2
        id="competences-titre"
        className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
      >
        Ce que je maîtrise
      </h2>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map((category) => (
          <article
            key={category.title}
            className="rounded-2xl border border-muted/30 p-6"
          >
            <h3 className="font-display text-lg font-bold text-foreground">
              {category.title}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-muted/50 px-3 py-1 text-sm text-foreground/80"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
