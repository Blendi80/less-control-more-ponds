// Archives portées par des grenouilles (deux ronds verts collés) qui sautent dans la partie tuto,
// en laissant une petite traînée de points derrière elles.
//  - plus on avance dans le tuto, plus il y a de grenouilles (et moins de têtards, voir bassin.js) :
//    suivre le tuto, c'est contribuer à l'éclosion des grenouilles
//  - à chaque étape, les grenouilles portent les photos d'archive de cette étape (images.js)
//  - elles n'ont pas peur de la souris et ne sautent pas tant qu'on les survole
//  - survol (ou focus clavier) : petit aperçu de la photo ; clic (ou Entrée) : photo en grand + fiche
//  - elles évitent la photo et le texte du tuto (et s'en écartent si le scroll les met dessus)
//
// ⚠ Les fiches sont INVENTÉES (exemple) en attendant les vraies archives de KARCH-GE.
// Pour mettre les vraies infos : remplacer le tableau FICHES ci-dessous.

// Nombre de grenouilles à la 1re étape et à la dernière (réparties entre les deux)
const GRENOUILLES_DEPART = 2;
const GRENOUILLES_FIN = 12;
// Sections où les grenouilles apparaissent
const SECTIONS_GRENOUILLES = ["tuto"];
// Pause entre deux sauts (secondes) et durée d'un saut (ms)
const PAUSE_MIN = 4;
const PAUSE_MAX = 8;
const DUREE_SAUT = 900;
// Longueur et hauteur d'un saut (px)
const SAUT_MIN = 90;
const SAUT_MAX = 240;
// Hauteur de la courbe du saut (px) : petite, pour un saut en arc doux
const HAUTEUR_SAUT = 28;
// Distance gardée avec la photo, le texte et la nav
const ECART_BLOCS = 24;
// Sur téléphone : moins de grenouilles, plus petites, et elles se glissent dans les marges
const TELEPHONE = window.matchMedia("(max-width: 760px)");
const GRENOUILLES_FIN_TELEPHONE = 6;
function ecartBlocs() {
  return TELEPHONE.matches ? 6 : ECART_BLOCS;
}
function bordEcran() {
  return TELEPHONE.matches ? 4 : 10;
}
// Traînée pendant le saut : un petit point toutes les N ms, qui s'efface
const INTERVALLE_TRAINEE = 28;

// Fiches d'exemple (inventées). especes = clés de TRADUCTIONS[langue].especes (i18n.js)
const FICHES = [
  { lieu: "Meyrin (GE)", annee: 2017, surface: 12, profondeur: 90, especes: ["tritonAlpestre", "grenouilleRousse"] },
  { lieu: "Bernex (GE)", annee: 2018, surface: 8, profondeur: 80, especes: ["crapaudCommun", "libellule"] },
  { lieu: "Jussy (GE)", annee: 2016, surface: 25, profondeur: 120, especes: ["sonneur", "tritonAlpestre", "libellule"] },
  { lieu: "Satigny (GE)", annee: 2019, surface: 6, profondeur: 70, especes: ["grenouilleRousse"] },
  { lieu: "Veyrier (GE)", annee: 2020, surface: 15, profondeur: 100, especes: ["alyte", "crapaudCommun"] },
  { lieu: "Plan-les-Ouates (GE)", annee: 2021, surface: 10, profondeur: 85, especes: ["grenouilleVerte", "libellule"] },
  { lieu: "Collonge-Bellerive (GE)", annee: 2018, surface: 18, profondeur: 110, especes: ["tritonAlpestre", "grenouilleVerte"] },
  { lieu: "Onex (GE)", annee: 2022, surface: 5, profondeur: 60, especes: ["grenouilleRousse", "libellule"] },
  { lieu: "Dardagny (GE)", annee: 2017, surface: 20, profondeur: 120, especes: ["sonneur", "alyte"] },
  { lieu: "Troinex (GE)", annee: 2023, surface: 9, profondeur: 80, especes: ["crapaudCommun"] },
  { lieu: "Anières (GE)", annee: 2019, surface: 14, profondeur: 95, especes: ["tritonAlpestre", "libellule", "grenouilleRousse"] },
  { lieu: "Avully (GE)", annee: 2024, surface: 7, profondeur: 75, especes: ["grenouilleVerte"] },
  { lieu: "Chêne-Bourg (GE)", annee: 2020, surface: 11, profondeur: 90, especes: ["crapaudCommun", "grenouilleRousse"] },
  { lieu: "Cartigny (GE)", annee: 2016, surface: 22, profondeur: 115, especes: ["sonneur", "libellule"] },
];

const reduitArchives = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Grenouille : deux ronds verts collés
const DESSIN_GRENOUILLE = `
  <svg viewBox="0 0 32 16" aria-hidden="true">
    <circle cx="8" cy="8" r="8" />
    <circle cx="24" cy="8" r="8" />
  </svg>`;
// Taille d'une grenouille (doit correspondre à .grenouille dans style.css)
const TAILLE = { l: 32, h: 16 };
function majTaille() {
  TAILLE.l = TELEPHONE.matches ? 24 : 32;
  TAILLE.h = TELEPHONE.matches ? 12 : 16;
}
majTaille();

// --- Aperçu au survol
const apercu = document.createElement("div");
apercu.className = "archive-apercu";
apercu.setAttribute("aria-hidden", "true");
const apercuImage = document.createElement("img");
apercuImage.alt = "";
apercu.appendChild(apercuImage);
document.body.appendChild(apercu);

// --- Fiche en grand
const fiche = document.createElement("div");
fiche.className = "archive-fiche";
fiche.setAttribute("role", "dialog");
fiche.setAttribute("aria-modal", "true");
fiche.hidden = true;
fiche.innerHTML = `
  <div class="fiche-contenu">
    <figure class="fiche-image"><img alt="" /></figure>
    <div class="fiche-infos">
      <h3 class="fiche-lieu"></h3>
      <dl class="fiche-donnees"></dl>
    </div>
    <button type="button" class="fiche-fermer"></button>
  </div>`;
document.body.appendChild(fiche);

// --- Calque des grenouilles
const mare = document.createElement("div");
mare.className = "grenouilles";
document.body.appendChild(mare);

const grenouilles = [];
let etapeGrenouilles = -1;

// Photo + fiche portées par la grenouille n° k à l'étape e
function archivePour(e, k) {
  const liste = (ETAPES[e] && ETAPES[e].archive) || [];
  return {
    photo: liste.length ? liste[k % liste.length] : null,
    infos: FICHES[(e * 5 + k) % FICHES.length],
  };
}

function creerGrenouille() {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "grenouille";
  bouton.innerHTML = DESSIN_GRENOUILLE;
  mare.appendChild(bouton);
  const g = { bouton, k: grenouilles.length, x: 0, y: 0, prochainSaut: 0, enSaut: false, survolee: false };

  const entrer = () => {
    g.survolee = true;
    montrerApercu(g);
  };
  const sortir = () => {
    g.survolee = false;
    apercu.classList.remove("visible");
  };
  bouton.addEventListener("mouseenter", entrer);
  bouton.addEventListener("mouseleave", sortir);
  bouton.addEventListener("focus", entrer);
  bouton.addEventListener("blur", sortir);
  // Ordinateur (grande image) : la grenouille ouvre les archives sous le texte, sinon directement la fiche
  bouton.addEventListener("click", () => (carrouselPossible() ? ouvrirCarrousel(etapeGrenouilles, g.k) : ouvrirFiche(g)));
  grenouilles.push(g);
  return g;
}

function zonesInterdites() {
  // Téléphone : tout le bloc du texte (fond blanc compris) est interdit
  const texte = window.matchMedia("(max-width: 760px)").matches ? ".tuto-info" : ".tuto-textes";
  return [...document.querySelectorAll(`.tuto-image, .tuto-image-zone, ${texte}, .indice-grenouilles, .tuto-archives.ouvert .archive-carte, .tuto-archives.ouvert .archives-fleche, .tuto-archives.ouvert .archives-legende, .tuto-archives.ouvert .archives-fermer, .nav, .section-tete > *`)]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width && r.bottom > 0 && r.top < window.innerHeight);
}

function placeLibre(x, y, zones) {
  const bord = bordEcran();
  const ecart = ecartBlocs();
  if (x < bord || y < bord || x > window.innerWidth - TAILLE.l - bord || y > window.innerHeight - TAILLE.h - bord)
    return false;
  return zones.every(
    (r) =>
      x + TAILLE.l < r.left - ecart ||
      x > r.right + ecart ||
      y + TAILLE.h < r.top - ecart ||
      y > r.bottom + ecart,
  );
}

function poser(g, x, y) {
  g.x = x;
  g.y = y;
  g.bouton.style.transform = `translate(${x}px, ${y}px)`;
}

// Cherche un endroit libre : près de la grenouille (saut) ou n'importe où (placement)
function trouverPlace(g, pres) {
  const zones = zonesInterdites();
  for (let essai = 0; essai < 60; essai++) {
    let x;
    let y;
    if (pres && essai < 40) {
      const angle = Math.random() * Math.PI * 2;
      const d = SAUT_MIN + Math.random() * (SAUT_MAX - SAUT_MIN);
      x = g.x + Math.cos(angle) * d;
      y = g.y + Math.sin(angle) * d * 0.7;
    } else {
      x = Math.random() * window.innerWidth;
      y = Math.random() * window.innerHeight;
    }
    if (placeLibre(x, y, zones)) return { x, y };
  }
  return null;
}

// Le saut suit une courbe douce (arc de parabole) échantillonnée en plusieurs images clés
function sauter(g) {
  const cible = trouverPlace(g, true);
  if (!cible) return;
  g.enSaut = true;
  const depart = { x: g.x, y: g.y };
  const images = [];
  const ETAPES_SAUT = 24;
  // Petit appui avant de partir
  images.push({ transform: `translate(${depart.x}px, ${depart.y}px) scale(1.05, 0.92)`, offset: 0 });
  for (let n = 0; n <= ETAPES_SAUT; n++) {
    const u = n / ETAPES_SAUT;
    // vitesse : départ et arrivée en douceur
    const t = 0.5 - 0.5 * Math.cos(Math.PI * u);
    const x = depart.x + (cible.x - depart.x) * t;
    const y = depart.y + (cible.y - depart.y) * t - 4 * HAUTEUR_SAUT * t * (1 - t);
    images.push({ transform: `translate(${x}px, ${y}px)`, offset: 0.08 + u * 0.84 });
  }
  // Petit tassement à l'atterrissage
  images.push({ transform: `translate(${cible.x}px, ${cible.y}px) scale(1.05, 0.92)`, offset: 0.96 });
  images.push({ transform: `translate(${cible.x}px, ${cible.y}px)`, offset: 1 });
  const saut = g.bouton.animate(images, { duration: DUREE_SAUT, easing: "linear" });
  poser(g, cible.x, cible.y);
  laisserTrainee(g, saut);
  saut.onfinish = () => (g.enSaut = false);
}

// Petits points semés le long du saut, qui s'effacent
function laisserTrainee(g, saut) {
  let dernier = 0;
  function semer(t) {
    if (saut.playState === "finished" || !g.bouton.isConnected) return;
    if (t - dernier >= INTERVALLE_TRAINEE) {
      dernier = t;
      const r = g.bouton.getBoundingClientRect();
      semerPoint(r.left + r.width / 2, r.top + r.height / 2);
    }
    requestAnimationFrame(semer);
  }
  requestAnimationFrame(semer);
}

function semerPoint(x, y, dx = 0, dy = 0) {
  const point = document.createElement("span");
  point.className = "trainee";
  point.style.left = `${x}px`;
  point.style.top = `${y}px`;
  point.style.setProperty("--dx", `${dx}px`);
  point.style.setProperty("--dy", `${dy}px`);
  mare.appendChild(point);
  point.addEventListener("animationend", () => point.remove());
}

function programmer(g, maintenant) {
  g.prochainSaut = maintenant + (PAUSE_MIN + Math.random() * (PAUSE_MAX - PAUSE_MIN)) * 1000;
}

// Éclosion : la grenouille grandit d'un coup, avec une petite gerbe de points
function eclore(g) {
  const place = trouverPlace(g, false);
  if (place) poser(g, place.x, place.y);
  programmer(g, performance.now() + 600);
  if (reduitArchives || !presentes) return;
  g.bouton.animate(
    [
      { transform: `translate(${g.x}px, ${g.y}px) scale(0)`, opacity: 0 },
      { transform: `translate(${g.x}px, ${g.y}px) scale(1.25)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${g.x}px, ${g.y}px) scale(1)`, opacity: 1 },
    ],
    { duration: 600, easing: "cubic-bezier(0.2, 0, 0, 1)" },
  );
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * Math.PI * 2;
    semerPoint(g.x + TAILLE.l / 2, g.y + TAILLE.h / 2, Math.cos(a) * 22, Math.sin(a) * 16);
  }
}

function disparaitre(g) {
  const b = g.bouton;
  if (document.activeElement === b) b.blur();
  const fin = b.animate(
    [
      { transform: `translate(${g.x}px, ${g.y}px) scale(1)`, opacity: 1 },
      { transform: `translate(${g.x}px, ${g.y}px) scale(0)`, opacity: 0 },
    ],
    { duration: reduitArchives ? 0 : 350, easing: "ease-in" },
  );
  fin.onfinish = () => b.remove();
}

// Nombre de grenouilles et photos portées selon l'étape du tuto
function majGrenouilles(etape) {
  if (etape === etapeGrenouilles) return;
  etapeGrenouilles = etape;
  // Pas de grenouille avant la 1re étape (étape -1), puis elles éclosent étape par étape
  const nb = window.TUTO_NB || ETAPES.length;
  const avance = nb > 1 ? etape / (nb - 1) : 1;
  const fin = TELEPHONE.matches ? GRENOUILLES_FIN_TELEPHONE : GRENOUILLES_FIN;
  const voulu = etape < 0 ? 0 : Math.round(GRENOUILLES_DEPART + (fin - GRENOUILLES_DEPART) * avance);
  while (grenouilles.length < voulu) eclore(creerGrenouille());
  while (grenouilles.length > voulu) disparaitre(grenouilles.pop());
  grenouilles.forEach((g) => {
    const { infos } = archivePour(etape, g.k);
    g.bouton.setAttribute("aria-label", `${traduction(langueActive, "archive.voir")} : ${infos.lieu}`);
  });
  if (!fiche.hidden) return;
  apercu.classList.remove("visible");
}

// Apparition / disparition avec la section tuto
let presentes = false;

function placerToutes() {
  const maintenant = performance.now();
  for (const g of grenouilles) {
    const place = trouverPlace(g, false);
    if (place) poser(g, place.x, place.y);
    programmer(g, maintenant);
  }
}

function majPresence() {
  const dedans = SECTIONS_GRENOUILLES.some((id) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
  });
  if (dedans === presentes) return;
  presentes = dedans;
  if (presentes) placerToutes();
  mare.classList.toggle("presentes", presentes);
  if (!presentes) apercu.classList.remove("visible");
}

// Une grenouille posée sur la photo ou le texte (après un scroll) s'en va tout de suite
let dernierControle = 0;
function controlerPlaces(maintenant) {
  if (maintenant - dernierControle < 400) return;
  dernierControle = maintenant;
  const zones = zonesInterdites();
  for (const g of grenouilles) {
    if (!g.enSaut && !g.survolee && !placeLibre(g.x, g.y, zones)) g.prochainSaut = 0;
  }
}

// Centres des grenouilles à l'écran (lus par bassin.js pour repousser les têtards)
function partagerPositions() {
  window.GRENOUILLES_POS = presentes
    ? grenouilles.map((g) => {
        const r = g.bouton.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })
    : [];
}

function boucle(maintenant) {
  majPresence();
  partagerPositions();
  if (presentes && fiche.hidden) {
    controlerPlaces(maintenant);
    for (const g of grenouilles) {
      if (g.enSaut || g.survolee) continue;
      if (maintenant >= g.prochainSaut) {
        if (reduitArchives) {
          const place = trouverPlace(g, false);
          if (place && g.prochainSaut === 0) poser(g, place.x, place.y);
        } else {
          sauter(g);
        }
        programmer(g, maintenant);
      }
    }
  }
  requestAnimationFrame(boucle);
}

// --- Aperçu
function montrerApercu(g) {
  if (!fiche.hidden) return;
  const { photo } = archivePour(etapeGrenouilles, g.k);
  if (!photo) return;
  const src = encodeURI(photo.petite);
  if (apercuImage.getAttribute("src") !== src) apercuImage.setAttribute("src", src);
  const r = g.bouton.getBoundingClientRect();
  const droite = r.right < window.innerWidth - 260;
  const bas = r.bottom < window.innerHeight - 200;
  apercu.style.left = `${droite ? r.right + 10 : r.left - 10}px`;
  apercu.style.top = `${bas ? r.bottom + 10 : r.top - 10}px`;
  apercu.style.transform = `translate(${droite ? 0 : -100}%, ${bas ? 0 : -100}%)`;
  apercu.classList.add("visible");
}

// --- Fiche
let grenouilleOuverte = null;

function remplirFiche(photo, infos) {
  fiche.querySelector(".fiche-image img").src = encodeURI(photo.grande);
  fiche.querySelector(".fiche-lieu").textContent = infos.lieu;
  const t = (cle) => traduction(langueActive, cle);
  const especes = infos.especes.map((cle) => t(`especes.${cle}`)).join(", ");
  fiche.querySelector(".fiche-donnees").innerHTML = `
    <dt>${t("archive.annee")}</dt><dd>${infos.annee}</dd>
    <dt>${t("archive.surface")}</dt><dd>${infos.surface} m²</dd>
    <dt>${t("archive.profondeur")}</dt><dd>${infos.profondeur} cm</dd>
    <dt>${t("archive.especes")}</dt><dd>${especes}</dd>`;
  fiche.querySelector(".fiche-fermer").innerHTML = t("archive.fermer");
}

function ouvrirFiche(g) {
  ouvrirArchive(etapeGrenouilles, g.k, g.bouton);
}

// Ouvre la fiche de l'archive n° k de l'étape e ; le focus revient ensuite sur « retour »
function ouvrirArchive(e, k, retour) {
  const { photo, infos } = archivePour(e, k);
  if (!photo) return;
  grenouilleOuverte = retour;
  remplirFiche(photo, infos);
  fiche.hidden = false;
  requestAnimationFrame(() => fiche.classList.add("ouverte"));
  apercu.classList.remove("visible");
  fiche.querySelector(".fiche-fermer").focus();
}

function fermerFiche() {
  fiche.classList.remove("ouverte");
  setTimeout(() => {
    fiche.hidden = true;
    // Le focus revient sur la grenouille ou l'image du carrousel (clavier)
    if (grenouilleOuverte && grenouilleOuverte.isConnected) {
      grenouilleOuverte.focus({ preventScroll: true });
    }
  }, 300);
}

fiche.addEventListener("click", (e) => {
  // Clic sur le fond ou sur « Fermer »
  if (e.target === fiche || e.target.closest(".fiche-fermer")) fermerFiche();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !fiche.hidden) fermerFiche();
});

// Libellés traduits au changement de langue
document.querySelectorAll("[data-langue]").forEach((b) =>
  b.addEventListener("click", () => {
    const e = etapeGrenouilles;
    etapeGrenouilles = -1;
    majGrenouilles(e);
  }),
);

window.addEventListener("etape-tuto", (e) => {
  etapeGrenouilles = null;
  majGrenouilles(e.detail);
});
majGrenouilles(window.ETAPE_TUTO || 0);

// On ne replace les grenouilles que si la largeur change (pas quand la barre du navigateur bouge)
let largeurGrenouilles = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth === largeurGrenouilles) return;
  largeurGrenouilles = window.innerWidth;
  majTaille();
  if (presentes) placerToutes();
});
requestAnimationFrame(boucle);

// --- Archives : sous le texte du tuto (ordinateur, option « grande image »), plein écran sur téléphone
// Elles s'ouvrent quand on clique sur une grenouille, sur la photo qu'elle porte.
// On les parcourt en scrollant à l'horizontale dessus (trackpad, Maj + molette), en glissant, avec les flèches
// (écran ou clavier) ou en cliquant sur une photo voisine. Clic sur la photo du milieu : la fiche.
// « Fermer » (ou Échap) : retour aux têtards et aux grenouilles.
const carrousel = document.getElementById("tuto-archives");
const piste = document.getElementById("archives-piste");
const sectionTutoArchives = document.getElementById("tuto");
const ORDINATEUR = window.matchMedia("(min-width: 761px)");
// Écart entre deux photos, en part de la largeur d'une photo
const ECART_PHOTOS = 0.1;
// Taille des photos voisines par rapport à celle du milieu
const TAILLE_VOISINES = 0.88;
// Molette : px de scroll pour passer à la photo suivante
const SCROLL_PAR_PHOTO = 120;
let photosCarrousel = [];
let etapeCarrousel = null;
let position = 0; // photo au milieu (à virgule pendant le défilement)
let cible = 0;
let animCarrousel = null;
let finRoue = null;
let glisse = false;

// Ordinateur : sous le texte (option « grande image »). Téléphone : en plein écran par-dessus le tuto.
function carrouselPossible() {
  return !!carrousel && (!ORDINATEUR.matches || sectionTutoArchives.classList.contains("image-moitie"));
}

function carrouselOuvert() {
  return !!carrousel && carrousel.classList.contains("ouvert");
}

// Distance la plus courte (le carrousel tourne en boucle)
function boucler(d) {
  const n = photosCarrousel.length;
  d = ((d % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

function pasPhotos() {
  return (photosCarrousel[0]?.offsetWidth || 300) * (1 + ECART_PHOTOS);
}

function rendreCarrousel() {
  if (!photosCarrousel.length) return;
  const pas = pasPhotos();
  photosCarrousel.forEach((el, k) => {
    const d = boucler(k - position);
    const a = Math.abs(d);
    const visible = a < 2.6;
    if (visible) {
      const img = el.querySelector("img");
      if (!img.getAttribute("src")) img.src = encodeURI(el.dataset.src);
    }
    el.style.transform = `translate(-50%, -50%) translateX(${d * pas}px) scale(${1 - (1 - TAILLE_VOISINES) * Math.min(1, a)})`;
    el.style.opacity = a <= 2 ? 1 : Math.max(0, 1 - (a - 2) / 0.6);
    el.style.visibility = visible ? "" : "hidden";
    el.classList.toggle("milieu", a < 0.5);
    el.tabIndex = a < 0.5 ? 0 : -1;
  });
}

function animerCarrousel() {
  position += (cible - position) * 0.16;
  if (Math.abs(cible - position) < 0.002) position = cible;
  rendreCarrousel();
  animCarrousel = position === cible ? null : requestAnimationFrame(animerCarrousel);
}

function viser(c) {
  cible = c;
  if (!animCarrousel) animCarrousel = requestAnimationFrame(animerCarrousel);
}

function avancerCarrousel(sens) {
  viser(Math.round(cible) + sens);
}

function construireCarrousel(etape) {
  if (!piste || etape === etapeCarrousel) return;
  etapeCarrousel = etape;
  const liste = (ETAPES[etape] && ETAPES[etape].archive) || [];
  piste.innerHTML = "";
  position = cible = 0;
  photosCarrousel = liste.map((photo, k) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "archive-carte";
    el.dataset.src = photo.petite;
    el.innerHTML = '<img alt="" decoding="async" draggable="false" />';
    const { infos } = archivePour(etape, k);
    el.setAttribute("aria-label", `${traduction(langueActive, "archive.voir")} : ${infos.lieu}`);
    el.addEventListener("click", () => {
      if (glisse) return;
      const d = boucler(k - position);
      if (Math.abs(d) < 0.5) ouvrirArchive(etape, k, el);
      else viser(Math.round(cible) + Math.round(d));
    });
    piste.appendChild(el);
    return el;
  });
  rendreCarrousel();
}

function ouvrirCarrousel(etape, k) {
  construireCarrousel(Math.max(0, etape));
  position = cible = k % Math.max(1, photosCarrousel.length);
  carrousel.classList.add("ouvert");
  mare.classList.add("en-retrait");
  apercu.classList.remove("visible");
  rendreCarrousel();
  photosCarrousel[cible]?.focus({ preventScroll: true });
}

function fermerCarrousel() {
  carrousel.classList.remove("ouvert");
  mare.classList.remove("en-retrait");
}

if (carrousel) {
  carrousel.querySelectorAll(".archives-fleche").forEach((b) => {
    b.addEventListener("click", () => avancerCarrousel(Number(b.dataset.sens)));
  });
  carrousel.querySelector(".archives-fermer").addEventListener("click", fermerCarrousel);
  // Téléphone : toucher à côté des photos referme aussi
  carrousel.addEventListener("click", (e) => {
    if (!ORDINATEUR.matches && !glisse && (e.target === carrousel || e.target === piste)) fermerCarrousel();
  });

  // Scroll horizontal (trackpad, ou Maj + molette) sur les archives : on les fait défiler.
  // Le scroll vertical continue d'avancer dans les étapes du tuto.
  carrousel.addEventListener(
    "wheel",
    (e) => {
      if (!carrouselOuvert() || !photosCarrousel.length) return;
      // Scroll vertical : on laisse la page avancer dans les étapes
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const unite = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1;
      const delta = e.deltaX * unite;
      viser(cible + delta / SCROLL_PAR_PHOTO);
      // Quand on arrête de scroller, la photo la plus proche se met au milieu
      clearTimeout(finRoue);
      finRoue = setTimeout(() => viser(Math.round(cible)), 140);
    },
    { passive: false },
  );

  // Glisser (souris ou doigt)
  let departGlisse = null;
  let cibleDepart = 0;
  piste.addEventListener("pointerdown", (e) => {
    departGlisse = e.clientX;
    cibleDepart = cible;
    glisse = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (departGlisse === null) return;
    const dx = e.clientX - departGlisse;
    if (Math.abs(dx) > 6) glisse = true;
    if (glisse) viser(cibleDepart - dx / pasPhotos());
  });
  window.addEventListener("pointercancel", () => {
    if (departGlisse === null) return;
    departGlisse = null;
    viser(Math.round(cible));
  });
  window.addEventListener("pointerup", () => {
    if (departGlisse === null) return;
    departGlisse = null;
    if (glisse) viser(Math.round(cible));
    // Le clic qui suit un glisser n'ouvre pas la fiche
    setTimeout(() => (glisse = false), 0);
  });

  // Clavier : flèches gauche / droite, Échap pour fermer
  carrousel.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    avancerCarrousel(e.key === "ArrowRight" ? 1 : -1);
    const n = photosCarrousel.length;
    photosCarrousel[((Math.round(cible) % n) + n) % n]?.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && fiche.hidden && carrouselOuvert()) fermerCarrousel();
  });

  const majFleches = () => {
    carrousel.querySelector(".gauche").setAttribute("aria-label", traduction(langueActive, "archive.precedente"));
    carrousel.querySelector(".droite").setAttribute("aria-label", traduction(langueActive, "archive.suivante"));
  };
  majFleches();
  document.querySelectorAll("[data-langue]").forEach((b) =>
    b.addEventListener("click", () => {
      majFleches();
      const e = etapeCarrousel;
      const garde = cible;
      etapeCarrousel = null;
      construireCarrousel(e);
      position = cible = garde;
      rendreCarrousel();
    }),
  );
  // Nouvelle étape : les archives ouvertes passent à celles de l'étape, depuis la première
  window.addEventListener("etape-tuto", (e) => construireCarrousel(Math.max(0, e.detail)));
  // Plus de place pour les archives (téléphone, option « grande image » coupée) : on les ferme
  ORDINATEUR.addEventListener("change", () => {
    if (!carrouselPossible()) fermerCarrousel();
  });
  document.querySelector(".option-moitie")?.addEventListener("click", () => {
    if (!carrouselPossible()) fermerCarrousel();
  });
  window.addEventListener("resize", rendreCarrousel);
  construireCarrousel(Math.max(0, window.ETAPE_TUTO || 0));
}

// --- Petit texte vert dans un coin : « Cliquez sur une grenouille pour voir les archives »
// Il apparaît de temps en temps tant qu'il y a des grenouilles, et ne revient plus
// une fois qu'on en a cliqué une.
const indice = document.querySelector(".indice-grenouilles");
const INDICE_PREMIERE = 3; // s avant la 1re apparition
const INDICE_VISIBLE = 5; // s affiché
const INDICE_PAUSE = 14; // s caché entre deux apparitions
let indiceCompris = false;
let indiceTemps = 0;
if (indice) {
  mare.addEventListener("click", (e) => {
    if (e.target.closest(".grenouille")) indiceCompris = true;
  });
  setInterval(() => {
    const possible =
      !indiceCompris &&
      grenouilles.length > 0 &&
      etapeGrenouilles >= 0 &&
      fiche.hidden &&
      !carrousel?.classList.contains("ouvert") &&
      !document.hidden;
    if (!possible) {
      indice.classList.remove("visible");
      indiceTemps = 0;
      return;
    }
    indiceTemps += 1;
    const cycle = INDICE_VISIBLE + INDICE_PAUSE;
    const t = (indiceTemps - INDICE_PREMIERE + cycle) % cycle;
    indice.classList.toggle("visible", indiceTemps >= INDICE_PREMIERE && t < INDICE_VISIBLE);
  }, 1000);
}
