"use client";

import { useEffect, useState } from "react";
import { navigationLinks } from "@/data/navigation";

const numberOf = (index: number) => String(index + 1).padStart(2, "0");

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Échap ferme le menu. Pendant qu'il est ouvert, la page ne défile pas en arrière-plan.
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // La section visible est repérée pendant le défilement, pour mettre son lien en évidence.
  useEffect(() => {
    const targets = navigationLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Navigation principale"
        className="container-editorial relative z-10 flex h-20 items-center justify-between"
      >
        <a
          href="#accueil"
          className="font-display text-lg font-bold tracking-tight text-foreground"
        >
          SEKOU<span className="text-accent">.</span>
        </a>

        {/* Navigation d'ordinateur */}
        <ul className="hidden items-center gap-10 md:flex">
          {navigationLinks.map((link, index) => {
            const isActive = active === link.href;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  className="group relative flex items-baseline gap-2 text-sm text-foreground/75 transition-colors hover:text-foreground"
                >
                  <span
                    className={`font-mono text-[0.7rem] ${
                      isActive ? "text-accent" : "text-muted"
                    }`}
                  >
                    {numberOf(index)}
                  </span>
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-1.5 left-0 h-px bg-accent transition-all duration-300 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        {/* Bouton du menu mobile */}
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="menu-navigation"
          onClick={() => setIsOpen((open) => !open)}
          className="t-eyebrow text-foreground transition-colors hover:text-accent md:hidden"
        >
          {isOpen ? "Fermer" : "Menu"}
        </button>
      </nav>

      {/* Menu mobile plein écran */}
      <div
        id="menu-navigation"
        hidden={!isOpen}
        className="fixed inset-0 z-0 bg-background pt-28 md:hidden"
      >
        <ul className="container-editorial flex flex-col">
          {navigationLinks.map((link, index) => (
            <li key={link.href} className="hairline py-5">
              <a
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="t-title flex items-baseline gap-4 text-foreground transition-colors hover:text-accent"
              >
                <span className="font-mono text-sm text-accent">
                  {numberOf(index)}
                </span>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
