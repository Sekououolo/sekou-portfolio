import type { MetadataRoute } from "next";

// Adresse publique du site. Définie sur Vercel (variable SITE_URL) lors de la mise en production.
const siteUrl = process.env.SITE_URL ?? "http://localhost:3000"\;

// Le portfolio est une seule page : le sitemap ne contient que l'accueil.
// Les sections sont des ancres de cette page, elles ne sont pas des URL distinctes.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date("2026-12-11"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
