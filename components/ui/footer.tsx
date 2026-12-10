import { profile } from "@/data/profile";

export default function Footer() {
  // L'année est calculée au moment du rendu, pour ne jamais être périmée.
  const year = new Date().getFullYear();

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
              <a
                href={`mailto:${profile.email}`}
                className="hover:text-accent"
              >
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

        <p className="text-sm text-foreground/60">
          © {year} {profile.name}. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
