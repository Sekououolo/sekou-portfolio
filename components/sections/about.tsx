import { about } from "@/data/profile";

export default function About() {
  return (
    <section
      id="a-propos"
      aria-labelledby="a-propos-titre"
      className="mx-auto w-full max-w-6xl px-6 py-24"
    >
      <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">
        01 — À propos
      </p>
      <h2
        id="a-propos-titre"
        className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
      >
        Qui je suis
      </h2>

      <div className="mt-12 grid gap-12 md:grid-cols-[2fr_1fr]">
        <div className="space-y-5 text-lg leading-relaxed text-foreground/80">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <aside aria-label="Informations complémentaires" className="space-y-10">
          <div>
            <h3 className="font-display text-sm uppercase tracking-[0.2em] text-foreground/70">
              Domaines d&apos;intérêt
            </h3>
            <ul className="mt-4 space-y-2 text-foreground/80">
              {about.interests.map((interest) => (
                <li key={interest}>{interest}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm uppercase tracking-[0.2em] text-foreground/70">
              Langues
            </h3>
            <ul className="mt-4 space-y-2 text-foreground/80">
              {about.languages.map((language) => (
                <li key={language.name}>
                  <span className="text-foreground">{language.name}</span>
                  {" — "}
                  {language.level}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
