const bassin = document.getElementById("vie");
const pinceau = bassin.getContext("2d");

const RAYON = 3.5;
const PAS = 11;
const ECART_MIN = 3;
const RAYON_VOISINS = 30;
const LONGUEUR_QUEUE = 9;
// Part des points qui « disparaissent » (deviennent creux) : 90 % des étangs perdus en Suisse.
// Synchronisé avec le compteur 90 % de l'intro (INTRO_STATE.perte).
const PART_PERDUE = 0.9;
const COULEUR = "#222";
// Plus on scrolle, plus la grille (le contrôle) se dérègle.
const AGITATION_MAX = 5;
const RAYON_FUITE = 100;
// Les grenouilles (archives.js) repoussent les têtards autour d'elles
const RAYON_GRENOUILLE = 34;
// Au-delà de ce nombre de voisins proches, un groupe est jugé trop serré.
const FOULE = 14;

// Prélude : des gouttes tombent sur la grille et font des ondes. Seule la couleur change
// (les points ne bougent pas et ne grossissent pas) : la grille est noire, et l'onde passe
// en anneaux de points blancs. Toujours noir OU blanc, jamais de gris.
// Beaucoup de gouttes au début, de moins en moins, puis plus aucune juste avant les jumelles.
const GOUTTES_ARRET = [0.05, 0.8]; // moments du prélude : les gouttes se raréfient → plus aucune goutte
const GOUTTES_PAUSE = [1400, 2800]; // ms entre deux gouttes (au début, puis de plus en plus long)
const GOUTTES_MAX = 2; // ondes visibles en même temps, au maximum
const GOUTTES_CLIC_MAX = 8; // easter egg : ondes en même temps en comptant celles ajoutées au clic
const SEUIL_BLANC = 0.4; // au-dessus, le point est sur l'anneau de l'onde (il apparaît en vert)
// Pendant le prélude, la grille est invisible : seuls les points des ondes apparaissent, en vert
// (le même vert que les grenouilles). La grille noire n'apparaît qu'à la fin, point par point.
const VERT_ONDE = "#3f8f3a";
// Pendant l'intro (prélude + jumelles), la grille est verte ; elle redevient noire au réveil des têtards
const GRILLE_NOIRE = [34, 34, 34]; // = COULEUR
const GRILLE_VERTE = [63, 143, 58]; // = VERT_ONDE
let teinte = GRILLE_VERTE;
// Option de la nav « Intro en vert » (mémorisée) : coupée, on retrouve l'ancienne version en noir
const boutonVert = document.querySelector(".option-vert");
let introVerte = true;
try {
  introVerte = localStorage.getItem("introVerte") !== "non";
} catch (e) {}
function majVert() {
  document.documentElement.classList.toggle("intro-noire", !introVerte);
  boutonVert?.classList.toggle("actif", introVerte);
  boutonVert?.setAttribute("aria-pressed", introVerte);
}
boutonVert?.addEventListener("click", () => {
  introVerte = !introVerte;
  majVert();
  try {
    localStorage.setItem("introVerte", introVerte ? "oui" : "non");
  } catch (e) {}
});
majVert();
function couleurGrille(clair = 0) {
  const [r, v, b] = teinte.map((c) => Math.round(c + (255 - c) * clair));
  return `rgb(${r}, ${v}, ${b})`;
}
const GRILLE_APPARAIT = [0.72, 0.75]; // moments du prélude (0 → 1) où la grille noire se dessine
const ONDE_VITESSE = 0.05; // px par ms : l'onde s'étend lentement
const ONDE_DUREE = [3000, 6000]; // ms, tirée au hasard pour chaque goutte (rayon final ≈ 150 → 300 px)
const ONDE_LARGEUR = 34; // px : épaisseur de l'anneau
const ONDE_FORCE = 1; // 1 = les points deviennent tout blancs / tout noirs au sommet de l'onde
let ondes = [];
// Moment de la dernière goutte et pause tirée au hasard (ajustée en continu selon le scroll :
// en remontant vers la vidéo, les gouttes reprennent tout de suite à leur rythme du début)
let derniereGoutte = -Infinity;
let pauseGoutte = 0;

// Moments du scroll (0 = début, 1 = fin)
const BOUGER = [0.28, 0.86];
const SEUIL_VIE = 0.87;
// Une fois l'intro passée, seule cette part des têtards continue de nager sur le tuto (les autres s'effacent).
const PART_TUTO = 0.45;
// …et à la dernière étape du tuto il n'en reste que cette part : les têtards laissent la place aux grenouilles
const PART_TUTO_FIN = 0.18;
// Quand on scrolle, les têtards suivent un peu la page, comme portés par l'eau (0 = immobiles, 1 = collés à la page).
const ENTRAINEMENT = 0.35;
// Durée de l'éveil en images (~60 par seconde)
const DUREE_EVEIL = 90;

let largeur = 0;
let hauteur = 0;
let colonnesGrille = 0;
let lignesGrille = 0;
let grille = [];
let ronds = [];
let enVie = false;
let eveil = 0;
let souris = null;
let derive = 0;
let dernierScroll = window.scrollY;
const sectionIntro = document.getElementById("intro");
// La navigation est une clairière : aucun point ni têtard n'est dessiné autour d'elle.
const navigation = document.querySelector(".nav");
const boutonMenu = navigation.querySelector(".nav-bouton");
const MARGE_NAV = 7;
// La clairière suit la nav en douceur (plus le chiffre est petit, plus elle glisse lentement)
const VITESSE_CLAIRIERE = 0.16;
let clairiere = null;

function limiter(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function douceur(t) {
  const x = limiter(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function entre(p, [debut, fin]) {
  return douceur((p - debut) / (fin - debut));
}

function ecartAngle(cible, actuel) {
  return Math.atan2(Math.sin(cible - actuel), Math.cos(cible - actuel));
}

function spheres() {
  const etat = window.INTRO_STATE;
  const d = etat.diameter || Math.min(largeur, hauteur);
  const decalage = (etat.overlap ?? 0.22) * d;
  return [
    { x: largeur / 2 - decalage, y: milieuYBassin(hauteur), r: d / 2 },
    { x: largeur / 2 + decalage, y: milieuYBassin(hauteur), r: d / 2 },
  ];
}

// Un rond n'est dessiné que s'il est entièrement hors des sphères et du lien liquide :
// la silhouette des jumelles naît uniquement de la densité des ronds, sans rond coupé.
const MARGE = RAYON + AGITATION_MAX + 2;

function cacheSousSpheres(x, y, liste) {
  if (liste.some((s) => Math.hypot(x - s.x, y - s.y) < s.r + MARGE)) return true;
  const etat = window.INTRO_STATE;
  if (!etat.bridgeH) return false;
  return (
    Math.abs(x - largeur / 2) < etat.bridgeW / 2 + MARGE &&
    Math.abs(y - milieuYBassin(hauteur)) < etat.bridgeH / 2 + MARGE
  );
}

class Rond {
  constructor(x, y) {
    this.maisonX = x;
    this.maisonY = y;
    this.x = x;
    this.y = y;
    this.ox = 0;
    this.oy = 0;
    this.angle = Math.random() * Math.PI * 2;
    this.capX = Math.cos(this.angle);
    this.capY = Math.sin(this.angle);
    this.virage = 0;
    this.vitesse = 0.3;
    this.phase = Math.random() * Math.PI * 2;
    // Ordre d'extinction : chaque point a son rang, il s'éteint quand le compteur le dépasse.
    this.rang = Math.random();
    this.survivant = this.rang >= PART_PERDUE;
    this.freqX = 0.6 + Math.random() * 0.6;
    this.freqY = 0.6 + Math.random() * 0.6;
    this.vivant = true;
    this.ailleurs = false;
    this.queue = 0;
    this.ancrage = 1;
    this.attente = 0;
    this.elan = 0;
    this.onde = 0; // -1 → 1 : passage d'une onde (au-dessus de SEUIL_BLANC : point blanc)
  }

  blancheur() {
    return this.blancheurSansOnde();
  }

  blancheurSansOnde() {
    const seuil = (window.INTRO_STATE.perte || 0) * PART_PERDUE;
    return douceur((seuil - this.rang) / 0.03);
  }

  // Avant la vie : immobile, puis tous les ronds (les blancs plus que les noirs)
  // tremblotent doucement autour de leur place, sans jamais s'en éloigner.
  reposer(dt, temps, p) {
    if (this.ailleurs) {
      this.rentrer(dt);
      return;
    }
    this.ancrage = Math.min(1, this.ancrage + 0.008 * dt);

    const force = this.survivant ? 0.55 : 0.55 + 0.45 * this.blancheur();
    const agitation = force * entre(p, BOUGER) * AGITATION_MAX * douceur(this.ancrage);
    const t = temps * 0.0026;
    this.ox =
      (Math.sin(t * this.freqX + this.phase) * 0.75 +
        Math.sin(t * 2.3 * this.freqY + this.phase * 1.7) * 0.25) *
      agitation;
    this.oy =
      (Math.cos(t * this.freqY + this.phase) * 0.75 +
        Math.cos(t * 2.1 * this.freqX + this.phase * 1.3) * 0.25) *
      agitation;
  }

  // En remontant le scroll : le têtard nage vers sa place, ralentit,
  // rentre sa queue puis redevient un rond immobile.
  rentrer(dt) {
    this.ox *= 0.9;
    this.oy *= 0.9;

    const dx = this.maisonX - this.x;
    const dy = this.maisonY - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 0.6) {
      this.x = this.maisonX;
      this.y = this.maisonY;
      this.ailleurs = false;
      this.queue = 0;
      this.ancrage = 0;
      return;
    }

    if (distance < 8) {
      // Tout près : il se pose en douceur.
      const pose = Math.min(1, 0.07 * dt);
      this.x += dx * pose;
      this.y += dy * pose;
      this.vitesse *= 0.95;
    } else {
      // Chacun part à son moment : en attendant, il continue de flâner.
      const enRoute = this.attente <= 0;
      this.attente -= dt;

      this.virage += (Math.random() - 0.5) * 0.03;
      this.virage *= 0.94;
      // Plus il approche, plus il s'oriente franchement (évite de tourner autour de sa place).
      const appel = enRoute ? 0.03 + 0.07 * (1 - limiter(distance / 160, 0, 1)) : 0;
      this.angle += (ecartAngle(Math.atan2(dy, dx), this.angle) * appel + this.virage) * dt;
      this.capX = Math.cos(this.angle);
      this.capY = Math.sin(this.angle);

      // Petites poussées de nage, puis il se laisse glisser.
      if (enRoute && Math.random() < 0.01 * dt) this.elan = 0.5 + Math.random() * 0.5;
      this.elan *= 0.97;
      const croisiere = enRoute ? Math.min(2.2, 0.3 + distance * 0.014) : 0.3;
      const cible = croisiere * (1 + this.elan);
      this.vitesse += (cible - this.vitesse) * 0.035 * dt;
      const pas = Math.min(this.vitesse * dt, distance);
      this.x += this.capX * pas;
      this.y += this.capY * pas;
    }

    this.phase += (0.15 + this.vitesse * 0.3) * dt;
    const queueCible = limiter(distance / 40, 0, 1);
    this.queue += (queueCible - this.queue) * Math.min(1, 0.04 * dt);
  }

  nager(dt, vie) {
    this.ailleurs = true;
    this.queue += (vie - this.queue) * Math.min(1, 0.1 * dt);
    this.ox *= 0.9;
    this.oy *= 0.9;

    // Errance : le virage dérive lentement au hasard.
    this.virage += (Math.random() - 0.5) * 0.03;
    this.virage *= 0.94;
    this.angle += this.virage * dt;

    let alignX = 0;
    let alignY = 0;
    let centreX = 0;
    let centreY = 0;
    let dirX = 0;
    let dirY = 0;
    let voisins = 0;

    const espace = RAYON * 2 + ECART_MIN;
    const voisinsCarre = RAYON_VOISINS * RAYON_VOISINS;
    const colonne = Math.max(0, Math.min(colonnesGrille - 1, Math.floor(this.x / RAYON_VOISINS)));
    const ligne = Math.max(0, Math.min(lignesGrille - 1, Math.floor(this.y / RAYON_VOISINS)));

    for (let c = Math.max(0, colonne - 1); c <= Math.min(colonnesGrille - 1, colonne + 1); c++) {
      for (let l = Math.max(0, ligne - 1); l <= Math.min(lignesGrille - 1, ligne + 1); l++) {
        const cellule = grille[l * colonnesGrille + c];

        for (let k = 0; k < cellule.length; k++) {
          const autre = cellule[k];
          if (autre === this) continue;
          const dx = autre.x - this.x;
          const dy = autre.y - this.y;
          const distanceCarre = dx * dx + dy * dy;
          if (distanceCarre > voisinsCarre || distanceCarre === 0) continue;

          voisins++;
          alignX += autre.capX;
          alignY += autre.capY;
          centreX += dx;
          centreY += dy;

          // Les ronds gardent un petit écart entre eux.
          if (distanceCarre < espace * espace) {
            const distance = Math.sqrt(distanceCarre);
            const poussee = (espace - distance) / 2;
            this.x -= (dx / distance) * poussee;
            this.y -= (dy / distance) * poussee;
            dirX -= dx / distance;
            dirY -= dy / distance;
          }
        }
      }
    }

    // Influence légère des voisins : s'aligner un peu et rester groupés,
    // mais dans un groupe trop serré, le têtard cherche plutôt à s'en écarter.
    if (voisins > 0) {
      dirX += (alignX / voisins) * 0.25;
      dirY += (alignY / voisins) * 0.25;
      const distanceCentre = Math.sqrt(centreX * centreX + centreY * centreY) || 1;
      const cohesion = voisins > FOULE ? -0.4 : 0.7;
      dirX += (centreX / distanceCentre) * cohesion;
      dirY += (centreY / distanceCentre) * cohesion;
    }

    let force = 0.03;

    if (souris) {
      const dx = this.x - souris.x;
      const dy = this.y - souris.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < RAYON_FUITE && distance > 0) {
        dirX += (dx / distance) * 10;
        dirY += (dy / distance) * 10;
        force = 0.2;
        this.vitesse = Math.max(this.vitesse, 2.5);
      }
    }

    // Grenouilles : les têtards s'en détournent, et sont poussés hors de leur cercle
    for (const g of window.GRENOUILLES_POS || []) {
      const dx = this.x - g.x;
      const dy = this.y - g.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < RAYON_GRENOUILLE * 1.8 && distance > 0) {
        dirX += (dx / distance) * 6;
        dirY += (dy / distance) * 6;
        force = Math.max(force, 0.15);
        if (distance < RAYON_GRENOUILLE) {
          const pousse = (RAYON_GRENOUILLE - distance) * 0.3 * dt;
          this.x += (dx / distance) * pousse;
          this.y += (dy / distance) * pousse;
        }
      }
    }

    if (dirX !== 0 || dirY !== 0) {
      this.angle += ecartAngle(Math.atan2(dirY, dirX), this.angle) * force * dt;
    }

    // Nage par à-coups : petites accélérations puis ralentissement.
    if (Math.random() < 0.006 * dt) {
      this.vitesse = 0.8 + Math.random() * 1.4;
    }
    this.vitesse += (0.25 - this.vitesse) * 0.02 * dt;
    this.phase += (0.15 + this.vitesse * 0.3) * dt;

    this.capX = Math.cos(this.angle);
    this.capY = Math.sin(this.angle);
    // Sans murs : un rond qui sort d'un côté revient par le côté opposé, ce qui évite les entassements.
    const pas = this.vitesse * vie * dt;
    this.x = (this.x + this.capX * pas + largeur) % largeur;
    this.y = (this.y + this.capY * pas + hauteur) % hauteur;
  }
}

// Milieu vertical des jumelles (centreY vient d'intro.js ; secours si absent)
function milieuYBassin(h) {
  return typeof centreY === "function" ? centreY(h) : h / 2;
}

// Grille en quinconce : les ronds remplissent le fond sans jamais se toucher.
function peupler() {
  const liste = [];
  const pasVertical = PAS * 0.87;
  const jeu = PAS * 0.12;
  let rangee = 0;
  for (let y = pasVertical / 2; y < hauteur; y += pasVertical, rangee++) {
    const decalage = rangee % 2 ? PAS / 2 : 0;
    for (let x = PAS / 2 + decalage; x < largeur; x += PAS) {
      liste.push(
        new Rond(x + (Math.random() - 0.5) * jeu, y + (Math.random() - 0.5) * jeu),
      );
    }
  }
  return liste;
}

// Sur téléphone, la barre du navigateur apparaît/disparaît en scrollant et change la hauteur
// de l'écran : dans ce cas on ajuste seulement le canvas, sans recréer les points/têtards.
let largeurConstruite = 0;

let hauteurConstruite = 0;

function redimensionner() {
  // Rien à refaire si le calque garde sa taille (barre du navigateur qui bouge sur téléphone)
  if (ronds.length && bassin.clientWidth === largeur && bassin.clientHeight === hauteur) return;
  // Densité plafonnée à 2 : sur les écrans 3x, c'est beaucoup plus léger et ça ne se voit pas
  const densite = Math.min(window.devicePixelRatio || 1, 2);
  largeur = bassin.clientWidth;
  hauteur = bassin.clientHeight;
  bassin.width = largeur * densite;
  bassin.height = hauteur * densite;
  pinceau.setTransform(densite, 0, 0, densite, 0, 0);

  // Même largeur et pas plus haut : on garde les points et les têtards tels quels
  const garder = ronds.length && largeur === largeurConstruite && hauteur <= hauteurConstruite;
  if (!garder) {
    largeurConstruite = largeur;
    hauteurConstruite = hauteur;
    ronds = peupler();
    enVie = false;
    eveil = 0;
  }
  // Grille de voisinage : couvre toute la zone où il y a des points
  colonnesGrille = Math.ceil(Math.max(largeur, largeurConstruite) / RAYON_VOISINS) + 1;
  lignesGrille = Math.ceil(Math.max(hauteur, hauteurConstruite) / RAYON_VOISINS) + 1;
  grille = Array.from({ length: colonnesGrille * lignesGrille }, () => []);
}

// Queue : un trait qui part de l'arrière du rond et ondule de plus en plus vers le bout.
function dessinerQueues(liste) {
  pinceau.beginPath();
  for (const rond of liste) {
    const vie = rond.queue;
    pinceau.moveTo(rond.x, rond.y);
    for (let i = 1; i <= 4; i++) {
      const recul = RAYON + (i / 4) * LONGUEUR_QUEUE * vie;
      const ondulation = Math.sin(rond.phase - i * 0.9) * i * 0.5 * vie;
      pinceau.lineTo(
        rond.x - rond.capX * recul - rond.capY * ondulation,
        rond.y - rond.capY * recul + rond.capX * ondulation,
      );
    }
  }
  pinceau.stroke();
}

function dessinerRonds(liste, remplissage) {
  if (!liste.length) return;
  pinceau.beginPath();
  for (const rond of liste) {
    const x = rond.x + rond.ox;
    const y = rond.y + rond.oy;
    pinceau.moveTo(x + RAYON, y);
    pinceau.arc(x, y, RAYON, 0, Math.PI * 2);
  }
  pinceau.fillStyle = remplissage;
  pinceau.fill();
  pinceau.stroke();
}

// Le passage du noir au blanc se fait par paliers de gris pour rester doux.
const PALIERS = 8;

function dessinerCorps(liste, p) {
  const groupes = Array.from({ length: PALIERS + 1 }, () => []);
  for (const rond of liste) {
    groupes[Math.round(rond.blancheur() * PALIERS)].push(rond);
  }
  groupes.forEach((groupe, i) => dessinerRonds(groupe, couleurGrille(i / PALIERS)));
}

// Gouttes et ondes pendant le prélude
function faireDesOndes(temps) {
  const prelude = window.INTRO_STATE.prelude ?? 1;
  // Moins de gouttes à mesure qu'on approche des jumelles, puis plus du tout
  const calme = entre(prelude, GOUTTES_ARRET);
  const attente = pauseGoutte / Math.max(0.08, 1 - calme);
  if (prelude < 1 && calme < 1 && temps - derniereGoutte >= attente && ondes.length < GOUTTES_MAX && !mouvementCalme) {
    // La goutte tombe sur la grille, loin du cercle central (le texte reste au calme)
    // Partout sur la grille, y compris près du cercle (les points sous la vidéo ne se voient pas)
    const duree = ONDE_DUREE[0] + Math.random() * (ONDE_DUREE[1] - ONDE_DUREE[0]);
    ondes.push({
      x: Math.random() * largeur,
      y: Math.random() * hauteur,
      debut: temps,
      duree,
      // Chaque onde a son caractère : plus ou moins rapide, anneaux plus ou moins larges
      vitesse: ONDE_VITESSE * (0.75 + Math.random() * 0.5),
      largeur: ONDE_LARGEUR * (0.7 + Math.random() * 0.6),
    });
    derniereGoutte = temps;
    pauseGoutte = GOUTTES_PAUSE[0] + Math.random() * (GOUTTES_PAUSE[1] - GOUTTES_PAUSE[0]);
  }
  ondes = ondes.filter((o) => temps - o.debut < o.duree);
  for (const rond of ronds) rond.onde = 0;
  if (!ondes.length) return;

  for (const o of ondes) {
    const age = temps - o.debut;
    const rayon = age * o.vitesse;
    // L'onde reste nette longtemps, puis s'amortit sur la fin
    // L'onde s'amortit sur sa fin, et toutes s'éteignent juste avant les jumelles
    const force = (1 - Math.pow(age / o.duree, 3)) * (1 - entre(prelude, [GOUTTES_ARRET[1], GOUTTES_ARRET[1] + 0.05]));
    const portee = rayon + o.largeur * 2;
    for (const rond of ronds) {
      const dx = rond.maisonX - o.x;
      const dy = rond.maisonY - o.y;
      if (Math.abs(dx) > portee || Math.abs(dy) > portee) continue;
      const d = Math.hypot(dx, dy) || 1;
      const ecart = (d - rayon) / o.largeur;
      if (ecart < -2.5 || ecart > 2.5) continue;
      // Anneau principal + petits anneaux qui suivent, comme une vraie onde
      // Profil franc (×1.8 puis borné) : les points passent vraiment au blanc ou au noir
      const vague = Math.cos(ecart * Math.PI) * Math.exp(-ecart * ecart * 0.35) * force * ONDE_FORCE * 1.8;
      if (Math.abs(vague) > Math.abs(rond.onde)) rond.onde = Math.max(-1, Math.min(1, vague));
    }
  }
}

const mouvementCalme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let dernierTemps = performance.now();

function animer(temps) {
  const dt = Math.min(3, (temps - dernierTemps) / 16.67);
  dernierTemps = temps;

  const p = window.INTRO_STATE.progress;
  const zones = spheres();

  // Passé le seuil, la vie monte avec le temps (pas avec le scroll) ;
  // en repassant sous le seuil, les têtards rentrent aussitôt chez eux.
  const doitVivre = p >= SEUIL_VIE;
  eveil = limiter(eveil + (doitVivre ? 1 : -1) * dt / DUREE_EVEIL, 0, 1);
  const vie = douceur(eveil);

  // À l'éveil, seuls les ronds visibles (ou encore en route) deviennent des têtards.
  if (doitVivre && !enVie) {
    enVie = true;
    for (const rond of ronds) {
      rond.vivant = rond.ailleurs || !cacheSousSpheres(rond.maisonX, rond.maisonY, zones);
    }
  } else if (!doitVivre && enVie) {
    enVie = false;
    for (const rond of ronds) rond.attente = Math.random() * 45;
  }

  // 0 tant que l'intro remplit l'écran, 1 quand elle est entièrement sortie par le haut.
  const sortie = limiter(1 - sectionIntro.getBoundingClientRect().bottom / hauteur, 0, 1);
  // On garde les rangs les plus hauts : les 10 % de points restés pleins (les étangs survivants) en font partie.
  const part = PART_TUTO + (PART_TUTO_FIN - PART_TUTO) * (window.TUTO_AVANCE || 0);
  // Les têtards s'effacent doucement et tard : seulement quand l'intro est bien sortie de l'écran
  const seuilTuto = (1 - part) * entre(sortie, [0.35, 1]);

  const prelude = window.INTRO_STATE.prelude ?? 1;
  const enPrelude = !enVie && prelude < 1;
  // Pendant le prélude : grille cachée, elle apparaît point par point juste avant les jumelles
  const apparition = enPrelude ? entre(prelude, GRILLE_APPARAIT) : 1;
  const visibles = enVie
    ? ronds.filter((rond) => rond.vivant && rond.rang >= seuilTuto)
    : ronds.filter(
        (rond) =>
          (rond.ailleurs || !cacheSousSpheres(rond.maisonX, rond.maisonY, zones)) &&
          (apparition >= 1 || rond.rang < apparition),
      );
  // Points des ondes (partout, y compris au milieu de la vidéo)
  const vertes = enPrelude ? ronds.filter((rond) => rond.onde > SEUIL_BLANC) : [];

  if (enVie) {
    for (const cellule of grille) cellule.length = 0;
    for (const rond of visibles) {
      const colonne = Math.max(0, Math.min(colonnesGrille - 1, Math.floor(rond.x / RAYON_VOISINS)));
      const ligne = Math.max(0, Math.min(lignesGrille - 1, Math.floor(rond.y / RAYON_VOISINS)));
      grille[ligne * colonnesGrille + colonne].push(rond);
    }
    for (const rond of visibles) rond.nager(dt, vie);
    // Entraînés par le scroll : ils remontent avec la page, un peu moins vite qu'elle.
    if (derive) {
      for (const rond of visibles) rond.y = (((rond.y - derive * ENTRAINEMENT) % hauteur) + hauteur) % hauteur;
    }
  } else {
    for (const rond of ronds) rond.reposer(dt, temps, p);
    faireDesOndes(temps);
  }

  // Clairière autour de la nav. Repliée : autour du « + ». Dépliée : autour de tout le menu.
  // Elle glisse vers sa nouvelle taille au lieu de sauter : les points s'effacent en vague.
  const cible = (navigation.classList.contains("ouvert") ? navigation : boutonMenu).getBoundingClientRect();
  if (!clairiere) clairiere = { left: cible.left, top: cible.top, right: cible.right, bottom: cible.bottom };
  const suivi = 1 - Math.pow(1 - VITESSE_CLAIRIERE, dt);
  for (const cote of ["left", "top", "right", "bottom"]) {
    clairiere[cote] += (cible[cote] - clairiere[cote]) * suivi;
  }
  // Coins arrondis : on mesure la distance de chaque point au rectangle
  const aDessiner = visibles.filter((rond) => {
    const dx = Math.max(clairiere.left - rond.x, 0, rond.x - clairiere.right);
    const dy = Math.max(clairiere.top - rond.y, 0, rond.y - clairiere.bottom);
    return dx * dx + dy * dy > MARGE_NAV * MARGE_NAV;
  });

  derive = 0;
  pinceau.clearRect(0, 0, largeur, hauteur);
  // Vert pendant l'intro, glisse vers le noir pendant le réveil des têtards
  const versNoir = introVerte ? douceur(eveil) : 1;
  teinte = GRILLE_VERTE.map((c, i) => c + (GRILLE_NOIRE[i] - c) * versNoir);
  pinceau.strokeStyle = couleurGrille();
  pinceau.lineWidth = 1;
  pinceau.lineJoin = "round";
  dessinerQueues(aDessiner.filter((rond) => rond.queue > 0.02));
  dessinerCorps(aDessiner, p);
  // Les points verts sont dessinés par jumelles.js, par-dessus la vidéo (calque au-dessus de celui-ci)
  window.POINTS_ONDE = vertes;
  window.RONDS_GRILLE = ronds; // jumelles.js y pose les points blancs du prélude
  window.COULEUR_GRILLE = couleurGrille();
  for (const rond of ronds) rond.affiche = false;
  for (const rond of aDessiner) rond.affiche = true;

  requestAnimationFrame(animer);
}

redimensionner();
window.addEventListener("resize", redimensionner);

window.addEventListener(
  "scroll",
  () => {
    derive += window.scrollY - dernierScroll;
    dernierScroll = window.scrollY;
  },
  { passive: true },
);

// Easter egg : pendant la vidéo, un clic fait tomber une goutte à cet endroit
window.addEventListener("click", (e) => {
  const prelude = window.INTRO_STATE?.prelude ?? 1;
  if (prelude >= GOUTTES_ARRET[1] || ondes.length >= GOUTTES_CLIC_MAX) return;
  if (e.target.closest("a, button, .nav")) return;
  const cadre = bassin.getBoundingClientRect();
  ondes.push({
    x: e.clientX - cadre.left,
    y: e.clientY - cadre.top,
    debut: performance.now(),
    duree: ONDE_DUREE[0] + Math.random() * (ONDE_DUREE[1] - ONDE_DUREE[0]),
    vitesse: ONDE_VITESSE * (0.75 + Math.random() * 0.5),
    largeur: ONDE_LARGEUR * (0.7 + Math.random() * 0.6),
  });
});

// Le canvas laisse passer les clics : la souris est suivie sur toute la fenêtre.
window.addEventListener("pointermove", (e) => {
  const cadre = bassin.getBoundingClientRect();
  souris = { x: e.clientX - cadre.left, y: e.clientY - cadre.top };
});

document.documentElement.addEventListener("pointerleave", () => {
  souris = null;
});

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  pinceau.strokeStyle = COULEUR;
  pinceau.lineWidth = 1;
  dessinerCorps(ronds, 0);
} else {
  requestAnimationFrame(animer);
}
