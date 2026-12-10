// Informations personnelles et professionnelles.
// Source : CV officiel. Ne rien ajouter ici sans vérification.
export const profile = {
  name: "Sekou Moussa Ouologuem",
  title: "Développeur web",
  location: "Bamako, Mali",
  email: "ouologuemsekou12@gmail.com",
  github: "https://github.com/Sekououolo",
  // LinkedIn : à ajouter lorsque l'URL sera confirmée. Aucun lien n'est inventé.
  linkedin: null,
  // Le numéro de téléphone n'est pas publié sur le site.
} as const;

export const about = {
  paragraphs: [
    "Je suis développeur informatique basé à Bamako, au Mali. Je viens de terminer ma Licence en Informatique de Gestion et Génie Logiciel à Technolab-ISTA, un parcours qui m'a permis de toucher à la programmation, aux bases de données et aux réseaux.",
    "Mes compétences couvrent le développement web et mobile : React, Next.js, Laravel, Flutter ou encore Spring Boot. Je m'intéresse particulièrement à la conception de bases de données et aux tests, unitaires comme d'intégration.",
    "Ce que je recherche, c'est mettre mes compétences au service d'une équipe et continuer à progresser sur des projets concrets. Je travaille bien sous pression, je m'adapte facilement au changement et je suis rigoureux dans mon organisation.",
    "Pour moi, un bon logiciel est d'abord utile : il doit être clair pour ceux qui l'utilisent, performant et fiable.",
  ],
  interests: [
    "Développement web et mobile",
    "Bases de données et conception",
    "Tests unitaires et d'intégration",
    "Réseaux et infrastructure Linux",
  ],
  languages: [
    { name: "Français", level: "Bon niveau" },
    { name: "Anglais", level: "Niveau intermédiaire" },
    { name: "Bambara", level: "Bon niveau" },
  ],
} as const;
