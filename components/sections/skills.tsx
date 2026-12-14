import { skillCategories } from "@/data/skills";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function Skills() {
  return (
    <section
      id="competences"
      aria-labelledby="competences-titre"
      className="container-editorial hairline py-24 md:py-32"
    >
      <div className="grid-12 gap-y-14">
        <div className="col-span-12 md:col-span-4">
          <p className="t-eyebrow">03 — Compétences</p>
          <h2
            id="competences-titre"
            className="t-title mt-4 text-[clamp(2.5rem,5vw,4.5rem)]"
          >
            Ce que je maîtrise
          </h2>
        </div>

        <ul className="col-span-12 md:col-span-8 md:col-start-5 border-t border-line">
          {skillCategories.map((category, index) => (
            <li
              key={category.title}
              className="grid-12 gap-y-4 border-b border-line py-7 md:py-9"
            >
              <div className="col-span-12 flex items-baseline gap-4 md:col-span-4">
                <span className="font-mono text-xs text-accent">
                  {pad(index)}
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight md:text-2xl">
                  {category.title}
                </h3>
              </div>

              <ul
                aria-label={`Compétences : ${category.title}`}
                className="col-span-12 flex flex-wrap gap-x-6 gap-y-2 text-base text-foreground/85 md:col-span-8 md:text-lg"
              >
                {category.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
