import { profile } from "@/data/profile";
import CopyrightYear from "@/components/ui/copyright-year";

export default function Footer() {
  return (
    <footer className="container-editorial pt-24 pb-10 md:pt-32">
      {/* Appel à la collaboration : monumental, et mène à la section Contact */}
      <a
        href="#contact"
        className="group block border-t border-line pt-10"
      >
        <span className="t-eyebrow">Collaboration</span>
        <span
          className="t-display mt-6 block text-foreground transition-colors duration-500 group-hover:text-accent"
          style={{ fontSize: "clamp(3rem, 11vw, 11rem)" }}
        >
          Travaillons
          <br className="md:hidden" />
          <span className="md:pl-[8vw]"> ensemble</span>
          <span aria-hidden="true" className="text-accent">.</span>
        </span>
        <span className="mt-8 inline-flex items-center gap-3 text-sm uppercase tracking-[0.2em] text-foreground/80 transition-colors group-hover:text-accent">
          Aller au formulaire
          <span aria-hidden="true">→</span>
        </span>
      </a>

      <div className="grid-12 mt-20 gap-y-10 border-t border-line pt-10">
        <div className="col-span-12 md:col-span-4">
          <p className="font-display text-xl font-bold tracking-tight">
            {profile.name}
          </p>
          <p className="mt-2 text-sm text-muted">
            {profile.title} · {profile.location}
          </p>
        </div>

        <nav aria-label="Liens utiles" className="col-span-12 md:col-span-4">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-foreground/85">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="transition-colors hover:text-accent"
              >
                Email
              </a>
            </li>
            <li>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-accent"
              >
                GitHub
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </li>
            {profile.linkedin && (
              <li>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-accent"
                >
                  LinkedIn
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            )}
            <li>
              <a href="#accueil" className="transition-colors hover:text-accent">
                Haut de page
              </a>
            </li>
          </ul>
        </nav>

        <div className="col-span-12 space-y-3 text-sm text-muted md:col-span-4 md:text-right">
          <p>
            © <CopyrightYear /> {profile.name}. Tous droits réservés.
          </p>
          <p className="text-xs leading-relaxed">
            Modèle 3D « Standing Desk » par dook, sous licence{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-colors hover:text-accent"
            >
              CC BY 4.0
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            , via{" "}
            <a
              href="https://poly.pizza/m/uxlo5ge0pw"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-colors hover:text-accent"
            >
              poly.pizza
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
