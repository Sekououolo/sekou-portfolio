// Position à l'écran de la face des écrans, mise à jour à chaque image par la scène 3D.
// Partagée avec la section HTML, qui y place le panneau sans passer par React.
export type ScreenAnchor = {
  ready: boolean;
  x: number; // centre horizontal, en pixels de la zone 3D
  y: number; // centre vertical
  w: number; // largeur projetée
  h: number; // hauteur projetée
};

export function createScreenAnchor(): ScreenAnchor {
  return { ready: false, x: 0, y: 0, w: 0, h: 0 };
}
