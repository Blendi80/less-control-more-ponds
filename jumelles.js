// Vue à travers les jumelles : une image recomposée en petits points d'une seule couleur,
// visible seulement dans les deux cercles blancs de l'intro.
//  - pendant les problèmes (données, questions) : la ville
//  - à l'approche de « Less control / More ponds » : l'étang
// L'image est calée sur tout l'écran : quand les jumelles s'écartent, on découvre
// d'autres morceaux du même paysage, comme en regardant à travers.
// Ville : points noirs. Étang : chaque point prend la couleur de son « pixel ».
// Les points s'allument et s'éteignent un par un, chacun à son rythme.
// Près du texte, les points se raréfient (bord irrégulier, sans bande nette).
//
// ⚠ Ouvrir le site avec Live Server (http://…) : en ouvrant index.html directement
// (file://), le navigateur interdit de lire les pixels des images et rien ne s'affiche.

const IMAGE_VILLE = "Image_Intro/ville.jpg";
const IMAGE_ETANG = "Image_Intro/etang.jpg";

// Couleur des points de la ville (l'étang garde les couleurs de sa photo)
const COULEUR_VILLE = "#000";

// Taille et écart des points (la grille de base : RAYON 3.5 / PAS 11).
// Plus le pas est grand, moins l'image est détaillée (donc moins reconnaissable).
const PAS_IMAGE = 8;
const RAYON_IMAGE = 2.5;
// En dessous de cette noirceur (0 → 1), pas de point : les zones claires restent vides
const SEUIL_NOIRCEUR = 0.18;

// Les points restent à l'intérieur des cercles, avec un petit retrait
const RETRAIT = 4;
// Autour du texte : aucun point à moins de MARGE_TEXTE px, puis les points reviennent
// progressivement sur FONDU_TEXTE px (bord irrégulier, pas de bande nette)
const MARGE_TEXTE = 5;
const FONDU_TEXTE = 18;

// Clignotement : chaque point s'éteint de temps en temps puis se rallume (sans changer de taille)
const PERIODE_MIN = 5;
const PERIODE_MAX = 12;
// Part du temps où un point est éteint : 0 = jamais, 1 = toujours
const PART_ETEINTE = 0.2;

// ---- Prélude (INTRO_STATE.prelude, 0 → 1) : la vidéo de l'étang remplit tout l'écran.
// Des points blancs s'y posent peu à peu, puis se retournent en points noirs de la grille
// pendant que le blanc s'étend : la vidéo laisse place à la grille où s'écrit « Les villes s'étendent… ».
const VIDEO_ETANG = document.getElementById("video-etang");
// Cadrage vertical de la vidéo (0 = haut, 0.5 = centre, 1 = bas) : voir object-position dans style.css
const VIDEO_CADRAGE_Y = 0.62;
// Même pas et même taille que les points du fond (bassin.js : PAS 11, RAYON 3.5)
const PAS_TROUS = 11;
const RAYON_TROU = 3.5;
// Dès le début, des points blancs se posent un à un sur la vidéo, aux places des points de la grille
// (de plus en plus nombreux : la ville gagne sur l'étang)
const POINTS_SE_POSENT = [0.03, 0.8];
const POSE_ACCELERE = 2.2; // > 1 : peu de points au début, beaucoup à la fin
const VERS_LE_CENTRE = 0.6; // 0 = partout au hasard, 1 = strictement des bords vers le centre
// Puis chaque point blanc devient le point noir de la grille, et le blanc s'étend autour de lui
const POINTS_SE_RETOURNENT = [0.78, 0.9];
const RETOURNEMENT_DUREE = 0.35; // part de cette étape que prend un point pour se retourner

// Moments du scroll (progression globale de l'intro, 0 → 1)
const VILLE_APPARAIT = [0, 0.04];
const VILLE_VERS_ETANG = [0.62, 0.74];
// Après le slogan, en allant vers le tuto, les points s'éteignent un à un
const DISPARITION = [0.86, 0.98];

// Étang : renforce la photo pour qu'on lise mieux sa silhouette
const CONTRASTE_ETANG = 1.6; // 1 = photo d'origine
const SATURATION_ETANG = 1.7; // 1 = photo d'origine

// Option affichée dans la nav (bouton « Images dans les jumelles ») : on / off, mémorisée
let vueActive = true;
try {
  vueActive = localStorage.getItem("vueJumelles") !== "non";
} catch (e) {}

const boutonVue = document.querySelector(".option-vue");
function majBoutonVue() {
  boutonVue.setAttribute("aria-pressed", vueActive);
  boutonVue.classList.toggle("actif", vueActive);
}
boutonVue.addEventListener("click", () => {
  vueActive = !vueActive;
  majBoutonVue();
  try {
    localStorage.setItem("vueJumelles", vueActive ? "oui" : "non");
  } catch (e) {}
});
majBoutonVue();

const vue = document.getElementById("vue");
const crayon = vue.getContext("2d");
const vueVideo = document.getElementById("vue-video");
const crayonVideo = vueVideo ? vueVideo.getContext("2d") : null;
const introJumelles = document.getElementById("intro");

let points = [];
// Couleurs de l'étang, 1 pixel par point (voir construirePoints)
const grilleCouleurs = document.createElement("canvas");
// Calque où l'on découpe les couleurs de l'étang dans la forme des points
const calqueEtang = document.createElement("canvas");
const crayonEtang = calqueEtang.getContext("2d");
let imageVille = null;
let imageEtang = null;
let largeurVue = 0;
let hauteurVue = 0;

function chargerImage(src) {
  return new Promise((ok, erreur) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erreur;
    img.src = src;
  });
}

function bornerVue(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function douceurVue(t) {
  const x = bornerVue(t, 0, 1);
  return x * x * (3 - 2 * x);
}

// Lit les pixels d'une image recadrée « cover » à la taille de la grille (1 pixel = 1 point)
function pixelsCover(img, colonnes, lignes) {
  const c = document.createElement("canvas");
  c.width = colonnes;
  c.height = lignes;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const echelle = Math.max(colonnes / img.width, lignes / img.height);
  const w = img.width * echelle;
  const h = img.height * echelle;
  ctx.drawImage(img, (colonnes - w) / 2, (lignes - h) / 2, w, h);
  return ctx.getImageData(0, 0, colonnes, lignes).data;
}

function rayonDepuis(data, i) {
  const noirceur = 1 - (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
  if (noirceur < SEUIL_NOIRCEUR) return 0;
  // Surface du point proportionnelle à la noirceur
  return RAYON_IMAGE * Math.sqrt((noirceur - SEUIL_NOIRCEUR) / (1 - SEUIL_NOIRCEUR));
}

// Contraste + saturation d'un pixel (valeurs 0 → 255)
function renforcer(r, g, b) {
  const gris = 0.299 * r + 0.587 * g + 0.114 * b;
  const out = [r, g, b].map((v) => {
    const sature = gris + (v - gris) * SATURATION_ETANG;
    return bornerVue((sature - 128) * CONTRASTE_ETANG + 128, 0, 255);
  });
  return out;
}

function construirePoints() {
  if (!imageVille || !imageEtang) return;
  const pasY = PAS_IMAGE * 0.866;
  const colonnes = Math.ceil(largeurVue / PAS_IMAGE) + 1;
  const lignes = Math.ceil(hauteurVue / pasY) + 1;

  let ville;
  let etang;
  try {
    ville = pixelsCover(imageVille, colonnes, lignes);
    etang = pixelsCover(imageEtang, colonnes, lignes);
  } catch (e) {
    console.warn("jumelles.js : impossible de lire les images (ouvrir le site avec Live Server).", e);
    return;
  }

  // Grille de couleurs : 2 pixels par cellule en largeur (les lignes impaires sont décalées
  // d'un demi-pas), étirée ensuite à la taille de l'écran sans lissage.
  grilleCouleurs.width = colonnes * 2 + 2;
  grilleCouleurs.height = lignes;
  const ctxCouleurs = grilleCouleurs.getContext("2d");
  const pixels = ctxCouleurs.createImageData(grilleCouleurs.width, lignes);

  points = [];
  for (let l = 0; l < lignes; l++) {
    for (let c = 0; c < colonnes; c++) {
      const i = (l * colonnes + c) * 4;
      const [er, eg, eb] = renforcer(etang[i], etang[i + 1], etang[i + 2]);
      // Couleur de la cellule, recopiée sur ses 2 pixels
      const k = l % 2 ? 2 * c + 1 : 2 * c;
      for (const px of [k, k + 1]) {
        const o = (l * grilleCouleurs.width + px) * 4;
        pixels.data[o] = er;
        pixels.data[o + 1] = eg;
        pixels.data[o + 2] = eb;
        pixels.data[o + 3] = 255;
      }

      const rVille = rayonDepuis(ville, i);
      // Étang : tous les points existent (même dans les zones claires) pour que les couleurs se lisent
      // La taille suit aussi la noirceur : les masses sombres (arbres, roseaux, berges) dessinent la forme
      const noirceurEtang = 1 - (0.299 * er + 0.587 * eg + 0.114 * eb) / 255;
      const rEtang = RAYON_IMAGE * (0.4 + 0.6 * Math.sqrt(noirceurEtang));
      if (!rVille && !rEtang) continue;
      points.push({
        x: c * PAS_IMAGE + (l % 2 ? PAS_IMAGE / 2 : 0),
        y: l * pasY,
        rVille,
        rEtang,
        rang: Math.random(),
        // clignotement
        vitesse: (Math.PI * 2) / (PERIODE_MIN + Math.random() * (PERIODE_MAX - PERIODE_MIN)),
        decalage: Math.random() * Math.PI * 2,
        // tirage pour le bord irrégulier autour du texte
        alea: Math.random(),
        // ordre d'extinction en allant vers le tuto
        fin: Math.random(),
      });
    }
  }
  ctxCouleurs.putImageData(pixels, 0, 0);
}

function redimensionnerVue() {
  // Rien à refaire si la zone garde sa taille (barre du navigateur qui bouge sur téléphone)
  if (largeurVue && vue.clientWidth === largeurVue && vue.clientHeight === hauteurVue) return;
  const densite = Math.min(window.devicePixelRatio || 1, 2);
  largeurVue = vue.clientWidth;
  hauteurVue = vue.clientHeight;
  vue.width = Math.round(largeurVue * densite);
  vue.height = Math.round(hauteurVue * densite);
  crayon.setTransform(densite, 0, 0, densite, 0, 0);
  calqueEtang.width = vue.width;
  calqueEtang.height = vue.height;
  if (vueVideo) {
    vueVideo.width = vue.width;
    vueVideo.height = vue.height;
    crayonVideo.setTransform(densite, 0, 0, densite, 0, 0);
  }
  crayonEtang.setTransform(densite, 0, 0, densite, 0, 0);
  construirePoints();
}

// Les deux cercles des jumelles (+ le pont liquide entre eux), en coordonnées écran
function formeJumelles() {
  const etat = window.INTRO_STATE;
  const d = etat.diameter || Math.min(largeurVue, hauteurVue);
  const decalage = (etat.overlap ?? 0.22) * d;
  return {
    cercles: [
      { x: largeurVue / 2 - decalage, y: hauteurVue / 2, r: d / 2 - RETRAIT },
      { x: largeurVue / 2 + decalage, y: hauteurVue / 2, r: d / 2 - RETRAIT },
    ],
    pontL: etat.bridgeH ? etat.bridgeW / 2 : 0,
    pontH: etat.bridgeH ? etat.bridgeH / 2 : 0,
  };
}

function dansJumelles(pt, forme) {
  const marge = RAYON_IMAGE;
  for (const c of forme.cercles) {
    const dx = pt.x - c.x;
    const dy = pt.y - c.y;
    const lim = c.r - marge;
    if (dx * dx + dy * dy < lim * lim) return true;
  }
  return (
    forme.pontH > 0 &&
    Math.abs(pt.x - largeurVue / 2) < forme.pontL - marge &&
    Math.abs(pt.y - hauteurVue / 2) < forme.pontH - marge
  );
}

// Rectangles des lignes de texte affichées, au plus près des lettres (nœud texte par nœud texte)
function zonesTexte() {
  const zones = [];
  const vueRect = vue.getBoundingClientRect();
  for (const el of document.querySelectorAll(".intro-text.is-active")) {
    const marcheur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (marcheur.nextNode()) {
      if (!marcheur.currentNode.textContent.trim()) continue;
      range.selectNodeContents(marcheur.currentNode);
      for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
        zones.push({
          gauche: r.left - vueRect.left,
          haut: r.top - vueRect.top,
          droite: r.right - vueRect.left,
          bas: r.bottom - vueRect.top,
        });
      }
    }
  }
  return zones;
}

// Chaque point a sa propre distance au texte (entre MARGE et MARGE + FONDU) : bord irrégulier
function presDuTexte(pt, zones) {
  const lim = MARGE_TEXTE + pt.alea * FONDU_TEXTE;
  for (const z of zones) {
    const dx = Math.max(z.gauche - pt.x, 0, pt.x - z.droite);
    const dy = Math.max(z.haut - pt.y, 0, pt.y - z.bas);
    if (dx * dx + dy * dy < lim * lim) return true;
  }
  return false;
}

// Allumé ou éteint (pas d'entre-deux) ; chaque point a son rythme
const SEUIL_ETEINT = Math.cos(Math.PI * (1 - PART_ETEINTE));
function allume(pt, temps) {
  return Math.sin(temps * pt.vitesse + pt.decalage) > SEUIL_ETEINT;
}

const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Vidéo de l'étang plein écran, couverte peu à peu de points blancs qui deviennent la grille
let videoMontree = true;
let videoOpacite = "1.000";
let essaiLecture = 0;
function lancerVideo() {
  // Un essai par seconde au plus (mode économie d'énergie : la lecture peut être refusée)
  if (!VIDEO_ETANG.paused || performance.now() - essaiLecture < 1000) return;
  essaiLecture = performance.now();
  VIDEO_ETANG.play().catch(() => {});
}

function dessinerVideo(prelude) {
  if (!crayonVideo || !VIDEO_ETANG) return;
  crayonVideo.clearRect(0, 0, largeurVue, hauteurVue);
  const retour = (prelude - POINTS_SE_RETOURNENT[0]) / (POINTS_SE_RETOURNENT[1] - POINTS_SE_RETOURNENT[0]);
  // La balise vidéo s'affiche elle-même, plein écran (plus fluide qu'une copie dans le canvas,
  // et son image d'attente reste visible si le téléphone bloque la lecture automatique)
  const montrer = prelude < 1 && retour < 1;
  if (montrer !== videoMontree) {
    videoMontree = montrer;
    VIDEO_ETANG.style.visibility = montrer ? "" : "hidden";
  }
  if (!montrer) {
    if (!VIDEO_ETANG.paused) VIDEO_ETANG.pause();
    return;
  }
  lancerVideo();
  // Pendant le retournement, la vidéo s'efface aussi : sur les bords de l'écran (là où il n'y a
  // pas de point de grille), plus aucun morceau de vidéo ne reste visible
  const effacement = (1 - douceurVue((retour - 0.45) / 0.5)).toFixed(3);
  if (effacement !== videoOpacite) {
    videoOpacite = effacement;
    VIDEO_ETANG.style.opacity = effacement;
  }

  // Points blancs posés sur la vidéo, aux places exactes des points de la grille (bassin.js)
  const ronds = window.RONDS_GRILLE || [];
  const pose = Math.pow(bornerVue((prelude - POINTS_SE_POSENT[0]) / (POINTS_SE_POSENT[1] - POINTS_SE_POSENT[0]), 0, 1), POSE_ACCELERE);
  if (ronds.length && pose > 0) {
    const plein = PAS_TROUS * 0.62; // rayon où les blancs voisins se rejoignent
    const NIVEAUX = 6;
    const trous = new Path2D();
    const pointsGrille = new Path2D();
    const blancs = Array.from({ length: NIVEAUX + 1 }, () => new Path2D());
    for (const rond of ronds) {
      if (rond.semis === undefined) {
        // Les points arrivent d'abord sur les bords, puis se resserrent vers le centre (et le texte)
        const proche = 1 - Math.hypot(rond.x - largeurVue / 2, rond.y - hauteurVue / 2) / Math.hypot(largeurVue / 2, hauteurVue / 2);
        rond.semis = bornerVue(Math.random() * (1 - VERS_LE_CENTRE) + proche * VERS_LE_CENTRE, 0, 1);
      }
      // Le point apparaît en grandissant (petit « pop »)
      const venue = bornerVue((pose * 1.03 - rond.semis) / 0.03, 0, 1);
      if (venue <= 0) continue;
      const x = rond.x + rond.ox;
      const y = rond.y + rond.oy;
      // Retournement : chacun à son moment, le blanc s'étend autour et le point devient noir
      const t = douceurVue((retour - rond.semis * (1 - RETOURNEMENT_DUREE)) / RETOURNEMENT_DUREE);
      if (t > 0) {
        const r = RAYON_TROU + (plein - RAYON_TROU) * t;
        trous.moveTo(x + r, y);
        trous.arc(x, y, r, 0, Math.PI * 2);
        if (rond.affiche) {
          pointsGrille.moveTo(x + RAYON_TROU + 0.5, y);
          pointsGrille.arc(x, y, RAYON_TROU + 0.5, 0, Math.PI * 2);
        }
      }
      if (t < 1) {
        const r = RAYON_TROU * douceurVue(venue);
        const niveau = Math.round((1 - t) * NIVEAUX);
        blancs[niveau].moveTo(x + r, y);
        blancs[niveau].arc(x, y, r, 0, Math.PI * 2);
      }
    }
    // Le blanc s'étend autour de chaque point retourné…
    crayonVideo.fillStyle = "#fff";
    crayonVideo.fill(trous);
    // … et le point de la grille (même couleur, même place que dans bassin.js) apparaît au milieu
    crayonVideo.fillStyle = window.COULEUR_GRILLE || "#222";
    crayonVideo.fill(pointsGrille);
    crayonVideo.fillStyle = "#fff";
    blancs.forEach((chemin, niveau) => {
      if (!niveau) return;
      crayonVideo.globalAlpha = niveau / NIVEAUX;
      crayonVideo.fill(chemin);
    });
    crayonVideo.globalAlpha = 1;
  }

  // Gouttes : les points de la grille touchés par l'onde apparaissent en vert (calculés dans bassin.js)
  const vertes = window.POINTS_ONDE || [];
  if (vertes.length) {
    crayonVideo.beginPath();
    for (const p of vertes) {
      const x = p.x + p.ox;
      const y = p.y + p.oy;
      crayonVideo.moveTo(x + RAYON_TROU, y);
      crayonVideo.arc(x, y, RAYON_TROU, 0, Math.PI * 2);
    }
    crayonVideo.fillStyle = VERT_ONDE;
    crayonVideo.fill();
  }
}

function dessinerVue(maintenant) {
  // Rien à dessiner quand l'intro n'est plus à l'écran
  if (introJumelles.getBoundingClientRect().bottom <= 0) {
    if (VIDEO_ETANG && !VIDEO_ETANG.paused) VIDEO_ETANG.pause();
    requestAnimationFrame(dessinerVue);
    return;
  }

  const etat = window.INTRO_STATE;
  const p = etat.progress || 0;
  dessinerVideo(etat.prelude ?? 1);
  const apparition = douceurVue((p - VILLE_APPARAIT[0]) / (VILLE_APPARAIT[1] - VILLE_APPARAIT[0]));
  const bascule = douceurVue((p - VILLE_VERS_ETANG[0]) / (VILLE_VERS_ETANG[1] - VILLE_VERS_ETANG[0]));
  const extinction = douceurVue((p - DISPARITION[0]) / (DISPARITION[1] - DISPARITION[0]));
  const temps = maintenant / 1000;

  crayon.clearRect(0, 0, largeurVue, hauteurVue);

  if (vueActive && points.length && apparition > 0 && extinction < 1) {
    const forme = formeJumelles();
    const zones = zonesTexte();
    const cheminVille = new Path2D();
    const cheminEtang = new Path2D();
    let etangVisible = false;

    for (const pt of points) {
      // Apparition au début : les points s'allument progressivement (par rang)
      if (pt.alea > apparition) continue;
      // Vers le tuto : les points s'éteignent un à un, dans un ordre aléatoire
      if (pt.fin < extinction) continue;
      if (!dansJumelles(pt, forme)) continue;
      if (presDuTexte(pt, zones)) continue;
      if (!mouvementReduit && !allume(pt, temps)) continue;

      const estEtang = pt.rang < bascule;
      const r = estEtang ? pt.rEtang : pt.rVille;
      if (r < 0.35) continue;

      const chemin = estEtang ? cheminEtang : cheminVille;
      chemin.moveTo(pt.x + r, pt.y);
      chemin.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      if (estEtang) etangVisible = true;
    }

    crayon.fillStyle = COULEUR_VILLE;
    crayon.fill(cheminVille);

    // Étang : on remplit la forme des points, puis on y « coule » la grille de couleurs
    if (etangVisible) {
      crayonEtang.globalCompositeOperation = "source-over";
      crayonEtang.clearRect(0, 0, largeurVue, hauteurVue);
      crayonEtang.fillStyle = "#000";
      crayonEtang.fill(cheminEtang);
      crayonEtang.globalCompositeOperation = "source-in";
      crayonEtang.imageSmoothingEnabled = false;
      // Le pixel k couvre [k·pas/2 − pas/4, k·pas/2 + pas/4] : centré sur son point
      const pasY = PAS_IMAGE * 0.866;
      crayonEtang.drawImage(
        grilleCouleurs,
        -PAS_IMAGE / 4,
        -pasY / 2,
        (grilleCouleurs.width * PAS_IMAGE) / 2,
        grilleCouleurs.height * pasY,
      );
      crayonEtang.globalCompositeOperation = "source-over";
      crayon.drawImage(calqueEtang, 0, 0, largeurVue, hauteurVue);
    }
  }

  requestAnimationFrame(dessinerVue);
}

Promise.all([chargerImage(IMAGE_VILLE), chargerImage(IMAGE_ETANG)])
  .then(([ville, etang]) => {
    imageVille = ville;
    imageEtang = etang;
    construirePoints();
  })
  .catch((e) => console.warn("jumelles.js : image introuvable.", e));

window.addEventListener("resize", redimensionnerVue);
redimensionnerVue();
requestAnimationFrame(dessinerVue);
