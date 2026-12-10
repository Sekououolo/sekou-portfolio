// Parcours académique et certifications, du plus récent au plus ancien.
// Source : CV officiel.
export type TimelineItem = {
  period: string;
  title: string;
  place: string;
};

export const education: TimelineItem[] = [
  {
    period: "2023 – 2026",
    title: "Licence en Informatique de Gestion et Génie Logiciel",
    place: "Technolab-ISTA, Bamako",
  },
  {
    period: "Juillet 2025",
    title: "Certificat IT Essentials",
    place: "Cisco Networking Academy",
  },
  {
    period: "2022 – 2023",
    title: "Baccalauréat malien, série TSE",
    place: "Complexe scolaire Tina, Bamako",
  },
  {
    period: "2018 – 2019",
    title: "Diplôme d'études fondamentales (DEF)",
    place: "École privée Les Lapineaux, Bamako",
  },
];
