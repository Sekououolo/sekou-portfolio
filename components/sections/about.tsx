import { about } from "@/data/profile";

export default function About() {
  return (
    <section
      id="a-propos"
      aria-labelledby="a-propos-titre"
      className="container-editorial hairline py-24 md:py-32"
    >
      <div className="grid-12 gap-y-16">
        <div className="col-span-12 md:col-span-4">
          <p className="t-eyebrow">01 — À propos</p>
          <h2
            id="a-propos-titre"
            className="t-title mt-4 text-[clamp(2.5rem,5vw,4.5rem)]"
          >
            Qui je suis
          </h2>
        </div>

        <div className="col-span-12 space-y-6 text-[1.05rem] leading-relaxed text-foreground/80 md:col-span-7 md:col-start-6 md:text-xl">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <aside
          aria-label="Informations complémentaires"
          className="col-span-12 grid gap-10 border-t border-line pt-10 sm:grid-cols-2 md:col-span-7 md:col-start-6"
        >
          <div>
            <h3 className="t-eyebrow mb-4">Domaines d&apos;intérêt</h3>
            <ul className="space-y-2 text-foreground/85">
              {about.interests.map((interest) => (
                <li key={interest}>{interest}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="t-eyebrow mb-4">Langues</h3>
            <ul className="space-y-2 text-foreground/85">
              {about.languages.map((language) => (
                <li key={language.name}>
                  <span className="text-foreground">{language.name}</span>
                  <span className="text-muted"> — {language.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
