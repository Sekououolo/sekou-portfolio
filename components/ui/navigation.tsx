"use client";

import { useEffect, useState } from "react";
import { navigationLinks } from "@/data/navigation";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  // Échap ferme le menu mobile, comportement attendu d'un menu accessible
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-16 border-b border-muted/20 bg-background/85 backdrop-blur">
      <nav
        aria-label="Navigation principale"
        className="mx-auto flex h-full max-w-6xl items-center justify-between px-6"
      >
        <a
          href="#accueil"
          className="font-display text-lg font-bold tracking-tight text-foreground"
        >
          SEKOU.
        </a>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="menu-navigation"
          onClick={() => setIsOpen((open) => !open)}
          className="rounded-md px-3 py-2 text-foreground md:hidden"
        >
          <span className="sr-only">
            {isOpen ? "Fermer le menu" : "Ouvrir le menu"}
          </span>
          <span aria-hidden="true" className="text-xl">
            {isOpen ? "✕" : "☰"}
          </span>
        </button>

        <ul
          id="menu-navigation"
          className={`${isOpen ? "flex" : "hidden"} absolute inset-x-0 top-16 flex-col gap-1 border-b border-muted/20 bg-background px-6 py-4 md:static md:flex md:flex-row md:gap-8 md:border-0 md:bg-transparent md:p-0`}
        >
          {navigationLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="relative block py-2 text-foreground/80 transition-colors hover:text-accent md:py-0 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
