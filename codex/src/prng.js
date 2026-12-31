(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});

  const FNV_OFFSET = 0xcbf29ce484222325n;
  const FNV_PRIME = 0x100000001b3n;
  const MASK64 = 0xffffffffffffffffn;

  function fnv1a64(input) {
    const str = String(input == null ? '' : input);
    let hash = FNV_OFFSET;
    for (let i = 0; i < str.length; i++) {
      let code = str.charCodeAt(i);
      if (code < 0x80) {
        hash ^= BigInt(code);
        hash = (hash * FNV_PRIME) & MASK64;
      } else {
        const hi = BigInt((code >> 8) & 0xff);
        const lo = BigInt(code & 0xff);
        hash ^= hi;
        hash = (hash * FNV_PRIME) & MASK64;
        hash ^= lo;
        hash = (hash * FNV_PRIME) & MASK64;
      }
    }
    return hash;
  }

  function splitmix64(state) {
    let s = (typeof state === 'bigint' ? state : BigInt(state)) & MASK64;
    s = (s + 0x9e3779b97f4a7c15n) & MASK64;
    let z = s;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64;
    z = z ^ (z >> 31n);
    return { state: s, value: z & MASK64 };
  }

  function createRNG(seedInput) {
    let state = typeof seedInput === 'bigint' ? seedInput & MASK64 : fnv1a64(seedInput);

    function nextUint64() {
      const res = splitmix64(state);
      state = res.state;
      return res.value;
    }

    function next() {
      // 53 bits of precision in [0, 1)
      return Number(nextUint64() >> 11n) / 9007199254740992;
    }

    function int(min, max) {
      const lo = Math.ceil(Math.min(min, max));
      const hi = Math.floor(Math.max(min, max));
      if (lo === hi) return lo;
      const span = BigInt(hi - lo + 1);
      return lo + Number(nextUint64() % span);
    }

    function pick(arr) {
      if (!arr || arr.length === 0) return undefined;
      return arr[int(0, arr.length - 1)];
    }

    function shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    }

    function chance(p) {
      return next() < p;
    }

    function hex(len) {
      const chars = '0123456789ABCDEF';
      let out = '';
      for (let i = 0; i < (len || 6); i++) {
        out += chars[int(0, 15)];
      }
      return out;
    }

    return { nextUint64, next, int, pick, shuffle, chance, hex };
  }

  const ROMAN_BOOKS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const EDITION_CODES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  const MIN_YEAR = 1089;
  const MAX_YEAR = 2047;
  const YEAR_SPAN = MAX_YEAR - MIN_YEAR + 1; // 959
  const STACK_MOD = 0x1000000; // 16,777,216 (000000..FFFFFF)

  const DEPTH0_FOLIOS = 12 * YEAR_SPAN * STACK_MOD * EDITION_CODES.length; // 1,351,505,412,096
  const AVG_WORDS_PER_FOLIO = 620;
  const DEPTH0_TOTAL_WORDS = BigInt(DEPTH0_FOLIOS) * BigInt(AVG_WORDS_PER_FOLIO);
  const WORDS_PER_MINUTE = 250;
  // 4 hours/day reading for 80 years = 4 * 60 * 365 * 80 * 250 = 1,752,000,000 words
  const LIFETIME_WORDS = 1752000000;
  // Continuous 24/7 reading for 80 years = 24 * 60 * 365 * 80 * 250 = 10,512,000,000 words
  const CONTINUOUS_LIFETIME_WORDS = 10512000000;

  const CORE_COORDS = new Set([
    '0.1894.000000.A.0',
    'I.1894.000001.A.0',
    'I.1894.000002.A.0',
    'I.1894.000003.A.0',
    'II.1741.000001.A.0',
    'II.1741.000002.A.0',
    'II.1741.000003.A.0',
    'III.1927.000001.A.0',
    'III.1927.000002.A.0',
    'III.1927.000003.A.0',
    'IV.1968.000001.A.0',
    'IV.1968.000002.A.0',
    'IV.1968.000003.A.0',
    'V.1582.000001.A.0',
    'V.1842.000002.A.0',
    'V.1974.000003.A.0',
    'VI.1999.000001.A.0',
    'VI.2016.000002.A.0',
    'VI.2047.000003.A.0',
    'VII.1894.000001.A.0',
  ]);

  const SEALED_COORDS = new Set([
    'S.0000.DAY05.G.0',
    'S.0000.DAY08.G.0',
    'S.0000.DAY11.G.0',
    'S.0000.DAY13.G.0',
    'S.0000.DAY15.G.0',
  ]);

  function normalizeBaseCoord(coordStr) {
    const p = parseCoord(coordStr);
    if (!p) return null;
    if (p.kind === 'core') {
      return `${p.book}.${p.year}.${p.stack}.A.0`;
    }
    if (p.kind === 'sealed') {
      return `S.0000.${p.stack}.G.0`;
    }
    return formatCoord({
      book: p.book,
      year: p.year,
      stack: p.stack,
      edition: p.edition,
      depth: p.depth,
    });
  }

  function isCoreCoord(coordStr) {
    const p = parseCoord(coordStr);
    if (!p) return false;
    return CORE_COORDS.has(`${p.book}.${p.year}.${p.stack}.A.0`);
  }

  function isSealedCoord(coordStr) {
    const p = parseCoord(coordStr);
    if (!p) return false;
    return SEALED_COORDS.has(`S.0000.${p.stack}.G.0`) && p.book === 'S';
  }

  function padHex6(val) {
    const num = Math.abs(Math.floor(Number(val) || 0)) % STACK_MOD;
    return num.toString(16).toUpperCase().padStart(6, '0');
  }

  function parseCoord(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const clean = raw.trim().toUpperCase().replace(/\s+/g, '');
    const parts = clean.split('.');
    if (parts.length < 3 || parts.length > 5) return null;

    let book = parts[0];
    let yearStr = parts[1];
    let stack = parts[2];
    let edition = parts[3] || 'A';
    let depthStr = parts[4] || '0';

    if (book === 'S' && /^DAY(05|08|11|13|15)$/.test(stack)) {
      const ed = EDITION_CODES.includes(edition) ? edition : 'G';
      const d = Math.max(0, parseInt(depthStr, 10) || 0);
      return {
        raw: clean,
        kind: 'sealed',
        book: 'S',
        bookIndex: -1,
        year: 0,
        stack,
        stackNum: parseInt(stack.slice(3), 10),
        edition: ed,
        depth: d,
        canonical: `S.0000.${stack}.${ed}.${d}`,
        baseKey: `S.0000.${stack}.G.0`,
      };
    }

    if (book === '0') {
      const year = parseInt(yearStr, 10);
      if (isNaN(year) || stack !== '000000') return null;
      const ed = EDITION_CODES.includes(edition) ? edition : 'A';
      const d = Math.max(0, parseInt(depthStr, 10) || 0);
      return {
        raw: clean,
        kind: 'core',
        book: '0',
        bookIndex: 0,
        year: 1894,
        stack: '000000',
        stackNum: 0,
        edition: ed,
        depth: d,
        canonical: `0.1894.000000.${ed}.${d}`,
        baseKey: '0.1894.000000.A.0',
      };
    }

    const bookIdx = ROMAN_BOOKS.indexOf(book);
    if (bookIdx === -1) return null;

    let year = parseInt(yearStr, 10);
    if (isNaN(year)) return null;
    if (year < MIN_YEAR) year = MIN_YEAR;
    if (year > MAX_YEAR) year = MAX_YEAR;

    if (!/^[0-9A-F]{1,6}$/.test(stack)) return null;
    stack = stack.padStart(6, '0');
    const stackNum = parseInt(stack, 16);

    const ed = EDITION_CODES.includes(edition) ? edition : 'A';
    const d = Math.max(0, parseInt(depthStr, 10) || 0);
    const coreKey = `${book}.${year}.${stack}.A.0`;
    const isCore = CORE_COORDS.has(coreKey);

    return {
      raw: clean,
      kind: isCore ? 'core' : 'deep',
      book,
      bookIndex: bookIdx + 1,
      year,
      stack,
      stackNum,
      edition: ed,
      depth: d,
      canonical: `${book}.${year}.${stack}.${ed}.${d}`,
      baseKey: `${book}.${year}.${stack}.${isCore ? 'A' : ed}.${isCore ? 0 : d}`,
    };
  }

  function formatCoord(obj) {
    if (!obj) return '0.1894.000000.A.0';
    if (obj.book === 'S') {
      return `S.0000.${obj.stack || 'DAY05'}.${obj.edition || 'G'}.${Math.max(0, obj.depth || 0)}`;
    }
    if (obj.book === '0') {
      return `0.1894.000000.${obj.edition || 'A'}.${Math.max(0, obj.depth || 0)}`;
    }
    const book = ROMAN_BOOKS.includes(obj.book) ? obj.book : ROMAN_BOOKS[Math.abs(obj.bookIndex || 0) % 12];
    const year = Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.floor(obj.year || 1894)));
    const stack = typeof obj.stack === 'string' && /^[0-9A-Fa-f]{1,6}$/.test(obj.stack)
      ? obj.stack.toUpperCase().padStart(6, '0')
      : padHex6(obj.stackNum != null ? obj.stackNum : obj.stack);
    const edition = EDITION_CODES.includes(obj.edition) ? obj.edition : 'A';
    const depth = Math.max(0, Math.floor(obj.depth || 0));
    return `${book}.${year}.${stack}.${edition}.${depth}`;
  }

  function randomDeepCoord(seedInput) {
    const rng = createRNG(seedInput || `rand:${Date.now()}:${Math.random()}`);
    return formatCoord({
      book: rng.pick(ROMAN_BOOKS),
      year: rng.int(MIN_YEAR, MAX_YEAR),
      stack: rng.hex(6),
      edition: rng.pick(EDITION_CODES),
      depth: rng.int(0, 3),
    });
  }

  function estimateLifetimeStats(wordsRead) {
    const remainingWords = DEPTH0_TOTAL_WORDS - BigInt(Math.max(0, Math.floor(wordsRead || 0)));
    const years4h = Number(remainingWords) / (LIFETIME_WORDS / 80);
    const lifetimes4h = Number(remainingWords) / LIFETIME_WORDS;
    const years24h = Number(remainingWords) / (CONTINUOUS_LIFETIME_WORDS / 80);
    const pct = (Math.max(0, Number(wordsRead || 0)) / Number(DEPTH0_TOTAL_WORDS)) * 100;
    return {
      depth0Folios: DEPTH0_FOLIOS,
      avgWordsPerFolio: AVG_WORDS_PER_FOLIO,
      totalWords: DEPTH0_TOTAL_WORDS.toString(),
      percentRead: pct,
      percentFormatted: pct === 0 ? '0.000000000000%' : pct.toExponential(3) + '%',
      yearsRemainingContinuous: years24h,
      yearsRemainingDaily4h: years4h,
      lifetimesRemainingDaily4h: lifetimes4h,
    };
  }

  const exportsObj = {
    fnv1a64,
    splitmix64,
    createRNG,
    ROMAN_BOOKS,
    EDITION_CODES,
    MIN_YEAR,
    MAX_YEAR,
    YEAR_SPAN,
    STACK_MOD,
    DEPTH0_FOLIOS,
    AVG_WORDS_PER_FOLIO,
    DEPTH0_TOTAL_WORDS,
    WORDS_PER_MINUTE,
    LIFETIME_WORDS,
    CONTINUOUS_LIFETIME_WORDS,
    CORE_COORDS,
    SEALED_COORDS,
    parseCoord,
    formatCoord,
    normalizeBaseCoord,
    isCoreCoord,
    isSealedCoord,
    padHex6,
    randomDeepCoord,
    estimateLifetimeStats,
  };

  Object.assign(CODEX, exportsObj);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
