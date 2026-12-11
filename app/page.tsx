import Navigation from "@/components/ui/navigation";
import ScrollProgress from "@/components/ui/scroll-progress";
import Footer from "@/components/ui/footer";
import SceneLoader from "@/components/3d/scene-loader";
import ScrollReveal from "@/components/ui/scroll-reveal";
import About from "@/components/sections/about";
import Projects from "@/components/sections/projects";
import Skills from "@/components/sections/skills";
import Education from "@/components/sections/education";
import Contact from "@/components/sections/contact";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navigation />
      <main id="accueil">
        <div id="hero-scroll" className="relative h-[220vh]">
          <section className="sticky top-0 flex h-screen flex-col items-center justify-center gap-6 overflow-hidden px-6 pt-16 text-center">
            <SceneLoader />

            {/* Voile sombre derrière le texte : il renforce le contraste sans masquer le bureau */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,rgba(16,17,20,0.85)_0%,rgba(16,17,20,0.5)_45%,rgba(16,17,20,0)_75%)]"
            />

            <div className="relative z-10 flex flex-col items-center gap-6">
              <p className="text-sm uppercase tracking-[0.3em] text-foreground/80">
                Développeur web
              </p>
              <h1 className="font-display text-5xl font-bold tracking-tight text-foreground [text-shadow:0_2px_24px_rgba(16,17,20,0.8)] sm:text-7xl">
                SEKOU MOUSSA OUOLOGUEM
              </h1>
              <p className="max-w-xl text-lg text-foreground/90 [text-shadow:0_1px_12px_rgba(16,17,20,0.9)]">
                Je conçois et développe des expériences numériques modernes,
                performantes et utiles.
              </p>
            </div>
          </section>
        </div>

        <ScrollReveal>
          <About />
        </ScrollReveal>
        <ScrollReveal>
          <Projects />
        </ScrollReveal>
        <ScrollReveal>
          <Skills />
        </ScrollReveal>
        <ScrollReveal>
          <Education />
        </ScrollReveal>
        <ScrollReveal>
          <Contact />
        </ScrollReveal>
      </main>
      <Footer />
    </>
  );
}
