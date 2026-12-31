(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});
  const prng = CODEX.createRNG ? CODEX : (typeof require === 'function' ? require('./prng.js') : null);

  const BOOKS = [
    { id: 'I', num: 1, title: 'The Dogger Salvage', era: '1894–1916', focus: 'Hydrographic recovery, watermark anomalies, and North Sea shoals' },
    { id: 'II', num: 2, title: 'The Abbey of the Stolen Midnights', era: '1611–1760', focus: 'Monastic calendar disputes, Cádiz convent records, and Venetian quartos' },
    { id: 'III', num: 3, title: 'The Philologist’s Descent', era: '1916–1939', focus: 'Excised Admiralty ledgers, Jutland dispatches, and textual forensics' },
    { id: 'IV', num: 4, title: 'The Abyssal Soundings', era: '1958–1982', focus: 'Cold War hydrophone stations, subsea monolith surveys, and magnetic tapes' },
    { id: 'V', num: 5, title: 'The Meridian Chamber', era: '1492–1999', focus: 'The secret October Protocol, auction provenances, and clinical amnesia cases' },
    { id: 'VI', num: 6, title: 'The Anatomy of the Archive', era: '1989–2047', focus: 'Combinatorial printing, errata recursion, and reader-facing colophons' },
    { id: 'VII', num: 7, title: 'The Eleventh Night', era: '1089–2047', focus: 'Threshold logs bridging the ten excised dates between October 4 and October 15' },
    { id: 'VIII', num: 8, title: 'Ledgers of the Submerged Fleet', era: '1340–1945', focus: 'Lost hull manifests, beacon logs, and salvage depositions' },
    { id: 'IX', num: 9, title: 'Instruments of Brass & Salt', era: '1520–1975', focus: 'Marine chronometers, capillary tide columns, and vernier calibration trials' },
    { id: 'X', num: 10, title: 'Pelagic & Lithic Taxonomies', era: '1648–2029', focus: 'Abyssal silica-lattice specimens, parchment lichens, and tidal anomalies' },
    { id: 'XI', num: 11, title: 'Cipher Bureaus of the Littoral', era: '1582–1991', focus: 'Cardan grilles, diplomatic cables, and harbor semaphore intercepts' },
    { id: 'XII', num: 12, title: 'Marginalia of Dead Observers', era: '1089–2047', focus: 'Orphaned glosses, burned press galleys, and unattributed errata leaves' },
  ];

  const EDITIONS = {
    A: { code: 'A', name: 'Dogger Folio', year: 1894, place: 'Hull / Dogger Bank', desc: 'Salt-cured lead-box folio printed on linen rag watermarked 1916.' },
    B: { code: 'B', name: 'Venetian Quarto', year: 1611, place: 'Venice, San Polo Press', desc: 'Early copperplate witness; omits modern latitude corrections and alters key rubricated initials.' },
    C: { code: 'C', name: 'Admiralty Redaction', year: 1919, place: 'Whitehall, Room 40-B', desc: 'Official censor proof with excised bearings, shortened casualty tables, and black bars.' },
    D: { code: 'D', name: 'Cádiz Convent Copy', year: 1741, place: 'Santa Clara de la Marea', desc: 'Annotated in verdigris copper-acetate ink by Sister Lucía del Mar.' },
    E: { code: 'E', name: 'Borealis Sonar Proof', year: 1968, place: 'Svalbard / Station Borealis-9', desc: 'Teletype-and-mimograph working copy stapled to acoustic strip-charts.' },
    F: { code: 'F', name: 'Burned Press Galley', year: 1927, place: 'Oxford, St. Giles Yard', desc: 'Charred page proofs rescued from Dr. H. Vane’s locked fireplace grate.' },
    G: { code: 'G', name: 'Uncounted Mirror Edition', year: 2047, place: 'Unlocated / Non-Fixed', desc: 'Night-state witness printed between October 4 and October 15; restores suppressed passages.' },
  };

  const COMMENTATORS = {
    vane: {
      id: 'vane',
      name: 'Dr. Halcyon Vane',
      shortName: 'H. Vane',
      era: '1927',
      role: 'Fellow of Textual Forensics, Oxford',
      ink: 'crimson',
      color: '#9e2a2b',
    },
    kovacs: {
      id: 'kovacs',
      name: 'Dr. Sándor Kovács',
      shortName: 'S. Kovács',
      era: '1968',
      role: 'Acoustic Oceanographer, Borealis-9',
      ink: 'prussian',
      color: '#1d4e89',
    },
    lucia: {
      id: 'lucia',
      name: 'Sr. Lucía del Mar',
      shortName: 'Sr. Lucía',
      era: '1741',
      role: 'Choir-Sister & Tide-Keeper, Cádiz',
      ink: 'verdigris',
      color: '#2a7b6f',
    },
    omega: {
      id: 'omega',
      name: 'Archivist Ω',
      shortName: 'Archivist Ω',
      era: 'Undated',
      role: 'Custodian of the Uncounted Shelf',
      ink: 'ochre',
      color: '#b07d2b',
    },
    reader: {
      id: 'reader',
      name: 'Your Margin',
      shortName: 'Reader',
      era: 'Present',
      role: 'Current Witness of the Codex',
      ink: 'violet',
      color: '#6b4c9a',
    },
  };

  const ORDERS = [
    { id: 'ORD-01', name: 'The Meridian Chamber', founded: 1582, seat: 'Rome / Venice', creed: 'Preserve the surplus ten nights erased by the Gregorian tally.' },
    { id: 'ORD-02', name: 'Brethren of the Low Slack', founded: 1348, seat: 'Bergen', creed: 'Log every vessel that crosses the sunken chalk ridge at dead neap.' },
    { id: 'ORD-03', name: 'The Hydrographic Office, Room 40-B', founded: 1899, seat: 'Whitehall, London', creed: 'Seal anomalous soundings under naval defence warrants.' },
    { id: 'ORD-04', name: 'Order of the Salt Choir', founded: 1614, seat: 'Cádiz', creed: 'Keep the canonical hours during the days omitted from public bells.' },
    { id: 'ORD-05', name: 'Society of Perforated Plates', founded: 1609, seat: 'Leiden / Prague', creed: 'Conceal coordinates inside grilles cut from decommissioned copper charts.' },
    { id: 'ORD-06', name: 'Consortium Borealis', founded: 1957, seat: 'Tromsø / Reykjavik', creed: 'Record low-frequency tectonic whispers beneath the North Sea shelf.' },
    { id: 'ORD-07', name: 'Custodians of the Dry Press', founded: 1791, seat: 'Valletta', creed: 'Maintain movable lead type watermarked twenty-two years ahead of issue.' },
  ];

  const LINEAGES = [
    { id: 'LIN-01', surname: 'Solvig', given: ['Maren', 'Hakon', 'Ingrid', 'Torsten', 'Signe'], port: 'Bergen', trade: 'Hydrographer', secret: 'Their lead-lines always read four fathoms shallower over chalk faults.' },
    { id: 'LIN-02', surname: 'Vane', given: ['Halcyon', 'Thomas', 'Evelyn', 'Arthur', 'Clarissa'], port: 'Hull', trade: 'Philologist & Naval Officer', secret: 'Two brothers keep receiving each other’s letters across the Jutland date line.' },
    { id: 'LIN-03', surname: 'Kovács', given: ['Sándor', 'Ilona', 'Miklós', 'Éva', 'Gábor'], port: 'Trieste', trade: 'Acoustic Engineer', secret: 'Kept a notebook of sea-floor echoes recorded before the hydrophones were soldered.' },
    { id: 'LIN-04', surname: 'del Mar', given: ['Lucía', 'Mateo', 'Beatriz', 'Inés', 'Alonso'], port: 'Cádiz', trade: 'Convent Tide-Keeper', secret: 'Compounds ink from sea-copper and rain gathered only in October storms.' },
    { id: 'LIN-05', surname: 'Bracco', given: ['Niccolò', 'Giacomo', 'Chiara', 'Vittorio', 'Elena'], port: 'Venice', trade: 'Copperplate Engraver', secret: 'Cut an eleventh degree of longitude into the San Polo press plates.' },
    { id: 'LIN-06', surname: 'Lindholm', given: ['Soren', 'Astrid', 'Kasper', 'Freja', 'Henrik'], port: 'Skagen', trade: 'Lighthouse Factor', secret: 'Logged a second dawn reflection lasting nine minutes in October 1741.' },
    { id: 'LIN-07', surname: 'Barrow', given: ['Reginald', 'Hester', 'Edwin', 'Millicent', 'Hugh'], port: 'Plymouth', trade: 'Admiralty Clerk', secret: 'Kept the carbon duplicates of telegrams burned in Room 40-B.' },
    { id: 'LIN-08', surname: 'Morozov', given: ['Pyotr', 'Nadia', 'Aleksei', 'Vera', 'Dmitri'], port: 'Kronstadt', trade: 'Chronometer Maker', secret: 'Balanced brass mainsprings to run slow by eleven minutes per decade.' },
    { id: 'LIN-09', surname: 'Alvarez', given: ['Tomás', 'Paloma', 'Rafael', 'Sol', 'Diego'], port: 'Cartagena', trade: 'Cartographer', secret: 'Drew coastlines visible only when held over tallow smoke.' },
    { id: 'LIN-10', surname: 'Vandenberg', given: ['Willem', 'Anke', 'Pieter', 'Griet', 'Hendrik'], port: 'Rotterdam', trade: 'Salvage Broker', secret: 'Insured dry paper cargo pulled from sunken hulls at zero premium.' },
    { id: 'LIN-11', surname: 'Kerr', given: ['Malcolm', 'Fiona', 'Alistair', 'Moira', 'Callum'], port: 'Orkney', trade: 'Cable Ship Master', secret: 'Spliced copper telegraph trunks across a trench unlisted on charts.' },
    { id: 'LIN-12', surname: 'Bellini', given: ['Lorenzo', 'Silvia', 'Ottavio', 'Flavia', 'Cesare'], port: 'Genoa', trade: 'Papermaker', secret: 'Carved brass dandy-roll wireframes dated decades ahead of the mill.' },
    { id: 'LIN-13', surname: 'Okafor', given: ['Darius', 'Nadia', 'Tunde', 'Amara', 'Kemi'], port: 'Freetown', trade: 'Maritime Attorney', secret: 'Litigated three salvage claims involving the same hull lost in two centuries.' },
    { id: 'LIN-14', surname: 'Haldane', given: ['Bram', 'Sybil', 'Cedric', 'Rowan', 'Gideon'], port: 'Aberdeen', trade: 'Harbor Surveyor', secret: 'Found tidal marks incised inside a dry cellar 40 feet above storm surge.' },
    { id: 'LIN-15', surname: 'Fontana', given: ['Aurelio', 'Camilla', 'Ettore', 'Livia', 'Dante'], port: 'Valletta', trade: 'Auctioneer', secret: 'Sold Lot 412 seven times since 1690 to buyers sharing one surname.' },
    { id: 'LIN-16', surname: 'Nordin', given: ['Elias', 'Greta', 'Nils', 'Linnea', 'Oskar'], port: 'Tromsø', trade: 'Arctic Wireless Operator', secret: 'Logged Morse callsigns echoed back 11 hours after key-up.' },
    { id: 'LIN-17', surname: 'Ferreira', given: ['Duarte', 'Beatriz', 'Vasco', 'Leonor', 'Tiago'], port: 'Lisbon', trade: 'Spice & Chart Merchant', secret: 'Paid port dues with coins struck inside an omitted calendar week.' },
    { id: 'LIN-18', surname: 'MacLeod', given: ['Rory', 'Catriona', 'Ewan', 'Isla', 'Duncan'], port: 'Stornoway', trade: 'Kelp & Wreck Salvor', secret: 'Recovered identical brass latches from three unrelated brigs.' },
    { id: 'LIN-19', surname: 'Szabó', given: ['László', 'Zita', 'István', 'Katalin', 'Béla'], port: 'Rijeka', trade: 'Subsea Seismologist', secret: 'Measured a standing capillary tide inside a dry stone shaft.' },
    { id: 'LIN-20', surname: 'Pellegrini', given: ['Matteo', 'Giulia', 'Rinaldo', 'Agnese', 'Ferdinando'], port: 'Naples', trade: 'Archivist', secret: 'Bound stray errata leaves into volumes whose page count grew overnight.' },
    { id: 'LIN-21', surname: 'Vermeer', given: ['Jan', 'Margriet', 'Dirk', 'Katrien', 'Klaas'], port: 'Leiden', trade: 'Lens Grinder', secret: 'Ground prism windows that expose bleached iron-gall ink without UV.' },
    { id: 'LIN-22', surname: 'Harker', given: ['Samuel', 'Beatrice', 'Julian', 'Edith', 'Walter'], port: 'Newcastle', trade: 'Coal Barge Pilot', secret: 'Heard church bells ringing under 38 fathoms of calm fog.' },
    { id: 'LIN-23', surname: 'Castellano', given: ['Hernán', 'Mencia', 'Rodrigo', 'Teresa', 'Martín'], port: 'Seville', trade: 'Inquisitorial Notary', secret: 'Dated confidential affidavits to October 9, 1582.' },
    { id: 'LIN-24', surname: 'Abernathy', given: ['Gareth', 'Nora', 'Toby', 'Prudence', 'Lyle'], port: 'Bristol', trade: 'Bookbinder', secret: 'Sewed kettle-stitches with copper-wound gut to halt parchment drift.' },
    { id: 'LIN-25', surname: 'Reyes', given: ['Cristóbal', 'Carmen', 'Félix', 'Marisol', 'Arturo'], port: 'Havana', trade: 'Signal-Mast Warden', secret: 'Recorded flag hoists repeating a hull number lost in the North Sea.' },
    { id: 'LIN-26', surname: 'Keller', given: ['Otto', 'Hanna', 'Lukas', 'Martha', 'Franz'], port: 'Hamburg', trade: 'Typefounder', secret: 'Cast damaged lower-case “r” matrices to fingerprint every secret proof.' },
    { id: 'LIN-27', surname: 'Dahl', given: ['Viktor', 'Solveig', 'Arne', 'Maja', 'Ivar'], port: 'Oslo', trade: 'Ice-Chart Drafter', secret: 'Mapped drift corridors that bent eastward only in leap years.' },
    { id: 'LIN-28', surname: 'Marchetti', given: ['Paolo', 'Bianca', 'Sandro', 'Rosa', 'Enrico'], port: 'Ancona', trade: 'Rope-Walk Master', secret: 'Plaited hemp sounding cords using secret knot spacing for ciphers.' },
    { id: 'LIN-29', surname: 'Sato', given: ['Kenji', 'Haruka', 'Ren', 'Aoi', 'Daichi'], port: 'Yokohama', trade: 'Deep-Trench Bathymetrist', secret: 'Detected identical basalt shear echoes in two opposing oceans.' },
    { id: 'LIN-30', surname: 'Boyer', given: ['Henri', 'Colette', 'Étienne', 'Lucille', 'Marcel'], port: 'Brest', trade: 'Lighthouse Optician', secret: 'Noted Fresnel flashes returning an unscheduled blink every tenth minute.' },
    { id: 'LIN-31', surname: 'Dunbar', given: ['Caleb', 'Ruth', 'Nathaniel', 'Phoebe', 'Owen'], port: 'Halifax', trade: 'Tide-Table Printer', secret: 'Left ten blank lines at the start of every October Almanac.' },
    { id: 'LIN-32', surname: 'Novak', given: ['Jindřich', 'Božena', 'Marek', 'Alena', 'Vojtěch'], port: 'Prague', trade: 'Cryptographer', secret: 'Owned a brass Cardan grille matching the Venetian Quarto margins.' },
    { id: 'LIN-33', surname: 'Ibarra', given: ['Esteban', 'Lourdes', 'Javier', 'Sofía', 'Ramón'], port: 'Bilbao', trade: 'Anchor Smith', secret: 'Stamped three unlogged serial runes into iron fluke throats.' },
    { id: 'LIN-34', surname: 'Quinlan', given: ['Declan', 'Maeve', 'Seamus', 'Brigid', 'Padraig'], port: 'Cork', trade: 'Harbor Pilot', secret: 'Refused to weigh anchor between dusk on October 4 and dawn on the 15th.' },
    { id: 'LIN-35', surname: 'Talbot', given: ['Percival', 'Agnes', 'Leonard', 'Miriam', 'Geoffrey'], port: 'Portsmouth', trade: 'Naval Surgeon', secret: 'Examined sailors exhibiting crisp memories of an unprinted week.' },
    { id: 'LIN-36', surname: 'Westergard', given: ['Stellan', 'Bodil', 'Mads', 'Tove', 'Bjarne'], port: 'Aarhus', trade: 'Marine Botanist', secret: 'Pressed glass-walled kelp blades that dry into legible diacritics.' },
    { id: 'LIN-37', surname: 'Zeller', given: ['Konrad', 'Grete', 'Werner', 'Ilse', 'Helmut'], port: 'Lübeck', trade: 'Guild Recorder', secret: 'Copied double-entry ledgers for cargoes neither shipped nor taxed.' },
    { id: 'LIN-38', surname: 'Bassi', given: ['Orazio', 'Tullia', 'Fabio', 'Laura', 'Giulio'], port: 'Ravenna', trade: 'Salt-Pan Warden', secret: 'Harvested cubic brine crystals enclosing flecks of iron-gall paper.' },
    { id: 'LIN-39', surname: 'Houghton', given: ['Clifford', 'Dora', 'Barnaby', 'Grace', 'Lionel'], port: 'Lowestoft', trade: 'Trawler Skipper', secret: 'Hauled up dry oak staves carved with coordinates south of zero.' },
    { id: 'LIN-40', surname: 'Rousseau', given: ['Gaspard', 'Cécile', 'Laurent', 'Hélène', 'Bastien'], port: 'Marseille', trade: 'Insurance Underwriter', secret: 'Kept a red ledger exclusively for ships lost to “calendar drift.”' },
    { id: 'LIN-41', surname: 'Petrov', given: ['Igor', 'Svetlana', 'Yuri', 'Olga', 'Nikolai'], port: 'Murmansk', trade: 'SOSUS / Sonar Technician', secret: 'Cataloged vertical slab reflections on tape reel #0412.' },
    { id: 'LIN-42', surname: 'Galloway', given: ['Archibald', 'Jean', 'Kenneth', 'Margo', 'Stuart'], port: 'Dundee', trade: 'Whaling Log Keeper', secret: 'Recorded the aurora casting printed shadow lines across wet canvas.' },
    { id: 'LIN-43', surname: 'Sorensen', given: ['Leif', 'Kirsten', 'Mikkel', 'Rikke', 'Jørgen'], port: 'Reykjavik', trade: 'Geothermal Surveyor', secret: 'Found sea-salt tide rings inside a sealed basalt fissure inland.' },
    { id: 'LIN-44', surname: 'Cortés', given: ['Ignacio', 'Amparo', 'Braulio', 'Pilar', 'Sebastián'], port: 'Palma', trade: 'Manuscript Restorer', secret: 'Lifted palimpsest layers revealing dates inscribed two centuries ahead.' },
    { id: 'LIN-45', surname: 'Whitaker', given: ['Montague', 'Clara', 'Silas', 'Fanny', 'Aldous'], port: 'London', trade: 'Rare Bookseller', secret: 'Never sold two copies of the Dogger Folio with matching page 114.' },
    { id: 'LIN-46', surname: 'Benítez', given: ['Nicolás', 'Marta', 'Ramiro', 'Celia', 'César'], port: 'Gibraltar', trade: 'Signal Officer', secret: 'Verified Morse bearings from a lighthouse decommissioned in 1871.' },
    { id: 'LIN-47', surname: 'Kallio', given: ['Eero', 'Aino', 'Mikko', 'Sanna', 'Juha'], port: 'Turku', trade: 'Archival Chemist', secret: 'Isolated a parchment lichen that migrates only along footnote numbers.' },
    { id: 'LIN-48', surname: 'Meridian', given: ['Zero', 'Octavia', 'Septimus', 'Undecim', 'Vesper'], port: 'Uncharted', trade: 'Unlisted Witness', secret: 'Signs errata sheets with the glyph Ω whenever a reader nears the truth.' },
  ];

  const LOCATIONS = [
    { id: 'LOC-01', name: 'Dogger Bank Shear Trench', lat: '54°11′N', lon: '02°47′E', depth: '38–64 fathoms', note: 'Submerged glacial chalk escarpment hosting twin vertical basalt monoliths.' },
    { id: 'LOC-02', name: 'Abbey of Santa Clara de la Marea', lat: '36°31′N', lon: '06°18′W', depth: '+14 ft ASL', note: 'Sea-wall convent in Cádiz whose bell-tower clock lacks October 5–14.' },
    { id: 'LOC-03', name: 'Station Borealis-9', lat: '74°08′N', lon: '18°22′E', depth: '290 m ridge', note: 'Cold War acoustic relay platform monitoring North Atlantic trench echoes.' },
    { id: 'LOC-04', name: 'San Polo Press Vault', lat: '45°26′N', lon: '12°19′E', depth: 'Canal level', note: 'Venetian cistern cellar where the 1611 Quarto copperplates were cast.' },
    { id: 'LOC-05', name: 'Whitehall Sub-Basement Room 40-B', lat: '51°30′N', lon: '00°07′W', depth: '−28 ft', note: 'Admiralty cipher-and-redaction archive sealed behind brass flood doors.' },
    { id: 'LOC-06', name: 'Valletta Salt Auction Hall', lat: '35°53′N', lon: '14°30′E', depth: '+32 ft', note: 'Limestone customs vault where salvage lots circulate under coded deeds.' },
    { id: 'LOC-07', name: 'St. Giles Library Annex, Oxford', lat: '51°45′N', lon: '01°15′W', depth: '+210 ft', note: 'Former study of Dr. Halcyon Vane; hearth stones retain ink-ash residue.' },
    { id: 'LOC-08', name: 'Skagen Double-Current Point', lat: '57°44′N', lon: '10°38′E', depth: '12 fathoms', note: 'Where Skagerrak and Kattegat collide in standing slack ribbons.' },
    { id: 'LOC-09', name: 'Jutland Drift Quadrant C-7', lat: '56°52′N', lon: '05°51′E', depth: '29 fathoms', note: 'Wreck scatter site where Thomas Vane’s letter surfaced dry.' },
    { id: 'LOC-10', name: 'Orkney Basalt Sounding Cellar', lat: '58°59′N', lon: '02°57′W', depth: '−6 ft', note: 'Tidal stone well recording pressure spikes prior to North Sea gales.' },
    { id: 'LOC-11', name: 'Hull Trinity Salvage Wharf', lat: '53°44′N', lon: '00°19′W', depth: 'Estuary berth', note: 'Landing quay of the SS Cormorant in October 1894.' },
    { id: 'LOC-12', name: 'Bergen Leper-Chart Annex', lat: '60°23′N', lon: '05°19′E', depth: '+18 ft', note: 'Hanseatic timber loft storing medieval neap-tide tallies.' },
    { id: 'LOC-13', name: 'Trieste Karst Hydro-Station', lat: '45°38′N', lon: '13°46′E', depth: '−110 m cave', note: 'Subterranean sea-connected cavern used to calibrate acoustic cables.' },
    { id: 'LOC-14', name: 'Lisbon Tower of Interrupted Bells', lat: '38°41′N', lon: '09°12′W', depth: '+40 ft', note: 'Stone watchtower damaged in 1755, exposing a lead lining inscribed 1582.' },
    { id: 'LOC-15', name: 'Gibraltar Signal Battery IV', lat: '36°07′N', lon: '05°20′W', depth: '+420 ft', note: 'Semi-abandoned semaphore gallery pointing across the Strait.' },
    { id: 'LOC-16', name: 'Reykjavik Fissure Observatory', lat: '64°08′N', lon: '21°56′W', depth: '−38 m rift', note: 'Rift trench bearing inexplicable North Sea brine marks.' },
    { id: 'LOC-17', name: 'Tromsø Polar Relay Mast', lat: '69°39′N', lon: '18°57′E', depth: '+140 ft', note: 'Shortwave receiver haunted by 11-hour delayed echoes.' },
    { id: 'LOC-18', name: 'Plymouth Victualling Vault 9', lat: '50°22′N', lon: '04°09′W', depth: 'Sea wall', note: 'Storage depot holding unclaimed chronometers from lost brigs.' },
    { id: 'LOC-19', name: 'Leiden Copper-Grille Workshop', lat: '52°09′N', lon: '04°29′E', depth: 'Canal attic', note: 'Printmaker’s loft specializing in perforated brass templates.' },
    { id: 'LOC-20', name: 'Prague Clementinum Watch-Room', lat: '50°05′N', lon: '14°24′E', depth: '+225 m', note: 'Astronomical gallery holding disputed Gregorian reform correspondence.' },
    { id: 'LOC-21', name: 'Rockall Phantom Shelf', lat: '57°35′N', lon: '13°41′W', depth: '92 fathoms', note: 'Granite pinnacle surrounded by unmapped vertical fissures.' },
    { id: 'LOC-22', name: 'Faroe Slack Channel', lat: '61°58′N', lon: '06°47′W', depth: '46 fathoms', note: 'Rapid-reversal tidal strait producing harmonic low hums.' },
    { id: 'LOC-23', name: 'Azores Mid-Ridge Drop', lat: '38°28′N', lon: '28°32′W', depth: '610 fathoms', note: 'Steep basalt terrace echoing Dogger Bank monolith profiles.' },
    { id: 'LOC-24', name: 'Ravenna Sunken Salt-Pan', lat: '44°25′N', lon: '12°12′E', depth: '−3 ft', note: 'Ancient evaporation basin turning up stamped brass discs.' },
    { id: 'LOC-25', name: 'Seville Casa de Indias Cellar', lat: '37°23′N', lon: '05°59′W', depth: '−12 ft', note: 'Archive shelf housing the missing October 1582 decree.' },
    { id: 'LOC-26', name: 'Brest Lantern Works', lat: '48°23′N', lon: '04°29′W', depth: '+55 ft', note: 'Workshop where experimental Fresnel blinds were engraved.' },
    { id: 'LOC-27', name: 'Aberdeen Dry-Dock Trench', lat: '57°08′N', lon: '02°04′W', depth: '−24 ft', note: 'Granite caisson bearing waterline rings dated 1916.' },
    { id: 'LOC-28', name: 'Halifax Almanac Press', lat: '44°38′N', lon: '63°34′W', depth: '+48 ft', note: 'Maritime printer forced to blank ten lines in every autumn issue.' },
    { id: 'LOC-29', name: 'Kronstadt Brass Foundry', lat: '59°59′N', lon: '29°46′E', depth: 'Sea level', note: 'Source of non-magnetic escapement springs built for Arctic soundings.' },
    { id: 'LOC-30', name: 'Naples Subterranean Bindery', lat: '40°51′N', lon: '14°15′E', depth: '−45 ft', note: 'Tuff-rock vault said to house unnumbered errata signatures.' },
    { id: 'LOC-31', name: 'Rotterdam Wreck-Court Hall', lat: '51°55′N', lon: '04°28′E', depth: '+8 ft', note: 'Venue of three identical insurance trials separated by a century.' },
    { id: 'LOC-32', name: 'Cork Dead-Neap Anchorage', lat: '51°50′N', lon: '08°17′W', depth: '14 fathoms', note: 'Sheltered basin where ships wait out October 5 through 14.' },
    { id: 'LOC-33', name: 'Skagerrak Abyssal Gutter', lat: '57°55′N', lon: '09°15′E', depth: '380 fathoms', note: 'Deep trough channeling acoustic waves across the northern shelf.' },
    { id: 'LOC-34', name: 'Stornoway Wreck-Room', lat: '58°12′N', lon: '06°23′W', depth: '+15 ft', note: 'Customs shed filled with lead-soldered chests marked “Unclaimed.”' },
    { id: 'LOC-35', name: 'Turku Parchment Conservatory', lat: '60°27′N', lon: '22°16′E', depth: '+60 ft', note: 'Laboratory studying migrating ink-lichens on medieval rag.' },
    { id: 'LOC-36', name: 'The Tenth-Night Anchorage', lat: '54°11′N', lon: '00°00′E', depth: 'Unmeasured', note: 'Zero-meridian phantom roadstead absent from modern Admiralty charts.' },
  ];

  const ARTIFACTS = [
    { id: 'ART-01', name: 'Marine Chronometer No. 412', serial: 'MC-0412-B', originYear: 1841, maker: 'Morozov / Kronstadt', desc: 'A double-barreled brass marine chronometer ticking on an 11-second pause each midnight.' },
    { id: 'ART-02', name: 'The Split-Basalt Tide Gauge', serial: 'BTG-0001', originYear: 1582, maker: 'Unknown / Subsea', desc: 'Twin sheared black basalt slabs framing a slender mercury capillary tide column.' },
    { id: 'ART-03', name: 'Cardan Grille IV', serial: 'CG-IV-1611', originYear: 1611, maker: 'Bracco / Venice', desc: 'Perforated copper sheet exposing hidden latitudes when aligned with Folio margins.' },
    { id: 'ART-04', name: 'The 1916 Watermark Copperplate', serial: 'WM-1916-D', originYear: 1894, maker: 'Bellini / Genoa', desc: 'Brass wire dandy-roll impression reading “1916” embedded inside 1894 salvage paper.' },
    { id: 'ART-05', name: 'Lead-Soldered Chest #09', serial: 'LC-0009', originYear: 1894, maker: 'Unmarked', desc: 'Watertight tin-lined cedar chest recovered dry from 38 fathoms over the Dogger Bank.' },
    { id: 'ART-06', name: 'Verdigris Ink-Horn of Cádiz', serial: 'VIH-1741', originYear: 1741, maker: 'Sr. Lucía del Mar', desc: 'Oxidized copper ink flask whose lines darken every October 5th.' },
    { id: 'ART-07', name: 'Borealis Magnetic Reel #0412', serial: 'BMR-0412', originYear: 1968, maker: 'Station Borealis-9', desc: 'Quarter-inch magnetic tape carrying low-frequency cadence resembling spoken coordinates.' },
    { id: 'ART-08', name: 'Vane’s Crimson Proof Ledger', serial: 'VPL-1927', originYear: 1927, maker: 'Dr. Halcyon Vane', desc: 'Cloth-bound folio notebook listing 414 drowned hulls omitted from Lloyd’s Register.' },
    { id: 'ART-09', name: 'Vernier Quadrant of Skagen', serial: 'VQS-1740', originYear: 1740, maker: 'Lindholm', desc: 'Flat brass arc divided into eleven-minute anomalous sub-graduations.' },
    { id: 'ART-10', name: 'The Wax-Sealed Tin Cylinder', serial: 'WSC-1741', originYear: 1741, maker: 'Unknown', desc: 'Hermetic cylinder cast ashore at Cádiz containing dry type-proofs in modern serif.' },
    { id: 'ART-11', name: 'October Fourth Protocol Draft', serial: 'OFP-1582', originYear: 1582, maker: 'Meridian Chamber', desc: 'Single vellum leaf torn from the back of the 1582 calendar reform commission.' },
    { id: 'ART-12', name: 'Sounding-Lead Weight “OCT”', serial: 'SLW-0008', originYear: 1889, maker: 'Hull Foundry', desc: 'Tallow-armed 14-pound lead sinker retaining dry rag fibers instead of sand.' },
    { id: 'ART-13', name: 'Room 40-B Rubber Stamp #11', serial: 'R40-11', originYear: 1919, maker: 'Whitehall', desc: 'Censor’s ebony stamp used to bar latitude bearings across Edition C proofs.' },
    { id: 'ART-14', name: 'Thomas Vane’s Oilskin Envelope', serial: 'TVE-1916', originYear: 1916, maker: 'HMS Albatross', desc: 'Unsent letter bearing a postmark dated twenty-one days after the battle of Jutland.' },
    { id: 'ART-15', name: 'Bracco’s Broken “r” Punch', serial: 'BBP-1611', originYear: 1611, maker: 'San Polo Press', desc: 'Steel letter-punch chipped identically to marks appearing in 1894 and 1968 proofs.' },
    { id: 'ART-16', name: 'Silica-Lattice Kelp Herbarium', serial: 'SLK-004', originYear: 1798, maker: 'Westergard', desc: 'Pressed glass-veined frond whose branch intersections encode a binary tide table.' },
    { id: 'ART-17', name: 'Capillary Barometer Slab II', serial: 'CBS-002', originYear: 1877, maker: 'Szabó', desc: 'Paired slate monolith plates measuring atmospheric pressure drops before silent days.' },
    { id: 'ART-18', name: 'Valletta Lot-Tag #412', serial: 'VLT-0412', originYear: 1842, maker: 'Fontana', desc: 'Ivory auction tag reissued seven times without erasing earlier pencil bids.' },
    { id: 'ART-19', name: 'Copper-Bound Kettle-Stitch Cord', serial: 'CBC-019', originYear: 1812, maker: 'Abernathy', desc: 'Archival sewing thread preventing adjacent folio leaves from swapping stacks.' },
    { id: 'ART-20', name: 'Leiden Dichroic Reading Prism', serial: 'LDP-1664', originYear: 1664, maker: 'Vermeer', desc: 'Beveled crown-glass wedge revealing erased iron-gall marginalia under lamp light.' },
    { id: 'ART-21', name: 'Knotted Sounding Cord No. 7', serial: 'KSC-007', originYear: 1722, maker: 'Marchetti', desc: 'Fifty-fathom hemp line spaced with irregular whippings encoding a Vigenère key.' },
    { id: 'ART-22', name: 'Admiralty Registry Stub Box 11', serial: 'ARS-011', originYear: 1918, maker: 'Room 40-B', desc: 'Empty cedar box labeled “Vessels De-listed by Date Excision.”' },
    { id: 'ART-23', name: 'Tidal Cellar Bronze Marker', serial: 'TCM-003', originYear: 1705, maker: 'Haldane', desc: 'Bolt sunk 40 feet above sea level engraved with the waterline of October 11.' },
    { id: 'ART-24', name: 'Cipher Wheel of Cartagena', serial: 'CWC-1603', originYear: 1603, maker: 'Alvarez', desc: 'Flat sliding ivory strip used for seven-letter diplomatic dispatch shifts.' },
    { id: 'ART-25', name: 'Charred Galley Leaf p. 114', serial: 'CGL-114', originYear: 1927, maker: 'Oxford Press', desc: 'Half-burned proof contradicting Edition A on the fate of the SS Cormorant.' },
    { id: 'ART-26', name: 'Harbor Semaphore Codebook', serial: 'HSC-1860', originYear: 1860, maker: 'Gibraltar IV', desc: 'Leather-bound signal manual adding three extra flags used only in fog.' },
    { id: 'ART-27', name: 'Acoustic Strip-Chart Roll 9-F', serial: 'ASC-009F', originYear: 1967, maker: 'Borealis-9', desc: 'Ink-pen oscillograph tracing two parallel slab reflections over Dogger Bank.' },
    { id: 'ART-28', name: 'Lichen Culture Slide #22', serial: 'LCS-022', originYear: 1974, maker: 'Kallio', desc: 'Glass slide holding living yellow parchment lichen arranged along numerals.' },
    { id: 'ART-29', name: 'Unmarked Lead-Seal Matrix', serial: 'LSM-000', originYear: 1582, maker: 'Unknown', desc: 'Carved iron die stamping an open vertical slit flanked by twin bars.' },
    { id: 'ART-30', name: 'Red Ledger of Lost Dates', serial: 'RLL-1804', originYear: 1804, maker: 'Rousseau', desc: 'Maritime insurance volume settling claims for ten days that never dawned.' },
    { id: 'ART-31', name: 'Almanac Galley “Oct. 1–15”', serial: 'AGL-1833', originYear: 1833, maker: 'Dunbar', desc: 'Typeset wooden chase containing blank lead spacers across ten days.' },
    { id: 'ART-32', name: 'The Omega Colophon Stamp', serial: 'OCS-999', originYear: 2047, maker: 'Archivist Ω', desc: 'Hand-carved pearwood stamp that imprints differently depending on the reader’s depth.' },
  ];

  const VESSEL_PREFIXES = ['SS', 'HMS', 'Brig', 'Barque', 'Schooner', 'R/V', 'Sloop', 'Cutter'];
  const VESSEL_NAMES = [
    'Cormorant', 'Albatross', 'Mercator', 'Borealis', 'Octobris', 'Low Slack', 'Halcyon', 'Meridian',
    'Verdigris', 'Santa Clara', 'Saltmark', 'Palimpsest', 'Skagen Star', 'North Shear', 'Leadline', 'Bell-Rock',
    'Iron Gall', 'Dry Press', 'Tenth Tide', 'Dogger Queen', 'Sable Gull', 'Vernier', 'Cádiz Rose', 'Whitehall',
    'Neap Drift', 'Basalt Spire', 'Chronos Wake', 'San Polo', 'Errata', 'Night Fathom', 'Ochre Lantern', 'St. Giles',
    'Vespera', 'Kattegat', 'Rockall Light', 'Faroe Mist', 'Orkney Vane', 'Clementina', 'Valletta', 'Leiden Ark',
    'Tromsø Relay', 'Seville Coin', 'Genoa Rag', 'Capillary', 'Fathomless', 'Hanseatic', 'Karst Echo', 'Siren Cut',
    'Monolith', 'Red Ledger', 'Brass Hook', 'Cold Reel', 'Lisbon Bell', 'Jutland Ash', 'Sea-Lichen', 'Omega Wing',
    'Abyssal', 'Silent Quay', 'Cardan', 'Brest Prism', 'Cork Haven', 'Murmansk IV', 'Turku Glass', 'Zero Line',
  ];

  const VESSELS = VESSEL_NAMES.map((name, i) => {
    const rng = prng.createRNG(`vessel:${i}:${name}`);
    const built = rng.int(1540, 1966);
    const lost = built + rng.int(4, 48);
    const prefix = built < 1850
      ? rng.pick(['Brig', 'Barque', 'Schooner', 'Sloop', 'Cutter'])
      : rng.pick(['SS', 'HMS', 'R/V', 'Cutter', 'Schooner']);
    const lineage = LINEAGES[i % LINEAGES.length];
    const port = LOCATIONS[i % LOCATIONS.length];
    return {
      id: `VES-${String(i + 1).padStart(2, '0')}`,
      name: `${prefix} ${name}`,
      built,
      lostYear: lost > 1995 ? null : lost,
      tonnage: rng.int(95, 4200),
      captainLineageId: lineage.id,
      captainSurname: lineage.surname,
      homePort: lineage.port,
      lastLocationId: port.id,
      lastLocationName: port.name,
    };
  });

  // Ensure exact canonical vessels used by the Core Narrative
  VESSELS[0] = {
    id: 'VES-01',
    name: 'SS Cormorant',
    built: 1879,
    lostYear: 1898,
    tonnage: 642,
    captainLineageId: 'LIN-01',
    captainSurname: 'Solvig',
    homePort: 'Hull',
    lastLocationId: 'LOC-01',
    lastLocationName: 'Dogger Bank Shear Trench',
  };
  VESSELS[1] = {
    id: 'VES-02',
    name: 'HMS Albatross',
    built: 1906,
    lostYear: 1916,
    tonnage: 1840,
    captainLineageId: 'LIN-02',
    captainSurname: 'Vane',
    homePort: 'Portsmouth',
    lastLocationId: 'LOC-09',
    lastLocationName: 'Jutland Drift Quadrant C-7',
  };
  VESSELS[3] = {
    id: 'VES-04',
    name: 'R/V Borealis',
    built: 1959,
    lostYear: null,
    tonnage: 1120,
    captainLineageId: 'LIN-03',
    captainSurname: 'Kovács',
    homePort: 'Tromsø',
    lastLocationId: 'LOC-03',
    lastLocationName: 'Station Borealis-9',
  };

  function resolveEntity(type, id) {
    if (!id) return null;
    if (type === 'order') return ORDERS.find((x) => x.id === id) || null;
    if (type === 'lineage' || type === 'person') return LINEAGES.find((x) => x.id === id) || null;
    if (type === 'location') return LOCATIONS.find((x) => x.id === id) || null;
    if (type === 'artifact') return ARTIFACTS.find((x) => x.id === id) || null;
    if (type === 'vessel') return VESSELS.find((x) => x.id === id) || null;
    return null;
  }

  function entityToCoord(entityType, entityId, year, depth, edition) {
    const cleanYear = Math.min(prng.MAX_YEAR, Math.max(prng.MIN_YEAR, Math.floor(year || 1894)));
    const rng = prng.createRNG(`entity-coord:${entityType}:${entityId}:${cleanYear}`);
    const book = rng.pick(prng.ROMAN_BOOKS);
    // Encode entity type tag in top nibble? No, better: store deterministic mapping via stack hash
    const stack = rng.hex(6);
    return prng.formatCoord({
      book,
      year: cleanYear,
      stack,
      edition: edition || 'A',
      depth: Math.max(0, depth || 1),
    });
  }

  // Deterministic registry binding hints for linked entity navigation
  const _entityCoordBindings = new Map();

  function bindCoordToEntity(coordStr, entityType, entityId) {
    const p = prng.parseCoord(coordStr);
    if (!p) return;
    _entityCoordBindings.set(`${p.book}.${p.year}.${p.stack}`, { entityType, entityId });
  }

  function getContextForCoord(parsedCoord, hint) {
    const p = typeof parsedCoord === 'string' ? prng.parseCoord(parsedCoord) : parsedCoord;
    if (!p) return null;
    const stackKey = `${p.book}.${p.year}.${p.stack}`;
    const binding = hint || _entityCoordBindings.get(stackKey) || null;
    const rng = prng.createRNG(`ctx:${stackKey}`);

    const bookMeta = BOOKS.find((b) => b.id === p.book) || BOOKS[0];
    const editionMeta = EDITIONS[p.edition] || EDITIONS.A;

    // Pick baseline entities deterministically from stack coordinate
    let location = LOCATIONS[rng.int(0, LOCATIONS.length - 1)];
    let vessel = VESSELS[rng.int(0, VESSELS.length - 1)];
    let primaryLineage = LINEAGES[rng.int(0, LINEAGES.length - 1)];
    let witnessLineage = LINEAGES[rng.int(0, LINEAGES.length - 1)];
    if (witnessLineage.id === primaryLineage.id) {
      witnessLineage = LINEAGES[(LINEAGES.indexOf(primaryLineage) + 7) % LINEAGES.length];
    }
    let artifact = ARTIFACTS[rng.int(0, ARTIFACTS.length - 1)];
    let order = ORDERS[rng.int(0, ORDERS.length - 1)];

    // Override with causally bound entity if this coordinate was descended via an entity footnote
    if (binding) {
      const found = resolveEntity(binding.entityType, binding.entityId);
      if (found) {
        if (binding.entityType === 'location') location = found;
        if (binding.entityType === 'vessel') {
          vessel = found;
          const lin = resolveEntity('lineage', found.captainLineageId);
          if (lin) primaryLineage = lin;
          const loc = resolveEntity('location', found.lastLocationId);
          if (loc) location = loc;
        }
        if (binding.entityType === 'artifact') artifact = found;
        if (binding.entityType === 'order') order = found;
        if (binding.entityType === 'lineage' || binding.entityType === 'person') primaryLineage = found;
      }
    }

    const primaryPersonName = `${rng.pick(primaryLineage.given)} ${primaryLineage.surname}`;
    const witnessPersonName = `${rng.pick(witnessLineage.given)} ${witnessLineage.surname}`;
    const month = rng.pick(['January', 'March', 'April', 'July', 'September', 'October', 'October', 'October', 'November', 'December']);
    const day = month === 'October' ? rng.pick([4, 5, 7, 8, 9, 10, 11, 13, 14, 15]) : rng.int(1, 28);
    const isExcisedDay = month === 'October' && day >= 5 && day <= 14;

    const genres = [
      'watch_log', 'court_martial', 'intercepted_cipher', 'epistolary',
      'monastic_gloss', 'naturalist_plate', 'horological_report', 'auction_inventory',
      'sonar_transcript', 'clinical_dossier', 'calendar_decree', 'meta_errata',
    ];
    // Era-aware weighting while keeping all 12 genres reachable across the full space
    let genre = genres[rng.int(0, genres.length - 1)];
    if (p.year >= 1955 && rng.chance(0.28)) genre = 'sonar_transcript';
    else if (p.year <= 1650 && rng.chance(0.28)) genre = rng.pick(['monastic_gloss', 'calendar_decree']);
    else if (p.year >= 1900 && rng.chance(0.18)) genre = 'intercepted_cipher';

    const relatedCoords = [
      {
        label: `${vessel.name} (${vessel.built})`,
        entityType: 'vessel',
        entityId: vessel.id,
        year: Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, vessel.lostYear || p.year - rng.int(3, 27))),
        gloss: `Admiralty & salvage trail for ${vessel.name}, ${vessel.tonnage} tons, home port ${vessel.homePort}.`,
      },
      {
        label: artifact.name,
        entityType: 'artifact',
        entityId: artifact.id,
        year: Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, artifact.originYear)),
        gloss: `Serial ${artifact.serial} (${artifact.maker}): ${artifact.desc}`,
      },
      {
        label: `The ${primaryLineage.surname} Lineage`,
        entityType: 'lineage',
        entityId: primaryLineage.id,
        year: Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, p.year - rng.int(12, 65))),
        gloss: `${primaryLineage.trade}s of ${primaryLineage.port}. ${primaryLineage.secret}`,
      },
      {
        label: location.name,
        entityType: 'location',
        entityId: location.id,
        year: Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, p.year + rng.int(-40, 22))),
        gloss: `${location.lat}, ${location.lon} (${location.depth}) — ${location.note}`,
      },
      {
        label: order.name,
        entityType: 'order',
        entityId: order.id,
        year: Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, Math.max(order.founded, p.year - 19))),
        gloss: `Founded ${order.founded}, ${order.seat}. Mandate: ${order.creed}`,
      },
      {
        label: `${witnessLineage.surname} Counter-Deposition`,
        entityType: 'lineage',
        entityId: witnessLineage.id,
        year: Math.max(prng.MIN_YEAR, Math.min(prng.MAX_YEAR, p.year + rng.int(1, 34))),
        gloss: `Contradictory witness entry filed by the ${witnessLineage.surname} house of ${witnessLineage.port}.`,
      },
    ].map((rel, idx) => {
      const target = entityToCoord(rel.entityType, rel.entityId, rel.year, p.depth + 1, prng.EDITION_CODES[(prng.EDITION_CODES.indexOf(p.edition) + idx + 1) % 7]);
      bindCoordToEntity(target, rel.entityType, rel.entityId);
      return Object.assign({}, rel, { targetCoord: target });
    });

    return {
      parsed: p,
      bookMeta,
      editionMeta,
      location,
      vessel,
      primaryLineage,
      witnessLineage,
      primaryPersonName,
      witnessPersonName,
      artifact,
      order,
      month,
      day,
      isExcisedDay,
      genre,
      relatedCoords,
    };
  }

  const exportsObj = {
    BOOKS,
    EDITIONS,
    COMMENTATORS,
    ORDERS,
    LINEAGES,
    LOCATIONS,
    ARTIFACTS,
    VESSELS,
    resolveEntity,
    entityToCoord,
    bindCoordToEntity,
    getContextForCoord,
  };

  Object.assign(CODEX, exportsObj);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
