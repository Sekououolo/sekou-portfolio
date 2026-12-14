import Navigation from "@/components/ui/navigation";
import ScrollProgress from "@/components/ui/scroll-progress";
import Footer from "@/components/ui/footer";
import SceneLoader from "@/components/3d/scene-loader";
import About from "@/components/sections/about";
import { ProjectsSection } from "@/components/3d/project-cards";
import { SkillsSection } from "@/components/3d/skill-orbs";
import { EducationSection } from "@/components/3d/timeline-3d";
import { ContactSection } from "@/components/3d/contact-scene";

export default function Home() {
  return (
    <>
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 md:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-md text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent">
            Portfolio interactif · ordinateur
          </p>
          <h1 className="font-display mt-8 text-4xl font-semibold leading-tight tracking-tight text-foreground">
            Une expérience à explorer sur grand écran.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-foreground/70">
            Ce portfolio 3D est conçu pour ordinateur afin de profiter pleinement
            des scènes et des interactions.
          </p>
          <p className="mt-12 border-t border-foreground/10 pt-5 text-xs uppercase tracking-[0.18em] text-foreground/50">
            Sekou Moussa Ouologuem · Bamako, Mali
          </p>
        </div>
      </main>

      <div className="hidden md:block">
        <ScrollProgress />
        <Navigation />
        <main id="accueil">
          <div id="hero-scroll" className="relative h-[220vh]">
            <section className="sticky top-0 flex h-screen flex-col items-center justify-center gap-6 overflow-hidden px-6 pt-16 text-center">
              <SceneLoader />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,rgba(16,17,20,0.78)_0%,rgba(16,17,20,0.38)_42%,rgba(16,17,20,0.05)_78%)]"
              />
              <div className="relative z-10 flex flex-col items-center gap-6">
                <p className="text-sm uppercase tracking-[0.3em] text-foreground/90">
                  Développeur Web & Creative Coder
                </p>
                <h1 className="font-display text-5xl font-bold tracking-tight text-foreground [text-shadow:0_2px_24px_rgba(16,17,20,0.8)] sm:text-7xl lg:text-8xl">
                  SEKOU MOUSSA
                  <br />
                  <span className="text-accent">OUOLOGUEM</span>
                </h1>
                <p className="max-w-xl text-lg text-foreground/90 [text-shadow:0_1px_12px_rgba(16,17,20,0.9)]">
                  Je conçois et développe des expériences numériques immersives,
                  performantes et utiles.
                </p>
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <a
                    href="#projets"
                    className="rounded-full bg-foreground px-7 py-3 text-sm font-medium text-background transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Découvrir mes projets
                  </a>
                  <a
                    href="#contact"
                    className="rounded-full border border-foreground/50 px-7 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Me contacter
                  </a>
                </div>
                <a
                  href="#a-propos"
                  className="mt-4 flex flex-col items-center gap-2 text-xs uppercase tracking-[0.2em] text-foreground/70 transition-colors hover:text-foreground"
                >
                  Défiler
                  <span aria-hidden="true" className="text-lg">↓</span>
                </a>
              </div>
            </section>
          </div>

          <About />
          <ProjectsSection />
          <SkillsSection />
          <EducationSection />
          <ContactSection />
        </main>
        <Footer />
      </div>
    </>
  );
}