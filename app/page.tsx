import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import SceneLoader from "@/components/3d/scene-loader";
import About from "@/components/sections/about";
import Projects from "@/components/sections/projects";
import Skills from "@/components/sections/skills";
import Education from "@/components/sections/education";
import Contact from "@/components/sections/contact";

export default function Home() {
  return (
    <>
      <Navigation />
      <main id="accueil">
        <div id="hero-scroll" className="relative h-[220vh]">
          <section className="sticky top-0 flex h-screen flex-col items-center justify-center gap-6 overflow-hidden px-6 pt-16 text-center">
            <SceneLoader />
            <div className="relative z-10 flex flex-col items-center gap-6">
              <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">
                Développeur web
              </p>
              <h1 className="font-display text-5xl font-bold tracking-tight text-foreground sm:text-7xl">
                SEKOU MOUSSA OUOLOGUEM
              </h1>
              <p className="max-w-xl text-lg text-foreground/80">
                Je conçois et développe des expériences numériques modernes,
                performantes et utiles.
              </p>
            </div>
          </section>
        </div>

        <About />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
