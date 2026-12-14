import Image from "next/image";
import { projects, type Project, type Visual } from "@/data/projects";

const pad = (n: number) => String(n).padStart(2, "0");

// Cadre d'ordinateur sobre : une barre avec l'adresse réelle, puis la capture.
function BrowserFrame({ visual, host }: { visual: Visual; host: string }) {
  return (
    <div className="group/frame relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 -right-3 h-full w-full border border-accent opacity-0 transition-opacity duration-500 group-hover/frame:opacity-100"
      />
      <div className="relative border border-line bg-[#0d0d0d] transition-transform duration-700 ease-out motion-safe:group-hover/frame:-translate-x-2 motion-safe:group-hover/frame:-translate-y-2">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span aria-hidden="true" className="h-1.5 w-1.5 bg-muted" />
          <span aria-hidden="true" className="h-1.5 w-1.5 bg-muted/60" />
          <span aria-hidden="true" className="h-1.5 w-1.5 bg-muted/30" />
          <span className="ml-3 truncate font-mono text-[0.7rem] text-muted">
            {host}
          </span>
        </div>
        <Image
          src={visual.src}
          alt={visual.alt}
          width={visual.width}
          height={visual.height}
          sizes="(min-width: 768px) 60vw, 100vw"
          className="block h-auto w-full"
        />
      </div>
    </div>
  );
}

// Cadre de téléphone : un rectangle sobre, sans arrondi.
function PhoneFrame({ visual }: { visual: Visual }) {
  return (
    <div className="border border-line bg-[#0d0d0d] p-2">
      <Image
        src={visual.src}
        alt={visual.alt}
        width={visual.width}
        height={visual.height}
        sizes="(min-width: 768px) 24vw, 46vw"
        className="block h-auto w-full"
      />
    </div>
  );
}

function ProjectEntry({ project, index }: { project: Project; index: number }) {
  const reverse = index % 2 === 1;
  const host = new URL(project.liveUrl).host;
  const main = project.visuals.find((v) => v.kind === "desktop");
  const phone = project.visuals.find((v) => v.kind === "mobile");
  const details = project.visuals.filter((v) => v.kind === "detail");

  return (
    <article className="group hairline py-16 md:py-28">
      <div
        className={`flex flex-col gap-14 md:flex-row md:items-end md:gap-20 ${
          reverse ? "md:flex-row-reverse" : ""
        }`}
      >
        {/* Composition visuelle : cadre principal et téléphone superposé */}
        <div className="relative w-full md:w-[60%]">
          {main && <BrowserFrame visual={main} host={host} />}
          {phone && (
            <div
              className={`mt-6 w-[46%] md:absolute md:-bottom-16 md:mt-0 md:w-[24%] ${
                reverse ? "md:-left-12" : "md:-right-12"
              }`}
            >
              <PhoneFrame visual={phone} />
            </div>
          )}
        </div>

        {/* Texte : hiérarchie éditoriale */}
        <div className="w-full md:w-[34%]">
          <p className="t-eyebrow">
            {pad(index + 1)} — {project.category}
          </p>
          <h3 className="t-title mt-5 text-[clamp(2.25rem,4.4vw,4.25rem)]">
            {project.name}
          </h3>
          <p className="t-lead mt-6">{project.summary}</p>

          <dl className="mt-8 space-y-6 text-[0.95rem] leading-relaxed text-foreground/70">
            <div>
              <dt className="t-eyebrow mb-2">Problématique</dt>
              <dd>{project.problem}</dd>
            </div>
            <div>
              <dt className="t-eyebrow mb-2">Solution</dt>
              <dd>{project.solution}</dd>
            </div>
          </dl>

          <ul
            aria-label="Technologies"
            className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground/85"
          >
            {project.stack.map((tech) => (
              <li key={tech} className="border-b border-accent/60 pb-0.5">
                {tech}
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm italic text-muted">{project.status}</p>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-sm">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-foreground transition-colors hover:text-accent"
            >
              Voir le site
              <span aria-hidden="true">→</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-foreground/80 transition-colors hover:text-accent"
              >
                Code source
                <span aria-hidden="true">→</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
            {project.contactUrl && (
              <a
                href={project.contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-foreground/80 transition-colors hover:text-accent"
              >
                Contact WhatsApp
                <span aria-hidden="true">→</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Capture de détail, alignée à droite */}
      {details.map((detail) => (
        <figure key={detail.src} className="mt-20 w-full md:ml-auto md:w-[72%]">
          <BrowserFrame visual={detail} host={host} />
        </figure>
      ))}
    </article>
  );
}

export default function Projects() {
  return (
    <section
      id="projets"
      aria-labelledby="projets-titre"
      className="container-editorial py-32"
    >
      <div className="flex items-end justify-between gap-8 border-b border-line pb-8">
        <h2 id="projets-titre" className="t-title">
          Projets
        </h2>
        <p className="t-eyebrow hidden md:block">02 — Sélection</p>
      </div>

      {projects.map((project, index) => (
        <ProjectEntry key={project.slug} project={project} index={index} />
      ))}
    </section>
  );
}
