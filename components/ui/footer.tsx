import { profile } from "@/data/profile";
import CopyrightYear from "@/components/ui/copyright-year";

export default function Footer() {
  return (
    <footer className="border-t border-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-lg font-bold text-foreground">
            {profile.name}
          </p>
          <p className="mt-1 text-sm text-foreground/70">
            {profile.title} · {profile.location}
          </p>
        </div>

        <nav aria-label="Liens utiles">
          <ul className="flex flex-wrap gap-6 text-sm text-foreground/80">
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-accent">
                Email
              </a>
            </li>
            <li>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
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
                  className="hover:text-accent"
                >
                  LinkedIn
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            )}
            <li>
              <a href="#accueil" className="hover:text-accent">
                Haut de page
              </a>
            </li>
          </ul>
        </nav>

        <div className="space-y-2 text-sm text-foreground/60 md:text-right">
          <p>
            © <CopyrightYear /> {profile.name}. Tous droits réservés.
          </p>
          <p className="text-xs">
            Modèle 3D « Standing Desk » par dook, sous licence{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-accent"
            >
              CC BY 4.0
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            , via{" "}
            <a
              href="https://poly.pizza/m/uxlo5ge0pw"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-accent"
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
