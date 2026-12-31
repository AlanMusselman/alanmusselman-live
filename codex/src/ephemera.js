(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});
  const prng = CODEX.createRNG ? CODEX : (typeof require === 'function' ? require('./prng.js') : null);
  const world = CODEX.resolveEntity ? CODEX : (typeof require === 'function' ? require('./world_sim.js') : null);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Bespoke watermark copy per core & sealed chapter
  const CORE_WATERMARKS = {
    '0.1894.000000.A.0': { year: '1916', mill: 'BELLINI · GENOA', emblem: 'slit', ghost: 'Count not the pages; count the nights omitted.' },
    'I.1894.000001.A.0': { year: '1916', mill: 'BELLINI · GENOA', emblem: 'posthorn', ghost: 'RETURN DRY BEFORE OCTOBER 15, 1916' },
    'I.1894.000002.A.0': { year: '1916', mill: 'BELLINI · GENOA', emblem: 'posthorn', ghost: 'WOVEN INTO WET RAG TWENTY-TWO SUMMERS AHEAD' },
    'I.1894.000003.A.0': { year: '1916', mill: 'DOGGER · 54°11′N', emblem: 'slabs', ghost: 'M · E · R · I · D · I · A · N' },
    'II.1741.000001.A.0': { year: '1741', mill: 'SANTA CLARA · CÁDIZ', emblem: 'arch', ghost: 'Eleven strokes passed in silence before dawn.' },
    'II.1741.000002.A.0': { year: '1611', mill: 'SAN POLO · VENICE', emblem: 'grille', ghost: 'Lay Edition A beside the Venetian Quarto.' },
    'II.1741.000003.A.0': { year: '1611', mill: 'BRACCO · VENICE', emblem: 'slit', ghost: 'The chipped lower-case “r” keeps the debt honest.' },
    'III.1927.000001.A.0': { year: '1927', mill: 'ST. GILES · OXFORD', emblem: 'slit', ghost: 'Do not burn the third proof.' },
    'III.1927.000002.A.0': { year: '1916', mill: 'JUTLAND · C-7', emblem: 'anchor', ghost: 'Step every letter seven places back.' },
    'III.1927.000003.A.0': { year: '1916', mill: 'ROOM 40-B · LONDON', emblem: 'anchor', ghost: 'Z H S A T H Y R  →  −7' },
    'IV.1968.000001.A.0': { year: '1968', mill: 'BOREALIS-9 · 22 Hz', emblem: 'slabs', ghost: 'Twin walls · zero marine fouling · 1.8m gap' },
    'IV.1968.000002.A.0': { year: '1968', mill: 'DOGGER SHEAR · 22 Hz', emblem: 'slabs', ghost: 'Read the seven depth tags from top to bottom.' },
    'IV.1968.000003.A.0': { year: '1968', mill: 'REEL #0412 · BOREALIS', emblem: 'wave', ghost: 'Playback speed 0.5× reveals tomorrow’s citation.' },
    'V.1582.000001.A.0': { year: '1582', mill: 'DE NOCTIBUS RETENTIS', emblem: 'slit', ghost: 'Thursday Oct 4 → Friday Oct 15' },
    'V.1842.000002.A.0': { year: '1842', mill: 'VALLETTA · LOT 412', emblem: 'slit', ghost: 'Seven hammers fell for one surname.' },
    'V.1974.000003.A.0': { year: '1974', mill: 'TURKU · SLIDE #22', emblem: 'frond', ghost: 'The yellow lichen walks toward higher numbers.' },
    'VI.1999.000001.A.0': { year: '1999', mill: 'UNCOUNTED PRESS', emblem: 'slit', ghost: '1,351,505,412,096 front leaves · and counting' },
    'VI.2016.000002.A.0': { year: '2016', mill: 'MIRROR EDITION · Ω', emblem: 'grille', ghost: 'Switch to Edition G to read beneath the knife.' },
    'VI.2047.000003.A.0': { year: '2047', mill: 'UPPER BOUNDARY · Ω', emblem: 'slit', ghost: 'The press stays warm while you keep reading.' },
    'VII.1894.000001.A.0': { year: '1894', mill: 'SS CORMORANT · SLACK', emblem: 'slabs', ghost: 'Five seals wait behind the title leaf.' },
    'S.0000.DAY05.G.0': { year: '1582', mill: 'SEAL I · OCT 05', emblem: 'slit', ghost: 'First dawn outside the public bells.' },
    'S.0000.DAY08.G.0': { year: '1741', mill: 'SEAL II · OCT 08', emblem: 'arch', ghost: 'Both centuries sing across one crease.' },
    'S.0000.DAY11.G.0': { year: '1916', mill: 'SEAL III · OCT 11', emblem: 'anchor', ghost: 'Thirty-one dry boots on the quiet shelf.' },
    'S.0000.DAY13.G.0': { year: '1968', mill: 'SEAL IV · OCT 13', emblem: 'slabs', ghost: 'Only basalt, brine, and honest arithmetic.' },
    'S.0000.DAY15.G.0': { year: '2047', mill: 'SEAL V · OCT 15', emblem: 'slit', ghost: 'Witness registered. Keep your lamp trimmed.' },
  };

  function emblemMarkup(kind) {
    // Strictly simple heraldic laid-wire emblems — zero concentric orb-rings, zero tuning forks
    if (kind === 'posthorn') {
      return `<path d="M 215 352 Q 250 315 300 326 Q 355 338 388 300 L 424 300 Q 388 355 300 368 Q 245 376 215 352 Z" fill="none" stroke="currentColor" stroke-width="2.2"/>
              <line x1="255" y1="306" x2="255" y2="394" stroke="currentColor" stroke-width="1.3" stroke-dasharray="6,5"/>
              <line x1="385" y1="286" x2="385" y2="388" stroke="currentColor" stroke-width="1.3" stroke-dasharray="6,5"/>`;
    }
    if (kind === 'slabs') {
      return `<polygon points="262,258 294,254 294,412 254,416" fill="none" stroke="currentColor" stroke-width="2.4"/>
              <polygon points="346,254 378,260 386,416 346,412" fill="none" stroke="currentColor" stroke-width="2.4"/>
              <line x1="320" y1="266" x2="320" y2="404" stroke="currentColor" stroke-width="2"/>`;
    }
    if (kind === 'arch') {
      return `<path d="M 244 416 L 244 316 Q 320 236 396 316 L 396 416" fill="none" stroke="currentColor" stroke-width="2.3"/>
              <path d="M 268 416 L 268 326 Q 320 270 372 326 L 372 416" fill="none" stroke="currentColor" stroke-width="1.2"/>
              <line x1="226" y1="416" x2="414" y2="416" stroke="currentColor" stroke-width="1.8"/>`;
    }
    if (kind === 'anchor') {
      return `<line x1="320" y1="256" x2="320" y2="406" stroke="currentColor" stroke-width="2.4"/>
              <line x1="274" y1="292" x2="366" y2="292" stroke="currentColor" stroke-width="2.4"/>
              <path d="M 250 370 Q 272 416 320 416 Q 368 416 390 370" fill="none" stroke="currentColor" stroke-width="2.4"/>
              <polyline points="242,380 250,368 263,374" fill="none" stroke="currentColor" stroke-width="1.8"/>
              <polyline points="398,380 390,368 377,374" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    }
    if (kind === 'grille') {
      let cells = '';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const x = 224 + c * 32;
          const y = 290 + r * 32;
          const open = (r + c) % 3 === 1;
          cells += `<rect x="${x}" y="${y}" width="26" height="26" fill="none" stroke="currentColor" stroke-width="${open ? 2.2 : 0.9}" stroke-opacity="${open ? 0.9 : 0.4}"/>`;
        }
      }
      return cells;
    }
    if (kind === 'frond') {
      return `<line x1="320" y1="256" x2="320" y2="416" stroke="currentColor" stroke-width="2.2"/>
              <polygon points="320,282 272,268 282,294" fill="none" stroke="currentColor" stroke-width="1.7"/>
              <polygon points="320,282 368,268 358,294" fill="none" stroke="currentColor" stroke-width="1.7"/>
              <polygon points="320,330 254,312 268,342" fill="none" stroke="currentColor" stroke-width="1.7"/>
              <polygon points="320,330 386,312 372,342" fill="none" stroke="currentColor" stroke-width="1.7"/>
              <polygon points="320,378 278,366 286,390" fill="none" stroke="currentColor" stroke-width="1.7"/>
              <polygon points="320,378 362,366 354,390" fill="none" stroke="currentColor" stroke-width="1.7"/>`;
    }
    if (kind === 'wave') {
      let d = 'M 190 338';
      for (let x = 190; x <= 450; x += 10) {
        const y = 338 + Math.sin((x - 190) * 0.085) * 38;
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2"/>
              <line x1="190" y1="338" x2="450" y2="338" stroke="currentColor" stroke-width="1" stroke-dasharray="5,5"/>`;
    }
    // Default: split vertical slit between twin bars (the Codex's signature mark)
    return `<line x1="286" y1="252" x2="286" y2="418" stroke="currentColor" stroke-width="3.2"/>
            <line x1="354" y1="252" x2="354" y2="418" stroke="currentColor" stroke-width="3.2"/>
            <line x1="320" y1="234" x2="320" y2="436" stroke="currentColor" stroke-width="1.3" stroke-dasharray="8,6"/>
            <rect x="266" y="274" width="108" height="122" fill="none" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.6"/>`;
  }

  function generateWatermarkSVG(folio) {
    const key = (folio && (folio.baseCoord || folio.coord)) || '0.1894.000000.A.0';
    let spec = CORE_WATERMARKS[key];
    if (!spec) {
      const rng = prng.createRNG(`watermark:${key}`);
      const parsed = prng.parseCoord(folio && folio.coord) || { year: 1894 };
      const baseYear = parsed.year || 1894;
      const wmYear = Math.min(2047, baseYear + rng.int(11, 44));
      const mills = ['BELLINI · GENOA', 'SAN POLO · VENICE', 'DOGGER RAG MILL', 'CECIL COURT · PROOF', 'CÁDIZ SALTED LAID', 'TURKU RAG PRESS', 'VALLETTA VAULT'];
      const emblems = ['slit', 'posthorn', 'slabs', 'arch', 'anchor', 'grille', 'frond', 'wave'];
      const ghosts = [
        `Sheet cast ${wmYear - baseYear} years after its own dateline.`,
        `Pressed dry while the ordinary calendar skipped October.`,
        `Reverse margin reads: Look between the uncut folds.`,
        `One copy bound for Hull; one left warm on Cecil Court.`,
        `Every second copy differs by eleven minutes of latitude.`,
        `Listen eleven seconds past midnight before turning back.`,
      ];
      spec = {
        year: String(wmYear),
        mill: rng.pick(mills),
        emblem: rng.pick(emblems),
        ghost: rng.pick(ghosts),
      };
      if (folio && folio.kind === 'between') {
        spec.mill = 'UNCUT INSERT · Ω';
        spec.ghost = `Tucked silently inside ${folio.chapterLabel || 'the binding crease'}.`;
        spec.emblem = 'slit';
      }
    }

    const lines = [];
    // Laid paper fine horizontal wire lines
    for (let y = 18; y < 810; y += 16) {
      lines.push(`<line x1="0" y1="${y}" x2="640" y2="${y}" stroke="currentColor" stroke-opacity="0.16" stroke-width="0.6"/>`);
    }
    // Vertical chain-lines
    for (let x = 52; x < 640; x += 68) {
      lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="820" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>`);
    }

    return {
      year: spec.year,
      mill: spec.mill,
      ghost: spec.ghost,
      svg: `<svg class="watermark-svg" viewBox="0 0 640 820" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  ${lines.join('\n  ')}
  <g class="wm-emblem">
    ${emblemMarkup(spec.emblem)}
    <text x="320" y="498" text-anchor="middle" font-family="Georgia, serif" font-size="68" font-weight="700" letter-spacing="10" fill="none" stroke="currentColor" stroke-width="1.6">${esc(spec.year)}</text>
    <text x="320" y="534" text-anchor="middle" font-family="Georgia, serif" font-size="14" letter-spacing="4" fill="currentColor" fill-opacity="0.72">${esc(spec.mill)}</text>
    <text x="320" y="582" text-anchor="middle" font-family="Georgia, serif" font-size="13.5" font-style="italic" fill="currentColor" fill-opacity="0.68">${esc(spec.ghost)}</text>
  </g>
</svg>`,
    };
  }

  // Hand-crafted physical ephemera tucked inside core chapters
  const CORE_EPHEMERA = {
    '0.1894.000000.A.0': {
      tabLabel: 'Bookseller’s Pencil Appraisal Card',
      badge: 'Cecil Court · 1981',
      styleClass: 'eph-card-stock',
      frontTitle: 'Whitaker & Sons · Antiquarian Books',
      frontMeta: '14 Cecil Court, Charing Cross Rd, London · Oct 4, 1981',
      frontBody: 'Lot inspected by M. Whitaker: unbound rag-paper folio, faint scent of clove oil & North Sea salt. Chain-lines intact. Cannot verify page count — numbered sheets keep opening between existing gatherings. Valuation: DECLINED (not for open shelf).',
      frontStamp: 'DO NOT PRICE',
      backHeading: 'Penciled on reverse in haste:',
      backHandwriting: '“If a dealer asks why two customers swear they read different chapters 1 through 3, tell them to hold the leaf up to the desk lamp first. The paper remembers the mill year even when the ink lies.”',
      backSignature: '— M.W., after closing',
    },
    'I.1894.000001.A.0': {
      tabLabel: '1894 Hull Customs Receipt',
      badge: 'Dock Slip · Oct 1894',
      styleClass: 'eph-receipt',
      frontTitle: 'PORT OF HULL — CUSTOMS & SALVAGE WHARF',
      frontMeta: 'Vessel: SS Cormorant (642 t.) · Cargo: One (1) Tin Chest, Sealed',
      frontBody: 'Declared weight: 18 lb. 4 oz. Contents reported dry linen printed sheets + brass marine watch #412. Duty assessed: Nil (no merchant invoice attached). Offer of 40 guineas tendered for immediate Crown hold — REFUSED by M. Solvig.',
      frontStamp: 'EXAMINED · DRY',
      backHeading: 'Jotted in blue dock-pencil:',
      backHandwriting: '“Odd thing: the steamer tied up twelve days late, yet the galley kettle was still warm and Miss Solvig swears they were only out one night. Left my receipt stub inside her trunk so someone believes the date.”',
      backSignature: '— H. Barrow, Quay Clerk',
    },
    'I.1894.000002.A.0': {
      tabLabel: 'Genoa Papermaker’s Sample Slip',
      badge: 'Rag Sample · 1916 Wire',
      styleClass: 'eph-vellum',
      frontTitle: 'Cartiera Bellini · Genoa',
      frontMeta: 'Order #412 · Laid Linen Rag, Double-Sized',
      frontBody: 'Brass dandy-roll fitted strictly to client drawing: four numerals “1 9 1 6” set beneath post-horn wire. Client paid in advance with silver Venetian ducats and forbade recording any mill ledger date beside the invoice.',
      frontStamp: 'MILL PROOF',
      backHeading: 'Scrawled upside down in dry ink:',
      backHandwriting: '“Hold this chapter to the Lamp. Watch the wire light up straight behind Maren’s paragraph. We never set a year forward by accident.”',
      backSignature: '— L. Bellini',
    },
    'I.1894.000003.A.0': {
      tabLabel: 'Torn Sounding-Lead Tally',
      badge: 'Deck Slip · 1894',
      styleClass: 'eph-receipt',
      frontTitle: 'SS Cormorant · Sounding Tally (Fair Copy)',
      frontMeta: '54°11′N, 02°47′E · Lead 14 lb. Mutton-Tallow Arming',
      frontBody: 'Eight casts taken along a dead-plumb ridge. Depth drops 38 → 34 → 31 → 31 → 36 → 38 → 42 → 38 fathoms. Dry soot found in the deepest grease. Initial letters of Maren’s eight remarks form an unmistakable eight-letter word.',
      frontStamp: 'CHALK FAULT',
      backHeading: 'Maren’s hurried pencil note:',
      backHandwriting: '“Read ONLY the first letter of each line in this chapter from top to bottom. Once you whisper it aloud, open Mysteries and break the first wax seal.”',
      backSignature: '— M.S.',
    },
    'II.1741.000001.A.0': {
      tabLabel: 'Cádiz Convent Bell-Slip',
      badge: 'Santa Clara · 1741',
      styleClass: 'eph-vellum',
      frontTitle: 'Abbey of Santa Clara de la Marea',
      frontMeta: 'Bell-Tower Maintenance Note · Oct 4, 1741',
      frontBody: 'The iron verge held dead still at the eleventh stroke before midnight. Pendulum weight undisturbed; draft nil. Choir kept quiet vigil with beeswax stubs until daylight returned on what the town crier insisted was October fifteenth.',
      frontStamp: 'SILENCE KEPT',
      backHeading: 'Written in pale green copper ink:',
      backHandwriting: '“No rust stopped our clock. The salt air simply leaned inward from the arch beneath the culvert and made room for a whole silent week.”',
      backSignature: '— Sr. Lucía del Mar',
    },
    'II.1741.000002.A.0': {
      tabLabel: 'Venetian Printer’s Correction Strip',
      badge: 'San Polo · 1611',
      styleClass: 'eph-card-stock',
      frontTitle: 'San Polo Press — Loose Slip',
      frontMeta: 'Insert beside Ch. II.2 · Compare Dogger & Venetian copies',
      frontBody: 'Eight ordinary verbs were rubricated in crimson exclusively inside the 1611 Venetian Quarto. Read alone, the clause sounds like an abbey door watch. Placed side-by-side against Edition A, the eight substituted words betray their true Latin name.',
      frontStamp: 'COMPARE A / B',
      backHeading: 'Engraver’s warning:',
      backHandwriting: '“Open Mysteries → Compare With Another Edition → select the 1611 Venetian Quarto. Watch which eight capitals stand up bright green.”',
      backSignature: '— N. Bracco',
    },
    'III.1927.000003.A.0': {
      tabLabel: '1916 Intercepted Admiralty Telegram',
      badge: 'Room 40-B · Sealed',
      styleClass: 'eph-telegram',
      frontTitle: 'NAVAL WIRELESS — POST OFFICE TELEGRAPHS',
      frontMeta: 'Sector C-7 · 01:40 GMT · Routing: ROOM 40-B ONLY',
      frontBody: 'ORIG: HMS ALBATROSS. TOKEN: ZHSATHYR. SHIFT INDEX: +7 FORWARD / −7 HOME. STATUS: RETAINED IN SLACK. DO NOT PUBLISH IN TIMES CASUALTY LIST.',
      frontStamp: 'CROWN SEAL',
      backHeading: 'Thomas Vane’s pencil key on reverse:',
      backHandwriting: '“Hal — use the Letter-Shift Scratchpad inside Mysteries. Set the slider to −7 and type ZHSATHYR. That is the name beneath our keel.”',
      backSignature: '— T.V.',
    },
    'IV.1968.000002.A.0': {
      tabLabel: 'Borealis-9 Oscillograph Strip',
      badge: 'Station Tape · 1968',
      styleClass: 'eph-telemetry',
      frontTitle: 'CONSORTIUM BOREALIS · STRIP 9-F',
      frontMeta: '54°11′N, 02°47′E · 22.0 Hz Cavity Echo',
      frontBody: 'Vertical shear return confirmed across seven descending frequency sweeps. Zero propeller beat, zero biological drift. Automated station tags printed along right edge: [A] [B] [Y] [S] [S] [A] [L].',
      frontStamp: 'EYES ONLY',
      backHeading: 'Sándor Kovács’s ballpoint note:',
      backHandwriting: '“No submarine holds a 1.80-meter slot plumb to the seafloor for five centuries. It isn’t a wreck — it’s a doorway keeping steady pressure.”',
      backSignature: '— S.K.',
    },
    'V.1842.000002.A.0': {
      tabLabel: 'Valletta Ivory Auction Tag #412',
      badge: 'Malta Vault · 1842',
      styleClass: 'eph-card-stock',
      frontTitle: 'VALLETTA SALT AUCTION HALL — LOT #412',
      frontMeta: 'Description: One sealed instrument crate, dry papers',
      frontBody: 'Previous hammer years penciled faintly underneath: 1690 · 1718 · 1749 · 1791 · 1811 · 1842 · 1968. Sold every time in uncirculated silver to an agent signing no street address — only the surname Meridian.',
      frontStamp: 'PAID IN SILVER',
      backHeading: 'Auctioneer’s faint note beneath the string:',
      backHandwriting: '“Look closer at the seventh blank line. Nobody has signed it yet. Check the inside cover lending slip when you finish this volume.”',
      backSignature: '— A. Fontana',
    },
    'VI.2016.000002.A.0': {
      tabLabel: 'Scraped Mirror-Press Galley Slip',
      badge: 'Edition G · 2016',
      styleClass: 'eph-vellum',
      frontTitle: 'MIRROR PROOF — RETAINED UNDER-TEXT',
      frontMeta: 'Recovered via grazing desk lamp · Exactly 100 yrs post-watermark',
      frontBody: 'When pumice removes one text from calfskin, the iron-gall shadow keeps breathing below. Switch this chapter to the Mirror Edition (G) inside Mysteries to uncover all ten bracketed letters hiding beneath paragraph three.',
      frontStamp: 'UNFIXED PROOF',
      backHeading: 'Archivist Ω’s quiet note:',
      backHandwriting: '“Once you hold all five secret words, October 15 opens for you personally — stamped with the exact chapters and footsteps you walked.”',
      backSignature: '— Ω',
    },
  };

  function getEphemeraForFolio(folio) {
    const key = (folio && (folio.baseCoord || folio.coord)) || '0.1894.000000.A.0';
    if (CORE_EPHEMERA[key]) return Object.assign({ id: key }, CORE_EPHEMERA[key]);

    const rng = prng.createRNG(`ephemera:${key}`);
    const parsed = prng.parseCoord(folio && folio.coord) || { year: 1894 };
    const yr = parsed.year || 1894;
    const isBetween = folio && folio.kind === 'between';

    const templates = [
      {
        tabLabel: `${yr} Bookseller’s Loose Slip`,
        badge: `Collation · ${yr}`,
        styleClass: 'eph-card-stock',
        frontTitle: 'Whitaker & Sons · Private Collation Note',
        frontMeta: `Found tucked inside "${(folio && folio.title) || 'this leaf'}" · ${yr}`,
        frontBody: isBetween
          ? `An extra uncut sheet appears firmly sewn into the gutter between two neighboring gatherings. Ink matches neither flanking chapter cleanly, yet the dampness and chipped “r” belong unmistakably to the same press.`
          : `Seller’s collation paused at this page: watermark reads ${yr + rng.int(12, 34)}. Catchword along the lower margin disagrees subtly with the next published copy in the British Museum catalogue.`,
        frontStamp: isBetween ? 'UNCUT INSERT' : 'VARIANT COPY',
        backHeading: 'Penciled softly on the back:',
        backHandwriting: '“Do not trim the deckle edges when rebinding. A missing sentence hides inside the crease whenever the reader pulls gently.”',
        backSignature: '— M.W., Cecil Court',
      },
      {
        tabLabel: `Torn ${yr} Harbor Receipt`,
        badge: `Customs · ${yr}`,
        styleClass: 'eph-receipt',
        frontTitle: 'HARBOR MASTER — UNCLAIMED PARCEL SLIP',
        frontMeta: `Logged quietly after dark · ${(folio && folio.dateline) || yr}`,
        frontBody: `One oiled linen parcel retrieved completely dry following low slack tide. No sender address, no freight stamp — only a brass tag stamped with a vertical slit between twin bars and the figure XI.`,
        frontStamp: 'UNCLAIMED',
        backHeading: 'Handwritten note across the fold:',
        backHandwriting: '“Hold this page to the Lamp before putting it back inside. The mill wire shows a year none of the dockmen had lived through yet.”',
        backSignature: '— Night Clerk',
      },
      {
        tabLabel: `${yr} Telegram Carbon`,
        badge: `Cable · ${yr}`,
        styleClass: 'eph-telegram',
        frontTitle: 'COASTAL TELEGRAPH — DUPLICATE COPY',
        frontMeta: `Filed without reply · ${yr}`,
        frontBody: `MESSAGE RECEIVED ELEVEN MINUTES PAST DEAD SLACK. STOP. DO NOT ALTER PRINTED PAGE NUMBERS. STOP. KEEP DRY PRESS SEALED UNTIL OCTOBER FIFTEENTH. STOP.`,
        frontStamp: 'HOLD OVERNIGHT',
        backHeading: 'Reverse margin in red crayon:',
        backHandwriting: '“Cross-check with the opposite edition in Mysteries if you want to see which word the harbor censor rubbed out.”',
        backSignature: '— Room 40-B Annex',
      },
      {
        tabLabel: `Annotated Bookmark (${yr})`,
        badge: `Slip · ${yr}`,
        styleClass: 'eph-vellum',
        frontTitle: 'Narrow Ribbon-Paper Bookmark',
        frontMeta: `Left behind by a previous reader · ${yr}`,
        frontBody: `Soft yellow parchment lichen traces along the left edge, steering neatly around the printed words. Faint rings from a brass teacup stain the lower corner.`,
        frontStamp: 'RETAINED',
        backHeading: 'Inscribed in neat slanting hand:',
        backHandwriting: '“I followed one ship’s name from Chapter 1 and somehow woke up four centuries away with the kettle cold. Keep a finger on your main chapter.”',
        backSignature: '— Previous Reader',
      },
    ];

    return Object.assign({ id: key }, rng.pick(templates));
  }

  function getLendingCardEntries() {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return [
      { date: 'Oct 4, 1894', reader: 'M. Solvig', place: 'SS Cormorant, Hull', note: 'Returned dry', violet: false },
      { date: 'Oct 8, 1741', reader: 'Sr. Lucía del Mar', place: 'Cádiz Sea-Wall Abbey', note: 'Ink stained green', violet: false },
      { date: 'Nov 3, 1927', reader: 'Dr. H. Vane', place: 'St. Giles, Oxford', note: 'Margin notes added', violet: false },
      { date: 'Oct 3, 1968', reader: 'Dr. S. Kovács', place: 'Borealis-9, Svalbard', note: 'Tape reel tucked inside', violet: false },
      { date: 'Oct 4, 1981', reader: 'M. Whitaker', place: 'Cecil Court Books, London', note: 'Refused to price', violet: false },
      { date: today, reader: 'Current Witness', place: 'Open on this desk', note: 'In progress', violet: true },
    ];
  }

  function buildBackIndex() {
    const entries = [
      // Wry bibliophile & core meta entries
      { term: 'Bellini, Lorenzo — watermark dated 1916', targetCoord: 'I.1894.000002.A.0', tag: 'Core' },
      { term: 'Bookshops, copies disappearing from (Cecil Court)', targetCoord: '0.1894.000000.A.0', tag: 'Note' },
      { term: 'Bookstore owners, quiet warning to', targetCoord: 'VI.1999.000001.A.0', tag: 'Core' },
      { term: 'Bracco, Niccolò — broken lower-case “r”', targetCoord: 'II.1741.000003.A.0', tag: 'Core' },
      { term: 'Catchwords, disobedient & mismatched', targetCoord: 'II.1741.000002.A.0', tag: 'Core' },
      { term: 'Chronometer No. 412 (eleven-second pause)', targetCoord: world.entityToCoord('artifact', 'ART-01', 1841, 1, 'A'), tag: 'Relic', entityHint: { entityType: 'artifact', entityId: 'ART-01' } },
      { term: 'Clocks, skipping October 5 through 14', targetCoord: 'II.1741.000001.A.0', tag: 'Core' },
      { term: 'Cormorant, SS — salvage log of 1894', targetCoord: 'I.1894.000001.A.0', tag: 'Ship' },
      { term: 'De Noctibus Retentis (1582 decree)', targetCoord: 'V.1582.000001.A.0', tag: 'Core' },
      { term: 'Dogger Bank — twin basalt shear slabs', targetCoord: 'IV.1968.000002.A.0', tag: 'Place' },
      { term: 'Editions A–G, why no two agree', targetCoord: 'VI.2016.000002.A.0', tag: 'Core' },
      { term: 'Fireplace grate, St. Giles Annex', targetCoord: 'III.1927.000001.A.0', tag: 'Place' },
      { term: 'Fontana, Aurelio — Lot #412 ledger', targetCoord: 'V.1842.000002.A.0', tag: 'Core' },
      { term: 'HMS Albatross — Jutland court-martial', targetCoord: 'III.1927.000003.A.0', tag: 'Ship' },
      { term: 'Index, noticing its own reader', targetCoord: 'VI.2047.000003.A.0', tag: 'Core' },
      { term: 'Ink, verdigris arriving from 1741', targetCoord: 'II.1741.000001.A.0', tag: 'Core' },
      { term: 'Kallio, Dr. Eero — parchment lichen slide', targetCoord: 'V.1974.000003.A.0', tag: 'Core' },
      { term: 'Kovács, Dr. Sándor — Station Borealis-9', targetCoord: 'IV.1968.000001.A.0', tag: 'Core' },
      { term: 'Lead-soldered chest #09, recovered dry', targetCoord: 'I.1894.000001.A.0', tag: 'Relic' },
      { term: 'Leaves, uncut, pried open between pages', targetCoord: 'VI.1999.000001.A.0', tag: 'Note' },
      { term: 'Lichen, migrating toward page numerals', targetCoord: world.entityToCoord('artifact', 'ART-28', 1974, 1, 'E'), tag: 'Relic', entityHint: { entityType: 'artifact', entityId: 'ART-28' } },
      { term: 'Lot 412 — sold seven times to one surname', targetCoord: 'V.1842.000002.A.0', tag: 'Core' },
      { term: 'Lucía del Mar, Sister — Cádiz abbey vigil', targetCoord: 'II.1741.000001.A.0', tag: 'Core' },
      { term: 'Magnetic Reel #0412 — whispering tomorrow', targetCoord: 'IV.1968.000003.A.0', tag: 'Relic' },
      { term: 'Meridian Chamber, founding of (1582)', targetCoord: world.entityToCoord('order', 'ORD-01', 1582, 1, 'B'), tag: 'Order', entityHint: { entityType: 'order', entityId: 'ORD-01' } },
      { term: 'Mirror Edition (G) — restored text', targetCoord: 'VI.2016.000002.A.0', tag: 'Core' },
      { term: 'October 5–14 — [ten nights retained]', targetCoord: 'V.1582.000001.A.0', tag: 'Core' },
      { term: 'October 15, 1894 — Maren’s final entry', targetCoord: 'VII.1894.000001.A.0', tag: 'Core' },
      { term: 'Omega, Archivist — undated colophon', targetCoord: 'VI.2047.000003.A.0', tag: 'Core' },
      { term: 'Palimpsest — under-text surviving pumice', targetCoord: 'VI.2016.000002.A.0', tag: 'Core' },
      { term: 'Printers’ errors, deliberate', targetCoord: 'II.1741.000003.A.0', tag: 'Note' },
      { term: 'Room 40-B — Admiralty censor stamp #11', targetCoord: world.entityToCoord('order', 'ORD-03', 1919, 1, 'C'), tag: 'Order', entityHint: { entityType: 'order', entityId: 'ORD-03' } },
      { term: 'Salt, tasting faintly sweet on silent nights', targetCoord: 'III.1927.000002.A.0', tag: 'Core' },
      { term: 'San Polo Press Vault, Venice', targetCoord: world.entityToCoord('location', 'LOC-04', 1611, 1, 'B'), tag: 'Place', entityHint: { entityType: 'location', entityId: 'LOC-04' } },
      { term: 'Silica-lattice kelp — glass fronds', targetCoord: world.entityToCoord('artifact', 'ART-16', 1798, 1, 'D'), tag: 'Relic', entityHint: { entityType: 'artifact', entityId: 'ART-16' } },
      { term: 'Solvig, Maren — sounding table', targetCoord: 'I.1894.000003.A.0', tag: 'Core' },
      { term: 'Telegram ZHSATHYR (shift −7)', targetCoord: 'III.1927.000003.A.0', tag: 'Core' },
      { term: 'Thursday the eleventh — clinical memory of', targetCoord: 'V.1974.000003.A.0', tag: 'Core' },
      { term: 'Valletta Salt Auction Hall, Malta', targetCoord: world.entityToCoord('location', 'LOC-06', 1842, 1, 'A'), tag: 'Place', entityHint: { entityType: 'location', entityId: 'LOC-06' } },
      { term: 'Vane, Dr. Halcyon — ledger of 414 ships', targetCoord: 'III.1927.000001.A.0', tag: 'Core' },
      { term: 'Vane, Thomas — posthumous Jutland letter', targetCoord: 'III.1927.000002.A.0', tag: 'Core' },
      { term: 'Watermarks, visible only against a lamp', targetCoord: 'I.1894.000002.A.0', tag: 'Note' },
      { term: 'Wax-sealed tin cylinder, Cádiz strand', targetCoord: 'II.1741.000002.A.0', tag: 'Core' },
      { term: 'Whitaker, M. — Cecil Court appraisal', targetCoord: '0.1894.000000.A.0', tag: 'Note' },
    ];

    // Add 12 rotating notable vessels & lineages for a wonderfully rich 56-entry A–Z index
    world.VESSELS.slice(0, 8).forEach((v) => {
      const label = `${v.name} (built ${v.built})`;
      if (!entries.some((e) => e.term.includes(v.name))) {
        entries.push({
          term: label,
          targetCoord: world.entityToCoord('vessel', v.id, v.lostYear || v.built + 5, 1, 'A'),
          tag: 'Ship',
          entityHint: { entityType: 'vessel', entityId: v.id },
        });
      }
    });
    world.ORDERS.slice(1, 7).forEach((o) => {
      if (!entries.some((e) => e.term.toLowerCase().includes(o.name.toLowerCase().slice(0, 14)))) {
        entries.push({
          term: `${o.name} (${o.seat})`,
          targetCoord: world.entityToCoord('order', o.id, o.founded, 1, 'B'),
          tag: 'Order',
          entityHint: { entityType: 'order', entityId: o.id },
        });
      }
    });

    entries.sort((a, b) => a.term.localeCompare(b.term));
    return entries;
  }

  const exportsObj = {
    generateWatermarkSVG,
    getEphemeraForFolio,
    getLendingCardEntries,
    buildBackIndex,
  };

  Object.assign(CODEX, exportsObj);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
