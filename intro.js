const intro = document.getElementById("intro");
const sticky = intro.querySelector(".intro-sticky");
// Les textes du prélude (vidéo de l'étang) sont gérés à part
const textesPrelude = [...intro.querySelectorAll(".intro-prelude")];
const texts = [...intro.querySelectorAll(".intro-text:not(.intro-prelude)")];
const navPrelude = document.querySelector(".nav");
const gooBlur = document.querySelector("#goo feGaussianBlur");

// Fin de chaque phase de texte (progression globale du scroll, 0 → 1)
// 0 intro · 1 étangs disparus · 2 sols imperméabilisés · 3 amphibiens · 4 permission · 5 question
// Après chaque compteur, ~0.1 de scroll où le chiffre final reste figé (la pause).
const PHASE_ENDS = [0.07, 0.27, 0.42, 0.57, 0.65, 1];

// Compteurs des données (voir data-valeur / data-debut / data-fin dans index.html)
const compteurs = [...intro.querySelectorAll(".compteur")];
// Le compteur des étangs disparus pilote aussi l'extinction des points (bassin.js)
const compteurPerte = compteurs[0];

// Fin : très proches sans se toucher (50 % = tangents)
const OVERLAP_END = 51.5;

// Les jumelles restent collées pendant les données, puis se séparent : séparées vers 0.68
const SEPARATION_FINIE = 0.76;

// Après l'éveil des têtards (bassin.js : SEUIL_VIE), la phrase de passage vers le tuto remplace le slogan.
const PASSAGE = 0.93;

// ---- Prélude : avant « Les villes s'étendent », l'étang filmé dans un seul cercle au centre.
// Il a sa propre longueur de scroll (en plus des 650 vh d'origine, voir .intro dans style.css) :
// pendant le prélude la progression de l'intro reste à 0, ensuite tout se déroule comme avant.
const COURSE_INTRO = 650; // vh
const COURSE_PRELUDE = 420; // vh
// Moments du prélude (0 → 1) :
// textes blancs l'un après l'autre (fin de chacun)
const PRELUDE_TEXTES = [0.12, 0.27, 0.42, 0.56, 0.7];
// « Les villes s'étendent… » s'écrit en noir dans le blanc laissé par la vidéo
const PRELUDE_VILLES = 0.84;
// le cercle s'ouvre en jumelles
const PRELUDE_JUMELLES = [0.84, 1];
// Taille du cercle de la vidéo (part du plus petit côté de l'écran)
const TAILLE_CERCLE = 0.9;

// Lu par bassin.js / jumelles.js (prelude : 0 → 1, puis reste à 1)
window.INTRO_STATE = { progress: 0, prelude: 0, perte: 0, diameter: 0, overlap: 0, width: 0, height: 0 };

let overlapStart = 22;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function douceur(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

// Avance d'un compteur (0 → 1) selon sa fenêtre de scroll
function avanceCompteur(el, progress) {
  const debut = Number(el.dataset.debut);
  const fin = Number(el.dataset.fin);
  return douceur((progress - debut) / (fin - debut));
}

function majCompteurs(progress) {
  for (const el of compteurs) {
    const avance = avanceCompteur(el, progress);
    el.textContent = Math.round(Number(el.dataset.valeur) * avance);
    // Chiffre final atteint : le bloc « se pose » (voir .atteint dans style.css)
    el.closest(".intro-data")?.classList.toggle("atteint", avance >= 1);
  }
}

/** Courbe douce : reste collé plus longtemps, puis s'étire et se détache */
function easeSeparate(t) {
  const x = clamp(t, 0, 1);
  // Plus de temps dans la zone « col liquide »
  return x * x * x * (2.5 - 1.5 * x);
}

function computeOverlapStart(W, H) {
  const ideal = (W / H - 1) / 2;
  return clamp(ideal, 0.18, 0.34) * 100;
}

function diameterForOverlap(W, H, overlapPercent) {
  const o = overlapPercent / 100;
  return Math.min(H, W / (1 + 2 * o));
}

// Milieu vertical de la partie VISIBLE de l'écran (sur téléphone, sans les barres du navigateur).
// Les calques font toute la hauteur (100lvh) pour ne jamais laisser de vide, mais les jumelles
// se centrent sur ce qu'on voit vraiment. Partagé avec bassin.js et jumelles.js.
function centreY(hauteurCalque) {
  return Math.min(hauteurCalque, window.innerHeight || hauteurCalque) / 2;
}

// Pendant la vidéo, le fond de la page (visible derrière les barres du navigateur du téléphone)
// devient sombre comme la vidéo, au lieu de bandes blanches
const metaTheme = document.querySelector('meta[name="theme-color"]');
let fondSombre = null;
function majFondNavigateur(sombre) {
  if (sombre === fondSombre) return;
  fondSombre = sombre;
  document.documentElement.classList.toggle("fond-video", sombre);
  metaTheme?.setAttribute("content", sombre ? "#2b3340" : "#ffffff");
}

// Taille de l'écran pour les jumelles : celle de la zone collante (100lvh), qui ne change pas
// quand la barre du navigateur du téléphone apparaît ou disparaît en scrollant
function tailleEcran() {
  return { W: sticky.clientWidth || window.innerWidth, H: sticky.clientHeight || window.innerHeight };
}

function layoutSpheres() {
  const { W, H } = tailleEcran();
  overlapStart = computeOverlapStart(W, H);
  const d = diameterForOverlap(W, H, overlapStart);
  sticky.style.setProperty("--sphere", `${d}px`);
  sticky.style.setProperty("--overlap", `${overlapStart}%`);
}

// Renvoie { prelude, progress } : d'abord le prélude, puis la progression habituelle de l'intro
function scrollProgress() {
  const total = intro.offsetHeight - window.innerHeight;
  if (total <= 0) return { prelude: 1, progress: 0 };
  const brut = clamp(-intro.getBoundingClientRect().top / total, 0, 1);
  const partPrelude = COURSE_PRELUDE / (COURSE_PRELUDE + COURSE_INTRO);
  if (brut < partPrelude) return { prelude: brut / partPrelude, progress: 0 };
  return { prelude: 1, progress: (brut - partPrelude) / (1 - partPrelude) };
}

function activePhase(progress) {
  let phase = 0;
  while (phase < PHASE_ENDS.length - 1 && progress > PHASE_ENDS[phase])
    phase += 1;
  return phase;
}

function updateBridge(diameter, overlapPercent, progress) {
  const spheres = sticky.querySelector(".spheres");
  const o = overlapPercent / 100;
  // Distance entre les bords intérieurs (négatif = encore chevauchés)
  const gap = diameter * (2 * o - 1);

  // Le lien liquide se coupe AVANT la fin : ensuite = deux cercles distincts
  const enter = clamp((gap + diameter * 0.16) / (diameter * 0.16), 0, 1);
  const exit = clamp(1 - gap / (diameter * 0.028), 0, 1);
  // Coupe nette avant l'écart final
  const cut = progress < 0.84 ? 1 : clamp(1 - (progress - 0.84) / 0.1, 0, 1);
  const strength = enter * exit * cut;

  const bridgeW =
    strength > 0 ? Math.max(diameter * 0.08, gap + diameter * 0.2) * enter : 0;
  const thin = clamp(gap / (diameter * 0.18), 0, 1);
  const bridgeH = strength > 0 ? diameter * (0.24 - 0.18 * thin) * strength : 0;

  sticky.style.setProperty("--bridge-w", `${bridgeW}px`);
  sticky.style.setProperty("--bridge-h", `${Math.max(0, bridgeH)}px`);
  sticky.style.setProperty("--bridge-opacity", `${strength}`);
  window.INTRO_STATE.bridgeW = bridgeW;
  window.INTRO_STATE.bridgeH = strength > 0.02 ? Math.max(0, bridgeH) : 0;

  if (gooBlur) {
    const blur =
      strength > 0.02
        ? 1.5 + strength * 8 + Math.sin(progress * Math.PI) * 2
        : 0;
    gooBlur.setAttribute("stdDeviation", blur.toFixed(2));
  }

  // À la fin : plus aucun filtre goo (sinon le flou recolle encore les cercles)
  if (spheres) {
    spheres.style.filter = strength > 0.02 ? "url(#goo)" : "none";
  }
}

function update() {
  const { prelude, progress } = scrollProgress();
  const { W, H } = tailleEcran();
  const t = easeSeparate(progress / SEPARATION_FINIE);

  let overlap = lerp(overlapStart, OVERLAP_END, t);
  let diameter = diameterForOverlap(W, H, overlap);
  if (prelude < 1) {
    // Un seul cercle (les deux cercles superposés), qui s'ouvre ensuite en jumelles
    const ouverture = douceur((prelude - PRELUDE_JUMELLES[0]) / (PRELUDE_JUMELLES[1] - PRELUDE_JUMELLES[0]));
    overlap = lerp(0, overlapStart, ouverture);
    diameter = lerp(Math.min(W, H) * TAILLE_CERCLE, diameterForOverlap(W, H, overlapStart), ouverture);
  }

  sticky.style.setProperty("--sphere", `${diameter}px`);
  sticky.style.setProperty("--overlap", `${overlap}%`);
  updateBridge(diameter, overlap, t);

  // Le dernier texte apparaît pile quand les deux cercles ne se touchent plus.
  const separes = 2 * overlap - 100 > 0 && window.INTRO_STATE.bridgeH === 0;
  // Ordre des textes : …phrases/données, slogan (avant-dernier), passage (dernier)
  let phase;
  if (prelude < 1) phase = prelude >= PRELUDE_VILLES ? 0 : -1;
  else if (progress >= PASSAGE) phase = texts.length - 1;
  else if (separes) phase = texts.length - 2;
  else phase = Math.min(activePhase(progress), texts.length - 3);
  texts.forEach((el, i) => el.classList.toggle("is-active", i === phase));
  const textePrelude = prelude < 1 ? PRELUDE_TEXTES.findIndex((fin) => prelude < fin) : -1;
  textesPrelude.forEach((el, i) => el.classList.toggle("is-active", i === textePrelude));
  // Pas de « + » pendant la vidéo : il revient quand le blanc a remplacé la vidéo
  navPrelude?.classList.toggle("cache-prelude", prelude < PRELUDE_VILLES && !navPrelude.classList.contains("ouvert"));
  majFondNavigateur(prelude < 0.88);
  majCompteurs(progress);

  Object.assign(window.INTRO_STATE, {
    progress,
    prelude,
    perte: compteurPerte ? avanceCompteur(compteurPerte, progress) : 1,
    diameter,
    overlap: overlap / 100,
    width: W,
    height: H,
  });
}

let rafId = 0;

function onScroll() {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = 0;
    update();
  });
}

let tailleConnue = "";
function onResize() {
  // La barre du navigateur qui bouge ne change pas la zone collante : rien à refaire
  const { W, H } = tailleEcran();
  if (`${W}x${H}` === tailleConnue) return;
  tailleConnue = `${W}x${H}`;
  layoutSpheres();
  update();
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  layoutSpheres();
  const W = window.innerWidth;
  const H = window.innerHeight;
  sticky.style.setProperty(
    "--sphere",
    `${diameterForOverlap(W, H, OVERLAP_END)}px`,
  );
  sticky.style.setProperty("--overlap", `${OVERLAP_END}%`);
  sticky.style.setProperty("--bridge-opacity", "0");
  document.querySelector(".spheres")?.style.setProperty("filter", "none");
  texts.forEach((el) => el.classList.add("is-active"));
  majCompteurs(1);
  Object.assign(window.INTRO_STATE, {
    perte: 1,
    diameter: diameterForOverlap(W, H, OVERLAP_END),
    overlap: OVERLAP_END / 100,
    width: W,
    height: H,
  });
} else {
  layoutSpheres();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  update();
}
