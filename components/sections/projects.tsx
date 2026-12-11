import Image from "next/image";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section
      id="projets"
      aria-labelledby="projets-titre"
      className="mx-auto w-full max-w-6xl px-6 py-24"
    >
      <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">
        02 — Projets
      </p>
      <h2
        id="projets-titre"
        className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
      >
        Ce que j&apos;ai construit
      </h2>

      <ul className="mt-12 grid gap-10 md:grid-cols-2">
        {projects.map((project) => (
          <li
            key={project.slug}
            className="flex flex-col rounded-2xl border border-muted/30 p-6 transition-[transform,border-color,box-shadow] duration-300 focus-within:border-accent hover:border-accent motion-safe:hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(230,75,54,0.15)]"
          >
            {project.image ? (
              <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-xl">
                <Image
                  src={project.image}
                  alt={`Aperçu de ${project.name}`}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="mb-6 flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-muted/50 text-sm text-foreground/60"
              >
                Capture d&apos;écran à venir
              </div>
            )}

            <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">
              {project.category}
            </p>
            <h3 className="font-display mt-2 text-2xl font-bold text-foreground">
              {project.name}
            </h3>
            <p className="mt-3 text-foreground/80">{project.summary}</p>

            <dl className="mt-6 space-y-4 text-sm text-foreground/80">
              <div>
                <dt className="font-semibold text-foreground">Problématique</dt>
                <dd className="mt-1">{project.problem}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Solution</dt>
                <dd className="mt-1">{project.solution}</dd>
              </div>
            </dl>

            <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-muted/50 px-3 py-1 text-xs text-foreground/80"
                >
                  {tech}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-sm italic text-foreground/70">
              {project.status}
            </p>

            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85"
              >
                Voir le site
                <span className="sr-only"> (nouvel onglet)</span>
              </a>

              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-foreground/40 px-5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent"
                >
                  Code source
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              )}

              {project.contactUrl && (
                <a
                  href={project.contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-foreground/40 px-5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent"
                >
                  Contact WhatsApp
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
