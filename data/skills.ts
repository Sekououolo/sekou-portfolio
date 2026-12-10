// Compétences regroupées par catégorie. Source : CV officiel.
// Aucun pourcentage de maîtrise n'est affiché, conformément au cahier des charges.
export const skillCategories = [
  {
    title: "Frontend",
    skills: ["HTML", "CSS", "JavaScript", "React", "Next.js"],
  },
  {
    title: "Backend",
    skills: ["Laravel", "Spring Boot", "PHP", "Java", "Python"],
  },
  {
    title: "Mobile",
    skills: ["Flutter", "Dart"],
  },
  {
    title: "Base de données",
    skills: ["SQL", "Conception de bases de données"],
  },
  {
    title: "Outils et infrastructure",
    skills: [
      "Linux / Unix",
      "Réseaux informatiques",
      "Maintenance PC",
      "Microsoft Word",
      "Microsoft Excel",
      "Microsoft PowerPoint",
    ],
  },
] as const;
