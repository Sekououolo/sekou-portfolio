import ContactForm from "@/components/ui/contact-form";
import { profile } from "@/data/profile";

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-titre"
      className="container-editorial hairline py-24 md:py-32"
    >
      <div className="grid-12 gap-y-16">
        <div className="col-span-12 md:col-span-8">
          <p className="t-eyebrow">05 — Contact</p>
          <h2
            id="contact-titre"
            className="t-display mt-4"
            style={{ fontSize: "clamp(3rem, 9vw, 9rem)" }}
          >
            Parlons-en
          </h2>
          <p className="t-lead mt-8 max-w-xl">
            Une opportunité, un projet ou une question : écrivez-moi.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-10 inline-block break-all font-display text-[clamp(1.25rem,3vw,2.25rem)] font-bold text-foreground underline decoration-accent decoration-2 underline-offset-8 transition-colors hover:text-accent"
          >
            {profile.email}
          </a>
        </div>

        <ul
          aria-label="Liens utiles"
          className="col-span-12 flex flex-col gap-4 text-lg md:col-span-4 md:pt-6"
        >
          <li>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 text-foreground/85 transition-colors hover:text-accent"
            >
              GitHub
              <span aria-hidden="true">→</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </li>
          {profile.linkedin && (
            <li>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-foreground/85 transition-colors hover:text-accent"
              >
                LinkedIn
                <span aria-hidden="true">→</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </li>
          )}
        </ul>

        <div className="col-span-12 border-t border-line pt-14">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
