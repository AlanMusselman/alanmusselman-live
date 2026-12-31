(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});
  const prng = CODEX.createRNG ? CODEX : (typeof require === 'function' ? require('./prng.js') : null);
  const world = CODEX.resolveEntity ? CODEX : (typeof require === 'function' ? require('./world_sim.js') : null);
  const ciphers = CODEX.caesarShift ? CODEX : (typeof require === 'function' ? require('./ciphers.js') : null);
  const plates = CODEX.generatePlateSVG ? CODEX : (typeof require === 'function' ? require('./svg_plates.js') : null);

  function countWords(text) {
    const clean = String(text || '')
      .replace(/\[\[REDACT:[A-Z0-9_]+\|([\s\S]*?)\]\]/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .trim();
    if (!clean) return 0;
    return clean.split(/\s+/).length;
  }

  function firstWordOf(text) {
    const clean = String(text || '')
      .replace(/\[\[REDACT:[A-Z0-9_]+\|([\s\S]*?)\]\]/g, '$1')
      .replace(/^[^A-Za-z]+/, '')
      .trim();
    const m = /^([A-Za-z][A-Za-z’'-]*)/.exec(clean);
    return m ? m[1] : 'The';
  }

  // Exact BigInt dyadic rational formatting for Book-of-Sand inserted leaves:
  // bitPath '1' -> 1/2, '01' -> 1/4, '11' -> 3/4, '001' -> 1/8, etc.
  function formatFractionLabel(basePageNum, bitPath) {
    const base = String(Math.max(0, Math.floor(Number(basePageNum) || 1)));
    let bits = String(bitPath || '1').replace(/[^01]/g, '') || '1';
    if (!bits.endsWith('1')) bits = bits + '1';
    let num = 0n;
    let den = 1n;
    for (let i = 0; i < bits.length; i++) {
      num = num * 2n + (bits[i] === '1' ? 1n : 0n);
      den = den * 2n;
    }
    if (num === 1n && den === 2n) return `Page ${base}½`;
    if (num === 1n && den === 4n) return `Page ${base}¼`;
    if (num === 3n && den === 4n) return `Page ${base}¾`;
    if (num === 1n && den === 8n) return `Page ${base}⅛`;
    if (num === 3n && den === 8n) return `Page ${base}⅜`;
    if (num === 5n && den === 8n) return `Page ${base}⅝`;
    if (num === 7n && den === 8n) return `Page ${base}⅞`;
    return `Page ${base} ${num.toString()}/${den.toString()}`;
  }

  function computeSignatureMark(seedKey, indexFallback) {
    const letters = 'ABCDEFGHIKLMNOPQRSTVXYZΩ';
    const rng = prng.createRNG(`sig:${seedKey}`);
    const q = typeof indexFallback === 'number' && indexFallback >= 0
      ? letters[indexFallback % letters.length]
      : rng.pick(letters.split(''));
    const leaf = typeof indexFallback === 'number' && indexFallback >= 0
      ? (Math.floor(indexFallback / 2) % 8) + 1
      : rng.int(1, 8);
    const side = (typeof indexFallback === 'number' ? indexFallback % 2 === 0 : rng.chance(0.5)) ? 'r' : 'v';
    return `Sig. ${q}${leaf}${side}`;
  }

  function getEraProfile(year) {
    if (year <= 1649) {
      return {
        label: 'Early Modern',
        light: 'a sputtering tallow stub',
        tool: 'a trimmed goose-quill and iron-gall horn',
        smell: 'beeswax, damp limewash, and oak smoke',
        coat: 'heavy woolen cloak',
        shop: 'printer’s press room',
      };
    }
    if (year <= 1839) {
      return {
        label: 'Age of Sail',
        light: 'a brass whale-oil gimbal lamp',
        tool: 'a dipped crow-quill and blotting sand',
        smell: 'tarred hemp, cloves, and cedar dust',
        coat: 'tarred oilskin coat',
        shop: 'chandler’s back room',
      };
    }
    if (year <= 1919) {
      return {
        label: 'Steam & Telegraph',
        light: 'a warm gas-mantle chimney',
        tool: 'a steel nib dipped in violet copying ink',
        smell: 'coal smoke, printer’s varnish, and wet rag',
        coat: 'damp tweed greatcoat',
        shop: 'narrow second-hand bookshop',
      };
    }
    if (year <= 1989) {
      return {
        label: 'Shortwave & Magnetic Tape',
        light: 'a green-shaded banker’s desk lamp',
        tool: 'a fountain pen and carbon-backed ledger sheet',
        smell: 'stale coffee, warm valve glass, and damp linen',
        coat: 'macintosh mended at the cuff',
        shop: 'Cecil Court back office',
      };
    }
    return {
      label: 'Modern Threshold',
      light: 'a low warm reading lamp',
      tool: 'a blunt carpenter’s pencil on cream endpaper',
      smell: 'dry foxed paper, dust, and rain on stone',
      coat: 'dark wool overcoat',
      shop: 'locked rare-book annex',
    };
  }

  function buildCatchword(folio, nextCoreTitleOrFirstWord, rng) {
    // On Core Chapters, occasionally mismatch intentionally to hint at uncut leaves between pages!
    if (folio.kind === 'core') {
      const idx = (CODEX.ALL_CORE || []).findIndex((c) => c.coord === folio.baseCoord);
      if (idx >= 0 && idx < CODEX.ALL_CORE.length - 1) {
        const nextFirst = firstWordOf(CODEX.ALL_CORE[idx + 1].paragraphs[0]);
        const intentionalMismatch = idx === 1 || idx === 5 || idx === 8 || idx === 11 || idx === 14 || idx === 17;
        if (intentionalMismatch) {
          const ghosts = ['Between', 'Wait', 'October', 'Look', 'Quiet', 'Underneath'];
          return {
            catchword: ghosts[idx % ghosts.length],
            catchwordMismatch: true,
            catchwordHint: `Wait — the next printed chapter actually begins with “${nextFirst}”. A hidden leaf may be tucked between these pages.`,
          };
        }
        return { catchword: nextFirst, catchwordMismatch: false, catchwordHint: `Leads cleanly into the next chapter (“${nextFirst}…”).` };
      }
      return { catchword: 'FINIS?', catchwordMismatch: true, catchwordHint: 'A book this deep never truly stops at the back board.' };
    }

    if (folio.kind === 'between') {
      return {
        catchword: rng.pick(['Hold', 'Still', 'Listen', 'Again', 'Return']),
        catchwordMismatch: true,
        catchwordHint: 'Inserted leaf — its catchword points deeper into the crease rather than outward.',
      };
    }

    // Deep Stories: 35% intentional bibliophile mismatch hinting at uncut leaves
    if (rng.chance(0.35)) {
      return {
        catchword: rng.pick(['Remember', 'Beneath', 'Silence', 'Eleven', 'Tide']),
        catchwordMismatch: true,
        catchwordHint: 'Catchword mismatch — an uncut leaf may be folded silently between this story and the next.',
      };
    }
    return {
      catchword: rng.pick(['Before', 'When', 'Outside', 'After', 'Only']),
      catchwordMismatch: false,
      catchwordHint: 'Printer’s catchword matching the following gathered leaf.',
    };
  }

  function applyCoreVariant(baseFolio, requestedEdition, options) {
    const ed = prng.EDITION_CODES.includes(requestedEdition) ? requestedEdition : baseFolio.coord.split('.')[3] || 'A';
    const opts = options || {};
    const paragraphs = baseFolio.paragraphs.slice();

    if (baseFolio.isDynamicColophon) {
      const stats = opts.sessionStats || {};
      const now = new Date();
      const repl = {
        LOCAL_DATE: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        LOCAL_TIME: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        FOLIOS_READ: String(stats.foliosRead || 1),
        WORDS_READ: (stats.wordsRead || 0).toLocaleString('en-US'),
        MAX_DEPTH: String((stats.maxDepth || 0) + 1),
        NOTES_COUNT: String(stats.notesCount || 0),
        FAVORITE_COMMENTATOR: stats.favoriteCommentator || 'Archivist Ω',
        PCT_READ: stats.percentFormatted || '0.00000000004%',
        YEARS_LEFT: stats.yearsRemainingContinuous ? Math.round(stats.yearsRemainingContinuous).toLocaleString('en-US') : '6,376,966',
      };
      for (let i = 0; i < paragraphs.length; i++) {
        paragraphs[i] = paragraphs[i].replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => (repl[k] != null ? repl[k] : '—'));
      }
    }

    if (baseFolio.variants && baseFolio.variants[ed]) {
      const patch = baseFolio.variants[ed];
      Object.keys(patch).forEach((idxStr) => {
        const idx = parseInt(idxStr, 10);
        if (!isNaN(idx) && idx >= 0 && idx < paragraphs.length) {
          paragraphs[idx] = patch[idxStr];
        }
      });
    }

    const editionMeta = world.EDITIONS[ed] || world.EDITIONS.A;
    const marginalia = (baseFolio.marginalia || []).map((m) => Object.assign({}, m));

    if (opts.sandMode && opts.visitCount && opts.visitCount > 1) {
      marginalia.push({
        commentator: 'omega',
        year: 'Return #' + opts.visitCount,
        text: `You have returned to this chapter ${opts.visitCount} times. Look closely — does the second paragraph match what you remembered?`,
        isSandDrift: true,
      });
    }

    const activeCoord = baseFolio.coord.startsWith('S.')
      ? baseFolio.coord
      : `${baseFolio.coord.split('.').slice(0, 3).join('.')}.${ed}.${baseFolio.coord.split('.')[4] || 0}`;

    const wordTotal = paragraphs.reduce((acc, p) => acc + countWords(p), 0);
    const coreIdx = (CODEX.ALL_CORE || []).findIndex((c) => c.coord === baseFolio.coord);
    const rng = prng.createRNG(`core-meta:${activeCoord}`);
    const kind = baseFolio.volumeId === 'S' ? 'sealed' : 'core';
    const cw = buildCatchword({ kind, baseCoord: baseFolio.coord }, null, rng);

    const out = {
      coord: activeCoord,
      baseCoord: baseFolio.coord,
      kind,
      requiredKey: baseFolio.requiredKey || null,
      volumeId: baseFolio.volumeId,
      volumeTitle: baseFolio.volumeTitle,
      chapterLabel: baseFolio.chapterLabel,
      title: baseFolio.title,
      subtitle: baseFolio.subtitle,
      dateline: `${baseFolio.dateline}`,
      edition: ed,
      editionMeta,
      depth: parseInt((baseFolio.coord.split('.')[4] || '0'), 10) || 0,
      genre: 'core_literary',
      plateType: baseFolio.plateType,
      plateCode: baseFolio.plateCode,
      plateCaption: baseFolio.plateCaption,
      plateSVG: plates.generatePlateSVG(baseFolio.plateType, `${baseFolio.coord}:${ed}`, {
        captionTitle: baseFolio.title,
        plateCode: baseFolio.plateCode,
        label: baseFolio.chapterLabel,
        grilleWord: baseFolio.requiredKey || 'OCTOBRIS',
      }),
      paragraphs,
      footnotes: (baseFolio.footnotes || []).map((fn) => Object.assign({}, fn)),
      marginalia,
      wordCount: wordTotal,
      entities: extractCoreEntities(baseFolio),
      signatureMark: computeSignatureMark(baseFolio.coord, coreIdx >= 0 ? coreIdx : 0),
      catchword: cw.catchword,
      catchwordMismatch: cw.catchwordMismatch,
      catchwordHint: cw.catchwordHint,
      continueCoord: null,
      continueLabel: null,
      basePageNum: coreIdx >= 0 ? coreIdx : 1,
      nextCoordForCrease: (coreIdx >= 0 && coreIdx < (CODEX.ALL_CORE || []).length - 1) ? CODEX.ALL_CORE[coreIdx + 1].coord : null,
    };
    return out;
  }

  function extractCoreEntities(baseFolio) {
    const out = [];
    (baseFolio.footnotes || []).forEach((fn) => {
      if (fn.entityType && fn.entityId) {
        out.push({ type: fn.entityType, id: fn.entityId, label: fn.label });
      }
    });
    return out;
  }

  const WEATHER_SCENES = [
    'a low ochre sea-fret drifting past the harbor lights',
    'a windless gray slack flattening every wave along the stone wall',
    'dry northeast frost sparkling across the iron bollard heads',
    'an unseasonable autumn calm smelling faintly of brine and kelp',
    'soft salt drizzle tapping steadily against the glass pane',
    'silver mist lifting slowly over the dark breakwater',
    'a sudden cold hush before the gale broke past the headland',
    'pale yellow light pooled across damp cobblestones',
  ];
  const SIGNS_FOUND = [
    'a brass stamp showing a narrow vertical slit between two bars',
    'the chipped lower-case “r” from an old Venetian printing press',
    'a pocket watch paused quietly at eleven seconds past midnight',
    'fine yellow lichen creeping sideways toward the page numbers',
    'a faint “1916” watermark woven inside damp linen rag',
    'a dry thread of calico lint pressed inside a wax seal',
  ];
  const STRANGE_SOUNDS = [
    'a dry wooden knock along the hull eleven seconds after the bell',
    'a low, steady hum rising from deep beneath the harbor stones',
    'church bells ringing very faintly from under calm water',
    'slow tapping from a wire long after the office locked up for the night',
  ];
  const LATIN_ROOTS = [
    'Thalassa', 'Octobris', 'Meridiana', 'Lichena', 'Calcareum', 'Borealis',
    'Capillaria', 'Basaltica', 'Palimpsesta', 'Silencea', 'Vesperalis', 'Nocturna',
  ];
  const SPECIMEN_SPECIES = [
    'silicaria', 'septentrionalis', 'marginata', 'chronophila', 'fractura', 'abyssalis', 'saltuosa', 'tenebris',
  ];
  const DISPUTED_PHRASES = [
    '“In the eleventh night the dry pages shall wait beneath the tide.”',
    '“Between the black stones stands water that keeps no clock.”',
    '“What the calendar cuts away, the sea remembers.”',
    '“No captain crosses the tenth night without the word beneath his keel.”',
    '“A broken letter guards the witness of every century.”',
  ];

  const EDITION_SHIFTS = {
    A: { arcDelta: 0, dayShift: 0, shortLabel: 'the 1894 Dogger telling' },
    B: { arcDelta: 11, dayShift: -4, shortLabel: 'the 1611 Venetian telling' },
    C: { arcDelta: -3, dayShift: 1, shortLabel: 'the 1919 Admiralty copy' },
    D: { arcDelta: 6, dayShift: -1, shortLabel: 'Sister Lucía’s 1741 copy' },
    E: { arcDelta: 2, dayShift: 0, shortLabel: 'the 1968 Borealis transcript' },
    F: { arcDelta: -7, dayShift: 2, shortLabel: 'Vane’s charred 1927 proof' },
    G: { arcDelta: 15, dayShift: 0, shortLabel: 'the Mirror Edition' },
  };

  function adjustLat(latStr, deltaArcMin) {
    const m = /^(\d+)°(\d+)′([NS])$/.exec(latStr || '');
    if (!m) return latStr;
    const deg = parseInt(m[1], 10);
    const min = Math.max(0, Math.min(59, parseInt(m[2], 10) + deltaArcMin));
    return `${deg}°${String(min).padStart(2, '0')}′${m[3]}`;
  }

  // Five distinct narrative opening voices so consecutive Side Stories never sound formulaic
  function buildOpeningLead(voiceIdx, ctx, era, dateStr, weather, firstPrimary, firstWitness) {
    switch (voiceIdx % 5) {
      case 0: // Dialogue Cold-Open
        return `“Don’t lock the door yet,” ${ctx.primaryPersonName} called out over ${weather}. “The ink isn’t dry on ${ctx.artifact.name}.” By ${era.light} inside the ${era.shop} at ${ctx.location.name}, the room smelled faintly of ${era.smell}. Outside, the calendar swore it was ${dateStr}, though neither of them trusted the town clock any longer.`;
      case 1: // First-Person Confessional Diary
        return `I write this tonight in ${ctx.primaryLineage.port} using ${era.tool}, my ${era.coat} still dripping across the floorboards from ${weather}. I am ${ctx.primaryPersonName}, and I swore I would never put the name of the ${ctx.vessel.name} on paper again. Yet ${dateStr} has left me no choice — someone pushed ${ctx.artifact.name} under my shutter before midnight.`;
      case 2: // Rare-Bookseller Collation (Cecil Court / Antiquarian spirit!)
        return `Every experienced dealer learns to distrust a volume whose spine stays warm after closing. On ${dateStr}, pulling down an unmarked quarto inside a quiet ${era.shop} near ${ctx.location.name}, ${ctx.primaryPersonName} smelled ${era.smell} clinging to the endpapers beneath ${weather}. Right at the center crease, someone had tucked ${ctx.artifact.name} alongside a receipt addressed to ${ctx.witnessPersonName}.`;
      case 3: // Cinematic Third-Person Scene
        return `Across ${ctx.location.name}, ${weather} swallowed every lantern save ${era.light} burning low beside ${ctx.primaryPersonName}’s elbow. Pulling a ${era.coat} tighter against the draft, ${firstPrimary} counted the slow strokes echoing off the stone quay on ${dateStr} and wondered why ${firstWitness} had insisted on bringing ${ctx.artifact.name} straight off the ${ctx.vessel.name}.`;
      default: // Dual-Era Discovery Fragment
        return `Two dates stare down from the heading of this loose leaf found near ${ctx.location.name}: ${dateStr} printed neatly in black, and an earlier year scratched faintly beneath in dry lead. Whoever set it beside ${era.light} left behind the unmistakable scent of ${era.smell}, a damp corner torn from a ${era.coat}, and a single quiet warning from ${ctx.primaryPersonName}.`;
    }
  }

  function buildDeepContent(ctx, rng, edition) {
    const edShift = EDITION_SHIFTS[edition] || EDITION_SHIFTS.A;
    const p = ctx.parsed;
    const depth = p.depth;
    const year = p.year;
    const era = getEraProfile(year);
    const effDay = Math.max(1, Math.min(28, ctx.day + edShift.dayShift));
    const effLat = adjustLat(ctx.location.lat, edShift.arcDelta);
    const dateStr = `${ctx.month} ${effDay}, ${year}`;
    const weather = rng.pick(WEATHER_SCENES);
    const sign = rng.pick(SIGNS_FOUND);
    const sound = rng.pick(STRANGE_SOUNDS);
    const depthFms = rng.int(19, 148);
    const keyPool = ['MERIDIAN', 'OCTOBRIS', 'SALTMARK', 'ABYSSAL', 'PALIMPSEST'];
    const redactKey = rng.pick(keyPool);
    const cipherPlain = rng.pick(['SALTMARK', 'LOWSLACK', 'TIDEGATE', 'BASALTIX', 'OCTOBRIS', 'HOLDLINE', 'NORTHCUT']);
    const cipherShift = rng.int(3, 11);
    const cipherToken = ciphers.caesarShift(cipherPlain, cipherShift);
    const firstPrimary = ctx.primaryPersonName.split(' ')[0];
    const firstWitness = ctx.witnessPersonName.split(' ')[0];
    const voiceIdx = rng.int(0, 4);
    const leadPara = buildOpeningLead(voiceIdx, ctx, era, dateStr, weather, firstPrimary, firstWitness);

    let title = '';
    let subtitle = '';
    let plateType = 'nautical_chart';
    let plateCode = `PLATE ${p.book}.${depth + 1}`;
    let paragraphs = [];
    let grilleWord = cipherPlain;

    const closeTail = depth === 0
      ? `Before leaving ${ctx.location.name}, ${firstPrimary} tucked the folded paper safely inside a dry wallet. Somewhere ahead in ${year + 1}, that wallet would be opened again.`
      : `This was not the first time the ${ctx.primaryLineage.surname} house had crossed that quiet seam, and it would not be the last.`;

    switch (ctx.genre) {
      case 'watch_log':
        title = `Aboard the ${ctx.vessel.name}`;
        subtitle = `A Quiet Watch Near ${ctx.location.name}`;
        plateType = 'nautical_chart';
        paragraphs = [
          leadPara,
          `“Fetch the sounding lead,” ${firstPrimary} told the lookout quietly. “Don’t wake the master unless I signal.” The line slid into dark water beside the ${ctx.vessel.name} and struck bottom at ${depthFms} fathoms — seven shallower than any chart on the table admitted. When they hoisted it back toward ${era.light}, the tallow carried no shell or mud, only ${sign}.`,
          `${ctx.witnessPersonName} stepped into the cabin wiping mist from a ${era.coat} and peered down at the open logbook. “You know what the townsfolk call tonight,” ${firstWitness} said softly. “The calendar jumped right past it, yet our lamp oil keeps burning down hour by hour — and beneath the keel I keep hearing ${sound}.”`,
          edition === 'C'
            ? `In ${edShift.shortLabel}, a cautious clerk crossed out the exact bearing and wrote only that the ship waited safely inside fog. [[REDACT:${redactKey}|The true watch-book admits the ${ctx.vessel.name} stayed moored over ${effLat} until October 15, trading sealed mail with an unmarked launch.]]`
            : `“Say nothing when we tie up at ${ctx.vessel.homePort},” ${firstPrimary} murmured, blotting the page with ${era.tool}. “Remember our family’s quiet rule: ${ctx.primaryLineage.secret}” [[REDACT:${redactKey}|Before dawn, ${ctx.order.name} sent a boat out from the dark water to copy every line.]]`,
          `${closeTail} Somewhere behind them in the haze, a second bell answered their own.`
        ];
        break;

      case 'court_martial':
        title = `The Closed Hearing of ${ctx.primaryPersonName}`;
        subtitle = `Questions Behind Locked Doors at ${ctx.location.name}`;
        plateType = 'stemma_tree';
        paragraphs = [
          leadPara,
          `“Tell the board plainly how ${ctx.artifact.name} reached your cabin before the ship even cleared harbor,” the senior judge demanded. ${firstPrimary} set both palms flat on the scarred oak table. “It came dry off a rowboat showing no lantern, along with a receipt signed by ${ctx.witnessPersonName}. I didn’t ask who pulled the oars.”`,
          `A murmur ran down the bench. “You expect grown men to believe dry paper survived ${depthFms} fathoms?” “I expect you to hold sheet four up to the lamp,” ${firstPrimary} answered calmly, “and look at ${sign}. Ask my cousin in ${ctx.primaryLineage.port} if you think I invent stories — ${ctx.primaryLineage.secret}”`,
          edition === 'G'
            ? `Only in ${edShift.shortLabel} does the clerk record what happened next: the wall clock struck midnight and stayed utterly still while every witness listened to ${sound}. [[REDACT:${redactKey}|When the door finally opened, ${firstPrimary} laid three dry letters on the desk postmarked eleven days before the voyage began.]]`
            : `In ${edShift.shortLabel}, the clerk notes simply that the judges dismissed the witness while ${sound} rose faintly through the flagstones. [[REDACT:${redactKey}|The hearing broke off abruptly when the magistrate’s watch paused eleven seconds past the hour.]]`,
          `No verdict ever reached the public notice board. ${closeTail} When ${firstWitness} checked the corner desk an hour later, the shorthand clerk had vanished, leaving the wet ink shining cleanly across the last word.`
        ];
        break;

      case 'intercepted_cipher':
        title = `The Midnight Message From ${ctx.location.name}`;
        subtitle = `A Signal Heard When the Coast Was Dark`;
        plateType = 'cardan_grille';
        paragraphs = [
          leadPara,
          `Every word arrived muffled behind ${sound}, save for one unmistakable eight-letter token repeated three times in a row: ${cipherToken}. ${firstWitness} copied it onto the margin blotter with ${era.tool} and stepped carefully backward by ${cipherShift} letters. Staring down at the plain English word emerging beside the smudge, ${firstWitness} leaned quietly back.`,
          `“It’s the ${ctx.vessel.name},” ${firstWitness} whispered to the silent room. “She’s been off the port lists for years.” Folded beside the slip sat a crease stamped with ${sign}, reminding anyone in the ${ctx.witnessLineage.surname} house that warnings meant for ${ctx.order.name} were never sent in daylight.`,
          edition === 'B' || edition === 'G'
            ? `In ${edShift.shortLabel}, the full plain-language line survives beneath the smudges: “Hold ${cipherPlain} near ${effLat}. Keep ${ctx.artifact.name} dry until slack.” [[REDACT:${redactKey}|Beneath it ran the old motto of ${ctx.order.name}: ${ctx.order.creed}]]`
            : `In ${edShift.shortLabel}, an anxious hand struck out the rest of the message with heavy black ink. [[REDACT:${redactKey}|The decoded word was ${cipherPlain}, confirming a midnight handoff near the ${ctx.vessel.name}.]]`,
          `${firstWitness} sealed the blotter inside an envelope addressed to ${ctx.primaryPersonName} and gazed east across ${effLat}. Nothing stirred on the water — except a single lantern blinking slowly, seven beats apart.`
        ];
        break;

      case 'epistolary':
        title = `A Letter Left Dry on the Sill`;
        subtitle = `${ctx.primaryPersonName} to ${ctx.witnessPersonName}`;
        plateType = 'stemma_tree';
        paragraphs = [
          leadPara,
          `“Forgive how badly my hand slants, ${firstWitness} — I am keeping this short before the shutters rattle loose. Do not mention the ${ctx.vessel.name} at the harbor coffee-house. Two strangers walked past our gate yesterday asking whether anyone still remembered October the eleventh. I blew out ${era.light} and recalled my grandmother’s warning: ${ctx.primaryLineage.secret} Meanwhile, down beneath the stone floor, I keep hearing ${sound}.”`,
          `“I wrapped the parcel with linen ribbon and pressed ${sign} into the wax so you will know no clerk from ${ctx.order.name} slipped it open along the road. If the town bell hesitates tonight, stay away from the quay until morning brightens the breakwater.”`,
          edition === 'D'
            ? `A fine postscript in green copper ink appears inside ${edShift.shortLabel}: “Compare my letter with the northern copy before dusk — the bearings shift by eleven minutes, right where the dry press hides.” [[REDACT:${redactKey}|The ink dried eleven days before the date written at the top of the page.]]`
            : `At the bottom edge of ${edShift.shortLabel}, a single line reads: “Burn this cover once you remember ${effLat}.” [[REDACT:${redactKey}|Look beneath the third flagstone east of ${ctx.location.name} for the spare key.]]`,
          `Years later, someone added one small note in pencil across the reverse: “Received completely dry. Never dared answer by daylight.” ${closeTail}`
        ];
        break;

      case 'monastic_gloss':
        title = `The Quarrel Over One Torn Line`;
        subtitle = `Three Translators at ${ctx.location.name}`;
        plateType = 'stemma_tree';
        paragraphs = [
          leadPara,
          `Only one line survived on the frayed strip of calfskin laid beneath ${era.light}: ${rng.pick(DISPUTED_PHRASES)} “It is plain weather advice,” insisted ${ctx.primaryPersonName}. “Every captain out of ${ctx.primaryLineage.port} seals his chests dry past ${effLat}.” Across the table, ${ctx.witnessPersonName} shook their head. “Whoever pressed ${sign} into the margin meant the quiet nights ${ctx.order.name} keeps off the public bells.”`,
          `The oldest reader stayed silent until ${sound} traveled faintly up beneath their stools. “You both missed the spacing between the letters,” he murmured. “Count the empty notches. They match the exact depth — ${depthFms} fathoms — where the ${ctx.vessel.name} dropped anchor and vanished.”`,
          `None of the three ever agreed. Each copied the scrap beside the old whisper of the ${ctx.primaryLineage.surname} house: ${ctx.primaryLineage.secret} [[REDACT:${redactKey}|Beneath the scrubbed skin of the vellum waited a fourth sentence naming ${ctx.location.name} as the doorway of the missing week.]]`,
          `When dusk bells finished, the calfskin slipped back inside the locked drawer. Only in ${edShift.shortLabel} does the heading remain October ${effDay}.`
        ];
        break;

      case 'naturalist_plate': {
        const sciName = `${rng.pick(LATIN_ROOTS)} ${rng.pick(SPECIMEN_SPECIES)}`;
        title = `The Glass-Lattice Find`;
        subtitle = `Drawn From the Deep Off ${ctx.location.name}`;
        plateType = 'pelagic_specimen';
        paragraphs = [
          leadPara,
          `Working hastily before dry air curled the edges, ${firstPrimary} sketched every delicate geometric strut of the strange frond pulled up by the ${ctx.vessel.name} and named it ${sciName}. There were no soft eyes or familiar fins — only slender panes of glass-clear silica branching cleanly like frosted windows. Whenever ${sound} trembled along the floorboards, its finest tips quivered in reply.`,
          `“Don’t lay it inside your pocket book,” warned ${ctx.witnessPersonName}, peering close beside ${era.light}. “My uncle kept a specimen like this in ${ctx.witnessLineage.port}, pressed beside ${ctx.artifact.name}. By winter every tip had turned itself to face the printed page numbers.” Beneath the rootstone rested ${sign}.`,
          edition === 'E'
            ? `In ${edShift.shortLabel}, a later observer confirmed these fronds survive inside completely dry library drawers for ninety years. [[REDACT:${redactKey}|A microscopic scratch across the base spelled out the name of the ${ctx.vessel.name}.]]`
            : `In ${edShift.shortLabel}, the collector pressed the drawing between copper-bound boards on behalf of ${ctx.order.name}. [[REDACT:${redactKey}|Fresh sea-salt gathered on the dried page every October ${effDay} for thirty autumns.]]`,
          `${closeTail} Descendants of the ${ctx.primaryLineage.surname} house still keep that press latched shut after dark.`
        ];
        break;
      }

      case 'horological_report':
        title = `The Watchmaker’s Bench`;
        subtitle = `Inspecting ${ctx.artifact.name} After Midnight`;
        plateType = rng.chance(0.5) ? 'horological_schematic' : 'monolith_tide_gauge';
        paragraphs = [
          leadPara,
          `“It runs cleanly all afternoon,” ${firstPrimary} told ${ctx.witnessPersonName}, squinting through a brass loupe at the tiny interlocking wheels beneath ${era.light}. “Not a speck of rust, not a bent tooth. Then every night as the hands kiss twelve, the whole movement holds its breath while you count slowly to eleven.” Inside the back plate glinted ${sign}.`,
          `“Is it broken?” ${firstWitness} asked softly. ${firstPrimary} paused as ${sound} seemed to answer from far past the brick wall. “No. A broken watch drifts wildly. This one keeps exact time — just not for our calendar. It was tuned for the calm slack near ${effLat}, right where the ${ctx.vessel.name} went quiet.”`,
          `Before snapping the brass cover shut, ${firstPrimary} remembered the old workshop whisper: ${ctx.primaryLineage.secret} [[REDACT:${redactKey}|The instrument never lost a heartbeat between October 4 and October 15 — it simply kept counting inside the missing week.]]`,
          `In ${edShift.shortLabel}, the bench ledger lists zero fee, noting only that ${ctx.artifact.name} vanished before street clocks struck morning.`
        ];
        break;

      case 'auction_inventory': {
        const lotNum = rng.int(104, 899);
        title = `Sold to an Unnamed Buyer`;
        subtitle = `Lot #${lotNum} at ${ctx.location.name}`;
        plateType = 'horological_schematic';
        paragraphs = [
          leadPara,
          `“Who bids first for Lot #${lotNum}?” called auctioneer ${ctx.primaryPersonName}, lifting the cedar lid just far enough for ${era.light} to catch ${sign}. The parcel once sailed aboard the ${ctx.vessel.name} and carried ${ctx.artifact.name} wrapped neat inside three dry rag leaves. In the second row, ${ctx.witnessPersonName} squinted hard at the watermark and tucked both hands deep inside a ${era.coat}.`,
          `At the very back of the room, beside the shadowed pillar, a quiet visitor raised one gloved finger. No voice spoke the sum. The gavel fell once — and right as wood struck oak, every bidder heard ${sound} echo softly along the stone rafters.`,
          edition === 'F' || edition === 'G'
            ? `In ${edShift.shortLabel}, the private receipt reveals the buyer paid in gleaming silver coins minted decades out of season, signing only “Meridian.” [[REDACT:${redactKey}|The crate arrived safely at ${effLat} before the town calendar turned to October 15.]]`
            : `In ${edShift.shortLabel}, the public clerk simply marked Lot #${lotNum} “Withdrawn by order of ${ctx.order.name}.” [[REDACT:${redactKey}|Behind closed doors it passed straight to the ${ctx.witnessLineage.surname} cellar.]]`,
          `${closeTail} After closing, a single blank ivory claim-tag remained resting neatly on the back bench.`
        ];
        break;
      }

      case 'sonar_transcript':
        title = `Voices Under Cold Water`;
        subtitle = `Night Watch Above ${ctx.location.name}`;
        plateType = 'monolith_tide_gauge';
        paragraphs = [
          leadPara,
          `At eleven seconds past midnight, the needle jumped sharply across the roll. Two razor-straight dark walls rose on the strip-chart, separated by a narrow gap barely wide enough for a skiff. There was no engine churn, no propeller beat — only ${sound}. ${firstWitness} leaned softly beside the desk and whispered, “That’s the exact spacing from the old ${ctx.vessel.name} charts.”`,
          `When they slowed the playback down by half, the ocean hiss melted into calm, deliberate breathing — as though someone seated deep beneath ${depthFms} fathoms were turning thick pages one by one and tapping ${ctx.artifact.name} gently against stone. Stamped across the canister lid was ${sign}.`,
          `“Should we wake the duty officer?” ${firstWitness} asked. ${firstPrimary} lowered ${era.light} and shook their head. “No,” ${firstPrimary} whispered. “Remember what ${ctx.order.name} asked of us. If it isn’t moving, leave it in peace.” [[REDACT:${redactKey}|By dawn, the roll held three extra minutes recorded near ${effLat} that nobody in the room remembered speaking.]]`,
          `In ${edShift.shortLabel}, that midnight recording stays tucked beside a folded note carrying the ${ctx.primaryLineage.surname} surname.`
        ];
        break;

      case 'clinical_dossier':
        title = `The Man Who Remembered Thursday`;
        subtitle = `A Quiet Interview Near ${ctx.location.name}`;
        plateType = 'cardan_grille';
        paragraphs = [
          leadPara,
          `“Tell me again what you heard when the street went still,” doctor ${ctx.witnessPersonName} asked gently. ${firstPrimary} smiled slightly, eyes resting on ${era.light}. “${sound}. The lamps didn’t flicker out — they simply waited while we walked past ${ctx.location.name} on October ${effDay}.”`,
          `What troubled the physician was not wild talk, but impossible precision. The clerk sketched the floor plan of a harbor cellar he had never visited, described ${ctx.artifact.name} down to the faint mark of ${sign}, and quoted a ship’s name — the ${ctx.vessel.name} — that vanished before he was born. Someone in ${ctx.order.name} had never intended those memories to wake up in daylight.`,
          edition === 'C'
            ? `In ${edShift.shortLabel}, the physician cautiously blamed long hours over fumes and late ink. [[REDACT:${redactKey}|Privately, the clerk signed a promise never to mention the ${ctx.vessel.name} again.]]`
            : `In ${edShift.shortLabel}, the clerk paused at the doorway with his hat in hand. [[REDACT:${redactKey}|“Don’t lock your journal away, Doctor,” he said softly. “I’ve already read your notes in the Mirror Edition.”]]`,
          `He walked home unhurriedly into the cool dark. By morning, his coat cuffs held fine grey dust matching the dry chalk beds near ${effLat}.`
        ];
        break;

      case 'calendar_decree':
        title = `The Night They Took Off the Bells`;
        subtitle = `A Secret Notice at ${ctx.location.name}`;
        plateType = 'stemma_tree';
        paragraphs = [
          leadPara,
          `“Read the third line again,” ${firstWitness} whispered nervously, leaning toward ${era.light}. “The townsfolk will ask why the watchman skipped midnight.” ${firstPrimary} folded the parchment neatly across ${sign}. “They’ll grumble for a week, buy fresh loaves, and forget by Sunday. Meanwhile every harbor debt, late letter, and quiet departure on October ${effDay} stays safe inside the back ledger.”`,
          `Outside on the quay, the crew of the ${ctx.vessel.name} waited with banked fires, watching ${ctx.artifact.name} rest inside its wrapped oilskin. When the bell paused between ten and eleven, ${sound} drifted warmly across the cobblestones, signaling every initiate in ${ctx.primaryLineage.port} that the hidden anchorage stood open.`,
          `“And if somebody opens this a hundred years from now?” ${firstWitness} asked. ${firstPrimary} smiled quietly into the shadow. “Let them. They’ll need the lamp.” [[REDACT:${redactKey}|Seven identical notices were sealed that night — one for every surviving edition of the Codex.]]`,
          `By morning, in ${edShift.shortLabel}, the public chronicle stepped neatly forward without a single smudged stroke.`
        ];
        break;

      default: // meta_errata
        title = `The Slip Tucked Between the Pages`;
        subtitle = `A Quiet Correction Left at ${ctx.location.name}`;
        plateType = 'cardan_grille';
        paragraphs = [
          leadPara,
          `“Forgive the printer’s haste,” the narrow slip began in warm, hurried handwriting. “If the page you just closed claimed the ${ctx.vessel.name} sank beneath ${depthFms} fathoms, take that with a pinch of harbor salt. She stayed safe in calm slack near ${effLat}, right where ${ctx.witnessPersonName} kept ${ctx.artifact.name} dry beneath canvas.”`,
          `Below sat a brief note from ${ctx.order.name}. “We know readers grow startled when every side story branches onward into five more lives, and every family holds another secret. Don’t hurry to finish. Nobody ever emptied this bookshop shelf in one life — it was built so you could pause by ${era.light}, listen to ${sound}, and follow whichever voice calls next.”`,
          edition === 'G'
            ? `In ${edShift.shortLabel}, one extra line waits along the fold: “Over a trillion rooms wait inside this single binding.” [[REDACT:${redactKey}|Yet the ${ctx.primaryLineage.surname} house swore this exact slip would wait for your hand.]]`
            : `In ${edShift.shortLabel}, the final edge remains untrimmed beside ${sign}, leaving future readers room to argue. [[REDACT:${redactKey}|On the back sits the secret proof that ${ctx.artifact.name} entered ${ctx.location.name} twice in one night.]]`,
          `Leave this slip flat against the margin before you turn forward — ${firstPrimary}’s story picks up quietly just ahead.`
        ];
        break;
    }

    const plateSVG = plates.generatePlateSVG(plateType, `${p.canonical}:${ctx.genre}:${ctx.artifact.id}`, {
      captionTitle: `${title} (${year})`,
      plateCode,
      label: `${depthFms} fms`,
      grilleWord,
    });

    const footnotes = ctx.relatedCoords.map((rel, i) => ({
      num: i + 1,
      marker: ['†', '§', '‡', '¶', '*', '‖'][i % 6],
      label: rel.label,
      targetCoord: rel.targetCoord,
      entityType: rel.entityType,
      entityId: rel.entityId,
      gloss: rel.gloss,
    }));

    const nextYear = Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, year + rng.int(1, 9)));
    const nextCoord = prng.formatCoord({
      book: p.book,
      year: nextYear,
      stack: prng.padHex6((p.stackNum + 7919) % prng.STACK_MOD),
      edition,
      depth: depth + 1,
    });
    world.bindCoordToEntity(nextCoord, 'lineage', ctx.primaryLineage.id);

    const marginalia = [
      {
        commentator: 'vane',
        year: '1927',
        text: `I traced the ${ctx.vessel.name} through old port books. The ${ctx.primaryLineage.surname} name shows up twice here — and once more in ${ctx.location.name}’s parish diary.`,
      },
      {
        commentator: 'kovacs',
        year: '1968',
        text: `Notice the bearing near ${effLat}. Open Mysteries and compare this with the ${edition === 'B' ? 'Dogger' : 'Venetian'} Edition — somebody moved the shoreline slightly.`,
      },
      {
        commentator: 'lucia',
        year: '1741',
        text: ctx.isExcisedDay
          ? `October ${ctx.day}! My convent bells never rang for that morning, yet ${ctx.artifact.name} remembers every hour of it.`
          : `Watch ${ctx.artifact.name} carefully. It turns up in every century the same way rain finds the cracks in slate.`,
      },
    ];
    if (depth >= 2) {
      marginalia.push({
        commentator: 'omega',
        year: 'Undated',
        text: `You have wandered ${depth + 1} chapters deep along this side story. Most readers never stray this far from the main novel — take your time, the road back stays open.`,
      });
    }

    const cw = buildCatchword({ kind: 'deep' }, null, rng);

    return {
      title,
      subtitle,
      plateType,
      plateCode,
      plateCaption: `${ctx.location.name} · ${ctx.artifact.name} · ${edShift.shortLabel}`,
      plateSVG,
      paragraphs,
      footnotes,
      marginalia,
      dateline: `${ctx.location.name} · ${dateStr}`,
      signatureMark: computeSignatureMark(p.canonical),
      catchword: cw.catchword,
      catchwordMismatch: cw.catchwordMismatch,
      catchwordHint: cw.catchwordHint,
      continueCoord: nextCoord,
      continueLabel: `Continue ${firstPrimary} ${ctx.primaryLineage.surname}’s Story (${nextYear}) →`,
      voiceStyle: voiceIdx,
      entities: [
        { type: 'vessel', id: ctx.vessel.id, label: ctx.vessel.name },
        { type: 'artifact', id: ctx.artifact.id, label: ctx.artifact.name },
        { type: 'location', id: ctx.location.id, label: ctx.location.name },
        { type: 'lineage', id: ctx.primaryLineage.id, label: `House of ${ctx.primaryLineage.surname}` },
        { type: 'order', id: ctx.order.id, label: ctx.order.name },
      ],
    };
  }

  // Literal Book-of-Sand Interpolation: pry open an uncut leaf between ANY two pages (1½ → 1¼ → 1⅛ → ...)
  function generateBetweenFolio(leftCoord, rightCoord, bitPath, basePageNum, options) {
    const opts = options || {};
    let bits = String(bitPath || '1').replace(/[^01]/g, '') || '1';
    if (!bits.endsWith('1')) bits = bits + '1';
    const prefix = bits.slice(0, -1);
    const leftSubBits = prefix + '01';
    const rightSubBits = prefix + '11';
    const baseNum = Math.max(0, Math.floor(Number(basePageNum) || 1));
    const leftFolio = generateFolio(leftCoord, { edition: opts.edition || 'A' });
    const rightFolio = rightCoord ? generateFolio(rightCoord, { edition: opts.edition || 'A' }) : leftFolio;
    const rng = prng.createRNG(`between:${leftCoord}|${rightCoord}|${bits}`);
    const pageLabel = formatFractionLabel(baseNum, bits);
    const ed = opts.edition && prng.EDITION_CODES.includes(opts.edition) ? opts.edition : (leftFolio.edition || 'A');
    const year = Math.min(2047, Math.max(1089, rng.int(1741, 1998)));
    const era = getEraProfile(year);
    const sign = rng.pick(SIGNS_FOUND);
    const witness = world.LINEAGES[rng.int(0, world.LINEAGES.length - 1)];
    const witnessName = `${rng.pick(witness.given)} ${witness.surname}`;
    const artifact = world.ARTIFACTS[rng.int(0, world.ARTIFACTS.length - 1)];
    const titleChoices = [
      `The Uncut Leaf Before “${rightFolio.title.slice(0, 26)}”`,
      `What Happened Between Two Turns of the Page`,
      `The Bookseller’s Extra Sheet (${pageLabel})`,
      `A Quiet Conversation Left in the Binding Crease`,
    ];
    const title = rng.pick(titleChoices);
    const paragraphs = [
      `You parted the unopened fold resting silently between “${leftFolio.title}” and “${rightFolio.title}.” No table of contents promised this page existed, yet the laid paper feels dry and warm beneath the thumb, scented faintly with ${era.smell}. Whoever sewed it into the binding did so by ${era.light}, leaving a slender pencil note reading: ${pageLabel}.`,
      `“Every bookshop owner checks the catchword,” remarked ${witnessName}, peering down over a folded brass rule inside the ${era.shop}. “The printer promised the next chapter would open straight onto ‘${rightFolio.title}’. Instead I slit the uncut edge with a bone knife and found another complete afternoon tucked quietly inside the crease — complete with ${artifact.name} wrapped in gray linen.”`,
      `It bridged both flanking pages without disturbing a comma of either one. In one corner sat ${sign}, connecting the events of “${leftFolio.title}” forward to the shadow waiting inside “${rightFolio.title}”. Anyone who read straight past the seam assumed they had traveled smoothly from one chapter to the next. Only readers willing to pry gently between the folds ever met ${witnessName} standing watch in the corridor between them.`,
      `Even now, press a fingertip gently to either side of this inserted sheet: on the left waits another thinner fold (${formatFractionLabel(baseNum, leftSubBits)}), and on the right waits another (${formatFractionLabel(baseNum, rightSubBits)}). There is no bottom to the space between two pages — just enough room for a lifetime of quiet reading before you ever reach the next numbered chapter.`,
    ];

    const plateType = rng.pick(['stemma_tree', 'cardan_grille', 'nautical_chart', 'horological_schematic']);
    const plateSVG = plates.generatePlateSVG(plateType, `between:${leftCoord}:${bits}`, {
      captionTitle: `Inserted Leaf — ${pageLabel}`,
      plateCode: `INSERT · ${bits.length}`,
      label: pageLabel,
      grilleWord: 'BETWEEN',
    });

    const wordCount = paragraphs.reduce((s, p) => s + countWords(p), 0);
    const cw = buildCatchword({ kind: 'between' }, null, rng);

    return {
      coord: `BETWEEN:${leftCoord}:${rightCoord || 'NEXT'}:${bits}`,
      baseCoord: `BETWEEN:${leftCoord}:${bits}`,
      kind: 'between',
      requiredKey: null,
      volumeId: 'B',
      volumeTitle: 'Uncut Leaf · Hidden Between Pages',
      chapterLabel: `${pageLabel} · Bound Between Chapters`,
      title,
      subtitle: `Tucked between “${leftFolio.title}” and “${rightFolio.title}”`,
      dateline: `Found in the binding crease · ${year} · Hold to the Lamp for mill mark`,
      edition: ed,
      editionMeta: world.EDITIONS[ed] || world.EDITIONS.A,
      depth: bits.length,
      genre: 'between_leaf',
      plateType,
      plateCode: `INSERT · ${pageLabel}`,
      plateCaption: `Uncut sheet seated between “${leftFolio.title}” and “${rightFolio.title}”.`,
      plateSVG,
      paragraphs,
      footnotes: (leftFolio.footnotes || []).slice(0, 3).concat((rightFolio.footnotes || []).slice(0, 2)),
      marginalia: [
        {
          commentator: 'omega',
          year: 'Undated',
          text: `You just pried open ${pageLabel}. Like Borges’s Book of Sand, you can keep splitting between any two pages forever — and never arrive at the next chapter.`,
        },
        {
          commentator: 'vane',
          year: '1927',
          text: `I swear my St. Giles copy was sewn solid right here. My collation skipped this entire afternoon!`,
        },
      ],
      wordCount,
      entities: [
        { type: 'artifact', id: artifact.id, label: artifact.name },
        { type: 'lineage', id: witness.id, label: `House of ${witness.surname}` },
      ],
      signatureMark: `Sig. +${bits.length}${bits.endsWith('1') ? 'v' : 'r'}`,
      catchword: cw.catchword,
      catchwordMismatch: true,
      catchwordHint: cw.catchwordHint,
      leftCoord,
      rightCoord: rightCoord || leftCoord,
      bitPath: bits,
      basePageNum: baseNum,
      leftSubBits,
      rightSubBits,
      leftSubLabel: formatFractionLabel(baseNum, leftSubBits),
      rightSubLabel: formatFractionLabel(baseNum, rightSubBits),
      continueCoord: null,
      continueLabel: null,
    };
  }

  function generateFolio(coordString, options) {
    const opts = options || {};
    if (typeof coordString === 'string' && coordString.startsWith('BETWEEN:')) {
      const parts = coordString.split(':');
      return generateBetweenFolio(parts[1] || 'I.1894.000001.A.0', parts[2] || 'I.1894.000002.A.0', parts[3] || '1', opts.basePageNum || 1, opts);
    }

    const parsed = prng.parseCoord(coordString || '0.1894.000000.A.0');
    if (!parsed) {
      return generateFolio('0.1894.000000.A.0', opts);
    }

    const reqEd = opts.edition && prng.EDITION_CODES.includes(opts.edition)
      ? opts.edition
      : parsed.edition;

    const coreKey = `${parsed.book}.${parsed.year}.${parsed.stack}.A.0`;
    if (CODEX.CORE_MAP && CODEX.CORE_MAP.has(coreKey)) {
      return applyCoreVariant(CODEX.CORE_MAP.get(coreKey), reqEd, opts);
    }

    if (parsed.book === 'S') {
      const sKey = `S.0000.${parsed.stack}.G.0`;
      if (CODEX.SEALED_MAP && CODEX.SEALED_MAP.has(sKey)) {
        return applyCoreVariant(CODEX.SEALED_MAP.get(sKey), reqEd, opts);
      }
    }

    const effectiveParsed = Object.assign({}, parsed, {
      edition: reqEd,
      canonical: prng.formatCoord({
        book: parsed.book,
        year: parsed.year,
        stack: parsed.stack,
        edition: reqEd,
        depth: parsed.depth,
      }),
    });

    const ctx = world.getContextForCoord(effectiveParsed, opts.entityHint);
    const rng = prng.createRNG(`prose:${effectiveParsed.book}.${effectiveParsed.year}.${effectiveParsed.stack}:${effectiveParsed.depth}`);
    const content = buildDeepContent(ctx, rng, reqEd);

    if (opts.sandMode && opts.visitCount && opts.visitCount > 1) {
      content.marginalia.push({
        commentator: 'omega',
        year: 'Return #' + opts.visitCount,
        text: `You have visited this chapter ${opts.visitCount} times in Living Book mode. The page quietly remembers your return.`,
        isSandDrift: true,
      });
    }

    const wordCount = content.paragraphs.reduce((sum, para) => sum + countWords(para), 0);

    return {
      coord: effectiveParsed.canonical,
      baseCoord: effectiveParsed.canonical,
      kind: 'deep',
      requiredKey: null,
      volumeId: effectiveParsed.book,
      volumeTitle: ctx.bookMeta.title,
      chapterLabel: effectiveParsed.depth === 0 ? 'Side Story' : `Side Story · Part ${effectiveParsed.depth + 1}`,
      title: content.title,
      subtitle: content.subtitle,
      dateline: content.dateline,
      edition: reqEd,
      editionMeta: ctx.editionMeta,
      depth: effectiveParsed.depth,
      genre: ctx.genre,
      plateType: content.plateType,
      plateCode: content.plateCode,
      plateCaption: content.plateCaption,
      plateSVG: content.plateSVG,
      paragraphs: content.paragraphs,
      footnotes: content.footnotes,
      marginalia: content.marginalia,
      wordCount,
      entities: content.entities,
      isExcisedDay: ctx.isExcisedDay,
      signatureMark: content.signatureMark,
      catchword: content.catchword,
      catchwordMismatch: content.catchwordMismatch,
      catchwordHint: content.catchwordHint,
      continueCoord: content.continueCoord,
      continueLabel: content.continueLabel,
      basePageNum: effectiveParsed.depth + 1,
      nextCoordForCrease: content.continueCoord,
      voiceStyle: content.voiceStyle,
    };
  }

  function diffParagraphs(textA, textB) {
    const aTokens = ciphers.stripRedactionMarkup(textA).split(/(\s+)/);
    const bTokens = ciphers.stripRedactionMarkup(textB).split(/(\s+)/);
    if (textA === textB) {
      return [{ type: 'eq', text: textA }];
    }
    const aWords = aTokens.filter((_, i) => i % 2 === 0);
    const bWords = bTokens.filter((_, i) => i % 2 === 0);
    const maxLen = 220;
    const m = Math.min(aWords.length, maxLen);
    const n = Math.min(bWords.length, maxLen);

    const dp = new Array(m + 1);
    for (let i = 0; i <= m; i++) {
      dp[i] = new Int16Array(n + 1);
    }
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (aWords[i - 1] === bWords[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
        else dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
    const ops = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && aWords[i - 1] === bWords[j - 1]) {
        ops.push({ type: 'eq', text: aWords[i - 1] });
        i--; j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        ops.push({ type: 'add', text: bWords[j - 1] });
        j--;
      } else {
        ops.push({ type: 'del', text: aWords[i - 1] });
        i--;
      }
    }
    ops.reverse();
    if (aWords.length > maxLen) ops.push({ type: 'del', text: aWords.slice(maxLen).join(' ') });
    if (bWords.length > maxLen) ops.push({ type: 'add', text: bWords.slice(maxLen).join(' ') });

    const merged = [];
    ops.forEach((op) => {
      if (merged.length && merged[merged.length - 1].type === op.type) {
        merged[merged.length - 1].text += ' ' + op.text;
      } else {
        merged.push({ type: op.type, text: op.text });
      }
    });
    return merged;
  }

  function compareEditions(coordString, edA, edB, options) {
    const fA = generateFolio(coordString, Object.assign({}, options, { edition: edA }));
    const fB = generateFolio(coordString, Object.assign({}, options, { edition: edB }));
    const maxP = Math.max(fA.paragraphs.length, fB.paragraphs.length);
    const diffs = [];
    let changedCount = 0;
    for (let i = 0; i < maxP; i++) {
      const a = fA.paragraphs[i] || '';
      const b = fB.paragraphs[i] || '';
      const changed = a !== b;
      if (changed) changedCount++;
      diffs.push({ index: i, changed, tokens: changed ? diffParagraphs(a, b) : [{ type: 'eq', text: a }] });
    }
    return { folioA: fA, folioB: fB, changedCount, diffs };
  }

  const exportsObj = {
    generateFolio,
    generateBetweenFolio,
    formatFractionLabel,
    compareEditions,
    diffParagraphs,
    countWords,
    getEraProfile,
  };

  Object.assign(CODEX, exportsObj);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
