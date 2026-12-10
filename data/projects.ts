// Projets présentés sur le portfolio.
// Projets réalisés par le développeur. Ce sont des simulations : réservations et paiements ne sont pas réels.
// La stack est à confirmer pour chaque projet avant publication.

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
  image: string | null;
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
    image: null,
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
    image: null,
  },
];
