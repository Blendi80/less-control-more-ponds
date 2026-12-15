// Traductions du site : FR / EN / DE / IT.
// Dans le HTML, un élément avec data-i18n="cle" reçoit le texte correspondant.
// Les clés avec des points désignent un chemin : "etapes.0.titre" = TRADUCTIONS[langue].etapes[0].titre
// Le slogan reste en anglais dans toutes les langues (signature de campagne) : à changer ici si besoin.

const LANGUES = ["fr", "en", "de", "it"];
const LANGUE_PAR_DEFAUT = "fr";

const TRADUCTIONS = {
  fr: {
    titre: "Less control, more ponds",
    nav: { intro: "Pourquoi des étangs", tuto: "Créer un étang", faq: "FAQ", vue: "Images dans les jumelles", moitie: "Tuto : grande image", vert: "Intro en vert" },
    intro: {
      prelude: [
        "Les étangs",
        "Quelques mètres carrés d'eau, et la vie s'installe.",
        "Grenouilles, tritons, libellules, oiseaux : tous en ont besoin pour vivre.",
        "Pourtant, ils se font de plus en plus rares.",
        "Observons de plus près.",
      ],
      t0: "Les villes s'étendent,<br />les habitats rétrécissent,<br />la biodiversité décline",
      d1: "des mares et étangs de Suisse<br />ont disparu en 150 ans",
      s1: '<a href="https://karch-ge.ch/projets-en-cours/101-etangs/101-etangs-contexte/" target="_blank" rel="noopener">Source : KARCH-GE, projet 101 étangs</a>',
      d2: "de surfaces imperméabilisées en Suisse<br />entre 1985 et 2018",
      s2: '<a href="https://statistik.admin.ch/fr/themes/espace-environnement/utilisation-couverture-du-sol" target="_blank" rel="noopener">Source : Office fédéral de la statistique (OFS), statistique de la superficie</a>',
      d3: "des espèces d'amphibiens de Suisse sont menacées<br />(15 sur 19)",
      s3: '<a href="https://www.infofauna.ch/sites/default/files/files/publications/liste_rouge_des_especesmenaceesensuisseamphibiens.pdf" target="_blank" rel="noopener">Source : Liste rouge des amphibiens, OFEV &amp; info fauna, 2023</a>',
      t4: "même de petites interventions<br />en faveur de la faune<br />peuvent nécessiter une autorisation",
      t5: "Qui décide si les autres espèces<br />ont de la place pour vivre ?",
      gauche: "Less control",
      droite: "More ponds",
      passage: "Alors faisons-leur de la place.",
    },
    tuto: { label: "Tutoriel", titre: "Créez votre étang,<br />étape par étape", etang: "Étang naturel", poubelle: "Poubellarium", aide: "Un jardin ? L'étang naturel. Un balcon ou une terrasse ? Le poubellarium.", but: "Le but", butTexte: "Un peu d'eau, quelques plantes, et la vie revient d'elle-même. Less control, more ponds." },
    etapes: [
      {
        titre: "Se préparer",
        notes: ["Veste imperméable", "Habits qui peuvent se salir"],
        texte:
          "Avant de commencer, enfilez des habits qui peuvent se salir, des bottes et des gants. Choisissez un endroit ensoleillé une bonne partie de la journée, à l'écart des grands arbres, et rassemblez le matériel : pelle, grillage, membrane géotextile, bâche EPDM et quelques pierres.",
      },
      {
        titre: "Creuser un trou",
        notes: ["Pelle", "Profondeur ≥ 80 cm"],
        texte:
          "Tracez la forme de l'étang, puis creusez en paliers : une zone peu profonde sur les bords pour les plantes et les animaux qui viennent boire, et une zone d'au moins 80 cm pour que l'eau ne gèle pas jusqu'au fond en hiver. Retirez les cailloux et les racines.",
      },
      {
        titre: "Enlever la terre",
        notes: ["Brouette", "Terre à réutiliser"],
        texte:
          "Évacuez la terre avec une brouette. Gardez-en une partie pour modeler les bords ou former une petite butte à côté de l'étang, et mettez de côté les mottes de mousse ou d'herbe : elles habilleront les berges à la fin.",
      },
      {
        titre: "Installer un grillage de protection",
        notes: ["Grillage anti-taupes", "Au fond du trou"],
        texte:
          "Tapissez le fond et les parois du trou d'un grillage à mailles fines. Il empêche les taupes et les campagnols de percer la bâche par en dessous.",
      },
      {
        titre: "Poser la membrane géotextile",
        notes: ["Membrane géotextile", "Protège des cailloux"],
        texte:
          "Recouvrez le grillage d'une première bâche de protection : la membrane géotextile. Ce feutre épais protège la bâche étanche des cailloux, des racines et des arêtes du grillage.",
      },
      {
        titre: "Poser la bâche EPDM",
        notes: ["Bâche EPDM imperméable", "Gants", "Marge ≈ 30 cm"],
        texte:
          "Déroulez la bâche EPDM, imperméable, par-dessus la membrane en la laissant épouser les paliers. Gardez une marge d'environ 30 cm tout autour, à cacher sous des pierres ou de la terre. Souple et résistante au soleil, elle peut durer plusieurs dizaines d'années.",
      },
      {
        titre: "Remplir d'eau",
        notes: ["Eau de pluie", "Remplir lentement"],
        texte:
          "Remplissez l'étang lentement, idéalement avec de l'eau de pluie, moins calcaire et moins riche en nitrates que l'eau du robinet. Le poids de l'eau plaque la bâche contre le sol : profitez-en pour ajuster les plis.",
      },
      {
        titre: "Installer des plantes aquatiques",
        notes: ["Plantes aquatiques", "Bassin rempli"],
        texte:
          "Installez des plantes adaptées à chaque profondeur : plantes de berge sur les bords, plantes immergées qui oxygènent l'eau, nénuphars dans la zone profonde. Choisissez des espèces indigènes et évitez les poissons, qui mangeraient les larves et les têtards.",
      },
      {
        titre: "Laisser le temps faire son œuvre",
        notes: ["La vie s'installe", "Patience"],
        texte:
          "Maintenant, ne faites plus rien. En quelques semaines arrivent les premiers insectes, puis les libellules, les grenouilles et les tritons. Laissez l'étang évoluer librement : moins de contrôle, plus de vie.",
      },
    ],
    etapesPoubelle: [
      {
        titre: "Se préparer",
        notes: ["Veste imperméable", "Habits qui peuvent se salir"],
        texte:
          "Pas besoin de gros travaux : un poubellarium se fait en une après-midi, même sur un balcon ou une terrasse. Enfilez des habits qui peuvent se salir et rassemblez le matériel : une poubelle, des plantes aquatiques, quelques pierres et de l'eau.",
      },
      {
        titre: "Choisir une poubelle",
        notes: ["Poubelle étanche", "Sans trou"],
        texte:
          "Prenez une grande poubelle solide et étanche, sans trou. Placez-la dans un coin qui reçoit quelques heures de soleil par jour. Vous pouvez la poser telle quelle ou l'enterrer jusqu'au bord, pour que les animaux y accèdent plus facilement.",
      },
      {
        titre: "Remplir d'eau",
        notes: ["Remplir doucement", "Eau de pluie"],
        texte:
          "Remplissez la poubelle doucement, idéalement avec de l'eau de pluie, moins calcaire et moins riche en nitrates que l'eau du robinet. Arrêtez-vous à quelques centimètres du bord : les plantes et les pierres feront monter le niveau.",
      },
      {
        titre: "Installer les plantes aquatiques",
        notes: ["Plantes aquatiques", "Plantes indigènes"],
        texte:
          "Déposez quelques pierres au fond, puis les plantes dans leur pot : des plantes immergées qui oxygènent l'eau et une ou deux plantes de berge posées sur des pierres. Ajoutez une branche ou un tas de pierres qui dépasse de l'eau : les animaux pourront entrer et sortir sans se noyer.",
      },
      {
        titre: "Laisser le temps faire son œuvre",
        notes: ["Patience", "On laisse faire"],
        texte:
          "Maintenant, laissez faire. En quelques semaines arrivent les premiers insectes, puis peut-être des libellules et des grenouilles. Pas de poissons, pas de grand nettoyage : moins de contrôle, plus de vie.",
      },
    ],
    archive: {"lieu": "Lieu", "annee": "Créé en", "surface": "Surface", "profondeur": "Profondeur max.", "especes": "Espèces observées", "fictif": "Données fictives : exemple en attendant les archives de KARCH-GE", "fermer": "Fermer", "voir": "Voir l'archive", "cliquer": "(Cliquer pour plus d'infos)", "precedente": "Archive précédente", "suivante": "Archive suivante", "indice": "Cliquez sur une grenouille pour voir les archives", "indiceTactile": "Touchez une grenouille pour voir les archives"},
    especes: {"tritonAlpestre": "Triton alpestre", "grenouilleRousse": "Grenouille rousse", "crapaudCommun": "Crapaud commun", "sonneur": "Sonneur à ventre jaune", "alyte": "Alyte accoucheur", "libellule": "Libellule déprimée", "grenouilleVerte": "Grenouille verte"},
    faqTitre: "Questions fréquentes",
    faq: [
      {
        q: "Un étang attire-t-il les moustiques ?",
        r: "Pas un étang vivant. Les larves de moustiques y sont mangées par leurs prédateurs naturels : larves de libellules, tritons, insectes aquatiques. Ce sont surtout les petites eaux stagnantes sans vie (soucoupes, bidons, gouttières) qui posent problème.",
      },
      {
        q: "Est-ce dangereux pour les enfants ?",
        r: "Des berges en pente douce, une végétation dense et quelques plantes épineuses en bordure limitent fortement les risques. Comme près de tout point d'eau, les jeunes enfants doivent rester sous surveillance.",
      },
      {
        q: "Les grenouilles vont-elles faire du bruit ?",
        r: "Certaines espèces chantent fort au printemps. Selon le KARCH-GE, on peut éviter d'attirer les espèces les plus bruyantes.",
      },
      {
        q: "Puis-je mettre des poissons ?",
        r: "Mieux vaut éviter : ils mangent les larves et les têtards.",
      },
    ],
  },

  en: {
    titre: "Less control, more ponds",
    nav: { intro: "Why ponds", tuto: "Build a pond", faq: "FAQ", vue: "Images in the binoculars", moitie: "Tutorial: large image", vert: "Green intro" },
    intro: {
      prelude: [
        "Ponds",
        "A few square metres of water, and life moves in.",
        "Frogs, newts, dragonflies, birds: they all need them to live.",
        "Yet they are becoming rarer and rarer.",
        "Let's take a closer look.",
      ],
      t0: "Urban areas are expanding,<br />habitats shrinking,<br />biodiversity declining",
      d1: "of Switzerland's ponds and pools<br />have disappeared in 150 years",
      s1: '<a href="https://karch-ge.ch/projets-en-cours/101-etangs/101-etangs-contexte/" target="_blank" rel="noopener">Source: KARCH-GE, “101 étangs” project</a>',
      d2: "of sealed surfaces in Switzerland<br />between 1985 and 2018",
      s2: '<a href="https://statistik.admin.ch/fr/themes/espace-environnement/utilisation-couverture-du-sol" target="_blank" rel="noopener">Source: Swiss Federal Statistical Office (FSO), land use statistics</a>',
      d3: "of Swiss amphibian species are threatened<br />(15 out of 19)",
      s3: '<a href="https://www.infofauna.ch/sites/default/files/files/publications/liste_rouge_des_especesmenaceesensuisseamphibiens.pdf" target="_blank" rel="noopener">Source: Red List of amphibians, FOEN &amp; info fauna, 2023</a>',
      t4: "even small interventions<br />that support wildlife<br />can require permission",
      t5: "Who decides whether other species<br />have space to grow?",
      gauche: "Less control",
      droite: "More ponds",
      passage: "So let's make room for them.",
    },
    tuto: { label: "Tutorial", titre: "Build your pond,<br />step by step", etang: "Natural pond", poubelle: "Bin pond", aide: "A garden? The natural pond. A balcony or terrace? The bin pond.", but: "The goal", butTexte: "A little water, a few plants, and life comes back on its own. Less control, more ponds." },
    etapes: [
      {
        titre: "Get ready",
        notes: ["Waterproof jacket", "Clothes that can get dirty"],
        texte:
          "Before you start, put on clothes that can get dirty, boots and gloves. Choose a spot that gets sun for a good part of the day, away from large trees, and gather your materials: shovel, wire mesh, geotextile membrane, EPDM liner and a few stones.",
      },
      {
        titre: "Dig a hole",
        notes: ["Shovel", "Depth ≥ 80 cm"],
        texte:
          "Mark out the shape of the pond, then dig in terraces: a shallow zone along the edges for plants and for animals that come to drink, and a zone at least 80 cm deep so the water doesn't freeze all the way to the bottom in winter. Remove stones and roots.",
      },
      {
        titre: "Remove the soil",
        notes: ["Wheelbarrow", "Soil to reuse"],
        texte:
          "Clear the soil away with a wheelbarrow. Keep some of it to shape the edges or build a small mound next to the pond, and set aside the clumps of moss or grass: they will cover the banks at the end.",
      },
      {
        titre: "Install a protective mesh",
        notes: ["Anti-mole mesh", "At the bottom of the hole"],
        texte:
          "Line the bottom and sides of the hole with fine wire mesh. It stops moles and voles from piercing the liner from below.",
      },
      {
        titre: "Lay the geotextile membrane",
        notes: ["Geotextile membrane", "Protects from stones"],
        texte:
          "Cover the mesh with a first protective layer: the geotextile membrane. This thick felt protects the waterproof liner from stones, roots and the sharp edges of the mesh.",
      },
      {
        titre: "Lay the EPDM liner",
        notes: ["Waterproof EPDM liner", "Gloves", "Margin ≈ 30 cm"],
        texte:
          "Unroll the waterproof EPDM liner over the membrane, letting it follow the terraces. Leave a margin of about 30 cm all around, to be hidden under stones or soil. Flexible and resistant to sunlight, it can last for several decades.",
      },
      {
        titre: "Fill with water",
        notes: ["Rainwater", "Fill slowly"],
        texte:
          "Fill the pond slowly, ideally with rainwater, which contains less lime and fewer nitrates than tap water. The weight of the water presses the liner against the ground: use this moment to smooth out the folds.",
      },
      {
        titre: "Add aquatic plants",
        notes: ["Aquatic plants", "Filled pond"],
        texte:
          "Add plants suited to each depth: marginal plants along the edges, submerged plants that oxygenate the water, and water lilies in the deep zone. Choose native species and avoid fish, which would eat the larvae and tadpoles.",
      },
      {
        titre: "Let time do its work",
        notes: ["Life moves in", "Patience"],
        texte:
          "Now, do nothing more. Within a few weeks the first insects arrive, then dragonflies, frogs and newts. Let the pond evolve freely: less control, more life.",
      },
    ],
    etapesPoubelle: [
      {
        titre: "Get ready",
        notes: ["Waterproof jacket", "Clothes that can get dirty"],
        texte:
          "No big works needed: a bin pond takes an afternoon, even on a balcony or terrace. Put on clothes that can get dirty and gather your materials: a bin, aquatic plants, a few stones and water.",
      },
      {
        titre: "Choose a bin",
        notes: ["Watertight bin", "No holes"],
        texte:
          "Take a large, sturdy, watertight bin with no holes. Place it in a spot that gets a few hours of sun a day. You can stand it as it is or bury it up to the rim, so animals can reach it more easily.",
      },
      {
        titre: "Fill with water",
        notes: ["Pour gently", "Rainwater"],
        texte:
          "Fill the bin gently, ideally with rainwater, which contains less lime and fewer nitrates than tap water. Stop a few centimetres below the rim: the plants and stones will raise the level.",
      },
      {
        titre: "Add aquatic plants",
        notes: ["Aquatic plants", "Native plants"],
        texte:
          "Put a few stones at the bottom, then the plants in their pots: submerged plants that oxygenate the water and one or two marginal plants set on stones. Add a branch or a pile of stones sticking out of the water so animals can get in and out without drowning.",
      },
      {
        titre: "Let time do its work",
        notes: ["Patience", "Let it be"],
        texte:
          "Now, let it be. Within a few weeks the first insects arrive, then perhaps dragonflies and frogs. No fish, no big clean-ups: less control, more life.",
      },
    ],
    archive: {"lieu": "Location", "annee": "Created in", "surface": "Surface", "profondeur": "Max. depth", "especes": "Species observed", "fictif": "Fictional data: placeholder until the KARCH-GE archives", "fermer": "Close", "voir": "View archive", "cliquer": "(Click for more info)", "precedente": "Previous archive", "suivante": "Next archive", "indice": "Click a frog to see the archives", "indiceTactile": "Tap a frog to see the archives"},
    especes: {"tritonAlpestre": "Alpine newt", "grenouilleRousse": "Common frog", "crapaudCommun": "Common toad", "sonneur": "Yellow-bellied toad", "alyte": "Midwife toad", "libellule": "Broad-bodied chaser", "grenouilleVerte": "Green frog"},
    faqTitre: "Frequently asked questions",
    faq: [
      {
        q: "Will a pond attract mosquitoes?",
        r: "Not a living pond. Mosquito larvae are eaten there by their natural predators: dragonfly larvae, newts and aquatic insects. The real problem is small, lifeless standing water (saucers, buckets, gutters).",
      },
      {
        q: "Is it dangerous for children?",
        r: "Gently sloping banks, dense vegetation and a few thorny plants along the edge greatly reduce the risks. As near any water, young children should always be supervised.",
      },
      {
        q: "Will the frogs be noisy?",
        r: "Some species sing loudly in spring. According to KARCH-GE, you can avoid attracting the noisiest species.",
      },
      {
        q: "Can I add fish?",
        r: "Better not: they eat the larvae and the tadpoles.",
      },
    ],
  },

  de: {
    titre: "Less control, more ponds",
    nav: { intro: "Warum Teiche", tuto: "Teich bauen", faq: "FAQ", vue: "Bilder im Fernglas", moitie: "Anleitung: grosses Bild", vert: "Intro in Grün" },
    intro: {
      prelude: [
        "Teiche",
        "Ein paar Quadratmeter Wasser, und schon zieht Leben ein.",
        "Frösche, Molche, Libellen, Vögel: Sie alle brauchen sie zum Leben.",
        "Doch sie werden immer seltener.",
        "Schauen wir genauer hin.",
      ],
      t0: "Städte wachsen,<br />Lebensräume schrumpfen,<br />die Artenvielfalt schwindet",
      d1: "der Teiche und Weiher der Schweiz<br />sind in 150 Jahren verschwunden",
      s1: '<a href="https://karch-ge.ch/projets-en-cours/101-etangs/101-etangs-contexte/" target="_blank" rel="noopener">Quelle: KARCH-GE, Projekt «101 étangs»</a>',
      d2: "versiegelte Flächen in der Schweiz<br />zwischen 1985 und 2018",
      s2: '<a href="https://statistik.admin.ch/fr/themes/espace-environnement/utilisation-couverture-du-sol" target="_blank" rel="noopener">Quelle: Bundesamt für Statistik (BFS), Arealstatistik</a>',
      d3: "der Amphibienarten der Schweiz sind gefährdet<br />(15 von 19)",
      s3: '<a href="https://www.infofauna.ch/sites/default/files/files/publications/rote_liste_der_gefaehrdetenartenderschweizamphibien.pdf" target="_blank" rel="noopener">Quelle: Rote Liste der Amphibien, BAFU &amp; info fauna, 2023</a>',
      t4: "selbst kleine Eingriffe<br />zugunsten der Tierwelt<br />können eine Bewilligung erfordern",
      t5: "Wer entscheidet, ob andere Arten<br />Raum zum Leben haben?",
      gauche: "Less control",
      droite: "More ponds",
      passage: "Also schaffen wir ihnen Platz.",
    },
    tuto: { label: "Anleitung", titre: "Bauen Sie Ihren Teich,<br />Schritt für Schritt", etang: "Naturteich", poubelle: "Tonnenteich", aide: "Ein Garten? Der Naturteich. Ein Balkon oder eine Terrasse? Der Tonnenteich.", but: "Das Ziel", butTexte: "Etwas Wasser, ein paar Pflanzen, und das Leben kehrt von selbst zurück. Less control, more ponds." },
    etapes: [
      {
        titre: "Sich vorbereiten",
        notes: ["Regenjacke", "Kleidung, die schmutzig werden darf"],
        texte:
          "Ziehen Sie vor dem Start Kleidung an, die schmutzig werden darf, dazu Stiefel und Handschuhe. Wählen Sie einen Ort, der einen guten Teil des Tages Sonne bekommt, abseits grosser Bäume, und legen Sie das Material bereit: Schaufel, Drahtgitter, Geotextil-Vlies, EPDM-Folie und einige Steine.",
      },
      {
        titre: "Ein Loch graben",
        notes: ["Schaufel", "Tiefe ≥ 80 cm"],
        texte:
          "Stecken Sie die Form des Teichs ab und graben Sie in Stufen: eine flache Zone am Rand für Pflanzen und für Tiere, die zum Trinken kommen, und eine Zone von mindestens 80 cm Tiefe, damit das Wasser im Winter nicht bis zum Grund gefriert. Entfernen Sie Steine und Wurzeln.",
      },
      {
        titre: "Die Erde abtragen",
        notes: ["Schubkarre", "Erde zum Wiederverwenden"],
        texte:
          "Transportieren Sie die Erde mit der Schubkarre ab. Behalten Sie einen Teil, um die Ränder zu formen oder neben dem Teich einen kleinen Hügel anzulegen, und legen Sie die Moos- oder Grassoden beiseite: Sie bedecken am Schluss die Ufer.",
      },
      {
        titre: "Ein Schutzgitter einlegen",
        notes: ["Maulwurfgitter", "Auf dem Grubenboden"],
        texte:
          "Legen Sie Boden und Wände der Grube mit einem feinmaschigen Drahtgitter aus. Es verhindert, dass Maulwürfe und Wühlmäuse die Folie von unten durchbeissen.",
      },
      {
        titre: "Das Geotextil-Vlies verlegen",
        notes: ["Geotextil-Vlies", "Schützt vor Steinen"],
        texte:
          "Bedecken Sie das Gitter mit einer ersten Schutzschicht: dem Geotextil-Vlies. Dieser dicke Filz schützt die wasserdichte Folie vor Steinen, Wurzeln und den scharfen Kanten des Gitters.",
      },
      {
        titre: "Die EPDM-Folie verlegen",
        notes: ["Wasserdichte EPDM-Folie", "Handschuhe", "Rand ≈ 30 cm"],
        texte:
          "Rollen Sie die wasserdichte EPDM-Folie über das Vlies aus, sodass sie den Stufen folgt. Lassen Sie rundherum einen Rand von etwa 30 cm, den Sie unter Steinen oder Erde verstecken. Flexibel und UV-beständig, kann sie mehrere Jahrzehnte halten.",
      },
      {
        titre: "Mit Wasser füllen",
        notes: ["Regenwasser", "Langsam füllen"],
        texte:
          "Füllen Sie den Teich langsam, am besten mit Regenwasser, das weniger Kalk und weniger Nitrat enthält als Leitungswasser. Das Gewicht des Wassers drückt die Folie an den Boden: Nutzen Sie den Moment, um die Falten zu glätten.",
      },
      {
        titre: "Wasserpflanzen einsetzen",
        notes: ["Wasserpflanzen", "Gefüllter Teich"],
        texte:
          "Setzen Sie Pflanzen, die zur jeweiligen Tiefe passen: Uferpflanzen am Rand, Unterwasserpflanzen, die das Wasser mit Sauerstoff versorgen, und Seerosen in der tiefen Zone. Wählen Sie einheimische Arten und verzichten Sie auf Fische: Sie würden die Larven und Kaulquappen fressen.",
      },
      {
        titre: "Der Zeit ihren Lauf lassen",
        notes: ["Das Leben zieht ein", "Geduld"],
        texte:
          "Jetzt tun Sie nichts mehr. Nach wenigen Wochen kommen die ersten Insekten, dann Libellen, Frösche und Molche. Lassen Sie den Teich sich frei entwickeln: weniger Kontrolle, mehr Leben.",
      },
    ],
    etapesPoubelle: [
      {
        titre: "Sich vorbereiten",
        notes: ["Regenjacke", "Kleidung, die schmutzig werden darf"],
        texte:
          "Keine grossen Arbeiten nötig: Ein Tonnenteich ist an einem Nachmittag gemacht, sogar auf dem Balkon oder der Terrasse. Ziehen Sie Kleidung an, die schmutzig werden darf, und legen Sie das Material bereit: eine Tonne, Wasserpflanzen, einige Steine und Wasser.",
      },
      {
        titre: "Eine Tonne wählen",
        notes: ["Dichte Tonne", "Ohne Löcher"],
        texte:
          "Nehmen Sie eine grosse, stabile und dichte Tonne ohne Löcher. Stellen Sie sie an einen Ort, der einige Stunden Sonne am Tag bekommt. Sie können sie einfach hinstellen oder bis zum Rand eingraben, damit Tiere sie leichter erreichen.",
      },
      {
        titre: "Mit Wasser füllen",
        notes: ["Sanft giessen", "Regenwasser"],
        texte:
          "Füllen Sie die Tonne sanft, am besten mit Regenwasser, das weniger Kalk und weniger Nitrat enthält als Leitungswasser. Hören Sie einige Zentimeter unter dem Rand auf: Pflanzen und Steine lassen den Wasserspiegel steigen.",
      },
      {
        titre: "Wasserpflanzen einsetzen",
        notes: ["Wasserpflanzen", "Einheimische Pflanzen"],
        texte:
          "Legen Sie einige Steine auf den Boden und setzen Sie dann die Pflanzen in ihren Töpfen ein: Unterwasserpflanzen, die das Wasser mit Sauerstoff versorgen, und ein bis zwei Uferpflanzen auf Steinen. Fügen Sie einen Ast oder einen Steinhaufen hinzu, der aus dem Wasser ragt: So können Tiere hinein und heraus, ohne zu ertrinken.",
      },
      {
        titre: "Der Zeit ihren Lauf lassen",
        notes: ["Geduld", "Einfach machen lassen"],
        texte:
          "Jetzt einfach machen lassen. Nach wenigen Wochen kommen die ersten Insekten, dann vielleicht Libellen und Frösche. Keine Fische, kein grosses Putzen: weniger Kontrolle, mehr Leben.",
      },
    ],
    archive: {"lieu": "Ort", "annee": "Angelegt", "surface": "Fläche", "profondeur": "Max. Tiefe", "especes": "Beobachtete Arten", "fictif": "Fiktive Daten: Beispiel bis zu den Archiven von KARCH-GE", "fermer": "Schliessen", "voir": "Archiv ansehen", "cliquer": "(Klicken für mehr Infos)", "precedente": "Vorheriges Archivbild", "suivante": "Nächstes Archivbild", "indice": "Klicken Sie auf einen Frosch, um die Archive zu sehen", "indiceTactile": "Tippen Sie auf einen Frosch, um die Archive zu sehen"},
    especes: {"tritonAlpestre": "Bergmolch", "grenouilleRousse": "Grasfrosch", "crapaudCommun": "Erdkröte", "sonneur": "Gelbbauchunke", "alyte": "Geburtshelferkröte", "libellule": "Plattbauch", "grenouilleVerte": "Wasserfrosch"},
    faqTitre: "Häufige Fragen",
    faq: [
      {
        q: "Zieht ein Teich Mücken an?",
        r: "Ein lebendiger Teich nicht. Mückenlarven werden dort von ihren natürlichen Feinden gefressen: Libellenlarven, Molche und Wasserinsekten. Das eigentliche Problem sind kleine, leblose Wasseransammlungen (Untersetzer, Kübel, Dachrinnen).",
      },
      {
        q: "Ist das gefährlich für Kinder?",
        r: "Flache Ufer, eine dichte Bepflanzung und einige dornige Pflanzen am Rand verringern die Risiken stark. Wie bei jedem Gewässer sollten kleine Kinder immer beaufsichtigt werden.",
      },
      {
        q: "Machen die Frösche Lärm?",
        r: "Manche Arten rufen im Frühling laut. Laut KARCH-GE lässt sich vermeiden, die lautesten Arten anzulocken.",
      },
      {
        q: "Kann ich Fische einsetzen?",
        r: "Besser nicht: Sie fressen die Larven und Kaulquappen.",
      },
    ],
  },

  it: {
    titre: "Less control, more ponds",
    nav: { intro: "Perché gli stagni", tuto: "Creare uno stagno", faq: "FAQ", vue: "Immagini nel binocolo", moitie: "Tutorial: immagine grande", vert: "Intro in verde" },
    intro: {
      prelude: [
        "Gli stagni",
        "Pochi metri quadrati d'acqua, e la vita si insedia.",
        "Rane, tritoni, libellule, uccelli: tutti ne hanno bisogno per vivere.",
        "Eppure stanno diventando sempre più rari.",
        "Guardiamo più da vicino.",
      ],
      t0: "Le città si espandono,<br />gli habitat si riducono,<br />la biodiversità diminuisce",
      d1: "degli stagni e delle pozze in Svizzera<br />sono scomparsi in 150 anni",
      s1: '<a href="https://karch-ge.ch/projets-en-cours/101-etangs/101-etangs-contexte/" target="_blank" rel="noopener">Fonte: KARCH-GE, progetto «101 étangs»</a>',
      d2: "di superfici impermeabilizzate in Svizzera<br />tra il 1985 e il 2018",
      s2: '<a href="https://statistik.admin.ch/fr/themes/espace-environnement/utilisation-couverture-du-sol" target="_blank" rel="noopener">Fonte: Ufficio federale di statistica (UST), statistica della superficie</a>',
      d3: "delle specie di anfibi in Svizzera sono minacciate<br />(15 su 19)",
      s3: '<a href="https://www.infofauna.ch/sites/default/files/files/publications/liste_rouge_des_especesmenaceesensuisseamphibiens.pdf" target="_blank" rel="noopener">Fonte: Lista Rossa degli anfibi, UFAM &amp; info fauna, 2023</a>',
      t4: "anche piccoli interventi<br />a favore della fauna<br />possono richiedere un'autorizzazione",
      t5: "Chi decide se le altre specie<br />hanno spazio per crescere?",
      gauche: "Less control",
      droite: "More ponds",
      passage: "Allora facciamo loro spazio.",
    },
    tuto: { label: "Tutorial", titre: "Crea il tuo stagno,<br />passo dopo passo", etang: "Stagno naturale", poubelle: "Stagno nel bidone", aide: "Un giardino? Lo stagno naturale. Un balcone o una terrazza? Lo stagno nel bidone.", but: "L'obiettivo", butTexte: "Un po' d'acqua, qualche pianta, e la vita torna da sola. Less control, more ponds." },
    etapes: [
      {
        titre: "Prepararsi",
        notes: ["Giacca impermeabile", "Abiti che si possono sporcare"],
        texte:
          "Prima di cominciare, indossa abiti che si possono sporcare, stivali e guanti. Scegli un punto soleggiato per buona parte della giornata, lontano dai grandi alberi, e prepara il materiale: pala, rete metallica, membrana geotessile, telo EPDM e qualche pietra.",
      },
      {
        titre: "Scavare una buca",
        notes: ["Pala", "Profondità ≥ 80 cm"],
        texte:
          "Traccia la forma dello stagno, poi scava a gradoni: una zona poco profonda lungo i bordi per le piante e per gli animali che vengono a bere, e una zona profonda almeno 80 cm perché l'acqua non geli fino al fondo in inverno. Togli sassi e radici.",
      },
      {
        titre: "Portare via la terra",
        notes: ["Carriola", "Terra da riutilizzare"],
        texte:
          "Porta via la terra con la carriola. Tienine una parte per modellare i bordi o fare una piccola collinetta accanto allo stagno, e metti da parte le zolle di muschio o d'erba: alla fine serviranno a rivestire le sponde.",
      },
      {
        titre: "Posare una rete di protezione",
        notes: ["Rete anti-talpe", "Sul fondo della buca"],
        texte:
          "Rivesti il fondo e le pareti della buca con una rete metallica a maglie fitte. Impedisce a talpe e arvicole di bucare il telo dal basso.",
      },
      {
        titre: "Posare la membrana geotessile",
        notes: ["Membrana geotessile", "Protegge dai sassi"],
        texte:
          "Copri la rete con un primo strato di protezione: la membrana geotessile. Questo feltro spesso protegge il telo impermeabile da sassi, radici e dagli spigoli della rete.",
      },
      {
        titre: "Posare il telo EPDM",
        notes: ["Telo EPDM impermeabile", "Guanti", "Margine ≈ 30 cm"],
        texte:
          "Srotola il telo EPDM impermeabile sopra la membrana, lasciandolo aderire ai gradoni. Lascia un margine di circa 30 cm tutt'intorno, da nascondere sotto pietre o terra. Flessibile e resistente al sole, può durare diversi decenni.",
      },
      {
        titre: "Riempire d'acqua",
        notes: ["Acqua piovana", "Riempire lentamente"],
        texte:
          "Riempi lo stagno lentamente, idealmente con acqua piovana, meno calcarea e meno ricca di nitrati dell'acqua del rubinetto. Il peso dell'acqua fa aderire il telo al terreno: approfittane per sistemare le pieghe.",
      },
      {
        titre: "Mettere le piante acquatiche",
        notes: ["Piante acquatiche", "Stagno riempito"],
        texte:
          "Metti piante adatte a ogni profondità: piante di sponda lungo i bordi, piante sommerse che ossigenano l'acqua e ninfee nella zona profonda. Scegli specie indigene ed evita i pesci, che mangerebbero le larve e i girini.",
      },
      {
        titre: "Lasciare fare al tempo",
        notes: ["La vita si insedia", "Pazienza"],
        texte:
          "Ora non fare più nulla. In poche settimane arrivano i primi insetti, poi le libellule, le rane e i tritoni. Lascia che lo stagno evolva liberamente: meno controllo, più vita.",
      },
    ],
    etapesPoubelle: [
      {
        titre: "Prepararsi",
        notes: ["Giacca impermeabile", "Abiti che si possono sporcare"],
        texte:
          "Niente grandi lavori: uno stagno nel bidone si fa in un pomeriggio, anche su un balcone o una terrazza. Indossa abiti che si possono sporcare e prepara il materiale: un bidone, piante acquatiche, qualche pietra e acqua.",
      },
      {
        titre: "Scegliere un bidone",
        notes: ["Bidone stagno", "Senza buchi"],
        texte:
          "Prendi un bidone grande, robusto e stagno, senza buchi. Mettilo in un punto che riceve qualche ora di sole al giorno. Puoi lasciarlo così o interrarlo fino al bordo, perché gli animali ci arrivino più facilmente.",
      },
      {
        titre: "Riempire d'acqua",
        notes: ["Versare piano", "Acqua piovana"],
        texte:
          "Riempi il bidone piano, idealmente con acqua piovana, meno calcarea e meno ricca di nitrati dell'acqua del rubinetto. Fermati qualche centimetro sotto il bordo: piante e pietre faranno salire il livello.",
      },
      {
        titre: "Mettere le piante acquatiche",
        notes: ["Piante acquatiche", "Piante indigene"],
        texte:
          "Metti qualche pietra sul fondo, poi le piante nei loro vasi: piante sommerse che ossigenano l'acqua e una o due piante di sponda appoggiate sulle pietre. Aggiungi un ramo o un mucchio di pietre che sporge dall'acqua: gli animali potranno entrare e uscire senza annegare.",
      },
      {
        titre: "Lasciare fare al tempo",
        notes: ["Pazienza", "Lasciar fare"],
        texte:
          "Ora lascia fare. In poche settimane arrivano i primi insetti, poi forse libellule e rane. Niente pesci, niente grandi pulizie: meno controllo, più vita.",
      },
    ],
    archive: {"lieu": "Luogo", "annee": "Creato nel", "surface": "Superficie", "profondeur": "Profondità max.", "especes": "Specie osservate", "fictif": "Dati fittizi: esempio in attesa degli archivi KARCH-GE", "fermer": "Chiudi", "voir": "Vedi l'archivio", "cliquer": "(Clicca per più informazioni)", "precedente": "Archivio precedente", "suivante": "Archivio successivo", "indice": "Clicca su una rana per vedere gli archivi", "indiceTactile": "Tocca una rana per vedere gli archivi"},
    especes: {"tritonAlpestre": "Tritone alpestre", "grenouilleRousse": "Rana temporaria", "crapaudCommun": "Rospo comune", "sonneur": "Ululone dal ventre giallo", "alyte": "Rospo ostetrico", "libellule": "Libellula depressa", "grenouilleVerte": "Rana verde"},
    faqTitre: "Domande frequenti",
    faq: [
      {
        q: "Uno stagno attira le zanzare?",
        r: "Non uno stagno vivo. Le larve di zanzara vengono mangiate dai loro predatori naturali: larve di libellula, tritoni e insetti acquatici. Il vero problema sono le piccole acque stagnanti senza vita (sottovasi, secchi, grondaie).",
      },
      {
        q: "È pericoloso per i bambini?",
        r: "Sponde in leggera pendenza, vegetazione fitta e qualche pianta spinosa sul bordo riducono molto i rischi. Come vicino a qualsiasi specchio d'acqua, i bambini piccoli vanno sempre sorvegliati.",
      },
      {
        q: "Le rane faranno rumore?",
        r: "Alcune specie cantano forte in primavera. Secondo il KARCH-GE, si può evitare di attirare le specie più rumorose.",
      },
      {
        q: "Posso mettere dei pesci?",
        r: "Meglio di no: mangiano le larve e i girini.",
      },
    ],
  },
};

function traduction(langue, cle) {
  return cle.split(".").reduce((objet, morceau) => (objet == null ? objet : objet[morceau]), TRADUCTIONS[langue]);
}

// Langue de départ : choix mémorisé, sinon langue du navigateur, sinon français.
function langueDeDepart() {
  try {
    const memorisee = localStorage.getItem("langue");
    if (LANGUES.includes(memorisee)) return memorisee;
  } catch (e) {}
  for (const l of navigator.languages || [navigator.language || ""]) {
    const code = l.slice(0, 2).toLowerCase();
    if (LANGUES.includes(code)) return code;
  }
  return LANGUE_PAR_DEFAUT;
}

let langueActive = LANGUE_PAR_DEFAUT;

function changerLangue(langue) {
  if (!LANGUES.includes(langue)) return;
  langueActive = langue;
  document.documentElement.lang = langue;
  document.title = traduction(langue, "titre");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const texte = traduction(langue, el.dataset.i18n);
    if (texte != null) el.innerHTML = texte;
  });
  document.querySelectorAll("[data-langue]").forEach((bouton) => {
    const actif = bouton.dataset.langue === langue;
    bouton.classList.toggle("actif", actif);
    bouton.setAttribute("aria-pressed", actif);
  });
  try {
    localStorage.setItem("langue", langue);
  } catch (e) {}
}
