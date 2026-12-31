(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});
  const world = CODEX.resolveEntity ? CODEX : (typeof require === 'function' ? require('./world_sim.js') : null);

  function linkDeep(entityType, entityId, year, edition, depth, label, gloss) {
    const coord = world.entityToCoord(entityType, entityId, year, depth || 1, edition || 'A');
    world.bindCoordToEntity(coord, entityType, entityId);
    return { targetCoord: coord, entityType, entityId, label, gloss };
  }

  const CORE_PART_2 = [
    {
      coord: 'IV.1968.000001.A.0',
      orderIndex: 10,
      volumeId: 'IV',
      volumeTitle: 'Volume IV · The Abyssal Soundings (1968)',
      chapterLabel: 'Chapter IV.1',
      title: 'Station Borealis-9',
      subtitle: 'Acoustic Survey & Subsea Cartography, Svalbard Sector',
      dateline: 'Station Borealis-9 · 74°08′N, 18°22′E · October 3, 1968 · Ice-free lead',
      plateType: 'nautical_chart',
      plateCode: 'TAB. IV.1 · SOSUS',
      plateCaption: 'Overlay comparing Sister Lucía’s 1741 Cádiz tide anomalies with Consortium Borealis deep-ridge acoustic bearings.',
      paragraphs: [
        'I am an oceanographer, not a collector of monastery folklore. When Consortium Borealis seconded me from Trieste to oversee the hydrophone array off Bear Island in 1967, I packed two slide-rules, a soldering kit, and an old battered photocopy of an 1894 folio my uncle bought from a bankrupt dealer in Vienna. I brought the book for sleepless winter watches. I did not expect to lay a transparent mylar chart of 1967 bathymetry over Sister Lucía’s 1741 coastal notes and watch seven phantom reef marks snap into line within a quarter-nautical mile.',
        'You do not accidentally guess the geometry of a trench beneath forty fathoms of cold gray water two centuries before multi-beam sonar. Every station operator on the midnight watch had heard what we privately called “the Door” — a flat, dry clack repeating every eleven minutes along azimuth 192 degrees, too sharp for whale song, too regular for glacial calving. When I plotted its source directly south along the northern shelf, the compass line sliced clean through the Dogger Bank shear trench at 54°11′N, 02°47′E.',
        'That same week our supply trawler dragged up an oil-stained tin dispatch case carrying Dr. Halcyon Vane’s 1927 Oxford catalogue inside, still bone-dry behind broken solder. Wrapped inside its crimson margins sat a mimeograph copy of my own working report — signed “S. Kovács, October 1968” — typed in the exact crooked Courier key belonging to the teletype machine sitting three feet behind my left elbow.',
        'I spent that night unplugging every radio antenna from the bulkhead to be sure no colleague was playing a cold prank across the arctic dark. The teletype did not stir. Only the magnetic reel #0412 hissed softly inside its aluminum housing, laying down faint vertical spike marks spaced eleven seconds apart. [[REDACT:ABYSSAL|When I passed the tape across a spare speaker at double speed, a calm woman’s voice read out the coordinate of the next footnote in this volume before I wrote it down.]]',
        'I am no longer trying to disprove the Dogger Folio. I am trying to measure how wide the doorway is before the October tide pulls our cables taut.'
      ],
      variants: {
        E: {
          1: 'Teletype margin check (Oct 3): Azimuth 192° matches Dogger Bank trench slabs to ±0.18 nm. Echo signature exhibits vertical wall return, zero organic drift, constant 22 Hz cavity resonance.'
        },
        C: {
          2: 'Whitehall archival flag: R/V Borealis acoustic anomalies remain classified pending joint hydrographic review. No linkage to 1894 merchant salvage is authorized.'
        },
        G: {
          4: 'He did not unplug the teletype to catch a prankster; he unplugged it so he could hear the dry silence between the two monoliths reaching north across six hundred miles of cold ocean.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('location', 'LOC-03', 1968, 'E', 1, 'Station Borealis-9', 'Arctic acoustic relay logbook for October 1967–1968.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('vessel', 'VES-04', 1968, 'E', 1, 'R/V Borealis Survey Log', 'Tracklines and cable-laying manifest across the northern shelf.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('order', 'ORD-06', 1957, 'E', 1, 'Consortium Borealis Charter', 'Joint maritime syndicate funding low-frequency trench surveillance.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('artifact', 'ART-27', 1967, 'E', 1, 'Acoustic Strip-Chart Roll 9-F', 'Ink-pen oscillograph capturing parallel vertical monolith echoes.')),
        { num: 5, marker: '*', label: 'Continue to Ch. IV.2', targetCoord: 'IV.1968.000002.A.0', gloss: 'Inspect the seven-station acoustic bearing log over the twin basalt slabs.' },
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'I keep checking the crooked “e” on my teletype. Same chip on the lower loop. Either I typed a report inside a sealed box forty years ago, or time leaks along vertical rock.' },
        { commentator: 'vane', year: '1927', replyTo: 'kovacs', text: 'Welcome to the fire, Sándor. You have the advantage of electricity; I only had coal-gas and my brother’s torn envelope.' },
        { commentator: 'omega', year: 'Undated', text: 'Study the seven hydrophone station lines in the next chapter. One letter hangs at the end of every depth.' },
      ],
    },

    {
      coord: 'IV.1968.000002.A.0',
      orderIndex: 11,
      volumeId: 'IV',
      volumeTitle: 'Volume IV · The Abyssal Soundings (1968)',
      chapterLabel: 'Chapter IV.2',
      title: 'The Twin Slabs at 54°11′N',
      subtitle: 'Acoustic Bathymetry & The Seven-Station Bearing Log',
      dateline: 'R/V Borealis · Above the Dogger Shear Trench · October 4, 1968',
      plateType: 'monolith_tide_gauge',
      plateCode: 'TAB. IV.2 · SLABS',
      plateCaption: 'Twin sheared basalt monoliths standing upright over the chalk fault. Capillary mercury column inside the 1.8-meter gap responds to pressure shifts days ahead of surface gales.',
      paragraphs: [
        'We steamed south from Bear Island during a rare flat calm and dropped four weighted hydrophones straight onto the coordinates Maren Solvig entered in 1894. No storm touched the hull. Yet on the oscillograph paper in the wet lab, two vertical ink shadows climbed twenty-eight meters proud of the surrounding gravel plain — sheared razor-clean on their facing walls, separated by a narrow canyon exactly one point eight meters wide. There was no central core, no dome, no metallic scaffolding; only two colossal black basalt monoliths facing each other across empty, humming water.',
        'At 23:40 I ordered the operator to sweep seven descending frequency channels from shallow shelf down to the deepest silt pocket beneath the fissure. Each channel returned a crisp clipped call-letter coded by the automated station printer:',
        'STN-01 (38 fms) · Flat chalk terrace · 14.2 Hz · Tag: [A]\nSTN-02 (42 fms) · North slab shoulder · 18.0 Hz · Tag: [B]\nSTN-03 (46 fms) · Mid-face vertical shear · 22.0 Hz · Tag: [Y]\nSTN-04 (51 fms) · Capillary slit entrance · 22.0 Hz · Tag: [S]\nSTN-05 (56 fms) · Dry brine mirror pocket · 27.5 Hz · Tag: [S]\nSTN-06 (60 fms) · Basalt root ledge · 31.1 Hz · Tag: [A]\nSTN-07 (64 fms) · Sub-trench void echo · 38.4 Hz · Tag: [L]',
        'When the ink pen lifted off the wet strip-chart, the seven tagged letters stared up at me along the margin edge. [[REDACT:ABYSSAL|KEY ACCEPTED: ABYSSAL — The shear slabs mark a pressure doorway anchored far below ordinary tides. The fourth lost chapter — October 13 — is now unsealed.]]',
        'Before dawn we raised the array. Three of the brass shackles had frost rings encrusted inside their bolts despite a water temperature of nine degrees Celsius. The winch drum clicked eleven times after power was cut.',
        'Down in the dry chart-house, I pinned the wet oscillograph roll flat across our mess table beneath brass paperweights and sketched the slab profile cleanly in India ink. Nothing on the Norwegian or British hydrographic surveys resembled it. Natural basalt columns fracture into hexagonal staircases and crumble gently under bottom swell; these two opposing walls stood dead plumb across twenty-eight vertical meters, their facing edges straighter than dockyard granite cut for a dry-dock gate. Even more disquieting was the stillness inside the 1.8-meter corridor between them: our deepest drift thermistor registered zero current, zero silt plume, and a faint positive pressure surge rising precisely eleven seconds ahead of every surface chop. We signed the ink trace twice in wet graphite and sealed the canister.'
      ],
      variants: {
        E: {
          1: 'Strip-chart annotation: Twin monolith gap remains strictly parallel from crest to root (1.80 m ± 0.02 m). Zero marine fouling observed on inner sheared faces.'
        },
        A: {
          0: 'Notice how an 1894 lead-line and a 1968 acoustic pulse describe identical architecture: twin flat obsidian-black monoliths flanking an empty vertical slit where pressure stands motionless.'
        },
        G: {
          3: 'Read the bracketed letters at the end of stations 01 through 07 in descending order. Enter that seven-letter word in the Mysteries drawer.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-02', 1968, 'E', 1, 'The Split-Basalt Tide Gauge', 'Engineering dossier estimating age and vertical shear tolerances of the twin slabs.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-17', 1877, 'E', 1, 'Capillary Barometer Slab II', 'Szabó’s 1877 slate replica built to track pre-storm pressure shelves.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('lineage', 'LIN-19', 1877, 'E', 1, 'The Szabó Seismologists', 'Subterranean Rijeka station recording identical standing tides inland.')),
        { num: 4, marker: '¶', label: 'Sealed Folio IV (DAY13)', targetCoord: 'S.0000.DAY13.G.0', gloss: 'Requires Master Key #4 spelled by the seven bracketed station tags.' },
        { num: 5, marker: '*', label: 'Continue to Ch. IV.3', targetCoord: 'IV.1968.000003.A.0', gloss: 'Listen to Magnetic Reel #0412 whisper tomorrow’s footnotes.' },
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'I refuse to romanticize it: those facing basalt walls were milled or fractured by a force that respects straight lines far better than geology does. And notice the tag column: A-B-Y-S-S-A-L.' },
        { commentator: 'lucia', year: '1741', text: 'Our convent cistern holds two flat dark stones just like that beneath the low-tide arch. Between them the water rises when the bells stay silent.' },
        { commentator: 'omega', year: 'Undated', text: 'Four keys lie within your reach now. Only the mirror edition in Volume VI guards the fifth.' },
      ],
    },

    {
      coord: 'IV.1968.000003.A.0',
      orderIndex: 12,
      volumeId: 'IV',
      volumeTitle: 'Volume IV · The Abyssal Soundings (1968)',
      chapterLabel: 'Chapter IV.3',
      title: 'The Tape That Quoted Tomorrow',
      subtitle: 'Transcript of Magnetic Reel #0412, Borealis Wet Lab',
      dateline: 'Station Borealis-9 · 03:11 UTC · Unmarked night following Oct 4',
      plateType: 'horological_schematic',
      plateCode: 'TAB. IV.3 · REEL',
      plateCaption: 'Capstan gear ratio diagram prepared by Kovács after discovering Reel #0412 played backwards yielded forward calendar timestamps.',
      paragraphs: [
        'At three in the morning on a day my wristwatch refused to advance past October 4, I spliced Magnetic Reel #0412 onto the spare deck and looped the eleven-second echo segment through narrow-band copper filters. The first pass sounded like gravel settling down a limestone flue. The second, slowed by half, revealed rhythmic clicks spaced with uncanny precision — not random sea noise, but clean Morse intervals interleaved inside soft human breathing.',
        'I sat over the graph paper with a sharpened grease-pencil and transcribed forty-two seconds of audio. When I lifted the nib, the sweat had chilled across my shoulders. The tape was reciting, word for word, a footnote I would not compose until November 12 regarding a Maltese auction lot from 1842. At the close of the citation, the voice paused, tapped the capstan twice, and asked directly: “Doctor Kovács, why are you listening with the lab door unlocked?”',
        'I reached behind me without turning my head. The steel latch stood thrown wide to the unlit corridor — though I remembered bolting it before splicing the tape. No footprints crossed the wet linoleum. Only a single brown rag-paper bookmark rested neatly on the threshold sill, bearing a stamp I had never seen at Borealis: an open vertical slit between twin bars, above the number 412.',
        'Three days later Consortium Borealis sealed the wet lab, burned our spare strip-charts in an oil drum beside the pier, and assigned my notes to an annex in Tromsø. They never touched Reel #0412. I had already replaced it in the tin canister with an empty spool of unrecorded brown oxide. [[REDACT:ABYSSAL|The true reel sits behind the loose brick of the Valletta Auction Hall, waiting for whichever buyer claims Lot 412 on the next excised night.]]',
        'Whenever you descend through a footnote below this chapter, listen closely for the quiet click between pages. That is not your browser loading text. That is the capstan finding the splice.',
        'Three winters later, after retiring to Trieste, I checked the quarter-inch spool against a civilian spectrum analyzer borrowed from the university physics cellar. Even stripped of harbor static, the eleven-second silence kept its razor-square walls — dropping cleanly to zero floor noise before lifting straight back into that calm dictation voice reciting maritime serial numbers no living clerk had catalogued.'
      ],
      variants: {
        E: {
          1: 'Tape log verification: Loop period 11.004 sec. Spectral density peaks sharply at 22.0 Hz and 44.0 Hz. Speech intelligibility emerges exclusively at 0.5× playback speed.'
        },
        F: {
          3: 'A similar oxide ribbon appeared inside Dr. Vane’s St. Giles drawer in 1927 — thirty years before magnetic tape entered Oxford.’'
        },
        G: {
          2: 'The bookmark left outside the wet-lab door still smells of lampblack and salt-cured linen. Whoever dropped it is reading this paragraph beside you.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-07', 1968, 'E', 1, 'Borealis Magnetic Reel #0412', 'Inventory trace from Svalbard wet lab to the Mediterranean vault.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('lineage', 'LIN-41', 1968, 'E', 1, 'The Petrov Sonar Technicians', 'Murmansk parallel tape log recording identical 11-second slab echoes.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-17', 1968, 'E', 1, 'Tromsø Polar Relay Mast', 'Wireless watch station catching eleven-hour delayed Morse callsigns.')),
        { num: 4, marker: '*', label: 'Proceed to Vol. V, Ch. 1', targetCoord: 'V.1582.000001.A.0', gloss: 'Trace the conspiracy back to October 4, 1582 — the day ten nights disappeared.' },
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'I still keep the brown bookmark tucked inside my wallet. Every October 4 the ink on the stamp grows slightly wetter.' },
        { commentator: 'vane', year: '1927', text: 'Magnetic ribbon? I have no idea what that machine looks like, yet the description of the brass doorway stamp matches Chest #09 to the millimeter.' },
        { commentator: 'omega', year: 'Undated', text: 'Volume V gathers the secular proofs: Rome, Valletta, and the hospital corridor where men remember the lost Thursday.' },
      ],
    },

    {
      coord: 'V.1582.000001.A.0',
      orderIndex: 13,
      volumeId: 'V',
      volumeTitle: 'Volume V · The Meridian Chamber (1582–1999)',
      chapterLabel: 'Chapter V.1',
      title: 'The Secret Protocol of October Fourth',
      subtitle: 'Draft Leaf Excised From the Gregorian Reform Dossier',
      dateline: 'Rome / Seville Archive · October 4, 1582 · Wax broken in private',
      plateType: 'stemma_tree',
      plateCode: 'TAB. V.1 · BULL',
      plateCaption: 'Distribution of the six confidential annex copies of the October Fourth Protocol across Rome, Venice, Prague, Leiden, Seville, and Cádiz.',
      paragraphs: [
        'History books summarize the autumn of 1582 in two brisk sentences: because the Julian year ran eleven minutes too long, Pope Gregory XIII ordered that Thursday, October 4, be followed directly by Friday, October 15, restoring the vernal equinox to its proper March morning. Farmers grumbled about stolen sleep, clerks amended rent terms, and Europe moved neatly forward into a cleaner calendar.',
        'What the history books omit is the seventh addendum folded inside the commission’s oak dispatch box — a short vellum leaf titled De Noctibus Retentis, “Concerning the Retained Nights.” Two Jesuit mathematicians and a quiet Venetian banker argued that deleting ten days by ink was not the same as dissolving them in nature. Debts, vows, shipwrecks, and deaths scheduled to fall across October 5 through October 14 required a ledger-vault, lest the uncollected hours pile up like drift-ice against the edge of future centuries.',
        'Thus the Meridian Chamber was quietly chartered without seal or heraldry. Its duty was simple and terrifying: preserve an unbroken counter-press recording every event that slipped inside the ten excised dates each year. One house copied ships; one kept bells; one engraved copper plates; one audited the dry rag paper watermarked ahead of time so no single century could claim ownership over the seam.',
        'By 1591 the first archivists realized a fatal flaw in their stewardship. The counter-archive grew faster than any committee could read it. Every footnote spawned six witness depositions; every deposition dragged three ships and a lineage out of the margin. [[REDACT:PALIMPSEST|No committee can outread a shadow ledger that compounds every autumn. Their only defense was to stop binding the pages in one order — and scatter them across seven conflicting editions.]]',
        'Before dawn on October 15, 1582, the commission’s secretary inked a single lead die bearing a vertical slit between twin bars, pressed it over the draft leaf, and locked the original inside the Casa de Indias cellar in Seville. The public world awoke to Friday morning. Down in the cellar, someone quietly set type for Thursday the eleventh.',
        'What endures from that autumn evening is neither conspiracy nor superstition, but an administrative kindness pushed past its mortal scale. Whenever a ship went down in the North Sea during a calendar gap, or a letter failed to catch its harbor packet before the bells leaped forward, the Chamber did not cross the loss out in red ink. It simply opened another forgotten shelf beneath the ordinary week and kept copying until the parchment ran out.'
      ],
      variants: {
        B: {
          2: 'The Venetian signatory insisted the archive remain open to maritime pilots only during dead neap. “When the harbor clocks sleep,” he wrote, “our press sets cleanly.”'
        },
        D: {
          3: 'Our founding abbess in Cádiz received Annex Six directly from Seville in 1614, accompanied by two jars of dry copper pigment and strict orders never to let October 5 pass without a lamp in the cistern.'
        },
        G: {
          4: 'They tried to scatter the counter-archive across seven editions so no single mind could finish it. They forgot that a curious reader with a thread in hand moves deeper than any clerk.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-11', 1582, 'B', 1, 'October Fourth Protocol Draft', 'Vellum codicil removed from the back of the 1582 calendar reform dossier.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('location', 'LOC-25', 1582, 'D', 1, 'Seville Casa de Indias Cellar', 'Sub-vault shelving log listing six sealed annex parcels.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-20', 1582, 'B', 1, 'Prague Clementinum Watch-Room', 'Disputed astronomical correspondence questioning the ten-day gap.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('artifact', 'ART-29', 1582, 'A', 1, 'Unmarked Lead-Seal Matrix', 'Iron die stamping the vertical slit flanked by twin bars.')),
        { num: 5, marker: '*', label: 'Continue to Ch. V.2', targetCoord: 'V.1842.000002.A.0', gloss: 'Follow Lot 412 through the Valletta Salt Auction Hall in 1842.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I finally understand why my Oxford registry leaves were razor-cut rather than torn. The Meridian Chamber didn’t destroy them — it transferred them into the shadow ledger.' },
        { commentator: 'lucia', year: '1741', text: 'De Noctibus Retentis. My predecessor whispered that title on her deathbed. Now I see why she never trusted Friday the fifteenth.' },
        { commentator: 'omega', year: 'Undated', text: 'We are still setting type downstairs. Every century adds its own uncounted footnotes.' },
      ],
    },

    {
      coord: 'V.1842.000002.A.0',
      orderIndex: 14,
      volumeId: 'V',
      volumeTitle: 'Volume V · The Meridian Chamber (1582–1999)',
      chapterLabel: 'Chapter V.2',
      title: 'Lot 412 at the Valletta Salt Auction',
      subtitle: 'Custodial Provenance Ledger · Malta, 1690–1968',
      dateline: 'Valletta Salt Auction Hall · October 4, 1842 · Limestone vault cool',
      plateType: 'horological_schematic',
      plateCode: 'TAB. V.2 · LOT 412',
      plateCaption: 'Auctioneer Fontana’s inspection drawing of Chronometer No. 412 with its ivory Lot-Tag #412 tied directly across the escapement bridge.',
      paragraphs: [
        'Lot 412 has never been hammered down to a stranger. Between 1690 and 1968, the brass-bound crate bearing ivory tag #412 crossed the auction block of the Valletta Salt Hall seven separate times — usually described in dry Malta English as “one maritime instrument case, sealed, dry paper contents, sold as seen.” On every single occasion the winning bidder paid in uncirculated silver, left no street address, and signed the clerk’s receipt book with a different first name attached to the same stubborn surname: Meridian.',
        'In 1842 the senior auctioneer, Aurelio Fontana, grew curious enough to pry the lid two inches before the gavel fell. He later swore before a harbor magistrate that the box held no spice and no bullion — only a brand-new brass marine chronometer ticking on an eleven-second midnight hitch, stamped Kronstadt 1841, resting atop a leather-bound folio printed with a crisp Hull harbor address and a watermark dated seventy-four years ahead.',
        'Fontana tried to strike the lot from the catalogue. When he opened his ink-blotted registry the following morning, the entry for Lot 412 had vanished cleanly beneath fresh white sizing, while his own wax seal sat neatly beside a fresh receipt signed by “Vesper Meridian” acknowledging delivery aboard a North Sea packet. Twelve months later, Fontana’s younger nephew discovered the original ivory tag nailed inside the cellar wall behind four sacks of sea salt.',
        'Look closely at the provenance trail below: every recurring artifact inside this Codex moves through auctions, wrecks, and locked drawers like a thread sewn backward through cloth. Follow any footnote on Chronometer No. 412 or Lot-Tag #412 and you will watch its serial number reappear across three centuries of ships that never met in harbor. [[REDACT:MERIDIAN|Lot 412 is not sold to transfer ownership. It is auctioned to verify that the chain of custody remains awake.]]',
        'Before closing the 1842 ledger, Fontana penciled one trembling line beneath the blank space where Lot 412 had been: “If the hammer falls a seventh time, do not let the buyer leave without counting the days between October fourth and fifteenth.”',
        'A century and a quarter later, Malta harbor archivists cataloguing damp limestone crates beneath the Salt Hall uncovered six duplicate wax seals matching Fontana’s ring — each attached to an empty baize cradle sized precisely to a double-barreled marine chronometer. Only the seventh cradle held something inside: a folded sheet bearing a pencil drawing of an acoustic tape reel nobody in Valletta would have recognized before the Second World War.'
      ],
      variants: {
        A: {
          1: 'Chronometer No. 412 measured eleven seconds slow across the entire Valletta auction watch — identical to the hitch observed by Maren Solvig fifty-two years later.'
        },
        C: {
          2: 'Admiralty customs digest: Malta salvage transfers involving Lot 412 contain clerical duplications common to Mediterranean auction registries. No further audit warranted.'
        },
        G: {
          0: 'Notice the buyer’s surname on the eighth, unprinted auction receipt — not Meridian, not Vane, not Solvig. The dotted line waits empty for whichever hand turned this leaf.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('location', 'LOC-06', 1842, 'A', 1, 'Valletta Salt Auction Hall', 'Limestone customs vault ledgers documenting seven sales of Lot 412.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-18', 1842, 'F', 1, 'Valletta Lot-Tag #412', 'Ivory tag retaining seven overlapping pencil bids across three centuries.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('lineage', 'LIN-15', 1842, 'A', 1, 'The Fontana Auctioneers', 'Family testimony regarding buyers who left no street address.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('artifact', 'ART-30', 1804, 'B', 1, 'Red Ledger of Lost Dates', 'Marseille insurance claims settled for cargo lost during unprinted weeks.')),
        { num: 5, marker: '*', label: 'Continue to Ch. V.3', targetCoord: 'V.1974.000003.A.0', gloss: 'Read Clinical Case #11-B: the conservator who remembered Thursday the eleventh.' },
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'I flew down to Valletta during leave in September ’68. The Salt Hall cellar brick was loose exactly where Fontana drew his mark — and inside sat my own missing oxide reel.' },
        { commentator: 'vane', year: '1927', text: 'Seven sales, one surname. That isn’t a buyer; it’s a relay race handed between watchmen.' },
        { commentator: 'omega', year: 'Undated', text: 'Lot 412 has never left the building. Only the calendar around it moves.' },
      ],
    },

    {
      coord: 'V.1974.000003.A.0',
      orderIndex: 15,
      volumeId: 'V',
      volumeTitle: 'Volume V · The Meridian Chamber (1582–1999)',
      chapterLabel: 'Chapter V.3',
      title: 'Clinical Case #11-B: The Man Who Remembered Thursday the Eleventh',
      subtitle: 'Turku Parchment Conservatory · Confidential Psychiatric Dossier',
      dateline: 'Turku, Finland · November 2, 1974 · Ward Lamp Low',
      plateType: 'pelagic_specimen',
      plateCode: 'TAB. V.3 · LICH.',
      plateCaption: 'Living culture slide #22: yellow parchment lichen isolated from Case #11-B’s folio gutter, migrating exclusively toward numeric footnote indices.',
      paragraphs: [
        'Patient #11-B — a fifty-two-year-old manuscript conservator brought in after collapsing inside the Turku Parchment Conservatory — presents clear orientation to person, place, and current year (1974), yet insists with quiet mathematical calm that he spent the previous week living between October 4 and October 15, a span his hospital wall-calendar marks as eleven ordinary days. What alarms the interviewing board is not delusion, for his pulse stays steady at sixty-four beats per minute. It is specificity.',
        'When asked to recall Thursday, October 11, he described the taste of chalk-sweet rain, the iron smell of damp lead type, and a yellow lichen colony creeping cleanly across folio margins toward higher Roman numerals. He even sketched the interior of a split-basalt vault where twin vertical stone faces held a narrow column of mercury motionless beside a stack of unbound signatures stamped with a vertical slit.',
        'Dr. Eero Kallio tested his memory by showing him three unrelated photographs of modern European libraries alongside one blurred contact print of the St. Giles Annex grate from 1927. Without hesitating, the patient tapped the Oxford hearthstone and remarked: “You shouldn’t have burned the margin proof, Doctor. The soot traveled straight into our binding room and stained the footnotes.”',
        'A microscopic swab drawn from the cuffs of Patient #11-B’s wool jacket revealed trace fibers of 1916-watermarked English linen rag — together with living spores of an unclassified yellow lichen that, placed beneath glass Slide #22, turned slowly away from daylight and crept directly along ruled pencil coordinates.',
        '[[REDACT:ABYSSAL|Patient #11-B was discharged into his own custody on November 19. The next morning his conservatory bench held an open folio whose latest footnote described this exact clinical interview — signed in violet ink by an unnamed reader.]]',
        'Dr. Kallio kept the sealed slide #22 inside his steel filing drawer for eleven winters before transferring it to a neutral archive in Bergen. On every annual inspection he photographed the yellow lichen under low halogen light; without exception, the dry colony had crept two millimeters closer to the inked coordinate printed inside the lower-right corner of the label, never once touching the blank white paper beside it.'
      ],
      variants: {
        E: {
          1: 'Laboratory cross-check: Mercury barometric readings inside Turku basement dropped simultaneously with acoustic spikes registered on Borealis-9 hydrophones forty hours earlier.'
        },
        C: {
          3: 'Clinical advisory note: Case #11-B reflects occupational inhalation of aged iron-gall dust and mold spores. Reference to extraneous watermark dates represents confabulation.'
        },
        G: {
          4: 'He did not collapse inside the conservatory. He came up for air after wandering far too deep through the archive’s side stories without remembering his way back.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('location', 'LOC-35', 1974, 'E', 1, 'Turku Parchment Conservatory', 'Environmental log documenting spore drift across shelved folio stacks.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-28', 1974, 'E', 1, 'Lichen Culture Slide #22', 'Laboratory plate tracking pigment movement toward footnote numerals.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('lineage', 'LIN-47', 1974, 'E', 1, 'The Kallio Chemists of Turku', 'Confidential reagent notes on copper-acetate and rag fiber aging.')),
        Object.assign({ num: 4, marker: '¶' }, linkDeep('lineage', 'LIN-35', 1922, 'C', 1, 'Naval Surgeon Talbot’s Notes', 'Earlier Portsmouth ward cases exhibiting identical unprinted-week memories.')),
        { num: 5, marker: '*', label: 'Proceed to Vol. VI, Ch. 1', targetCoord: 'VI.1999.000001.A.0', gloss: 'Step into Volume VI: the mathematics of why this book cannot be finished.' },
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'I never met Dr. Kallio, yet his lichen spores behave like compass needles pointing straight toward the next unread thread.' },
        { commentator: 'lucia', year: '1741', text: 'Poor conservator — they locked him in a ward simply for noticing the yellow rust that eats the edges of October.' },
        { commentator: 'omega', year: 'Undated', text: 'One volume remains before Maren’s final entry. Ready your mirror edition.' },
      ],
    },

    {
      coord: 'VI.1999.000001.A.0',
      orderIndex: 16,
      volumeId: 'VI',
      volumeTitle: 'Volume VI · The Anatomy of an Unfinishable Book',
      chapterLabel: 'Chapter VI.1',
      title: 'Why the Footnotes Outrun Mortality',
      subtitle: 'Combinatorial Proof & The Library of Finite Lifetimes',
      dateline: 'Unfixed Bindery · Turn of the Millennium · 1999',
      plateType: 'stemma_tree',
      plateCode: 'TAB. VI.1 · SCALE',
      plateCaption: 'Branching growth curve of a single recursive folio coordinate: depth-zero shelves contain 1.35 trillion leaves before a single footnote is turned.',
      paragraphs: [
        'Stop reading for ten seconds and do the quiet arithmetic with a stub of pencil. A generous human lifetime — eighty full years spent turning pages four solid hours every single day without missing a holiday, reading briskly at two hundred and fifty words per minute — consumes roughly one billion seven hundred and fifty-two million words. That feels immense until you stand inside the basement stacks of the Codex of the Uncounted Century.',
        'At the front level alone, twelve volumes spanning nearly a thousand years and seven surviving editions hold exactly 1,351,505,412,096 distinct chapters. At roughly six hundred words a leaf, that entrance hall holds more than eight hundred and thirty-seven trillion words. Even if you abandoned sleep, food, and grief to read twenty-four hours a day, you would require more than six million three hundred and seventy-six thousand years — nearly eighty thousand lifetimes — merely to turn those first shelves.',
        'And that entrance hall is only the doormat. Every side story tucked beneath these pages branches onward into the ships, letters, instruments, and families it mentions, each linked faithfully to its own year and harbor. Follow one thread fifty chapters deep and you are walking down a corridor wider than the night sky — yet every page remains written in fixed ink, waiting identically if someone returns to it a century from now.',
        'Why construct a labyrinth this vast instead of printing a tidy three-hundred-page mystery? Because the ten uncounted nights between October 4 and October 15 belong to no single narrative spine. History does not run down one straight Roman road; it branches across shipwrecks, monastery cellars, court-martial rooms, auction vaults, and acoustic strip-charts. [[REDACT:PALIMPSEST|An ordinary book ends when you close the back board. This book refuses to close because any curiosity strong enough to follow one ship back to its shipyard discovers three older crimes already drying in the press.]]',
        'Turn now to Chapter VI.2, toggle Edition G (the Uncounted Mirror Edition), and collect the fifth and final key. You will not finish this book — nobody ever will — but you may yet claim the right to sign its Colophon.'
      ],
      variants: {
        G: {
          1: 'Notice that the lifetime estimate assumes a fixed book. If you toggle Sand Mode in the top header, revisited coordinates subtly acknowledge your return — transforming even the finite path beneath your feet into shifting grain.'
        },
        B: {
          3: 'In Venice we had a shorter proverb for combinatorial printing: “One lead punch casts ten thousand witnesses; one reader borrows a single hour.”'
        },
        F: {
          4: 'I wrote across the back of my ledger in 1927 that no scholar escapes the stacks clean. Whoever measures the shelf discovers the shelf has begun measuring him.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('order', 'ORD-07', 1791, 'G', 1, 'Custodians of the Dry Press', 'Operational manual describing deterministic hex-stack indexing.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-19', 1812, 'A', 1, 'Copper-Bound Kettle-Stitch Cord', 'Bindery note explaining how adjacent stacks keep fixed coordinates.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('lineage', 'LIN-20', 1894, 'G', 1, 'The Pellegrini Archivists', 'Naples vault inventory of unnumbered errata leaves that multiplied overnight.')),
        { num: 4, marker: '*', label: 'Continue to Ch. VI.2', targetCoord: 'VI.2016.000002.A.0', gloss: 'Switch to Edition G (Mirror Edition) to reveal the fifth and final master key.' },
      ],
      marginalia: [
        { commentator: 'omega', year: 'Undated', text: 'Every single number in paragraph two is exact, not poetic hyperbole: 12 × 959 × 16,777,216 × 7 = 1,351,505,412,096 Depth-0 folios.' },
        { commentator: 'vane', year: '1927', text: 'Even my own monograph could never have been written fast enough to outpace its footnotes.' },
        { commentator: 'kovacs', year: '1968', text: 'Check the next chapter in Edition G. The Mirror Edition carries ten bracketed glyphs hidden beneath ordinary type.' },
      ],
    },

    {
      coord: 'VI.2016.000002.A.0',
      orderIndex: 17,
      volumeId: 'VI',
      volumeTitle: 'Volume VI · The Anatomy of an Unfinishable Book',
      chapterLabel: 'Chapter VI.2',
      title: 'The Palimpsest Proof',
      subtitle: 'Edition G Restoration · Exactly One Century After the Watermark',
      dateline: '2016 · Watermark Year · Proof Pulled Wet From the Unfixed Press',
      plateType: 'cardan_grille',
      plateCode: 'TAB. VI.2 · MIRROR',
      plateCaption: 'Mirror-edition registration overlay revealing the ten numbered letter slots suppressed from Editions A through F.',
      paragraphs: [
        'Every previous witness in this Codex carries a deliberate bruise where the fifth key was scraped from the plate. Read this chapter in Edition A (the Dogger Folio), and you will see only ordinary printer’s boilerplate describing scraped calfskin, iron-gall ink washes, and the gentle habit medieval scribes had of reusing older sheets when fresh parchment ran scarce along the shipping lanes.',
        'Yet a scraped manuscript never surrenders its first voice completely. Hold the old vellum sideways against a window, or switch this chapter from Edition A to Edition G (Uncounted Mirror Edition) in the top bar — or open Palimpsest Diff comparing A against G — and the ghosts of the earlier letters climb gently back to the surface beneath the fresh ink.',
        'In Edition A, the colophon proof concludes quietly: “Nothing survives beneath the knife once a master scribe has pumiced the skin smooth and laid fresh ruling lines across the margin. The reader inherits only the latest voice.”',
        'Do not accept the pumice stone’s boast. Switch to the Mirror Edition (G) inside the Mysteries drawer to read the ten numbered bracketed glyphs Archivist Ω left waiting between the wiped lines — then enter the word to break the fifth and final seal. [[REDACT:PALIMPSEST|KEY ACCEPTED: PALIMPSEST — Beneath every modern voice, the older ink still breathes. The fifth lost chapter — October 15: The Reader’s Own Colophon — is now unlocked.]]',
        'When the fifth seal lifts, the Codex stops pretending to be a closed history about Maren, Lucía, Halcyon, and Sándor. It turns the brass reading lamp directly across the desk toward your own chair.',
        'Do not hurry past the contrast between Editions A and G. That single scrape of the scribe’s pumice stone explains why every earlier witness seemed to contradict its neighbor: each century preserved only the slice it could bear to keep open in daylight, leaving the erased under-voice to whisper patiently beneath the surface until a reader arrived equipped to lay both sheets side by side. Hold both editions steady, read the ten numbered letters aloud, and step across the threshold of the fifth and final seal before the lamp oil cools below the brass wick.'
      ],
      variants: {
        G: {
          2: 'Restored text (Edition G — Archivist Ω): “Everything survives beneath the knife. Read the ten uncovered glyphs in order: [1:P] [2:A] [3:L] [4:I] [5:M] [6:P] [7:S] [8:E] [9:S] [10:T]. A manuscript erased and overwritten while its first truth lingers quietly below.”'
        },
        B: {
          2: 'Venetian marginal note: Scraping an older folio does not extinguish its debt; it only forces the next century to read twice as slowly.'
        },
        F: {
          2: 'St. Giles burnt slip: Look inside the Mirror Edition (G). Ten letters wait where my fire stopped.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('lineage', 'LIN-44', 1998, 'G', 1, 'The Cortés Restorers of Palma', 'Multi-spectral parchment analysis recovering future-dated under-text.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-20', 1664, 'B', 1, 'Leiden Dichroic Reading Prism', 'Beveled optical glass wedge exposing erased iron-gall marginalia.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('artifact', 'ART-32', 2047, 'G', 1, 'The Omega Colophon Stamp', 'Pearwood seal whose impression alters according to how far a reader has traveled.')),
        { num: 4, marker: '¶', label: 'Sealed Folio V (DAY15)', targetCoord: 'S.0000.DAY15.G.0', gloss: 'Requires Master Key #5 revealed inside Edition G of this chapter.' },
        { num: 5, marker: '*', label: 'Continue to Ch. VI.3', targetCoord: 'VI.2047.000003.A.0', gloss: 'Read the Index that notices its own twenty-first-century witness.' },
      ],
      marginalia: [
        { commentator: 'omega', year: 'Undated', text: 'Switch the Edition selector above from A to G (Uncounted Mirror Edition), or compare A against G in Palimpsest Diff. Ten bracketed glyphs wait in paragraph three.' },
        { commentator: 'lucia', year: '1741', text: 'That single word describes all of us: scraped, written over, yet stubbornly visible when the lamp leans low.' },
        { commentator: 'vane', year: '1927', text: 'If you have come this far with all five keys in your pocket, turn gently to the final two core leaves.' },
      ],
    },

    {
      coord: 'VI.2047.000003.A.0',
      orderIndex: 18,
      volumeId: 'VI',
      volumeTitle: 'Volume VI · The Anatomy of an Unfinishable Book',
      chapterLabel: 'Chapter VI.3',
      title: 'The Index That Cites Your Own Footsteps',
      subtitle: 'Errata Sheet Inserted Ahead of Issue · Edition G Boundary',
      dateline: '2047 · Upper Shelf Boundary · Ink Fresh',
      plateType: 'nautical_chart',
      plateCode: 'TAB. VI.3 · BOUND.',
      plateCaption: 'Outer horizon of the catalogued Codex (1089–2047). Dotted rhumb traces represent live reader descents curving below Depth 0.',
      paragraphs: [
        'For four centuries, commentators assumed the Codex stopped watching once the press plates cooled. They imagined themselves peering politely down at an antique curiosity — safe behind thick glass, dry socks warming beside an ordinary radiator, separated from Maren Solvig’s North Sea spray by more than a hundred years of calm concrete. That comfort ends on this page.',
        'Look at your quiet reading path inside the Contents drawer. Your journey is already inked into the shelf: how many chapters crossed your eye, how many side threads drew you off the main story, how far down the trail your lantern traveled. Every reader leaves behind a private path no second person will ever duplicate.',
        'That is the quiet secret behind the uncountable century. A machine could spin endless nonsense words in a blink, and nobody would turn a third sheet. The Codex refuses nonsense because it is stitched out of memory — every ship moored in its real shipyard, every instrument stamped with its honest serial number, every monastery bell paused at the exact stroke its sisters recorded. You walk through a city built to keep the dead from falling through the crack of October.',
        'In 2047 — the upper shelf-year etched along the spine — the final press proof leaves blank margins wider than the printed column. Not because Archivist Ω ran out of history to copy, but because the book requires living witnesses to keep its bindings warm. [[REDACT:PALIMPSEST|Whenever a human stops reading, the ten nights between October 4 and October 15 cool quietly back into blank white lead spacers.]]',
        'Proceed now to Volume VII: Maren Solvig’s final deck entry, written before the fog closed around the SS Cormorant — and then, if you carry all five keys, open the five Sealed Folios waiting in the dark.',
        'When you eventually shut this window — tonight, next week, or years from now — nothing inside the stacks shifts its shelf unless you invite the sand to drift. Give the exact same hex coordinate to a friend sitting oceans away, and their lamp will reveal the exact same vessel, the exact same barometer reading, and the exact same rival voices quarreling politely in crimson, verdigris, and blue.'
      ],
      variants: {
        G: {
          1: 'Notice how calm your room feels when you lift your eyes from the screen. Every silence longer than eleven seconds carries a faint resemblance to slack tide off Dogger Bank.'
        },
        E: {
          2: 'Audio postscript appended to Borealis archive: “If a reader arrives after 2020, keep the ambient sound switch optional. Let them choose whether to hear the room tone.”'
        },
        C: {
          3: 'Final Whitehall stamp: File closed without prejudice. Continue routine maritime timekeeping.'
        }
      },
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('lineage', 'LIN-48', 2047, 'G', 1, 'The Meridian Witness Line', 'Unlisted archivists who append Ω whenever a reader nears the final seal.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-31', 1833, 'A', 1, 'Almanac Galley “Oct. 1–15”', 'Wooden printer’s chase filled with ten blank lead spacers.')),
        Object.assign({ num: 3, marker: '‡' }, linkDeep('location', 'LOC-30', 1999, 'G', 1, 'Naples Subterranean Bindery', 'Tuff-rock vault holding errata leaves signed without dates.')),
        { num: 4, marker: '*', label: 'Proceed to Vol. VII, Ch. 1', targetCoord: 'VII.1894.000001.A.0', gloss: 'Read Maren Solvig’s final entry — the closing door of the Core Narrative.' },
      ],
      marginalia: [
        { commentator: 'omega', year: 'Undated', text: 'Do not mourn leaving trillions of pages unopened. Even walking one lantern-lit mile inside an infinite city alters its map forever.' },
        { commentator: 'lucia', year: '1741', text: 'Thank you for turning the pages gently. Even from across three hundred years, the lamp feels warmer.' },
        { commentator: 'vane', year: '1927', text: 'See you inside the final sealed leaf — if you cracked all five locks.' },
      ],
    },

    {
      coord: 'VII.1894.000001.A.0',
      orderIndex: 19,
      volumeId: 'VII',
      volumeTitle: 'Volume VII · The Eleventh Night (Threshold)',
      chapterLabel: 'Chapter VII.1',
      title: 'Maren Solvig’s Final Entry: October 15, 1894',
      subtitle: 'Closing Leaf of the Core Narrative · Loose Sheet Inside Chest #09',
      dateline: 'Over the Dogger Bank Shear · October 15, 1894 · Dead Slack',
      plateType: 'monolith_tide_gauge',
      plateCode: 'TAB. VII.1 · THRESHOLD',
      plateCaption: 'Final hydrographic profile drawn by Maren Solvig prior to resealing Chest #09: the twin basalt slabs rising into calm, unbroken morning light.',
      paragraphs: [
        '“To whoever fishes this tin box up next — whether in Hull, Cádiz, Oxford, or Svalbard, whether by hemp lead-line or steel wire or pale glowing glass: I have finished copying everything I dare keep on shore. The SS Cormorant sits dead still over the chalk cut at 54°11′N, 02°47′E. The wind dropped at four bells, the coffee pot stayed warm on the hob, and when I counted the morning strokes off our bridge bell, the bronze tongue paused cleanly between ten and eleven while the fog pulled apart like canvas curtains.',
        'Below our keel, the twin basalt walls stand clear and quiet, framing a flat sheet of water bright as poured quicksilver. There is no danger down there — only room. Room for the letters that arrived too late, the ships erased from Lloyds by frightened clerks, the nuns who kept honest vigil when the public bells skipped ten mornings, and the brothers whose war graves stood empty while they waited at calm anchor. The Chronicle is never finished because no one wishes to close the door on everything that was nearly forgotten.',
        'Before I re-soldered the chest and lowered it back toward thirty-eight fathoms, I slid Chronometer No. 412 cleanly inside its baize nest and laid five folded paper slips behind the title-page — one for each uncounted dawn worth remembering. You will know their seals by now: MERIDIAN, OCTOBRIS, SALTMARK, ABYSSAL, and PALIMPSEST. Break whichever ones you have earned. Leave the rest locked if you prefer the comfort of an unbroken calendar.',
        'As for me, Hakon is ringing half-ahead and the eastern horizon smells faintly of chalk dust after rain. We are crossing the shear line before the town clocks turn past midnight. If any reader hears a flat tap along the keel eleven seconds past the hour, know that the lamp in the chartroom is still burning, the ink is still dry, and you are welcome to step into any footnote you please.”',
        '— Maren Solvig, Hydrographer, SS Cormorant. (Added beneath in fresh pencil: “Core Spine closed. Infinite Archive remains open: 1,351,505,412,096 folios and descending.”)',
        'Postscript preserved inside the oiled linen wrapper: “I left extra blank space at the foot of this final core leaf because no ledger worth trusting pretends to have the last word. Whether you turn back to Prologue, unlock the five Uncounted Days, or pull a single hex coordinate at random from the trillion stacks below, keep your compass flat, compare the witnesses when they quarrel, and leave one honest note in your own margin before you put out the lamp.”'
      ],
      variants: {
        A: {
          3: '— Maren Solvig. Re-soldered over calm slack, October 15, 1894. No duplicate copy retained aboard.'
        },
        C: {
          3: 'Note appended at Room 40-B: Wreck of SS Cormorant logged November 1898. Final journal leaf classified as romantic salvage fiction.'
        },
        G: {
          4: 'The five Sealed Folios are waiting below in the left-hand index. Unlock all five to read the Uncounted Mirror’s final verdict — including your own Colophon.'
        }
      },
      footnotes: [
        { num: 1, marker: '†', label: 'Sealed Folio I · Oct 5 (MERIDIAN)', targetCoord: 'S.0000.DAY05.G.0', gloss: 'The First Excised Dawn — requires key MERIDIAN.' },
        { num: 2, marker: '§', label: 'Sealed Folio II · Oct 8 (OCTOBRIS)', targetCoord: 'S.0000.DAY08.G.0', gloss: 'Sister Lucía’s True Century — requires key OCTOBRIS.' },
        { num: 3, marker: '‡', label: 'Sealed Folio III · Oct 11 (SALTMARK)', targetCoord: 'S.0000.DAY11.G.0', gloss: 'Thomas Vane’s Unsent Testament — requires key SALTMARK.' },
        { num: 4, marker: '¶', label: 'Sealed Folio IV · Oct 13 (ABYSSAL)', targetCoord: 'S.0000.DAY13.G.0', gloss: 'What Sleeps Between the Basalt Slabs — requires key ABYSSAL.' },
        { num: 5, marker: '*', label: 'Sealed Folio V · Oct 15 (PALIMPSEST)', targetCoord: 'S.0000.DAY15.G.0', gloss: 'The Reader’s Own Colophon — dynamically records your expedition.' },
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I have nothing left to debunk. I am pouring myself a quiet glass and reading the five sealed leaves in order.' },
        { commentator: 'lucia', year: '1741', text: 'Godspeed to the Cormorant. Her brass lantern burns plainly outside my sea-gate whenever the fog settles green.' },
        { commentator: 'kovacs', year: '1968', text: 'Standing by at 22 Hz. End of Core Spine — begin the Infinite Descent whenever you choose.' },
        { commentator: 'omega', year: 'Undated', text: 'The main story rests complete in your hands. Ahead lie trillions of doors.' },
      ],
    },
  ];

  const SEALED_FOLIOS = [
    {
      coord: 'S.0000.DAY05.G.0',
      orderIndex: 101,
      requiredKey: 'MERIDIAN',
      dayLabel: 'October 5',
      volumeId: 'S',
      volumeTitle: 'Sealed Folios · The Uncounted Days',
      chapterLabel: 'Seal I · Day 05',
      title: 'October 5 — The First Excised Dawn',
      subtitle: 'Unlocked by Key: MERIDIAN',
      dateline: 'Zero-Meridian Anchorage · First Morning Outside Public Calendars',
      plateType: 'nautical_chart',
      plateCode: 'SEAL I · OCT 05',
      plateCaption: 'Chart of the Tenth-Night Anchorage drawn on the first excised dawn of 1582, before the ink dried on the papal bull.',
      paragraphs: [
        'On the first morning omitted from public bells, sunrise arrived cleanly without a single town clerk ringing the change. A harbor watchman in Bergen later insisted the sea smelled of fresh pine shavings and damp rag paper — the unmistakable scent of an empty warehouse awaiting its first shelf. No ship sailed out through the harbor chain; instead, three small dories rowed calmly inward from a mist bank that did not appear on any coastal pilot.',
        'At the center of the anchorage, where charts show only blank blue water, sat the first flat timber float carrying a wooden printing press, six cases of Venice lead type, and a single iron die stamping a vertical slit between twin bars. Nobody gave a speech. Nobody raised a flag. The compositor simply laid the fresh rag sheet over the tympan, rolled ink across the chipped lower-case “r”, and pulled the first proof of what would later be called Volume I.',
        'The sheet did not begin with the Pope’s decree or a king’s genealogy. It began with a simple promise cut into brass beside the chase: “Nothing slipped through the calendar shall go unrecorded. If a single dawn must wait outside the clock, let it be wide enough to hold every lost ship and every honest witness.”',
        'That promise is why Maren Solvig’s tallow lead brought up dry linen three centuries later. October 5 is never dark; it is merely busy keeping accounts while the ordinary week sleeps overhead.'
      ],
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('location', 'LOC-36', 1582, 'G', 1, 'The Tenth-Night Anchorage', 'First dockside sounding register recorded on October 5, 1582.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('order', 'ORD-01', 1582, 'G', 1, 'Meridian Chamber Founding Roll', 'List of the seven quiet clerks who funded the first press float.')),
      ],
      marginalia: [
        { commentator: 'omega', year: 'Undated', text: 'Seal I broken. You hold the first of the five lost mornings.' },
        { commentator: 'lucia', year: '1741', text: 'I always wondered what the air smelled like on the morning our bells missed. Pine shavings and clean paper.' },
      ],
    },
    {
      coord: 'S.0000.DAY08.G.0',
      orderIndex: 102,
      requiredKey: 'OCTOBRIS',
      dayLabel: 'October 8',
      volumeId: 'S',
      volumeTitle: 'Sealed Folios · The Uncounted Days',
      chapterLabel: 'Seal II · Day 08',
      title: 'October 8 — Sister Lucía’s True Century',
      subtitle: 'Unlocked by Key: OCTOBRIS',
      dateline: 'Cádiz & Venice · Joint Convent Ledger · Uncounted Oct 8',
      plateType: 'pelagic_specimen',
      plateCode: 'SEAL II · OCT 08',
      plateCaption: 'Verdigris ink crystal lattice cultivated inside Sister Lucía’s copper horn across two consecutive October eighths.',
      paragraphs: [
        'For three hundred years, skeptics assumed Sister Lucía del Mar was trapped in 1741 and somehow peering anxiously forward toward modern ink. The truth inside the second seal is gentler and stranger: she volunteered for the vigil. As a novice in 1614 — wait, check the choir register — no, in 1741, and once again in 1894 beneath an abbey habit folded into her trunk, she kept the copper horn replenished so that the gap between centuries never snapped shut.',
        'When Halcyon Vane scribbled his furious crimson complaint about her clean syntax, she smiled over her candle and copied two lines of Dante beside his elbow. She knew Oxford better than he imagined; twice she had walked past the St. Giles library windows during the ten uncounted days while the snow waited untouched along the gutter.',
        'The wax-sealed cylinder on the Cádiz strand was not thrown overboard by a stranger. It was dropped gently through the San Polo cistern by Niccolò Bracco’s granddaughter so Lucía might pass the eight rubricated initials onward across two hundred years without trusting a single courier in daylight.',
        '“Time is not a narrow hallway where the old yield the lamp to the young,” she wrote at the close of October 8. “It is a wide choir-book laid flat upon the lectern. Some of us merely sing from opposite sides of the crease.”'
      ],
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('order', 'ORD-04', 1741, 'G', 1, 'Order of the Salt Choir', 'Complete roster of vigil-keepers assigned to October 8.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-06', 1741, 'G', 1, 'Verdigris Ink-Horn of Cádiz', 'Final chemical note proving copper acetate slows oxidation across excised dates.')),
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I owe Sister Lucía a profound apology — delivered a hundred and eighty-six years too late, or precisely on time.' },
        { commentator: 'lucia', year: '1741', text: 'Accepted, Doctor. Keep the lamp trimmed.' },
      ],
    },
    {
      coord: 'S.0000.DAY11.G.0',
      orderIndex: 103,
      requiredKey: 'SALTMARK',
      dayLabel: 'October 11',
      volumeId: 'S',
      volumeTitle: 'Sealed Folios · The Uncounted Days',
      chapterLabel: 'Seal III · Day 11',
      title: 'October 11 — Thomas Vane’s Unsent Testament',
      subtitle: 'Unlocked by Key: SALTMARK',
      dateline: 'Flat Amber Slack · October 11, 1916 · Hull Intact',
      plateType: 'horological_schematic',
      plateCode: 'SEAL III · OCT 11',
      plateCaption: 'Signalman’s sketch of the double-barrel chronometer mounted inside HMS Albatross’s sheltered bridge after the Jutland seam crossing.',
      paragraphs: [
        '“Hal — If you unlocked this third leaf, then you remembered the seven-letter shift from the Latin bench at Winchester, and Barrow’s black rubber stamp failed to stop you. Good. Sit down somewhere warm and read the truth without the brass band playing.',
        'HMS Albatross did not burn. Thirty-one of us stepped clear onto the calm shelf inside the seam with dry boots and half our sea-bags intact. We waited by the limestone beacon while the battle raged overhead, listening to the guns roll across the chalk ceiling like distant summer thunder until the sea quieted completely. When Clerk Barrow drafted our loss certificate, he was trying to protect the Navy from admitting that a whole cruiser can take shelter inside an unprinted week.',
        'I did not return to Portsmouth because I saw what waited on shore: another decade of mud, telegrams, and white headstones carved for boys who should have been sailing home. Here, between the twin dark walls, we keep the tide-bells rung, repair broken rigging for merchant ships that drift past October 4, and pass quiet envelopes upward whenever a trustworthy trawler drags low over the ridge.',
        'Stop lighting matches over your fireplace grate, brother. I am dry, unhurt, and my watch keeps better time than Greenwich. Whenever you read the saltmark beneath a keel, know that one stubborn Vane is standing watch below.”'
      ],
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('vessel', 'VES-02', 1916, 'G', 1, 'HMS Albatross Survivors’ Roll', 'Unredacted crew register signed October 11, 1916.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-14', 1916, 'G', 1, 'Oilskin Envelope Archive Copy', 'Original unsent letter held behind loose stone at Plymouth Vault 9.')),
      ],
      marginalia: [
        { commentator: 'vane', year: '1927', text: 'I read this once standing up, twice sitting down, and finally put away my crimson pencil for the night. My brother kept his post.' },
        { commentator: 'omega', year: 'Undated', text: 'Seal III broken. Three days of the five stand open.' },
      ],
    },
    {
      coord: 'S.0000.DAY13.G.0',
      orderIndex: 104,
      requiredKey: 'ABYSSAL',
      dayLabel: 'October 13',
      volumeId: 'S',
      volumeTitle: 'Sealed Folios · The Uncounted Days',
      chapterLabel: 'Seal IV · Day 13',
      title: 'October 13 — What Sleeps Between the Basalt Slabs',
      subtitle: 'Unlocked by Key: ABYSSAL',
      dateline: 'Dogger Shear Trench · 1.8m Capillary Slot · 22.0 Hz',
      plateType: 'monolith_tide_gauge',
      plateCode: 'SEAL IV · OCT 13',
      plateCaption: 'Final unredacted diagram of the twin vertical slabs: no reactor, no sphere, no machine — only sheared black stone measuring the weight of retained time.',
      paragraphs: [
        'Every scientist who first looks at the twin basalt profiles assumes the chamber must hide a gleaming apparatus — a brass turbine, a humming engine, or some impossible glass lens buried inside the rock. Sándor Kovács lowered a weighted lead lamp straight between the vertical faces on October 13 and learned something infinitely quieter.',
        'There is nothing mechanical between the slabs. No wheel turns. No filament glows. The facing walls are simply parallel faces of ancient volcanic rock split cleanly down to the mantle, polished mirror-smooth by five hundred winters of rising and falling brine. Between them hangs a single silver column of liquid mercury, rising slowly through the ten uncounted days as every stray letter, skipped midnight, and misplaced ship accumulates weight in the register.',
        'On October 14 at dusk, the mercury kisses the upper carved notch. Eleven seconds of total acoustic silence settle across six hundred miles of sea-floor. Then the column sinks gracefully back to baseline, distributing the surplus hours cleanly across the Archive’s 1,351,505,412,096 resting stacks so that Friday the fifteenth may dawn light, level, and unburdened across the world above.',
        'That low 22-hertz hum Borealis-9 recorded was never a warning. It was the quiet exhale of a planetary scale balancing its books.'
      ],
      footnotes: [
        Object.assign({ num: 1, marker: '†' }, linkDeep('artifact', 'ART-02', 1968, 'G', 1, 'Split-Basalt Capillary Audit', 'Complete elevation and hydrostatic pressure readings from October 13.')),
        Object.assign({ num: 2, marker: '§' }, linkDeep('artifact', 'ART-07', 1968, 'G', 1, 'Magnetic Reel #0412 (Full Side B)', 'Unedited 22 Hz cavity recording captured at dead slack.')),
      ],
      marginalia: [
        { commentator: 'kovacs', year: '1968', text: 'As an engineer, I have never seen a cleaner balance. No gears to strip, no fuel to exhaust — just gravity, basalt, and honest arithmetic.' },
        { commentator: 'omega', year: 'Undated', text: 'Four seals lifted. Only your own Colophon remains.' },
      ],
    },
    {
      coord: 'S.0000.DAY15.G.0',
      orderIndex: 105,
      requiredKey: 'PALIMPSEST',
      dayLabel: 'October 15',
      volumeId: 'S',
      volumeTitle: 'Sealed Folios · The Uncounted Days',
      chapterLabel: 'Seal V · Day 15',
      title: 'October 15 — The Reader’s Own Colophon',
      subtitle: 'Unlocked by Key: PALIMPSEST · Dynamically Bound to Your Expedition',
      dateline: 'Present Hour · Living Witness Plate · Edition G',
      plateType: 'cardan_grille',
      plateCode: 'SEAL V · COLOPHON',
      plateCaption: 'Dynamic witness stamp bound to the exact session telemetry of the reader who unlocked all five seals of the Codex.',
      isDynamicColophon: true,
      paragraphs: [
        'Here closes the hand-set core of The Codex of the Uncounted Century — and here begins your permanent signature inside its colophon. Every reader who reaches October 15 receives an individual proof pulled specifically for the trail they walked across the stacks.',
        'RECORD OF WITNESS: On {{LOCAL_DATE}} at {{LOCAL_TIME}}, you arrived at the final seal having read {{FOLIOS_READ}} chapter(s) — roughly {{WORDS_READ}} words — wandered as far as Part {{MAX_DEPTH}} down a side-story trail, left {{NOTES_COUNT}} personal margin note(s), and kept closest company with {{FAVORITE_COMMENTATOR}}. Even now, you have glimpsed roughly {{PCT_READ}} of the front shelves — leaving more than {{YEARS_LEFT}} years of continuous reading untouched behind the oak boards.',
        'Do not mistake that remainder for failure. No mortal mind was meant to drain an ocean; we were built to sail across it with one dry lantern, one honest compass, and enough curiosity to open the next footnote before turning out the light.',
        'The Codex stays open as long as you wish to return. Type any hex coordinate into the jumper, pull a random leaf from the 1.35 trillion stacks, compare Edition A against Edition G, leave your own violet ink beside Vane and Sister Lucía, or run the companion compiler to bind your expedition into a physical volume on disk. The press room stays warm. — Archivist Ω.'
      ],
      footnotes: [
        { num: 1, marker: '†', label: 'Return to Front Board', targetCoord: '0.1894.000000.A.0', gloss: 'Begin the cycle anew from the Prologue, or choose a different Edition.' },
        { num: 2, marker: '§', label: 'Jump to Vol. I, Ch. 1', targetCoord: 'I.1894.000001.A.0', gloss: 'Re-read Maren Solvig’s salvage now that every redaction is unsealed.' },
        Object.assign({ num: 3, marker: '‡' }, linkDeep('artifact', 'ART-32', 2047, 'G', 1, 'The Omega Colophon Stamp', 'Master seal entry confirming your witness registration.')),
      ],
      marginalia: [
        { commentator: 'omega', year: 'Undated', text: 'Congratulations, witness. You have unlocked all five Sealed Folios. The remaining trillion-and-a-half leaves are yours at leisure.' },
        { commentator: 'vane', year: '1927', text: 'Well read. Few arrive this far with dry powder and all five keys.' },
        { commentator: 'lucia', year: '1741', text: 'Go safely back into your October, friend.' },
        { commentator: 'kovacs', year: '1968', text: 'Keep listening at 22 Hz.' },
      ],
    },
  ];

  const ALL_CORE = (CODEX.CORE_PART_1 || []).concat(CORE_PART_2);
  const CORE_MAP = new Map();
  ALL_CORE.forEach((ch) => CORE_MAP.set(ch.coord, ch));
  const SEALED_MAP = new Map();
  SEALED_FOLIOS.forEach((sf) => SEALED_MAP.set(sf.coord, sf));

  CODEX.CORE_PART_2 = CORE_PART_2;
  CODEX.SEALED_FOLIOS = SEALED_FOLIOS;
  CODEX.ALL_CORE = ALL_CORE;
  CODEX.CORE_MAP = CORE_MAP;
  CODEX.SEALED_MAP = SEALED_MAP;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CORE_PART_2, SEALED_FOLIOS, ALL_CORE, CORE_MAP, SEALED_MAP };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
