// Projets présentés sur le portfolio.
// Projets réalisés par le développeur. Ce sont des simulations : réservations et paiements ne sont pas réels.
// Les visuels sont des captures réelles des projets. Les textes alternatifs décrivent uniquement ce qui est visible.

export type Visual = {
  kind: "desktop" | "mobile" | "detail";
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  status: string;
  liveUrl: string;
  repoUrl: string | null;
  contactUrl: string | null;
  visuals: Visual[];
};

export const projects: Project[] = [
  {
    slug: "sonaya",
    name: "Sônaya",
    category: "Plateforme de logement",
    summary:
      "Une plateforme pour trouver un logement à Bamako, avec des prix clairs et un accompagnement local.",
    problem:
      "Trouver un logement à Bamako sans prix flous, sans caution découverte au dernier moment et sans démarches compliquées.",
    solution:
      "Une plateforme où propriétaires, agences et locataires se retrouvent : recherche par quartier et par type de logement, carte, réservation en ligne, contrat PDF avec QR code de vérification et un agent référent par logement.",
    stack: ["Next.js", "Prisma", "Better Auth", "Neon"],
    status:
      "Simulation : les réservations et les paiements ne sont pas traités réellement.",
    liveUrl: "https://sonaya-ml.vercel.app/",
    repoUrl: null,
    contactUrl: "https://wa.me/22376408216",
    visuals: [
      {
        kind: "desktop",
        src: "/images/sonaya-hero.webp",
        alt: "Page d'accueil de Sônaya : titre « Trouvez le logement qui vous ressemble », barre de recherche par quartier et encart de garantie.",
        width: 1200,
        height: 590,
      },
      {
        kind: "mobile",
        src: "/images/sonaya-mobile.webp",
        alt: "Page d'accueil de Sônaya sur téléphone : recherche de logements et garantie Sônaya.",
        width: 390,
        height: 844,
      },
    ],
  },
  {
    slug: "auto-service",
    name: "Auto-Service",
    category: "Location et vente de véhicules",
    summary:
      "Un catalogue de véhicules à louer ou à acheter à Bamako, avec des demandes en ligne.",
    problem:
      "Louer ou acheter un véhicule à Bamako avec des tarifs clairs et un interlocuteur identifiable.",
    solution:
      "Un catalogue filtrable par marque et par type d'offre (location, vente), une fiche détaillée par véhicule avec un formulaire de demande, et un suivi par l'équipe de l'agence.",
    stack: ["Next.js", "Prisma", "Better Auth", "Neon"],
    status:
      "Simulation : les demandes et les réservations ne sont pas traitées réellement.",
    liveUrl: "https://auto-service-ml.vercel.app/",
    repoUrl: null,
    contactUrl: null,
    visuals: [
      {
        kind: "desktop",
        src: "/images/auto-service-hero.webp",
        alt: "Page d'accueil d'Auto-Service : titre « Votre prochain véhicule commence ici », photo d'une voiture en arrière-plan.",
        width: 1440,
        height: 760,
      },
      {
        kind: "detail",
        src: "/images/auto-service-catalogue.webp",
        alt: "Catalogue d'Auto-Service : cartes de véhicules avec prix de location par jour et prix d'achat.",
        width: 1248,
        height: 500,
      },
      {
        kind: "mobile",
        src: "/images/auto-service-mobile.webp",
        alt: "Page d'accueil d'Auto-Service sur téléphone.",
        width: 390,
        height: 844,
      },
    ],
  },
];
