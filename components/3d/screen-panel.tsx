import { education } from "@/data/education";

// Contenu affiché sur l'écran : le parcours, extrait de data/education.ts.
// Il reste en HTML : sélectionnable, lisible par les lecteurs d'écran.
export default function ScreenPanel() {
  return (
    <div className="flex h-full flex-col bg-[#0d0d0d] p-5 text-foreground md:p-7">
      <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
        <span className="font-mono text-[0.65rem] tracking-[0.2em] text-muted">
          parcours.md
        </span>
        <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
      </div>

      <ol className="space-y-4 overflow-hidden text-[0.8rem] leading-snug md:text-sm">
        {education.map((item) => (
          <li key={item.title} className="grid grid-cols-[5.5rem_1fr] gap-3">
            <time className="font-mono text-accent">{item.period}</time>
            <div>
              <p className="font-display font-bold">{item.title}</p>
              <p className="text-foreground/65">{item.place}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
