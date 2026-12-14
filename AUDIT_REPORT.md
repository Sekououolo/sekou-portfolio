# Audit et plan de finalisation — Portfolio 3D

Mise à jour : 2026-12-14

## Décisions de préservation

- Le bureau 3D existant reste la scène principale du hero; il n'a pas été remplacé.
- La référence ckan-cheick.vercel.app sert d'inspiration pour les repères interactifs, pas pour ses textes, ses assets ou sa scène.
- Les trois raccourcis Projets, Compétences et Contact sont ancrés à l'écran du bureau et restent des liens HTML accessibles.
- Le contenu des sections et les données de profil/projets/parcours sont conservés.
- Les scènes 3D supplémentaires restent des couches décoratives derrière le contenu HTML accessible.
- Les aperçus de projets restent explicitement « à venir » tant qu'aucune capture réelle n'est disponible.

## Architecture vérifiée

- Next.js 16.5.1 App Router, React 19.3.1, TypeScript, Tailwind CSS 4.
- Three.js 0.187.0, React Three Fiber 9.8.2, Drei 10.7.9 et GSAP 3.15.1.
- Une page d'accueil avec les sections À propos, Projets, Compétences, Parcours et Contact.
- Six Canvas WebGL sont utilisés sur ordinateur : bureau, À propos, projets, compétences, parcours et contact. Ils utilisent `frameloop="demand"` et n'entretiennent leur animation que lorsqu'ils sont visibles.
- Sous 768 px, le portfolio affiche l'avis ordinateur et ne monte aucun Canvas WebGL. Le contenu desktop reste rendu pour le SEO.
- Le modèle du bureau fait environ 1,6 Mo. Une variante Draco d'environ 1,3 Mo existe, mais elle n'est pas chargée actuellement.
- Le contenu principal est rendu en HTML; les scènes ne sont pas la seule source d'information.

## Corrections appliquées et vérifiées

- Le hero remet en avant le bureau existant, ajoute une hiérarchie de titre et des liens vers Projets, Contact et À propos.
- Le nom du groupe d'écrans correspond maintenant au modèle GLB; le cadrage calcule ses bornes depuis le modèle seul, sans inclure l'environnement HDRI.
- L'orientation de caméra est inversée vers l'avant des écrans; le rendu montre désormais leurs faces, pas leur dos.
- Trois raccourcis accessibles sont positionnés devant l'écran et mènent aux sections réelles du portfolio.
- Les plaques décoratives de la scène Projets ont été atténuées pour ne plus former de grands rectangles sombres derrière les cartes HTML.
- Les Canvas secondaires ne sont créés qu'à partir du breakpoint desktop; un affichage mobile garde ainsi l'avis sans initialiser WebGL.
- Le hook de qualité appareil renvoie des snapshots stables et adapte DPR/effets selon les capacités détectées et la préférence de réduction des animations.
- Les systèmes de particules concernés sont initialisés avant le premier rendu, évitant les géométries vides.
- Les animations de caméra et d'icônes consomment les références de progression au bon moment.
- Le post-traitement utilise des types concrets, applique son seuil Bloom et conserve un rendu standard si le composer est désactivé.
- Les cartes de compétences sont utilisables au clavier; les onglets du parcours acceptent les flèches, Home et End.
- La scène Compétences conserve ses orbes et affiche en arrière-plan des cartes flottantes 3D avec les logos SVG locaux Simple Icons des technologies déjà déclarées.
- Les liens du menu mobile, sa fermeture et les interactions clavier ont été vérifiés dans le navigateur.

## Points restant à traiter

1. **Performances WebGL — priorité haute**
   - Les six Canvas desktop sont créés après hydratation; seule leur boucle d'animation est suspendue hors écran.
   - Mesurer les temps de chargement, l'usage GPU et le framerate sur un ordinateur modeste.
   - Vérifier si le modèle Draco réduit assez le transfert pour justifier son coût de décodage et la livraison du décodeur.
2. **Direction artistique — priorité moyenne**
   - Les cartes projets ne disposent pas encore de captures; ne pas inventer d'images ou de fonctionnalités.
   - Contrôler le contraste et le rendu des scènes en conditions réelles sur plusieurs écrans.
3. **Validation production — priorité moyenne**
   - Faire un contrôle visuel desktop/tablette/mobile et une vérification d'accessibilité plus complète.
   - Mesurer LCP/FPS sur un appareil modeste avant de fixer des objectifs chiffrés.

## Avertissements connus

- Aucun usage direct de `THREE.Clock` n'a été trouvé dans le code applicatif. L'avertissement restant provient de la création interne de `THREE.Clock` par React Three Fiber 9.8.2 avec Three.js 0.187.0; ne pas le masquer dans le code du portfolio.
- Un redimensionnement à chaud du desktop vers le mobile déclenche un problème de nettoyage de `Html` dans Drei (`removeChild`); un chargement direct en mobile ne monte aucun Canvas et ne reproduit pas l'erreur.
- Le contenu HTML reste utilisable si WebGL est indisponible; les raccourcis du bureau sont alors absents, mais la navigation principale et les CTA restent disponibles.

## Validation réalisée

- `pnpm lint` : réussi avec un avertissement préexistant pour `item` inutilisé dans `timeline-3d.tsx`.
- `pnpm exec tsc --noEmit` : réussi.
- `pnpm build` : réussi après les derniers changements; `/` est pré-rendu statiquement.
- Vérification navigateur : 6 Canvas sur desktop, 0 à 390 px, avis mobile visible et aucun débordement horizontal.
- Les liens flottants du bureau apparaissent au premier chargement et leur navigation vers Projets fonctionne.
- Contrôle visuel après correction : l'écran du bureau et ses raccourcis sont orientés vers l'utilisateur.
- Smoke test navigateur : les trois raccourcis ont ouvert leurs sections, l'onglet « Juillet 2025 » s'active, les champs du formulaire acceptent la saisie et aucune erreur JavaScript de page n'a été détectée. Aucun message n'a été envoyé.
- Les captures desktop des sections confirment que les contenus HTML restent lisibles; les raccourcis sont placés en haut de l'écran du bureau sans recouvrir le titre.
- Les avertissements `THREE.Clock` et les préchargements de polices non utilisés persistent; aucune erreur React/R3F observée.
- Défilement entre les sections : aucune erreur React/R3F avec les boucles en mode à la demande.
- Test du défilement à la molette sur le hero à 1440 × 900 : progression fluide de `scrollY = 0` à environ `1073 px` sur une distance utile de `1080 px`; la caméra passe du cadrage large au rapprochement du bureau/écrans, le titre reste épinglé et aucun débordement horizontal n'apparaît. Retour au sommet vérifié.
- Vérification mobile autour de 375 px CSS : aucune largeur de page supérieure à celle du viewport.
- Vérification clavier : sélection des compétences, navigation du parcours et ouverture/fermeture du menu mobile réussies.
- Contrôle visuel de la section Compétences après ajout des logos 3D : les cinq cartes et leurs données restent intactes, sans débordement horizontal; les 12 fichiers SVG répondent localement et aucun Canvas n'est monté sur un chargement mobile.

---

Le portfolio est stable côté compilation et interactions essentielles. Le bureau existant est préservé, les raccourcis sont utilisables au clavier et sur clic, et aucun Canvas n'est monté sur la vue mobile. Les mesures de performance sur un ordinateur modeste restent à faire avant une certification production.
