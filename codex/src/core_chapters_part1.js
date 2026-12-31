(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});
  const world = CODEX.resolveEntity ? CODEX : (typeof require === 'function' ? require('./world_sim.js') : null);
  const prng = CODEX.createRNG ? CODEX : (typeof require === 'function' ? require('./prng.js') : null);

  function linkDeep(entityType, entityId, year, edition, depth, label, gloss) {
    const coord = world.entityToCoord(entityType, entityId, year, depth || 1, edition || 'A');
    world.bindCoordToEntity(coord, entityType, entityId);
    return { targetCoord: coord, entityType, entityId, label, gloss };
  }

  const CORE_PART_1 = [
    {
      coord: '0.1894.000000.A.0',
      orderIndex: 0,
      volumeId: '0',
      volumeTitle: 'Prologue',
      chapterLabel: 'Front Board',
      title: 'Notice Pasted Inside the Front Board',
      subtitle: 'On the Shelf That Cannot Be Exhausted by Any Living Hand',
      dateline: 'Undated · Bound in oiled linen over oak boards · Provenance: Unfixed',
      plateType: 'stemma_tree',
      plateCode: 'TAB. 0 · STEMMA',
      plateCaption: 'Known descent of the Seven Surviving Witnesses from the lost archetype ω. Dashed lines mark editions printed after their own recovery.',
      paragraphs: [
        'Reader — you have opened a book that was not meant to be finished, and you will be forgiven if that sounds like a binder’s boast. Count, if you doubt it. Twelve volumes stretch across nearly a thousand years, filled with millions of interwoven side stories, family letters, shipwrecks, and seven conflicting editions of every page. Read without sleep at two hundred and fifty words a minute, you would need more than six million years simply to turn the front shelves — and that ignores every thread tucked beneath the chapters.',
        'Yet vastness by itself is only sand, and nobody mourns leaving sand unread. The peril of the Codex of the Uncounted Century is narrower and sharper: it remembers what the calendar threw away. Between the evening of Thursday, October 4, 1582, and the morning of Friday, October 15, ten whole days were struck from European reckoning by decree. Bells skipped them; tax ledgers closed across the scar; sailors woke older by a fortnight without having crossed a fathom. This book is the salvage manifest for those ten nights, and for every ship, letter, chronometer, and witness that slipped through the seam while the world pretended morning had jumped straight to the fifteenth.',
        'Begin with the core narrative bound in Volumes I through VII. There you will meet Maren Solvig, the hydrographer who hauled a dry lead-soldered chest from thirty-eight fathoms over the Dogger Bank in 1894 and discovered rag paper watermarked 1916; Sister Lucía del Mar, who somehow annotated that 1894 book in verdigris ink inside a Cádiz convent in 1741; Dr. Halcyon Vane, whose attempt to debunk the folio in 1927 cost him his brother’s grave and his fireplace; and Dr. Sándor Kovács, who heard the seabed reading footnotes aloud in 1968. Whenever a passage appears struck beneath a black censor bar, do not force it. Five keys lie hidden in plain ink across these volumes — each unlocking one of the five Sealed Folios of the Uncounted Days.',
        'When a footnote beckons — a vessel built before its voyage, a chronometer paused eleven seconds at midnight, an estate lot sold seven times to the same surname — press it and descend. Every footnote opens a genuine primary document from its own century, linked by iron provenance to the same ships, families, and orders. Keep Ariadne’s Thread close, compare the seven editions in Palimpsest Diff whenever the numbers smell wrong, and note in the violet margin whatever you dare not trust to memory. [[REDACT:MERIDIAN|Whoever reaches the bottom of the footnote tree before dawn learns that the Index counts the reader back.]]',
        'Leave this leaf open a moment before you turn to Volume I. Observe the four rival hands already crowding your margins: crimson for Vane, who believes nothing until it bleeds; verdigris for Sister Lucía, who fears the bells more than the tide; Prussian blue for Kovács, who measures every miracle in hertz; and ochre for myself, who has kept the lamp trimmed since the press went cold. We do not agree on which edition is real. We agree only that the lead box came up dry.'
      ],
      variants: {
        B: {
          1: 'Yet vastness by itself is only parchment, and no Venetian printer wastes good copper on sand. The peril of this Quarto is older than the reform of 1582: long before Rome struck ten October days from public bells, our engravers had already set aside room in the quires for nights that belonged to no sovereign, no harbor tax, and no bishop’s diary.'
        },
        C: {
          2: 'By order of Whitehall Sub-Basement Room 40-B, references to salvage operations east of 02°40′E, to hydrophone records from Borealis-9, and to the five withheld calendar leaves are retained under Crown Seal. Readers are reminded that chronological anomalies observed in Admiralty ledgers constitute clerical wear and require no further inquiry.'
        },
        G: {
          3: 'When a footnote beckons, remember that every edition after A was printed on paper wet from a tide that has not risen yet. Descend freely; no lock keeps the Archive shut except impatience. Whoever finishes reading this sentence has already placed a fresh chair beside the binding bench. [[REDACT:PALIMPSEST|Welcome back to your own shelf, witness.]]'
        }
      },
      footnotes: [
        { num: 1, marker: '†', label: 'Lead-Soldered Chest #09', targetCoord: 'I.1894.000001.A.0', gloss: 'Begin Volume I, Chapter 1: Maren Solvig’s recovery aboard the SS Cormorant.' },
        Object.assign({ num: 2, marker: '§' }, linkDeep('order', 'ORD-01', 1582, 'B', 1, 'The Meridian Chamber (1582)', 'Deep-archive charter trace of the covert committee formed during the Gregorian reform.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('artifact', 'ART-05', 1894, 'A', 1, 'Chest #09 Salvage Tag', 'Dockside inspection record for the hermetic tin-lined cedar box.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('location', 'LOC-36', 1741, 'D', 1, 'The Tenth-Night Anchorage', 'Zero-meridian phantom roadstead absent from published Admiralty charts.')),
        Object.assign({ num: 5, marker: '*' }, linkDeep('artifact', 'ART-04', 1916, 'F', 1, 'Watermark Copperplate (1916)', 'Dandy-roll foundry record describing wire numerals dated twenty-two years ahead.')),
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I refuse to treat a publisher’s puff as evidence. If the watermark reads 1916, the salvage date of 1894 was forged by an enterprising bookseller in Hull. I am writing to the Trinity Wharf register tonight.' },
        { commentator: 'lucia', year: '1741', replyTo: 'vane', text: 'Doctor Vane speaks bravely of Hull, yet my abbey clock lost October 5 through 14 sixty years before his press existed. His crimson ink already stains the underside of my vellum.' },
        { commentator: 'kovacs', year: '1968', text: 'For the record: I pulled the watermark plate under grazing sodium light. No mechanical erasure. The 1916 wire sits inside the wet fibers before pressing.' },
        { commentator: 'omega', year: 'Undated', text: 'Five keys guard the excised days. Do not search the deep stacks for them; they sit inside the Core Volumes where honest eyes have passed them twice.' },
      ],
    },

    {
      coord: 'I.1894.000001.A.0',
      orderIndex: 1,
      volumeId: 'I',
      volumeTitle: 'Volume I · The Dogger Salvage (1894)',
      chapterLabel: 'Chapter I.1',
      title: 'Thirty-Eight Fathoms',
      subtitle: 'Salvage Log of the SS Cormorant, October 4, 1894',
      dateline: 'North Sea · 54°11′N, 02°47′E · Glass falling 29.62 · Wind NE force 3',
      plateType: 'nautical_chart',
      plateCode: 'TAB. I.1 · DOGGER',
      plateCaption: 'Track of the SS Cormorant approaching the unmapped chalk shear east of Dogger Bank. Dashed crimson meridian marks the sounding anomaly.',
      paragraphs: [
        'At half past four on the morning of October 4, 1894, the sea over the eastern shoulder of the Dogger Bank went flat in the wrong way. Maren Solvig knew every mood of that shallow water — the nervous chop over sand ripples, the oily heave before a northeast blow, the grey glass of a hard frost. This stillness had weight to it, as if someone had laid an iron ruler across the swell. On the bridge of the survey steamer SS Cormorant, Captain Hakon Solvig rang dead slow and ordered the starboard lead cast twice to be sure the line had not fouled the bilge keel.',
        'The first cast brought up thirty-eight fathoms and clean tallow. The second struck something flat, hard, and unmistakably square at thirty-one fathoms — seven fathoms too high for any mapped shelf in the sector. When the tallow came back aboard beneath the gimbal lamp, Maren expected rust scale or shattered shell. Instead she pinched a damp gray thread between thumb and forefinger, smelled cedar oil and lampblack, and saw three flecks of linen rag clinging to the grease. Paper does not survive an hour in the North Sea, let alone wait upright on a ridge like a milestone.',
        'They lowered the iron grapple at dawn, though no one on deck could say accurately when dawn began; the east brightened behind a low band of fog, faded to charcoal again for eleven silent minutes, and only then lifted into daylight. By six o’clock the winch hauled clear a chest no larger than a ship’s tea-caddy, lashed with lead straps poured straight over brazed tin corners. Barnacles had not touched it. Seaweed had slipped off its tarred flank. One brass plate was riveted squarely across the lid, stamped with nothing except a split vertical slit between twin bars and the numeral IX.',
        'Down in the chartroom, with the skylight dogged shut against the spray, Maren broke the solder with a heated soldering-iron and smelled old printer’s varnish, dry salt, and cloves. Inside lay a thick unbound folio wrapped in oiled calico. Beside it rested a double-barreled brass marine chronometer — serial number 412 — still ticking cleanly, though its second hand stopped dead whenever it reached the upright twelve and lingered there while you counted slowly to eleven. [[REDACT:MERIDIAN|At the bottom of the tin box lay a slip reading: RETURN BEFORE OCTOBER FIFTEENTH, 1916 — DO NOT OPEN ON SHORE.]]',
        'Before noon, Maren turned back the calico cover sheet and copied the first three lines into her waterproof deck-book. Her pen trembled once — not from cold, for the cabin stove burned bright, but because the printer’s title-page listed her own vessel, the SS Cormorant, by name and tonnage, along with the date of its loss four years in the future.'
      ],
      variants: {
        B: {
          2: 'They raised the sealed box beneath a silent sky with no harbor bell to mark the hour. Its corner plate bore the mark of San Polo — a vertical fracture flanked by twin parallel bars — though no Venetian galley has anchored over the Northern Bank since the salt treaties lapsed.'
        },
        C: {
          3: 'Down in the chartroom, hydrographer Solvig broke the seal and inspected an unauthorized marine print and one brass chronometer of foreign manufacture. The chronometer was impounded by Hull Customs on October 18 and transferred to Room 40-B; no date anomaly was observed in the official receipt.'
        },
        G: {
          4: 'Before noon, Maren turned back the calico and found not the first chapter, but the last sentence she would ever write — followed by a blank column numbered for the eye of a stranger arriving in the twenty-first century.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('vessel', 'VES-01', 1894, 'A', 1, 'SS Cormorant Registry (1879)', 'Hull builder’s certificate and subsequent 1898 disappearance ledger.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-01', 1841, 'E', 1, 'Marine Chronometer No. 412', 'Kronstadt maker’s bench sheet explaining the double-barrel escapement.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-01', 1894, 'A', 1, 'Dogger Bank Shear Trench', 'Hydrographic cross-section of the 38-fathom basalt escarpment.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('lineage', 'LIN-01', 1861, 'D', 1, 'The Solvig Family of Bergen', 'Four generations of hydrographers whose lead-lines misread chalk faults.')),
        { num: 5, marker: '*', label: 'Continue to Ch. I.2', targetCoord: 'I.1894.000002.A.0', gloss: 'Follow Maren beneath the gimbal lamp as she holds the rag paper to the flame.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'Note the vessel loss date: 1898. Four years after recovery. The Cormorant did indeed go down off Spurn Head in November ’98, with no bodies recovered. Either this folio predicted a shipwreck or it was printed after ’98 and dropped back.' },
        { commentator: 'kovacs', year: '1968', replyTo: 'vane', text: 'Neither, Halcyon. Check the depth anomaly: 31 fathoms against 38 charted. Our towed sonar painted two sheer vertical slabs standing seven fathoms proud of the silt.' },
        { commentator: 'omega', year: 'Undated', text: 'Observe how Maren counted eleven silent minutes between dark and dawn. Keep count of the number eleven across this entire volume.' },
      ],
    },

    {
      coord: 'I.1894.000002.A.0',
      orderIndex: 2,
      volumeId: 'I',
      volumeTitle: 'Volume I · The Dogger Salvage (1894)',
      chapterLabel: 'Chapter I.2',
      title: 'The Watermark of 1916',
      subtitle: 'Paper Forensics Aboard Ship & at Hull Trinity Wharf',
      dateline: 'Hull, Trinity Salvage Wharf · October 16, 1894 · Lamp oil low',
      plateType: 'horological_schematic',
      plateCode: 'TAB. I.2 · MECH.',
      plateCaption: 'Cutaway gear train of Marine Chronometer No. 412 showing the twin plumb balance weights responsible for the eleven-second midnight dwell.',
      paragraphs: [
        'Maren waited until the second mate went below to boil coffee before lifting the title leaf against the brass chimney of the gimbal lamp. Good English laid rag shows thin chain lines every inch and a papermaker’s mark twisted into fine brass wire across the center — a crown, a post-horn, a mill cipher, and the year the dandy-roll turned. She expected 1882, perhaps 1878. Instead, crisp as needle-scratch against warm amber glass, four tall numerals stared back from the heart of the sheet: 1916.',
        'At first she suspected a crooked die — a careless apprentice in Genoa or Bristol setting a nine upside down for a six, or punching a stray digit out of line. She fetched her ivory dividers and measured each stroke. The one was straight and seriffed; the nine curled cleanly counterclockwise; the second one sat half a millimeter taller; the six mirrored the nine on a different radius entirely. It was no printer’s blunder. Whoever wove the wire mesh had meant to sign the year twenty-two summers after the afternoon she was standing in.',
        'Stranger still was the ink. The body text had been struck from standing lead type in crisp black oil-varnish, slightly chipped on every lower-case “r” — a telltale wound in the steel punch. Yet the wide margins carried handwritten arguments in three utterly different hands: angry crimson notes citing Oxford catalogues of 1927, cool Prussian-blue pencil jottings referring to hydrophone tapes at a place called Borealis-9, and slender, sloping lines of copper-green verdigris ink signed “Sr. Lucía, Cádiz, 1741.” Maren ran her dry fingertip across the verdigris. It did not smear. It felt older than the ship’s bible.',
        'When the SS Cormorant docked at Hull Trinity Wharf twelve days later — Maren noted with quiet unease that the harbor-master’s chalkboard jumped straight from October 4 in her memory to October 16 on the dock, though the mate insisted the gale had blown out the lamps for only a night — she carried the tin chest straight to the customs factor. The man weighed the folio, squinted at the watermark, laughed once without warmth, and offered her forty guineas to leave it behind the counter “pending Admiralty inspection.” Maren declined, locked the chest inside her sea-trunk, and copied every margin note into ciphered notebooks before dawn.',
        'By December, the customs factor had resigned without collecting his pension. His desk held a single torn almanac page for October, blank between the fourth and the fifteenth, stamped twice in fresh crimson with a signature Maren had not yet seen in living ink: [[REDACT:MERIDIAN|Dr. Halcyon Vane, St. Giles Annex — Keep the rag dry until my brother sails.]]'
      ],
      variants: {
        D: {
          2: 'In the cell at Santa Clara, I lifted the same linen leaf to beeswax light and wondered why future men quarrel so loudly in crimson and blue over a book whose margins were written by the sea. Their “1916” wire is merely the echo of our bell-tower gap seen from the wrong bank of the century.'
        },
        F: {
          0: 'Wait until the soot settles before condemning the witness. I held page 114 of my own galley to the gas-mantle at St. Giles and watched the 1916 wire darken beneath my knuckles. No bookseller in Hull possesses a dandy-roll capable of predicting the precise fracture in Bracco’s lower-case “r” punch.'
        },
        G: {
          4: 'The customs factor did not resign. He opened the chest at midnight during the omitted ten days, stepped through the wrong almanac column, and left his spectacles resting cleanly atop the dry rag sheet.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-15', 1611, 'B', 1, 'Bracco’s Broken “r” Punch', 'Venetian steel letter-matrix showing the exact lower-case serif fracture.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('lineage', 'LIN-12', 1894, 'A', 1, 'Bellini Papermakers of Genoa', 'Ledger of brass dandy-roll commissions fulfilled out of chronological sequence.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-11', 1894, 'C', 1, 'Hull Trinity Salvage Wharf', 'Customs dock-book showing an eleven-day ledger gap in October 1894.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('artifact', 'ART-06', 1741, 'D', 1, 'Verdigris Ink-Horn of Cádiz', 'Chemical notes on copper-acetate pigment that darkens only in October.')),
        { num: 5, marker: '*', label: 'Continue to Ch. I.3', targetCoord: 'I.1894.000003.A.0', gloss: 'Examine Maren’s eight-line bathymetric sounding table containing the first key.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I never signed a customs desk leaf in 1894 — I was eleven years old in York, learning Latin declensions. Yet that crimson hand on the torn almanac is mine down to the hook on the “V”.' },
        { commentator: 'lucia', year: '1741', text: 'The copper ink does not travel forward because I wish it to. The page folds back on itself every tenth night of October, and both centuries lie face-to-face.' },
        { commentator: 'omega', year: 'Undated', text: 'Pay close attention to the next chapter. Maren did not copy her sounding table idly.' },
      ],
    },

    {
      coord: 'I.1894.000003.A.0',
      orderIndex: 3,
      volumeId: 'I',
      volumeTitle: 'Volume I · The Dogger Salvage (1894)',
      chapterLabel: 'Chapter I.3',
      title: 'The Soundings That Spelled a Word',
      subtitle: 'Maren Solvig’s Fair-Copy Bathymetric Table & The First Key',
      dateline: 'Over the Chalk Shear · Fair-Copy Deck Book, Leaf 19r · 1894',
      plateType: 'monolith_tide_gauge',
      plateCode: 'TAB. I.3 · GAUGE',
      plateCaption: 'Cross-section of the seafloor shear showing two upright basalt monoliths flanking a rising capillary column of dense brine.',
      paragraphs: [
        'Three nights after leaving Hull, Maren noticed that the eight spare soundings logged above the Dogger shear did not curve smoothly like a drowned river bank. They rose and dropped in flat vertical steps — thirty-eight fathoms, then thirty-one, then thirty-eight again, as though the seabed itself had been cut with a joiner’s saw. She copied each entry onto a clean ruled sheet, translating the compass bearings and bottom samples into plain dockside English.',
        'Halfway down the ink column she laid her ruler flat and saw what the lead had been spelling while the crew slept on deck. Read only the opening letter of each line below — the first key that opens the earliest sealed leaf in this book:',
        'M — 04:12 · 38 fms · Mud laced with dry calico lint, East-by-North.\nE — 04:29 · 34 fms · Edge of vertical basalt face, flat plumb drop.\nR — 04:41 · 31 fms · Ridge crest clean of barnacle or weed.\nI — 04:56 · 31 fms · Interior fissure radiating faint warmth.\nD — 05:14 · 36 fms · Double echo returning eleven seconds late.\nI — 05:31 · 38 fms · Iron rivets sighted faintly in tallow impression.\nA — 05:49 · 42 fms · Abyssal silt suddenly dry as hearth ash.\nN — 06:04 · 38 fms · North slope resumes ordinary glacial sand.',
        'Maren closed the deck-book over her thumb and whispered the word once against the bulkhead. [[REDACT:MERIDIAN|KEY ACCEPTED: MERIDIAN — The Chamber formed at Rome in 1582 measures time not in clocks but in excised shelf-depth. You have unsealed the first lost chapter: October 5 — The First Excised Dawn.]]',
        'Before dawn she wired a brief coded message to her cousin in Bergen, asking whether any medieval tally mentioned a twin-slab monolith sitting east of the bank. No reply came through the cable office — only a printed slip from the operator stating that the northern trunk had gone quiet between the hour she keyed the letters and eleven minutes past the same hour.',
        'Rather than discard the slip, Maren pinned it flat beside her fair-copy table and drew two crisp parallel lines in pencil along the 02°47′E edge of her Admiralty chart. From that morning onward, she refused to accept a sounding without tasting the tallow sample first: ordinary glacial sand bit gritty between the fingers, while ash lifted from the shear line smelled faint and dry of soot, iron-gall, and cedar boards sealed a hundred winters before her keel crossed the bank.'
      ],
      variants: {
        B: {
          2: 'M — 04:12 · Marchesa shelf.\nE — 04:29 · East slab lip.\nR — 04:41 · Rift channel.\nI — 04:56 · Inked stone.\nD — 05:14 · Double-walled well.\nI — 05:31 · Iron wedge.\nA — 05:49 · Ash bed.\nN — 06:04 · Night slack.'
        },
        E: {
          0: 'Seventy-four years later, our towed fathometer at Borealis-9 matched Maren Solvig’s stepped drops within half a fathom. Whatever she measured with hemp and mutton-tallow was not a wreck; it was an engineered slit cut straight across the chalk ridge.'
        },
        G: {
          3: 'Enter the eight initials of Maren’s sounding table into the Mysteries drawer to break the first wax seal. Five lost October days wait behind black ink.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-02', 1582, 'E', 1, 'The Split-Basalt Tide Gauge', 'Structural dossier of the twin vertical slabs resting on the 54°11′N trench.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-12', 1889, 'A', 1, 'Sounding-Lead Weight “OCT”', 'Foundry weight record retaining dry linen fibers from the shear zone.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-12', 1348, 'B', 1, 'Bergen Leper-Chart Annex', 'Hanseatic parchment tallies referencing the dead-neap chalk cut.')),
        { num: 4, marker: '¶', label: 'Sealed Folio I (DAY05)', targetCoord: 'S.0000.DAY05.G.0', gloss: 'Requires Master Key #1 derived from the acrostic in this chapter.' },
        { num: 5, marker: '*', label: 'Proceed to Vol. II, Ch. 1', targetCoord: 'II.1741.000001.A.0', gloss: 'Step backward one hundred and fifty-three years into Cádiz, 1741.' },
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'Look at line D: “Double echo returning eleven seconds late.” That is precisely the travel time of an acoustic wave bouncing vertically inside a 1.8-meter flooded shaft.' },
        { commentator: 'omega', year: 'Undated', text: 'Read down the left margin of Maren’s eight soundings. Open the Mysteries drawer and enter that word to lift the first seal.' },
        { commentator: 'vane', year: '1927', text: 'I hate acrostics. Every madman finds words in tide tables. Yet I cannot account for the dry ash at forty-two fathoms.' },
      ],
    },

    {
      coord: 'II.1741.000001.A.0',
      orderIndex: 4,
      volumeId: 'II',
      volumeTitle: 'Volume II · The Abbey of the Stolen Midnights (1741)',
      chapterLabel: 'Chapter II.1',
      title: 'Verdigris Ink Before Birth',
      subtitle: 'Cell Ledger of Sister Lucía del Mar, Cádiz',
      dateline: 'Abbey of Santa Clara de la Marea · October 4, 1741 · Sea-fog off the breakwater',
      plateType: 'pelagic_specimen',
      plateCode: 'TAB. II.1 · NAT.',
      plateCaption: 'Silica-lattice kelp frond washed inside the convent sea-gate; its branching struts stiffen into legible notches when dried over copper salt.',
      paragraphs: [
        'People who live far from salt water imagine that ink is a quiet servant — ground from oak-galls, poured into horn, faithful to the year it meets the sheet. In our sea-wall abbey at Cádiz nothing stays faithful for long. The Atlantic eats the iron hinge off the sacristy door in three winters, and the mist settles across the choir-books in pale green frost. That is why I began mixing my marginal ink from scraped copper guttering and storm-rain caught in October. The Abbess calls it bitter green; I call it the only color the damp cannot erase.',
        'I was appointed Tide-Keeper at seventeen because my ears woke me when the bell-tower clock hesitated. Most sisters slept straight through those pauses, supposing the draft had caught the pendulum chain. I kept a tallow stub burning beside the tower gears and counted them on my rosary beads: every October 4th, at the eleventh stroke before midnight, the wooden verge stopped breathing for eleven long heartbeats, then clicked forward into a morning the town criers called the fifteenth. Ten whole days simply folded inside the stonework like dry linen pressed between boards.',
        'In the autumn of 1741, the storm threw more than weed through our lower culvert. When I descended with my copper lantern to inspect the tide-mark on the limestone steps, the water had receded six spans below lowest neap, exposing a dry ledge that had not seen sky since the Moorish foundations were laid. Wedged upright inside the mortar crack stood a thick printed book wrapped in pitch-black cloth — no monastery binding, no Latin clasp, printed on crisp linen sheets whose margins already bore a crimson scholar’s anger dated 1927.',
        'I carried it to my cell beneath my scapular and read by shaded candle until my eyes watered. A woman named Maren Solvig would haul that same ledger out of northern fog a hundred and fifty years after my funeral. A man named Halcyon Vane would accuse me of forging my century. [[REDACT:OCTOBRIS|Do not laugh at the nun who answers a dead man’s letter. When the bells skip ten days every autumn, the abbey sits directly inside the crease where centuries touch back-to-back.]]',
        'Before Compline I dipped my quill into the verdigris horn and wrote my first answer beneath Vane’s crimson remark. I expected the wet green line to sink into the 1894 page as naturally as tea stains linen. Instead, across the bottom of the leaf, a fresh Prussian-blue note appeared as I watched the ink dry — dated 1968, signed with the initials S.K., asking whether the convent water-gate still rang at twenty-two cycles per second.'
      ],
      variants: {
        A: {
          3: 'I carried the pitch-wrapped book beneath my scapular and read of northern fog that had not yet formed. Twice I tried to close the cover and throw it back down the culvert; twice the green ink bled straight across the pages I had not turned, marking lines written by hands not yet born.'
        },
        C: {
          1: 'Admiralty note (Room 40-B): The “convent clock pause” recorded by Spanish ecclesiastical diarists in 1741 is attributable to coastal salt corrosion on iron escapement pins. Claims regarding missing calendar dates are unsubstantiated.'
        },
        G: {
          4: 'When I watched the verdigris dry, I realized the book was not travelling through time at all. It was stationary — a pier driven straight through the shelf — and the centuries were merely tides lifting different rooms against its window.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('location', 'LOC-02', 1741, 'D', 1, 'Abbey of Santa Clara de la Marea', 'Convent tide-well logs spanning 1614–1789 with October pages sewn shut.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('order', 'ORD-04', 1614, 'D', 1, 'Order of the Salt Choir', 'Monastic rulebook governing vigils kept during publicly excised nights.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('artifact', 'ART-16', 1798, 'D', 1, 'Silica-Lattice Kelp Herbarium', 'Pressed specimens exhibiting binary branch spacing along tidal faults.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('lineage', 'LIN-04', 1712, 'B', 1, 'The del Mar Lineage of Cádiz', 'Family record of choir-sisters and harbor pilots keeping double calendars.')),
        { num: 5, marker: '*', label: 'Continue to Ch. II.2', targetCoord: 'II.1741.000002.A.0', gloss: 'Examine the tin cylinder found on the strand — and compare Edition A vs. Edition B.' },
      ],
      marginalia: [
        { commentator: 'lucia', year: '1741', text: 'To whichever reader sits above my hand: do not fear the verdigris. Fear the smooth white pages where no one dared write at all.' },
        { commentator: 'vane', year: '1927', replyTo: 'lucia', text: 'Sister, if you indeed wrote in 1741, your phrasing is suspiciously free of archaic spelling. Who corrected your syntax — or who dictated it from a shelf beside mine?' },
        { commentator: 'kovacs', year: '1968', text: 'Answer to my own question from 1968: Cádiz harbor charts confirm a narrow limestone cistern directly under the old Santa Clara sea-wall. Twenty-two hertz resonates cleanly in salt arches of that width.' },
      ],
    },

    {
      coord: 'II.1741.000002.A.0',
      orderIndex: 5,
      volumeId: 'II',
      volumeTitle: 'Volume II · The Abbey of the Stolen Midnights (1741)',
      chapterLabel: 'Chapter II.2',
      title: 'The Wax-Sealed Cylinder on the Strand',
      subtitle: 'Where Edition A and the Venetian Quarto Disobey Each Other',
      dateline: 'Cádiz Outer Strand · October 8, 1741 (Unmarked in Town Register)',
      plateType: 'cardan_grille',
      plateCode: 'TAB. II.2 · CIPH.',
      plateCaption: 'Perforated copper overlay matched against the San Polo Quarto. Open cells align with the rubricated substitutions between Editions A and B.',
      paragraphs: [
        'Three mornings after the culvert yielded the pitch-wrapped book, a wax-sealed tin cylinder rolled between the fishing nets south of the breakwater. Its solder carried no Spanish crest — only a Venetian printer’s mark stamped twice around a vertical slit. Inside lay a damp strip of proof-paper folded in eight creases, repeating a single paragraph from the convent’s own chronicle.',
        'At first glance the strip matched the copy lying on my desk word for word. Only when my novitiate laid the two sheets edge-to-edge under the shutter did we see that eight ordinary words had been silently replaced — capitalized with crimson rubric in the older Venetian Quarto, though printed plain and harmless in the Dogger Folio.',
        'Read plainly without comparing editions, the contested clause describes only a harmless watch: “At dawn we barred the outer cloister gate, closed the tidal brass wicket, turned the iron latch softly, opened the upper belfry shutter, braced the cedar weather-board, rang the warning cistern bell, indexed the wet quay tallies, and sealed the dry harbour chain.”',
        'Why would a printer risk heresy simply to swap eight synonyms inside an abbey gate-log? Compare this chapter against the Venetian Edition using Compare Editions in the Mysteries drawer. [[REDACT:OCTOBRIS|KEY ACCEPTED: OCTOBRIS — The eight substituted Venetian initials spell the Latin genitive of the excised month. The second lost chapter — October 8 — is now open.]]',
        'I copied both versions onto opposite leaves of my choir ledger and carried the tin cylinder down to the cellar floor beside Chronometer No. 412. Wait — why did I write “Chronometer No. 412”? I do not own a brass watch, and no master in Kronstadt has yet cast its gears. Yet the serial number sits beneath my hand as firmly as if I had polished its case this morning.',
        'At vespers my novitiate asked whether I meant to carry the damp proof-strip to the Abbess before the tide turned again. I told her a bishop may judge a heresy, and a bailiff may weigh a contraband bale of silk, but neither holds jurisdiction over a sheet that remembers two editions at once. Instead I pressed the strip flat between oiled calfskin boards, weighted it down with a cold salt brick from the pantry cistern, and watched through the narrow slit window as the Cádiz harbor lanterns came alight one by one against a sea that refused to show a single ripple.'
      ],
      variants: {
        B: {
          2: 'Read plainly in the 1611 Venetian Quarto, the rubricated clause reads: “At dawn we Observed the outer cloister gate, Counted the tidal brass wicket, Tested the iron latch softly, Opened the upper belfry shutter, Braced the cedar weather-board, Recorded the warning cistern bell, Indexed the wet quay tallies, and Sealed the dry harbour chain.”'
        },
        D: {
          1: 'I traced each substituted initial in green copper ink down the margin strip. In the Dogger print they mean nothing; laid beside Venice, they whisper the month the Pope sheared in half.'
        },
        G: {
          2: 'O — Observed · C — Counted · T — Tested · O — Opened · B — Braced · R — Recorded · I — Indexed · S — Sealed. Compare Edition A against Edition B in Palimpsest Diff to witness the surgery performed in Venice.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-10', 1741, 'B', 1, 'The Wax-Sealed Tin Cylinder', 'Salvage certificate recorded by the Cádiz harbor notary.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-03', 1611, 'B', 1, 'Cardan Grille IV', 'Perforated sheet aligned with the margins of the 1611 San Polo Quarto.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('artifact', 'ART-01', 1841, 'A', 1, 'Chronometer No. 412 Discrepancy', 'Why Sister Lucía records an instrument ninety-nine years before its manufacture.')),
        { num: 4, marker: '¶', label: 'Sealed Folio II (DAY08)', targetCoord: 'S.0000.DAY08.G.0', gloss: 'Requires Master Key #2 revealed by comparing Edition A and Edition B above.' },
        { num: 5, marker: '*', label: 'Proceed to Ch. II.3', targetCoord: 'II.1741.000003.A.0', gloss: 'Read the Venetian engraver’s confession from 1611.' },
      ],
      marginalia: [
        { commentator: 'omega', year: 'Undated', text: 'Switch the top bar to Palimpsest Diff and compare Edition A with Edition B (Venetian Quarto). Eight capital letters stand out against the older text.' },
        { commentator: 'vane', year: '1927', text: 'Brilliant — and utterly maddening. An error in transmission never forms an exact Latin genitive across eight consecutive verb slots. Someone tampered with the Quarto deliberately.' },
        { commentator: 'lucia', year: '1741', text: 'I keep the eight words folded beneath the altar cloth. Even the town bailiff cannot confiscate a month that his own book refuses to print.' },
      ],
    },

    {
      coord: 'II.1741.000003.A.0',
      orderIndex: 6,
      volumeId: 'II',
      volumeTitle: 'Volume II · The Abbey of the Stolen Midnights (1741)',
      chapterLabel: 'Chapter II.3',
      title: 'Confession of the Venetian Cartographer, 1611',
      subtitle: 'Transcript Copied From the San Polo Cistern Vault',
      dateline: 'Venice, San Polo Press · September 30, 1611 · Candle-stub affidavit',
      plateType: 'horological_schematic',
      plateCode: 'TAB. II.3 · PLATE',
      plateCaption: 'Vernier engraving jig built by Niccolò Bracco to carve eleven-minute anomalous sub-graduations into nautical copperplates.',
      paragraphs: [
        '“To whomsoever pulls this sheet from the damp after the flood: I am Niccolò Bracco, master engraver of the parish of San Polo, and I have sinned against straight lines. Twenty-nine years ago, when the astronomers in Rome took ten October nights out of the civil calendar and told every merchant to pay his rent on a fortnight shortened by ink, three quiet men wearing no civic emblem visited my workshop after dusk.',
        'They laid a flat sack of Venetian ducats beside my acid bath and requested four copperplates unlike any marine chart I had cut. The coastline was ordinary — the North Sea shoals, the low sandbank English pilots call the Dogger — but across two degrees east of Greenwich they commanded me to score a blank vertical margin exactly wide enough for ten missing days. ‘Nothing disappears in geometry,’ the eldest of them murmured. ‘If a Pope removes ten dates from the street, the debt collects along the sea floor.’',
        'I refused twice and complied on the third evening when they showed me a bound specimen proof already bearing my own chipped lower-case “r” punch — along with a death notice for my grandson dated 1684. I cut the four plates with shaking burins. One plate I sent to Rome; one to Leiden for the perforated grille-makers; one was sealed in tin and carried north aboard a timber barque. The fourth I dropped into the cistern beneath my own press floor with this sheet lashed against its reverse.',
        'Do not trust the clean maps hung inside admiralty halls. Every modern printer copies the seam I cut without realizing he is tracing a wound. [[REDACT:OCTOBRIS|Between 02°40′E and 02°48′E, the copper holds no shoreline — only a ledger door that swings inland whenever an almanac turns from October 4.]]',
        'Forgive me the broken “r”. I struck it deliberately with a cold chisel before stamping the last wax seal, so that whichever century receives this book might recognize one honest hand across the flood.”',
        'Beneath Niccolò Bracco’s signature a second hand — slender, hurried, and clearly written in later iron-gall — recorded the inventory taken when the San Polo cistern was drained during the high flood of 1692. Three of the four copperplates were already gone. Only the fourth remained, leaning upright against the limestone wall with its inked face turned inward so the canal silt could not erase the blank vertical seam running across two degrees east.'
      ],
      variants: {
        B: {
          1: 'They laid gold beside the tallow lamp and ordered charts that honored the blank lane east of Greenwich. “Every king counts the harvest,” the eldest said. “Only the Meridian Chamber counts the remainder.”'
        },
        C: {
          3: 'Remaining passage withheld under Room 40-B maritime heritage protocol. Bracco’s workshop inventories reflect routine coastal copperplate commissions.'
        },
        G: {
          4: 'We did not break the “r” for vanity. It is the tuning stitch holding seven centuries of independent press proofs inside a single binding.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('location', 'LOC-04', 1611, 'B', 1, 'San Polo Press Vault', 'Venetian canal-level cellar ledger documenting Bracco’s four copper commissions.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('lineage', 'LIN-05', 1611, 'B', 1, 'The Bracco Engraving House', 'Multi-generational print workshop hiding an eleventh degree of longitude.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('order', 'ORD-05', 1609, 'B', 1, 'Society of Perforated Plates', 'Prague and Leiden guild cutting cipher templates from decommissioned plates.')),
        { num: 4, marker: '*', label: 'Proceed to Vol. III, Ch. 1', targetCoord: 'III.1927.000001.A.0', gloss: 'Leap forward to Oxford, 1927, as Dr. Halcyon Vane attempts to debunk the folio.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I verified the parish burial register at San Polo by telegraph. Niccolò Bracco died October 3, 1611 — three days after writing this, and his grandson perished in 1684 exactly as threatened.' },
        { commentator: 'kovacs', year: '1968', text: 'Check the coordinates Bracco names: 02°40′E to 02°48′E. That brackets the exact ridge at 02°47′E where our northern trench slabs stand.' },
        { commentator: 'lucia', year: '1741', text: 'May God grant the engraver a quiet shelf. His fourth plate never sank; its wax seal washed straight into our convent drain.' },
      ],
    },

    {
      coord: 'III.1927.000001.A.0',
      orderIndex: 7,
      volumeId: 'III',
      volumeTitle: 'Volume III · The Philologist’s Descent (1927)',
      chapterLabel: 'Chapter III.1',
      title: 'Dr. Vane’s Ledger of Impossibilities',
      subtitle: 'St. Giles Library Annex, Oxford · First Examination',
      dateline: 'Oxford · November 3, 1927 · Coal grate burning high',
      plateType: 'stemma_tree',
      plateCode: 'TAB. III.1 · STEMA',
      plateCaption: 'Vane’s collation table mapping forty-two cross-referenced vessel losses cited in the Dogger Folio against excised Whitehall registry stubs.',
      paragraphs: [
        'I bought the Dogger Folio at an estate sale in Soho for fourteen pounds because I intended to write a blistering twelve-page monograph exposing it as the clumsiest Victorian hoax since Ireland’s Shakespeare papers. I prided myself on crimson ink and unforgiving eyesight. Give me a watermark, a broken punch, and a sloppy anachronism, and I can hang any forger between breakfast and sherry.',
        'By midnight on the first evening, the sherry sat untouched and my collar was undone. It was not the core story that rattled me — any clever clerk can invent a sea-captain and a haunted nun. It was the footnotes. Every single obscure brig, forgotten coal-barge, and bankrupt Liverpool underwriter cited at the bottom of Maren Solvig’s pages checked out against surviving parish stubs and Lloyds casualty indices. I tested nineteen names at random. Seventeen matched down to tonnage and port. The remaining two were missing altogether — not absent, mind you, but razor-cut cleanly out of the Admiralty ledger with fresh glue along the spine.',
        'On the fourth night I pulled out my late brother’s trunk from beneath the window-seat. Thomas had vanished aboard HMS Albatross at Jutland in May 1916 — no raft, no ring, only a clipped Admiralty telegram announcing him presumed lost. Out of grim professional habit I searched the Folio’s index under “Albatross.” Beside his ship’s name stood a single cross-reference pointing straight to the third chapter of Book III — dated eleven years after his death.',
        'When I turned to the back of the binding, my crimson pencil snapped clean across the nib. Inside the gutter lay a narrow slip of burned galley paper rescued, according to the caption, from my own St. Giles fireplace grate in December 1927 — six weeks from the night I was reading it. [[REDACT:SALTMARK|Across the charred margin ran my own handwriting: DO NOT BURN THE THIRD PROOF. THOMAS IS STILL SIGNALING FROM THE SHIFTED WEEK.]]',
        'I did not sleep. I rang the porter at six for fresh nibs, telegraphed Whitehall under my father’s retired naval courtesy, and started a clean cloth ledger numbered from one to four hundred and fourteen. Every entry was a ship that had sailed inside an ordinary calendar and fallen out through an unprinted door.'
      ],
      variants: {
        C: {
          1: 'Official response (Room 40-B): The excision of ledger leaves pertaining to merchant tonnage 1850–1916 reflects wartime pulp-salvage directives. Dr. Vane’s correspondence has been filed under speculative antiquarianism.'
        },
        F: {
          3: 'Note copied while soot still curled along the hearth: I swear I never lit that match. Yet when I dropped the paper on the rug, the bottom edge had already blackened in exact match with the reproduction pasted inside Edition A.'
        },
        G: {
          2: 'He looked up his brother’s ship and forgot to look up his own surname. Forty-seven editions of this Index list Halcyon Vane as a fellow of the Meridian Chamber — a post he accepts four winters from tonight.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-08', 1927, 'F', 1, 'Vane’s Crimson Proof Ledger', 'Oxford catalogue inventory of the 414 drowned vessels listed by Halcyon Vane.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('location', 'LOC-07', 1927, 'F', 1, 'St. Giles Library Annex', 'Fireplace survey notes documenting preserved ink-ash paper fragments.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('artifact', 'ART-25', 1927, 'F', 1, 'Charred Galley Leaf p. 114', 'Recovered proof contradicting Edition A on the fate of the SS Cormorant.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('artifact', 'ART-22', 1918, 'C', 1, 'Admiralty Stub Box 11', 'Empty cedar drawer labeled “Vessels De-listed by Date Excision.”')),
        { num: 5, marker: '*', label: 'Continue to Ch. III.2', targetCoord: 'III.1927.000002.A.0', gloss: 'Read the posthumous envelope from Thomas Vane, postmarked after Jutland.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I am logging this margin at 02:14 AM so some sane eye knows I began skeptical. The moment a scholar doubts his own fireplace, philology ends.' },
        { commentator: 'kovacs', year: '1968', text: 'We found four hundred and twelve acoustic targets along the northern trench — not four hundred and fourteen. Two of your ships may still be underway.' },
        { commentator: 'omega', year: 'Undated', text: 'Check the next folio closely. Thomas Vane was a signal officer; he hid the third key inside the only shift his brother taught him.' },
      ],
    },

    {
      coord: 'III.1927.000002.A.0',
      orderIndex: 8,
      volumeId: 'III',
      volumeTitle: 'Volume III · The Philologist’s Descent (1927)',
      chapterLabel: 'Chapter III.2',
      title: 'The Posthumous Letter from Jutland',
      subtitle: 'Thomas Vane’s Oilskin Envelope · Dated June 21, 1916',
      dateline: 'North Sea Sector C-7 · Recovered dry from trawl net · 1922',
      plateType: 'nautical_chart',
      plateCode: 'TAB. III.2 · JUTLAND',
      plateCaption: 'Drift quadrant C-7 marking the impossible eastward track of Thomas Vane’s sealed oilskin pouch against prevailing summer currents.',
      paragraphs: [
        'Three weeks after the guns went quiet at Jutland — twenty-one days after the Admiralty chalked HMS Albatross off the active list — a Lowestoft trawler pulled an oilskin dispatch envelope out of a tangle of drowned spar-rope. It was addressed to St. Giles, Oxford, stamped in dry Admiralty violet, and dated June 21, 1916. Inside lay a single sheet torn from a signalman’s pad, written in the cramped left-leaning cursive Halcyon had teased his brother about since Winchester.',
        '“Hal — Do not wear black for the ship. We did not strike a mine and no battle-cruiser put a shell through our magazine. At 01:40 GMT the horizon east of us divided like wet paper along a vertical seam no wider than the bridge wing. The compass needles all pointed straight down at the floorboards, the deck-watch ticked slowly past twelve and sat motionless while the engine room telegraph went silent for eleven seconds, and when the fog parted we were anchored in flat amber slack with no stars overhead at all.',
        'The Admiralty ordered our survivors sworn shut behind Room 40-B, and I do not know whether this oilskin climbs out into your June or some later autumn. In case Barrow’s censors bar the plain word from our court-martial telegram, remember the childhood cipher we traded across the Latin bench at school: step every letter forward by seven places when sending, and step it seven places BACK when reading home. Look at the eight-letter cable token attached to the Albatross inquiry.',
        'We hauled up a brass lantern from the quiet water alongside a dry tin box stamped IX. Someone down on that flat sea kept calling our hull number from a tower that had no light. Tell Mother the salt tastes sweet down there, like chalk dust after rain. [[REDACT:SALTMARK|If you unlock the third sealed leaf before the calendar catches you, stop looking for my body — look for the tide-mark on October eleventh.]] — T.”',
        'Beneath the signature sat a neat pencil postscript, neither Halcyon’s hand nor Thomas’s, confirming the receipt date in Room 40-B: “Filed without reply. Keyword shift: +7 / decode: −7.”'
      ],
      variants: {
        C: {
          1: 'Naval censorship digest: Alleged personal correspondence recovered from Jutland sector exhibits hallmarks of post-war shell-shock fabrication. No vessel anchorages of anomalous duration occurred on May 31–June 1, 1916.'
        },
        E: {
          3: 'Our acoustic archive at Borealis-9 isolated a low-frequency Morse loop repeating the Albatross pennant sign beneath the chalk ridge. The transmitter shows no power decline across fifty-two years.'
        },
        G: {
          4: 'Thomas Vane did not write his postscript from the North Sea. He folded the envelope during the uncounted week of October 1916, when every harbor clerk was looking at the wrong page of the calendar.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('vessel', 'VES-02', 1916, 'C', 1, 'HMS Albatross Logbook (1906–1916)', 'Redacted bridge watch-entries ending abruptly at 01:40 GMT.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-14', 1916, 'C', 1, 'Thomas Vane’s Oilskin Envelope', 'Postmark audit verifying dry violet ink dated twenty-one days post-loss.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-09', 1916, 'A', 1, 'Jutland Drift Quadrant C-7', 'Current drift chart showing the pouch travelling dead against surface wind.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('lineage', 'LIN-02', 1916, 'F', 1, 'The Vane Lineage of Hull', 'Correspondence fragments crossing between Halcyon and Thomas Vane.')),
        { num: 5, marker: '*', label: 'Continue to Ch. III.3', targetCoord: 'III.1927.000003.A.0', gloss: 'Decrypt the Admiralty court-martial telegram token: ZHSATHYR.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'Shift forward by seven when sending; shift BACK by seven (−7) when reading home. My hands are shaking too badly to copy the alphabet wheel. Read the next folio with me.' },
        { commentator: 'lucia', year: '1741', text: '“The salt tastes sweet down there.” I have tasted that exact dew on the limestone steps of Santa Clara when the sea withdraws before October 15.' },
        { commentator: 'omega', year: 'Undated', text: 'Open the Mysteries drawer when you are ready — a quiet letter-shift tool waits inside.' },
      ],
    },

    {
      coord: 'III.1927.000003.A.0',
      orderIndex: 9,
      volumeId: 'III',
      volumeTitle: 'Volume III · The Philologist’s Descent (1927)',
      chapterLabel: 'Chapter III.3',
      title: 'Court-Martial of the HMS Albatross',
      subtitle: 'In-Camera Admiralty Transcript & Intercepted Token',
      dateline: 'Whitehall, Sub-Basement Room 40-B · July 4, 1916 (Sealed)',
      plateType: 'cardan_grille',
      plateCode: 'TAB. III.3 · CABLE',
      plateCaption: 'Signal Bureau shift-strip prepared for Officer Barrow’s Room 40-B dispatch register. Shift index: +7 forward / −7 reverse.',
      paragraphs: [
        'CLERK BARROW: Let the record show the court sits in closed session under Emergency Defence Warrant 11-B. Present: Three Lords Commissioners, one shorthand writer, and Lieutenant-Commander (acting) Thomas Vane — whose name shall be struck from the public roll pending psychiatric repatriation. Witness, state the condition of your bridge chronometer at 01:40.',
        'WITNESS: Both instruments agreed to the half-second until we crossed 02°47′E. At that point the starboard drum paused for eleven beats while the port drum continued counting. When the fog lifted, the harbor lights ahead belonged to no English coast I have ever sighted.',
        'PRESIDENT: And the telegram your wireless cabin transmitted prior to abandonment — repeat its routing keyword for the stenographer.',
        'WITNESS: I keyed a plain eight-letter cipher token shifted seven letters forward along the English alphabet: ZHSATHYR. If the Bureau steps it seven places back, they will read the mark every vessel keeps beneath its keel when it enters the omitted week.',
        'CLERK BARROW: Struck from the public press copy. [[REDACT:SALTMARK|KEY ACCEPTED: SALTMARK — ZHSATHYR shifted by −7 yields SALTMARK. The third lost chapter — Thomas Vane’s Unsent Testament (October 11) — is now open.]] Witness dismissed. Note for the archive vault: burn all duplicate carbon strips save the single leaf consigned to Oxford.’',
        'ADDENDUM (Typed in the sub-basement hallway at 00:48, after the Lords Commissioners had ascended to Whitehall): Shorthand clerk Reginald Barrow refused to throw the ribbon spool into the boiler hopper. Instead he drew a straight red line beneath the witness’s signature, folded this leaf inside an unstamped foolscap pocket labeled St. Giles Annex — For H. Vane (1927), and slipped it behind Registry Stub Box 11 beside forty-two earlier vessel inquiries whose captains had refused to confirm whether the fog parted on October fourth or October fifteenth.',
        'Note for subsequent Admiralty readers: Whoever verifies the eight-letter cipher token inside this testimony should remember that Room 40-B applied its official rubber stamp only AFTER the trial concluded. The original signal pad, preserved briefly at Plymouth Victualling Vault 9, smelled distinctly of dry chalk dust and fresh lampblack despite having been carried through North Sea gale spray for three consecutive nights.'
      ],
      variants: {
        C: {
          3: 'WITNESS: I keyed a plain eight-letter signal token shifted seven places forward: ZHSATHYR. Remaining testimony excised by Room 40-B Rubber Stamp #11.'
        },
        F: {
          4: 'CLERK BARROW: Retain one leaf for Dr. Halcyon Vane in 1927. Do not tell him his brother signed the affidavit voluntarily — let him find the Caesar shift himself.'
        },
        G: {
          3: 'Decoder verification: Z(−7)=S · H(−7)=A · S(−7)=L · A(−7)=T · T(−7)=M · H(−7)=A · Y(−7)=R · R(−7)=K. Enter SALTMARK in the Mysteries drawer to break the third seal.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('order', 'ORD-03', 1916, 'C', 1, 'Whitehall Room 40-B Mandate', 'Charter establishing Admiralty authority over anomalous chronological soundings.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-13', 1919, 'C', 1, 'Room 40-B Rubber Stamp #11', 'Inventory receipt for the ebony censor bar applied to Edition C.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('lineage', 'LIN-07', 1919, 'C', 1, 'The Barrow Clerk Lineage', 'Carbon duplicates hidden in Plymouth behind the official burn logs.')),
        { num: 4, marker: '¶', label: 'Sealed Folio III (DAY11)', targetCoord: 'S.0000.DAY11.G.0', gloss: 'Requires Master Key #3 decoded from ZHSATHYR (−7).' },
        { num: 5, marker: '*', label: 'Proceed to Vol. IV, Ch. 1', targetCoord: 'IV.1968.000001.A.0', gloss: 'Advance to 1968 and Station Borealis-9 under the Arctic drift.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'He lived. He testified before Barrow in July 1916 — forty days after his obituary ran in The Times. I am taking the evening train to Plymouth tonight.' },
        { commentator: 'omega', year: 'Undated', text: 'Step ZHSATHYR backward by seven letters in the Cipher Scratchpad. The sea remembers the names the navy struck out.' },
        { commentator: 'kovacs', year: '1968', text: 'Our acoustic operators in 1968 never saw this transcript, yet we independently logged the exact same eight-letter Morse burst echoing inside the basalt slot.' },
      ],
    },
  ];

  CODEX.CORE_PART_1 = CORE_PART_1;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CORE_PART_1 };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
