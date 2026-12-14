import { education } from "@/data/education";

export default function Education() {
  return (
    <section
      id="parcours"
      aria-labelledby="parcours-titre"
      className="container-editorial hairline py-24 md:py-32"
    >
      <div className="grid-12 gap-y-14">
        <div className="col-span-12 md:col-span-4">
          <p className="t-eyebrow">04 — Parcours</p>
          <h2
            id="parcours-titre"
            className="t-title mt-4 text-[clamp(2.5rem,5vw,4.5rem)]"
          >
            Formation et certifications
          </h2>
        </div>

        <ol className="col-span-12 border-t border-line md:col-span-8 md:col-start-5">
          {education.map((item) => (
            <li
              key={item.title}
              className="grid-12 gap-y-3 border-b border-line py-8 md:py-10"
            >
              <p className="col-span-12 font-mono text-sm text-accent md:col-span-3">
                <time>{item.period}</time>
              </p>
              <div className="col-span-12 md:col-span-9">
                <h3 className="font-display text-xl font-bold tracking-tight md:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-foreground/70">{item.place}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
