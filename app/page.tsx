import Navigation from "@/components/ui/navigation";

export default function Home() {
  return (
    <>
      <Navigation />
      <main
        id="accueil"
        className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-24 text-center"
      >
        <p className="text-sm uppercase tracking-[0.3em] text-muted">
          Développeur web
        </p>
        <h1 className="font-display text-5xl font-bold tracking-tight text-foreground sm:text-7xl">
          SEKOU MOUSSA OUOLOGUEM
        </h1>
        <p className="max-w-xl text-lg text-foreground/80">
          Je conçois et développe des expériences numériques modernes,
          performantes et utiles.
        </p>
      </main>
    </>
  );
}
