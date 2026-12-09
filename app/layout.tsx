import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

// Titres : police expressive, validée en phase 1
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

// Texte courant : police très lisible, validée en phase 1
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Métadonnées : titre de l'onglet, description pour Google et aperçus de partage
export const metadata: Metadata = {
  title: "Sekou Moussa Ouologuem — Portfolio",
  description:
    "Portfolio de Sekou Moussa Ouologuem, développeur web à Bamako : projets, compétences et parcours.",
  authors: [{ name: "Sekou Moussa Ouologuem" }],
  openGraph: {
    title: "Sekou Moussa Ouologuem — Portfolio",
    description:
      "Portfolio de Sekou Moussa Ouologuem, développeur web à Bamako : projets, compétences et parcours.",
    type: "website",
    locale: "fr_FR",
    siteName: "SEKOU — DIGITAL EXPERIENCE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
