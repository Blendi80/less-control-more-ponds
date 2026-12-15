// =====================================================================
// Traces : dès que les têtards prennent vie (fin de l'intro) et jusqu'à la fin du site,
// des traces sinueuses apparaissent au hasard, se dessinent, restent un moment puis s'effacent.
// Style repris du sketch Processing (mode « Outline ») : un trait épais noir
// recouvert d'un trait blanc plus fin → un tube creux qui boucle.
// La direction suit un champ de bruit (Perlin), comme fieldAngle() dans le .pde.
// =====================================================================

(() => {
  const toile = document.getElementById("traces");
  const sectionIntro = document.getElementById("intro");
  if (!toile || !sectionIntro) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const crayon = toile.getContext("2d");

  // --- Réglages
  const SEUIL = 0.87; // même seuil que l'éveil des têtards (bassin.js : SEUIL_VIE)
  // Pendant l'éveil des têtards, on les laisse seuls : la première trace attend, puis une seule à la fois.
  // Plus bas (tuto, FAQ), quelques traces de plus.
  const MAX_TRACES_INTRO = 1; // traces en même temps tant que l'intro est à l'écran
  const MAX_TRACES = 3; // traces en même temps sur le tuto et la FAQ
  const ATTENTE_EVEIL = 3500; // ms après l'éveil avant la première trace
  const PAUSE = [1200, 2600]; // ms entre deux nouvelles traces
  const PAS = 2; // longueur d'un pas (px), comme stepSize dans le .pde
  const PAS_PAR_IMAGE = 2; // vitesse de dessin (pas par image, ~60 images/s)
  const PAS_EFFACEMENT = 2; // vitesse à laquelle la queue rattrape la tête
  const LONGUEUR = [400, 1000]; // nombre de pas d'une trace
  const TENUE = [1500, 3500]; // ms pendant lesquelles la trace reste entière avant de s'effacer
  const ECHELLE_BRUIT = 0.006; // noiseScale
  const COURBURE = 0.22; // virage max par pas (rad) : boucles plus ou moins serrées
  const LARGEUR = window.innerWidth < 760 ? 10 : 13; // épaisseur du tube (px)
  const CONTOUR = 2; // épaisseur du trait noir de chaque côté (px)
  const ENCRE = "#222";

  // --- Bruit de Perlin 3D (version « improved noise »)
  const perm = new Uint8Array(512);
  {
    const p = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  }
  const lisse = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const mel = (a, b, t) => a + t * (b - a);
  function grad(h, x, y, z) {
    const g = h & 15;
    const u = g < 8 ? x : y;
    const v = g < 4 ? y : g === 12 || g === 14 ? x : z;
    return ((g & 1) ? -u : u) + ((g & 2) ? -v : v);
  }
  function bruit(x, y, z) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    const u = lisse(x);
    const v = lisse(y);
    const w = lisse(z);
    const A = perm[X] + Y;
    const AA = perm[A] + Z;
    const AB = perm[A + 1] + Z;
    const B = perm[X + 1] + Y;
    const BA = perm[B] + Z;
    const BB = perm[B + 1] + Z;
    return mel(
      mel(mel(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), mel(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
      mel(
        mel(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
        mel(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u),
        v,
      ),
      w,
    ); // ≈ -1 → 1
  }

  // 3 octaves, comme dans le .pde (falloff 0.6)
  function champ(x, y, t) {
    let n = 0;
    let amp = 1;
    let f = ECHELLE_BRUIT;
    let total = 0;
    for (let o = 0; o < 3; o++) {
      n += bruit(x * f, y * f, t) * amp;
      total += amp;
      f *= 2;
      amp *= 0.6;
    }
    return n / total;
  }

  // --- Taille du calque
  let largeur = 0;
  let hauteur = 0;
  function redimensionner() {
    // Taille du calque (100lvh) : stable quand la barre du navigateur bouge sur téléphone
    const l = toile.clientWidth || window.innerWidth;
    const h = toile.clientHeight || window.innerHeight;
    if (l === largeur && h === hauteur) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    largeur = l;
    hauteur = h;
    toile.width = Math.round(largeur * d);
    toile.height = Math.round(hauteur * d);
    crayon.setTransform(d, 0, 0, d, 0, 0);
  }
  redimensionner();
  window.addEventListener("resize", redimensionner);

  // --- Une trace : la tête avance pas à pas, puis la queue la rattrape et elle disparaît
  const hasard = (a, b) => a + Math.random() * (b - a);

  function nouvelleTrace() {
    const marge = 40;
    return {
      pts: [[hasard(marge, largeur - marge), hasard(marge, hauteur - marge)]],
      angle: Math.random() * Math.PI * 2,
      t: Math.random() * 1000,
      graine: Math.random() * 100,
      longueur: Math.round(hasard(LONGUEUR[0], LONGUEUR[1])),
      queue: 0, // indice du premier point encore visible
      finie: false,
      reste: 0, // ms restantes avant l'effacement, une fois la trace finie
      credit: 0, // pas accumulés (vitesse < 1 pas par image possible)
    };
  }

  function avancer(tr, vite, dt) {
    if (!tr.finie) {
      tr.credit += PAS_PAR_IMAGE * vite * (dt / 16.67);
      while (tr.credit >= 1 && !tr.finie) {
        tr.credit -= 1;
        const [x, y] = tr.pts[tr.pts.length - 1];
        // Virage donné par le champ de bruit → boucles et longues courbes
        tr.angle += champ(x, y, tr.t + tr.graine) * COURBURE * 2.4;
        tr.t += 0.01;
        const nx = x + Math.cos(tr.angle) * PAS;
        const ny = y + Math.sin(tr.angle) * PAS;
        const dehors = nx < 10 || nx > largeur - 10 || ny < 10 || ny > hauteur - 10;
        if (dehors || tr.pts.length >= tr.longueur) {
          tr.finie = true;
          tr.reste = hasard(TENUE[0], TENUE[1]) / vite;
        } else tr.pts.push([nx, ny]);
      }
    } else if (tr.reste > 0) {
      // Trace entière : elle reste un moment à l'écran
      tr.reste -= dt * vite;
    } else {
      // Puis elle « se termine » : la queue avance jusqu'à la tête
      tr.queue += PAS_EFFACEMENT * vite * (dt / 16.67);
    }
    return tr.queue < tr.pts.length - 1;
  }

  function tracer(tr) {
    const debut = Math.floor(tr.queue);
    if (tr.pts.length - debut < 2) return;
    crayon.beginPath();
    crayon.moveTo(tr.pts[debut][0], tr.pts[debut][1]);
    for (let i = debut + 1; i < tr.pts.length; i++) crayon.lineTo(tr.pts[i][0], tr.pts[i][1]);
    // Tube : trait noir épais, puis trait blanc plus fin par-dessus
    crayon.strokeStyle = ENCRE;
    crayon.lineWidth = LARGEUR;
    crayon.stroke();
    crayon.strokeStyle = "#fff";
    crayon.lineWidth = LARGEUR - CONTOUR * 2;
    crayon.stroke();
  }

  // --- Boucle
  let traces = [];
  let prochaine = 0;
  let avant = performance.now();
  let etaitActif = false;

  function animer(temps) {
    const dt = Math.min(50, temps - avant);
    avant = temps;
    const p = (window.INTRO_STATE && window.INTRO_STATE.progress) || 0;
    // Actif dès l'éveil des têtards, puis tout le reste du site (tuto, FAQ)
    const actif = p >= SEUIL;

    // À l'éveil : trois traces partent tout de suite, les autres suivent vite
    if (actif && !etaitActif) prochaine = temps + ATTENTE_EVEIL;
    etaitActif = actif;
    const dansIntro = sectionIntro.getBoundingClientRect().bottom > hauteur * 0.5;
    const max = dansIntro ? MAX_TRACES_INTRO : MAX_TRACES;
    if (actif && traces.length < max && temps >= prochaine) {
      traces.push(nouvelleTrace());
      prochaine = temps + hasard(PAUSE[0], PAUSE[1]);
    }

    // En remontant avant l'éveil : les traces en cours se terminent plus vite
    const vite = actif ? 1 : 3;
    if (!actif) for (const tr of traces) tr.finie = true;
    traces = traces.filter((tr) => avancer(tr, vite, dt));

    crayon.clearRect(0, 0, largeur, hauteur);
    crayon.lineCap = "round";
    crayon.lineJoin = "round";
    for (const tr of traces) tracer(tr);

    requestAnimationFrame(animer);
  }
  requestAnimationFrame(animer);
})();
