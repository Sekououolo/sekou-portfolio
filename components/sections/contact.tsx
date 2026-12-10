import ContactForm from "@/components/ui/contact-form";
import { profile } from "@/data/profile";

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-titre"
      className="mx-auto w-full max-w-6xl px-6 py-24"
    >
      <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">
        05 — Contact
      </p>
      <h2
        id="contact-titre"
        className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
      >
        Parlons-en
      </h2>
      <p className="mt-4 max-w-xl text-lg text-foreground/80">
        Une opportunité, un projet ou une question ? Écrivez-moi.
      </p>

      <div className="mt-12 grid gap-12 md:grid-cols-[1fr_1.5fr]">
        <div className="space-y-6 text-foreground/80">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">
              Email
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-1 inline-block break-all text-foreground underline underline-offset-4 hover:text-accent"
            >
              {profile.email}
            </a>
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">
              GitHub
            </p>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-foreground underline underline-offset-4 hover:text-accent"
            >
              github.com/Sekououolo
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </div>

          {profile.linkedin && (
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">
                LinkedIn
              </p>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-foreground underline underline-offset-4 hover:text-accent"
              >
                Mon profil
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>
          )}
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
