// Construit le tuto et la FAQ, gère la navigation et le choix de langue.
// Les textes viennent de i18n.js (TRADUCTIONS), les images du tuto de images.js (ETAPES).

const listeFaq = document.getElementById("faq-liste");

// --- Tuto en stop-motion
// Deux tutos au choix : l'étang naturel (9 étapes) et le poubellarium (5 étapes).
// Position des annotations sur chaque photo, en % de l'image (photos en 3:4).
// a = point posé sur l'objet, l = bout du trait, où s'affiche le texte (centré).
// Les textes des annotations sont dans i18n.js (etapes[i].notes / etapesPoubelle[i].notes).
const ANNOTATIONS_ETANG = [
  [
    { a: [72, 44], l: [86, 33] }, // veste imperméable
    { a: [48, 80], l: [80, 76] }, // habits qui peuvent se salir
  ],
  [
    { a: [30, 56], l: [14, 40] }, // pelle
    { a: [8, 90], l: [16, 68] }, // profondeur
  ],
  [
    { a: [10, 66], l: [12, 88] }, // brouette
    { a: [60, 52], l: [18, 8] }, // terre à réutiliser
  ],
  [
    { a: [18, 30], l: [15, 8] }, // grillage
    { a: [40, 78], l: [16, 58] }, // au fond du trou
  ],
  [
    { a: [40, 75], l: [20, 30] }, // membrane géotextile
    { a: [62, 70], l: [88, 5] }, // protège des cailloux
  ],
  [
    { a: [45, 55], l: [22, 30] }, // bâche
    { a: [70, 22], l: [86, 8] }, // gants
    { a: [12, 72], l: [13, 54] }, // marge
  ],
  [
    { a: [16, 32], l: [13, 12] }, // eau de pluie
    { a: [12.5, 54.5], l: [13, 70] }, // remplir lentement (bout du bec)
  ],
  [
    { a: [55, 45], l: [80, 25] }, // plantes aquatiques
    { a: [62, 88], l: [86, 48] }, // bassin rempli
  ],
  [
    { a: [22, 80], l: [16, 60] }, // la vie s'installe
    { a: [70, 30], l: [86, 14] }, // patience
  ],
];

const ANNOTATIONS_POUBELLE = [
  [
    { a: [84, 47], l: [80, 28] }, // veste imperméable
    { a: [50, 93], l: [76, 88] }, // habits qui peuvent se salir
  ],
  [
    { a: [40, 40], l: [16, 16] }, // poubelle étanche
    { a: [68, 55], l: [82, 72] }, // sans trou
  ],
  [
    { a: [80, 55], l: [80, 80] }, // remplir doucement
    { a: [70, 18], l: [84, 6] }, // eau de pluie
  ],
  [
    { a: [16, 50], l: [12, 76] }, // plantes aquatiques
    { a: [58, 96], l: [32, 90] }, // plantes indigènes
  ],
  [
    { a: [55, 35], l: [86, 24] }, // patience
    { a: [62, 80], l: [16, 72] }, // on laisse faire
  ],
];

// Photos du poubellarium (pas d'archives propres : les grenouilles reprennent celles d'images.js)
const ETAPES_POUBELLE = [0, 1, 2, 3, 4].map((n) => ({
  numero: n,
  tuto: `Image_Tuto_Poubellarium/étape_${n}.jpg`,
}));

const TUTOS = {
  etang: { etapes: ETAPES, textes: "etapes", annotations: ANNOTATIONS_ETANG },
  poubelle: { etapes: ETAPES_POUBELLE, textes: "etapesPoubelle", annotations: ANNOTATIONS_POUBELLE },
};

const scene = document.getElementById("tuto-scene");
const cadreImage = document.getElementById("tuto-image");
const textesTuto = document.getElementById("tuto-textes");

const NS = "http://www.w3.org/2000/svg";
let cartesEtapes = [];
let tutoCourant = null;
let etapeActive = null;

const ANNOTATIONS_VISIBLES = false;

// Photo + annotations d'une étape
function photoEtape(tuto, i) {
  // Annotations (traits + noms des objets) désactivées : remettre ANNOTATIONS_VISIBLES = true pour les retrouver
  return { src: versionPhoto(tuto.etapes[i].tuto), annotations: ANNOTATIONS_VISIBLES ? tuto.annotations[i] || [] : [] };
}

// Sur téléphone : photos plus légères (dossier tel/, 900 × 1200 au lieu de 1500 × 2000).
// Elles se décodent beaucoup plus vite : l'arrivée de chaque photo reste fluide.
function versionPhoto(src) {
  if (!window.matchMedia("(max-width: 760px)").matches) return src;
  const i = src.lastIndexOf("/");
  return `${src.slice(0, i)}/tel${src.slice(i)}`;
}

// Décode à l'avance la photo de l'étape suivante (sinon, sur téléphone, elle peut
// arriver sans son animation, le temps que l'image soit prête)
function preparerCarte(k) {
  const img = cartesEtapes[k]?.carte.querySelector("img");
  if (img && img.decode) img.decode().catch(() => {});
}

// Chaque étape arrive de l'extérieur de l'écran et se pose exactement sur la précédente.
function placerSurPile(el, k) {
  el.style.zIndex = k + 2;
}

// Dessin du but, montré à la fin du tuto (après la dernière étape)
const DESSIN_BUT = "Image_Fin/etang_final.png";

function construireTuto(cle) {
  const tuto = TUTOS[cle];
  tutoCourant = tuto;
  cadreImage.innerHTML = "";
  textesTuto.innerHTML = "";
  cartesEtapes = [];
  etapeActive = null;
  window.TUTO_NB = tuto.etapes.length;
  // Une hauteur d'écran par étape, plus une pour le but (le dessin) à la fin
  scene.style.height = `${100 + (tuto.etapes.length + 1) * 90}vh`;


  tuto.etapes.forEach((etape, i) => {
    // Carte = photo + annotations (elles bougent ensemble)
    const carte = document.createElement("div");
    carte.className = "tuto-carte";
    placerSurPile(carte, i);
    const img = document.createElement("img");
    img.className = "tuto-photo";
    const photo = photoEtape(tuto, i);
    img.src = encodeURI(photo.src);
    img.alt = "";
    img.decoding = "async";
    // Cadre = photo entière (les annotations sont en % de ce cadre)
    const cadre = document.createElement("div");
    cadre.className = "tuto-cadre";
    cadre.appendChild(img);
    carte.appendChild(cadre);

    // Annotations : traits en SVG + points + textes en HTML
    const calque = document.createElement("div");
    calque.className = "tuto-notes";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    calque.appendChild(svg);

    photo.annotations.forEach((note, rang) => {
      const n = note.n ?? rang;
      const [ax, ay] = note.a;
      const [lx, ly] = note.l;
      // Les annotations arrivent une fois l'image posée (~1,6 s)
      const trait = document.createElementNS(NS, "line");
      trait.setAttribute("x1", ax);
      trait.setAttribute("y1", ay);
      trait.setAttribute("x2", lx);
      trait.setAttribute("y2", ly);
      trait.setAttribute("pathLength", "1");
      trait.style.transitionDelay = `${1.7 + rang * 0.2}s`;
      svg.appendChild(trait);

      const point = document.createElement("span");
      point.className = "note-point";
      point.style.left = `${ax}%`;
      point.style.top = `${ay}%`;
      point.style.transitionDelay = `${1.6 + rang * 0.2}s`;

      const texte = document.createElement("span");
      // Texte au-dessus du bout du trait s'il monte, en dessous s'il descend
      texte.className = `note-texte ${ly < ay ? "dessus" : "dessous"}`;
      texte.style.left = `${lx}%`;
      texte.style.top = `${ly}%`;
      texte.style.transitionDelay = `${1.9 + rang * 0.2}s`;
      texte.dataset.i18n = `${tuto.textes}.${i}.notes.${n}`;

      calque.append(point, texte);
    });
    cadre.appendChild(calque);
    cadreImage.appendChild(carte);
    cartesEtapes.push({ carte, calque });

    // Texte de l'étape (empilé lui aussi)
    const bloc = document.createElement("div");
    bloc.className = "tuto-texte";
    placerSurPile(bloc, i);
    bloc.innerHTML = `
      <h3 class="tuto-tete"><span class="tuto-numero">${String(etape.numero ?? i).padStart(2, "0")}</span><span class="tuto-titre" data-i18n="${tuto.textes}.${i}.titre"></span></h3>
      <p class="tuto-corps" data-i18n="${tuto.textes}.${i}.texte"></p>`;
    textesTuto.appendChild(bloc);
  });

  // Tout en haut de la pile, après la dernière étape : le but, le dessin scientifique de l'étang dans son paysage
  const carteBut = document.createElement("div");
  carteBut.className = "tuto-carte tuto-but";
  placerSurPile(carteBut, tuto.etapes.length);
  carteBut.innerHTML = `<div class="tuto-cadre"><img class="tuto-photo" src="${DESSIN_BUT}" alt="" decoding="async" /></div>`;
  const calqueBut = document.createElement("div");
  cadreImage.appendChild(carteBut);
  cartesEtapes.push({ carte: carteBut, calque: calqueBut });
  const blocBut = document.createElement("div");
  blocBut.className = "tuto-texte";
  placerSurPile(blocBut, tuto.etapes.length);
  blocBut.innerHTML = `
      <h3 class="tuto-tete"><span class="tuto-numero"></span><span class="tuto-titre" data-i18n="tuto.but"></span></h3>
      <p class="tuto-corps" data-i18n="tuto.butTexte"></p>`;
  textesTuto.appendChild(blocBut);
}

// s = moment de la scène : -1 = rien (scène pas encore arrivée), 0 = étape 00, 1 = étape 01…,
// n = le but (dessin), après la dernière étape
function afficherEtape(s) {
  if (s === etapeActive) return;
  etapeActive = s;
  const n = tutoCourant.etapes.length;
  const i = Math.min(s, n - 1);
  // Partagé avec archives.js (grenouilles) et bassin.js (têtards) : pendant le but, comme la dernière étape
  window.ETAPE_TUTO = i;
  window.TUTO_AVANCE = n > 1 ? Math.max(0, i) / (n - 1) : 1;
  window.dispatchEvent(new CustomEvent("etape-tuto", { detail: i }));
  // Le cadre du texte (fond blanc, filet) apparaît avec la 1re étape
  scene.classList.toggle("en-cours", s >= 0);
  // posee = sur la pile (passées + actuelle) ; active = celle du dessus
  // (le but est la dernière carte : la carte k correspond au moment k)
  preparerCarte(s + 1);
  preparerCarte(s + 2);
  cartesEtapes.forEach(({ carte, calque }, k) => {
    carte.classList.toggle("posee", k <= s);
    calque.classList.toggle("active", k === s);
  });
  [...textesTuto.children].forEach((bloc, k) => {
    bloc.classList.toggle("posee", k <= s);
    bloc.classList.toggle("active", k === s);
  });
}

// Avancement dans la scène : 0 quand elle arrive en haut, 1 quand on la quitte
function avancementScene() {
  const r = scene.getBoundingClientRect();
  const course = scene.offsetHeight - window.innerHeight;
  return Math.min(1, Math.max(0, -r.top / course));
}

// Aucune étape tant que la scène n'est pas arrivée en haut de l'écran :
// la 1re photo arrive alors de l'extérieur, comme les suivantes.
// En sortant du tuto vers la FAQ, la photo et le texte s'effacent : plus aucun bout de photo
// ne dépasse en haut de l'écran pendant qu'on lit la FAQ.
const stickyTuto = scene.querySelector(".tuto-sticky");
function fonduSortieTuto() {
  const bas = scene.getBoundingClientRect().bottom;
  const h = window.innerHeight;
  const o = Math.min(1, Math.max(0, (bas - h * 0.2) / (h * 0.6)));
  stickyTuto.style.opacity = o >= 1 ? "" : o.toFixed(3);
}

function majTuto() {
  fonduSortieTuto();
  const n = tutoCourant.etapes.length;
  if (scene.getBoundingClientRect().top > window.innerHeight * 0.1) {
    afficherEtape(-1);
    return;
  }
  // n étapes + le but à la fin
  afficherEtape(Math.min(n, Math.floor(avancementScene() * (n + 1))));
}

// --- Choix du tuto (mémorisé)
const boutonsTuto = [...document.querySelectorAll("[data-tuto]")];
let choixTuto = "etang";
try {
  if (TUTOS[localStorage.getItem("tuto")]) choixTuto = localStorage.getItem("tuto");
} catch (e) {}

function choisirTuto(cle, depuisClic) {
  choixTuto = cle;
  boutonsTuto.forEach((b) => {
    const actif = b.dataset.tuto === cle;
    b.classList.toggle("actif", actif);
    b.setAttribute("aria-pressed", actif);
  });
  construireTuto(cle);
  if (depuisClic) {
    try {
      localStorage.setItem("tuto", cle);
    } catch (e) {}
    changerLangue(langueActive);
    // Si on était déjà dans les étapes, on revient à la première
    const haut = scene.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > haut) window.scrollTo({ top: haut, behavior: "auto" });
  }
  majTuto();
}

boutonsTuto.forEach((b) => b.addEventListener("click", () => choisirTuto(b.dataset.tuto, true)));

choisirTuto(choixTuto, false);

window.addEventListener("scroll", majTuto, { passive: true });
window.addEventListener("resize", majTuto);

// --- FAQ : questions dépliables (<details>), même nombre dans chaque langue
TRADUCTIONS[LANGUE_PAR_DEFAUT].faq.forEach((_, i) => {
  const details = document.createElement("details");
  details.className = "faq-item";
  details.innerHTML = `
    <summary data-i18n="faq.${i}.q"></summary>
    <p data-i18n="faq.${i}.r"></p>`;
  listeFaq.appendChild(details);
});

// --- Option à tester : photo du tuto sur toute la moitié gauche (mémorisée)
const sectionTuto = document.getElementById("tuto");
const boutonMoitie = document.querySelector(".option-moitie");
let moitie = true;
try {
  moitie = localStorage.getItem("tutoMoitie") !== "non";
} catch (e) {}
function majMoitie() {
  sectionTuto.classList.toggle("image-moitie", moitie);
  boutonMoitie.classList.toggle("actif", moitie);
  boutonMoitie.setAttribute("aria-pressed", moitie);
}
boutonMoitie.addEventListener("click", () => {
  moitie = !moitie;
  majMoitie();
  try {
    localStorage.setItem("tutoMoitie", moitie ? "oui" : "non");
  } catch (e) {}
});
majMoitie();

// --- Langues
document.querySelectorAll("[data-langue]").forEach((bouton) => {
  bouton.addEventListener("click", () => {
    changerLangue(bouton.dataset.langue);
    surligner(sectionActive);
  });
});
changerLangue(langueDeDepart());

// --- Navigation : la section au milieu de l'écran est surlignée
const liensNav = [...document.querySelectorAll(".nav-sections a")];

const nav = document.querySelector(".nav");
const boutonNav = nav.querySelector(".nav-bouton");
let sectionActive = "intro";

function surligner(id) {
  sectionActive = id;
  liensNav.forEach((lien) => lien.classList.toggle("actif", lien.dataset.section === id));
}

function ouvrirNav(ouvert) {
  nav.classList.toggle("ouvert", ouvert);
  boutonNav.setAttribute("aria-expanded", ouvert);
}

boutonNav.addEventListener("click", () => ouvrirNav(!nav.classList.contains("ouvert")));
// Se referme en cliquant ailleurs ou avec Échap
document.addEventListener("click", (e) => {
  if (!nav.contains(e.target)) ouvrirNav(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") ouvrirNav(false);
});

const observateurSections = new IntersectionObserver(
  (entrees) => {
    entrees.forEach((entree) => {
      if (entree.isIntersecting) surligner(entree.target.id);
    });
  },
  { rootMargin: "-50% 0px -50% 0px" },
);

["intro", "tuto", "faq"].forEach((id) => observateurSections.observe(document.getElementById(id)));
surligner("intro");

liensNav.forEach((lien) => {
  lien.addEventListener("click", (e) => {
    e.preventDefault();
    ouvrirNav(false);
    const cible = document.getElementById(lien.dataset.section);
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: cible.offsetTop, behavior: reduit ? "auto" : "smooth" });
  });
});

// --- Téléphone : la photo reste entière (3:4, jamais rognée), avec la même marge blanche
// tout autour. Elle ne rétrécit que si l'écran est trop court pour laisser au moins
// PLACE_GRENOUILLES px aux têtards et aux grenouilles en bas.
const PLACE_GRENOUILLES = 80;
const TELEPHONE_TUTO = window.matchMedia("(max-width: 760px)");
const infoTuto = scene.querySelector(".tuto-info");
function taillePhotoTelephone() {
  if (!TELEPHONE_TUTO.matches) {
    scene.style.removeProperty("--l-photo-tel");
    return;
  }
  const l = window.innerWidth;
  const h = stickyTuto.clientHeight || window.innerHeight;
  // marge blanche autour de la photo + les deux filets
  const marge = parseFloat(getComputedStyle(cadreImage).getPropertyValue("--marge-photo-tel")) * 16 || 18;
  const libre = h - infoTuto.offsetHeight - PLACE_GRENOUILLES - 2 * marge - 2;
  const largeur = Math.max(l * 0.5, Math.min(l - 2 * marge, (libre * 3) / 4));
  scene.style.setProperty("--l-photo-tel", `${Math.floor(largeur)}px`);
}
if ("ResizeObserver" in window) new ResizeObserver(taillePhotoTelephone).observe(infoTuto);
window.addEventListener("resize", taillePhotoTelephone);
TELEPHONE_TUTO.addEventListener("change", taillePhotoTelephone);
taillePhotoTelephone();
