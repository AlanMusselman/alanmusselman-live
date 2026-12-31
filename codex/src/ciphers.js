(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});

  const MASTER_KEYS = [
    {
      key: 'MERIDIAN',
      sealedCoord: 'S.0000.DAY05.G.0',
      sealedTitle: 'October 5 — The First Excised Dawn',
      sourceCoord: 'I.1894.000003.A.0',
      sourceLabel: 'Vol. I, Ch. 3 — The Soundings That Spelled a Word',
      hints: [
        'Inspect the eight-line sounding-lead bathymetric table in Vol. I, Ch. 3.',
        'Read the very first letter of each sounding line from top to bottom.',
        'The eight initials form the name of the secret Chamber that governs the lost line of longitude.',
      ],
    },
    {
      key: 'OCTOBRIS',
      sealedCoord: 'S.0000.DAY08.G.0',
      sealedTitle: 'October 8 — Sister Lucía’s True Century',
      sourceCoord: 'II.1741.000002.A.0',
      sourceLabel: 'Vol. II, Ch. 2 — The Wax-Sealed Cylinder on the Strand',
      hints: [
        'Open Vol. II, Ch. 2 and toggle Palimpsest Diff comparing Edition A (Dogger Folio) with Edition B (Venetian Quarto).',
        'Notice the eight altered rubricated words introduced in Edition B’s margin clause.',
        'Take the initial letter of each substituted word in order; it is the Latin genitive of the excised month.',
      ],
    },
    {
      key: 'SALTMARK',
      sealedCoord: 'S.0000.DAY11.G.0',
      sealedTitle: 'October 11 — Thomas Vane’s Unsent Testament',
      sourceCoord: 'III.1927.000003.A.0',
      sourceLabel: 'Vol. III, Ch. 3 — Court-Martial of the HMS Albatross',
      hints: [
        'Find the intercepted eight-letter Admiralty telegram token in Vol. III, Ch. 3: ZHSATHYR.',
        'Thomas Vane’s Jutland note mentions a shift of seven letters forward along the alphabet.',
        'Enter ZHSATHYR into the Caesar Scratchpad and shift it by -7.',
      ],
    },
    {
      key: 'ABYSSAL',
      sealedCoord: 'S.0000.DAY13.G.0',
      sealedTitle: 'October 13 — What Sleeps Between the Basalt Slabs',
      sourceCoord: 'IV.1968.000002.A.0',
      sourceLabel: 'Vol. IV, Ch. 2 — The Twin Slabs at 54°11′N',
      hints: [
        'Examine Kovács’s seven-station hydrophone bearing log in Vol. IV, Ch. 2.',
        'Look at the bracketed call-letter tag at the end of each station line.',
        'Read the seven tagged letters in descending depth order.',
      ],
    },
    {
      key: 'PALIMPSEST',
      sealedCoord: 'S.0000.DAY15.G.0',
      sealedTitle: 'October 15 — The Reader’s Own Colophon',
      sourceCoord: 'VI.2016.000002.A.0',
      sourceLabel: 'Vol. VI, Ch. 2 — The Palimpsest Proof',
      hints: [
        'Switch Vol. VI, Ch. 2 to Edition G (Uncounted Mirror Edition) or compare A against G in Palimpsest Diff.',
        'Archivist Ω records ten numbered bracketed glyphs in the restored proof block.',
        'Join those ten letters: the classical term for a manuscript overwritten while its first text lingers beneath.',
      ],
    },
  ];

  const KEY_SET = new Set(MASTER_KEYS.map((k) => k.key));

  function caesarShift(text, shift) {
    const s = ((Math.floor(Number(shift) || 0) % 26) + 26) % 26;
    const str = String(text == null ? '' : text);
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 65 && code <= 90) {
        out += String.fromCharCode(((code - 65 + s) % 26) + 65);
      } else if (code >= 97 && code <= 122) {
        out += String.fromCharCode(((code - 97 + s) % 26) + 97);
      } else {
        out += str[i];
      }
    }
    return out;
  }

  function vigenereDecode(text, key, encode) {
    const cleanKey = String(key || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!cleanKey) return String(text || '');
    const str = String(text == null ? '' : text);
    let out = '';
    let kIdx = 0;
    const dir = encode ? 1 : -1;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 65 && code <= 90) {
        const shift = cleanKey.charCodeAt(kIdx % cleanKey.length) - 65;
        out += String.fromCharCode((((code - 65) + dir * shift + 26) % 26) + 65);
        kIdx++;
      } else if (code >= 97 && code <= 122) {
        const shift = cleanKey.charCodeAt(kIdx % cleanKey.length) - 65;
        out += String.fromCharCode((((code - 97) + dir * shift + 26) % 26) + 97);
        kIdx++;
      } else {
        out += str[i];
      }
    }
    return out;
  }

  function normalizeKey(input) {
    return String(input || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  }

  function checkMasterKey(input) {
    const norm = normalizeKey(input);
    const meta = MASTER_KEYS.find((k) => k.key === norm);
    return meta || null;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderRedactions(text, unlockedKeys, options) {
    const opts = options || {};
    const unlocked = unlockedKeys instanceof Set
      ? unlockedKeys
      : new Set(Array.isArray(unlockedKeys) ? unlockedKeys.map(normalizeKey) : []);
    const mode = opts.mode || 'html'; // 'html' | 'markdown' | 'plain'
    const str = String(text == null ? '' : text);

    return str.replace(/\[\[REDACT:([A-Z0-9_]+)\|([\s\S]*?)\]\]/g, (match, rawKey, secret) => {
      const key = normalizeKey(rawKey);
      const isUnlocked = unlocked.has(key);
      if (mode === 'markdown') {
        if (isUnlocked) return `**[DECLASSIFIED — ${key}: ${secret}]**`;
        const barLen = Math.max(8, Math.min(28, Math.ceil(secret.length * 0.7)));
        return `\`${'█'.repeat(barLen)} [SEALED: ${key}]\``;
      }
      if (mode === 'plain') {
        return isUnlocked ? secret : '[REDACTED]';
      }
      if (isUnlocked) {
        return `<span class="redact-revealed" data-key="${escapeHTML(key)}" title="Unsealed by key ${escapeHTML(key)}">${escapeHTML(secret)}</span>`;
      }
      const bar = '█'.repeat(Math.max(6, Math.min(24, Math.ceil(secret.length * 0.6))));
      return `<button type="button" class="redact-bar" data-key="${escapeHTML(key)}" title="Redacted passage — enter key in the Archive Keyhole to reveal" aria-label="Redacted passage">${bar}</button>`;
    });
  }

  function stripRedactionMarkup(text) {
    return String(text || '').replace(/\[\[REDACT:([A-Z0-9_]+)\|([\s\S]*?)\]\]/g, '$2');
  }

  function extractRedactionKeys(text) {
    const found = new Set();
    const re = /\[\[REDACT:([A-Z0-9_]+)\|[\s\S]*?\]\]/g;
    let m;
    while ((m = re.exec(String(text || ''))) !== null) {
      found.add(normalizeKey(m[1]));
    }
    return Array.from(found);
  }

  const exportsObj = {
    MASTER_KEYS,
    KEY_SET,
    caesarShift,
    vigenereDecode,
    normalizeKey,
    checkMasterKey,
    renderRedactions,
    stripRedactionMarkup,
    extractRedactionKeys,
    escapeHTML,
  };

  Object.assign(CODEX, exportsObj);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
