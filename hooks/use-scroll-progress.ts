import { useEffect, useRef } from "react";

// Renvoie un nombre entre 0 et 1 : 0 au début de l'élément, 1 à sa fin.
// La valeur est stockée dans une ref, pour ne pas re-rendre React à chaque scroll.
export function useScrollProgress(targetId: string) {
  const progress = useRef(0);

  useEffect(() => {
    function update() {
      const el = document.getElementById(targetId);
      if (!el) return;
      const distance = el.offsetHeight - window.innerHeight;
      const scrolled = -el.getBoundingClientRect().top;
      progress.current =
        distance > 0 ? Math.min(Math.max(scrolled / distance, 0), 1) : 0;
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [targetId]);

  return progress;
}
