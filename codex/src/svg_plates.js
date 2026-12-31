(function (global) {
  'use strict';

  const CODEX = (global.CODEX = global.CODEX || {});
  const prng = CODEX.createRNG ? CODEX : (typeof require === 'function' ? require('./prng.js') : null);

  function f(n) {
    const v = Number(n);
    return Number.isFinite(v) ? v.toFixed(1) : '0.0';
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function gearPath(cx, cy, outerR, innerR, teeth) {
    const steps = teeth * 2;
    let d = '';
    for (let i = 0; i < steps; i++) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 0.35) / steps) * Math.PI * 2;
      const a2 = ((i + 0.5) / steps) * Math.PI * 2;
      const a3 = ((i + 0.85) / steps) * Math.PI * 2;
      const rA = innerR;
      const rB = outerR;
      const p0x = cx + Math.cos(a0) * rA;
      const p0y = cy + Math.sin(a0) * rA;
      const p1x = cx + Math.cos(a1) * rB;
      const p1y = cy + Math.sin(a1) * rB;
      const p2x = cx + Math.cos(a2) * rB;
      const p2y = cy + Math.sin(a2) * rB;
      const p3x = cx + Math.cos(a3) * rA;
      const p3y = cy + Math.sin(a3) * rA;
      d += (i === 0 ? `M ${f(p0x)} ${f(p0y)}` : ` L ${f(p0x)} ${f(p0y)}`);
      d += ` L ${f(p1x)} ${f(p1y)} L ${f(p2x)} ${f(p2y)} L ${f(p3x)} ${f(p3y)}`;
    }
    return d + ' Z';
  }

  function plateFrame(inner, title, plateCode) {
    return `<svg class="archival-plate-svg" viewBox="0 0 640 260" width="640" height="260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title || 'Archival Plate')}">
  <rect x="4" y="4" width="632" height="252" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/>
  <rect x="10" y="10" width="620" height="240" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-width="0.7"/>
  ${inner}
  <text x="20" y="26" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.4" fill="currentColor" fill-opacity="0.68">${esc(plateCode || 'TAB. I')}</text>
  <text x="620" y="26" text-anchor="end" font-family="Georgia, serif" font-size="9.5" font-style="italic" fill="currentColor" fill-opacity="0.68">${esc(title || '')}</text>
</svg>`;
  }

  function renderNauticalChart(rng, meta) {
    const parts = [];
    // Latitude / Longitude grid
    for (let x = 60; x <= 580; x += 65) {
      parts.push(`<line x1="${x}" y1="36" x2="${x}" y2="232" stroke="currentColor" stroke-opacity="0.14" stroke-width="0.6"/>`);
      parts.push(`<text x="${x}" y="244" text-anchor="middle" font-family="monospace" font-size="7.5" fill="currentColor" fill-opacity="0.5">${rng.int(0, 14)}°${rng.int(10, 58)}′</text>`);
    }
    for (let y = 52; y <= 212; y += 40) {
      parts.push(`<line x1="30" y1="${y}" x2="610" y2="${y}" stroke="currentColor" stroke-opacity="0.14" stroke-width="0.6"/>`);
      parts.push(`<text x="16" y="${y + 3}" font-family="monospace" font-size="7.5" fill="currentColor" fill-opacity="0.5">${54 + Math.floor((212 - y) / 40)}°</text>`);
    }
    // Rhumb lines from left-side navigator mark (never centered orb-rings)
    const ox = rng.int(110, 165);
    const oy = rng.int(95, 165);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const ex = ox + Math.cos(ang) * 520;
      const ey = oy + Math.sin(ang) * 520;
      parts.push(`<line x1="${ox}" y1="${oy}" x2="${f(ex)}" y2="${f(ey)}" stroke="currentColor" stroke-opacity="${i % 4 === 0 ? 0.25 : 0.09}" stroke-width="0.6" stroke-dasharray="${i % 4 === 0 ? 'none' : '3,4'}"/>`);
    }
    // Simple 8-point compass fleur (flat star needle, no concentric rings)
    let star = '';
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 22 : 11;
      const px = ox + Math.cos(ang) * r;
      const py = oy + Math.sin(ang) * r;
      const angB = ((i + 0.5) / 8) * Math.PI * 2 - Math.PI / 2;
      const bx = ox + Math.cos(angB) * 4.5;
      const by = oy + Math.sin(angB) * 4.5;
      star += `${i === 0 ? 'M' : 'L'} ${f(px)} ${f(py)} L ${f(bx)} ${f(by)} `;
    }
    parts.push(`<path d="${star} Z" fill="none" stroke="currentColor" stroke-opacity="0.72" stroke-width="1"/>`);
    // Bathymetric ridge contour splines
    const cx = rng.int(340, 445);
    const cy = rng.int(110, 155);
    for (let k = 0; k < 4; k++) {
      const w = 155 - k * 28;
      const h = 72 - k * 14;
      let d = '';
      for (let i = 0; i <= 18; i++) {
        const t = (i / 18) * Math.PI * 2;
        const wob = 1 + 0.14 * Math.sin(t * 3 + rng.next() * 0.4 + k);
        const px = cx + Math.cos(t) * w * wob;
        const py = cy + Math.sin(t) * h * wob;
        d += (i === 0 ? `M ${f(px)} ${f(py)}` : ` L ${f(px)} ${f(py)}`);
      }
      parts.push(`<path d="${d} Z" fill="none" stroke="currentColor" stroke-opacity="${0.22 + k * 0.13}" stroke-width="${k === 3 ? 1.2 : 0.8}"/>`);
    }
    // Shear meridian line in crimson accent
    const mx = rng.int(315, 470);
    parts.push(`<line x1="${mx}" y1="36" x2="${mx}" y2="232" stroke="var(--accent-crimson, #9e2a2b)" stroke-opacity="0.78" stroke-width="1.3" stroke-dasharray="6,3"/>`);
    parts.push(`<text x="${mx + 6}" y="50" font-family="Georgia, serif" font-size="8.5" font-style="italic" fill="var(--accent-crimson, #9e2a2b)">Uncounted Shear</text>`);
    // Depth soundings
    for (let i = 0; i < 14; i++) {
      const sx = rng.int(220, 565);
      const sy = rng.int(58, 210);
      parts.push(`<text x="${sx}" y="${sy}" text-anchor="middle" font-family="monospace" font-size="8" fill="currentColor" fill-opacity="0.62">${rng.int(18, 94)}</text>`);
    }
    // Course track line
    const p1x = rng.int(65, 130), p1y = rng.int(185, 220);
    const p2x = rng.int(240, 310), p2y = rng.int(120, 165);
    const p3x = cx, p3y = cy;
    const p4x = rng.int(510, 575), p4y = rng.int(58, 105);
    parts.push(`<path d="M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} L ${p4x} ${p4y}" fill="none" stroke="var(--accent-crimson, #9e2a2b)" stroke-width="1.15" stroke-opacity="0.75"/>`);
    parts.push(`<polygon points="${p3x},${p3y - 5} ${p3x + 4},${p3y + 3} ${p3x - 4},${p3y + 3}" fill="var(--accent-crimson, #9e2a2b)"/>`);
    parts.push(`<text x="${p3x + 8}" y="${p3y - 6}" font-family="Georgia, serif" font-size="8.5" fill="currentColor" fill-opacity="0.82">${esc((meta && meta.label) || '38 fms')}</text>`);
    return plateFrame(parts.join('\n  '), (meta && meta.captionTitle) || 'Bathymetric Shear Chart', (meta && meta.plateCode) || 'TAB. HYDRO.');
  }

  function renderHorologicalSchematic(rng, meta) {
    const parts = [];
    // Drafting baseline and Vernier arc (flat cutaway gear train + curved scale)
    parts.push(`<line x1="40" y1="196" x2="600" y2="196" stroke="currentColor" stroke-opacity="0.35" stroke-width="0.9"/>`);
    // Interlocking meshing gears arranged linearly across the chassis (NO central orb-rings)
    const g1x = 170, g1y = 128, g1r = 46;
    const g2x = 247, g2y = 136, g2r = 30;
    const g3x = 304, g3y = 114, g3r = 26;
    const g4x = 365, g4y = 132, g4r = 36;
    const gears = [
      { x: g1x, y: g1y, or: g1r, ir: g1r - 8, t: 18, lbl: 'A' },
      { x: g2x, y: g2y, or: g2r, ir: g2r - 6, t: 12, lbl: 'B' },
      { x: g3x, y: g3y, or: g3r, ir: g3r - 5, t: 10, lbl: 'C' },
      { x: g4x, y: g4y, or: g4r, ir: g4r - 7, t: 14, lbl: 'D' },
    ];
    gears.forEach((g) => {
      parts.push(`<path d="${gearPath(g.x, g.y, g.or, g.ir, g.t)}" fill="none" stroke="currentColor" stroke-opacity="0.72" stroke-width="1"/>`);
      // Cutout spokes (flat rectilinear crossbars)
      parts.push(`<line x1="${g.x - g.ir + 5}" y1="${g.y}" x2="${g.x + g.ir - 5}" y2="${g.y}" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/>`);
      parts.push(`<line x1="${g.x}" y1="${g.y - g.ir + 5}" x2="${g.x}" y2="${g.y + g.ir - 5}" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/>`);
      parts.push(`<circle cx="${g.x}" cy="${g.y}" r="4.5" fill="var(--accent-gold, #b07d2b)" fill-opacity="0.7"/>`);
      parts.push(`<text x="${g.x}" y="${g.y - g.or - 8}" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-style="italic" fill="currentColor">${g.lbl}</text>`);
    });
    // Twin vertical plumb weights on the right side
    parts.push(`<line x1="458" y1="54" x2="458" y2="178" stroke="currentColor" stroke-opacity="0.55" stroke-width="1"/>`);
    parts.push(`<rect x="448" y="138" width="20" height="36" fill="none" stroke="currentColor" stroke-opacity="0.75" stroke-width="1.1"/>`);
    parts.push(`<line x1="494" y1="54" x2="494" y2="152" stroke="currentColor" stroke-opacity="0.55" stroke-width="1"/>`);
    parts.push(`<rect x="484" y="112" width="20" height="36" fill="none" stroke="var(--accent-crimson, #9e2a2b)" stroke-opacity="0.75" stroke-width="1.1"/>`);
    parts.push(`<text x="476" y="48" text-anchor="middle" font-family="monospace" font-size="7.5" fill="currentColor" fill-opacity="0.65">−11s / 24h</text>`);
    // Curved Vernier graduated arc bottom-right to top-left
    parts.push(`<path d="M 80 220 Q 320 242 560 220" fill="none" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.1"/>`);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = 80 + t * 480;
      const y = (1 - t) * (1 - t) * 220 + 2 * (1 - t) * t * 242 + t * t * 220;
      const len = i % 5 === 0 ? 10 : 5;
      parts.push(`<line x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y - len)}" stroke="currentColor" stroke-opacity="${i % 5 === 0 ? 0.72 : 0.35}" stroke-width="0.8"/>`);
      if (i % 10 === 0) {
        parts.push(`<text x="${f(x)}" y="${f(y - 13)}" text-anchor="middle" font-family="monospace" font-size="7.5" fill="currentColor" fill-opacity="0.6">${i}</text>`);
      }
    }
    // Escapement bridge beam across top
    parts.push(`<rect x="135" y="68" width="265" height="6" fill="none" stroke="var(--accent-gold, #b07d2b)" stroke-opacity="0.65" stroke-width="0.9"/>`);
    parts.push(`<text x="530" y="92" font-family="monospace" font-size="8" fill="currentColor" fill-opacity="0.68">NO. ${rng.int(401, 419)}</text>`);
    parts.push(`<text x="530" y="106" font-family="Georgia, serif" font-size="8" font-style="italic" fill="currentColor" fill-opacity="0.58">Slack Index</text>`);
    return plateFrame(parts.join('\n  '), (meta && meta.captionTitle) || 'Horological Escapement Elevation', (meta && meta.plateCode) || 'TAB. MECH.');
  }

  function renderMonolithTideGauge(rng, meta) {
    const parts = [];
    // Stratified sea-floor sediment cross-section
    for (let i = 0; i < 6; i++) {
      const y = 178 + i * 11;
      let d = `M 24 ${y}`;
      for (let x = 24; x <= 616; x += 24) {
        const wy = y + Math.sin(x * 0.015 + i * 1.3 + rng.next() * 0.2) * 3.5;
        d += ` L ${x} ${f(wy)}`;
      }
      parts.push(`<path d="${d}" fill="none" stroke="currentColor" stroke-opacity="${0.22 + i * 0.06}" stroke-width="0.8"/>`);
    }
    // Water surface wave lines
    for (let w = 0; w < 3; w++) {
      const y = 52 + w * 9;
      let d = `M 24 ${y}`;
      for (let x = 24; x <= 616; x += 18) {
        d += ` L ${x} ${f(y + Math.sin(x * 0.03 + w) * 2.5)}`;
      }
      parts.push(`<path d="${d}" fill="none" stroke="var(--accent-blue, #1d4e89)" stroke-opacity="${0.45 - w * 0.12}" stroke-width="0.9"/>`);
    }
    // Twin sheared vertical basalt monolith slabs framing a capillary tide column
    parts.push(`<polygon points="248,68 292,62 292,196 238,202" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.3"/>`);
    parts.push(`<polygon points="348,62 394,70 404,202 348,196" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.3"/>`);
    // Internal capillary mercury column between the sheared slabs
    const colTop = rng.int(84, 126);
    parts.push(`<line x1="320" y1="64" x2="320" y2="196" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.8" stroke-dasharray="2,3"/>`);
    parts.push(`<rect x="315" y="${colTop}" width="10" height="${196 - colTop}" fill="var(--accent-crimson, #9e2a2b)" fill-opacity="0.65" stroke="var(--accent-crimson, #9e2a2b)" stroke-width="0.8"/>`);
    // Depth graduation ticks on inner slab faces
    for (let y = 76; y <= 188; y += 14) {
      parts.push(`<line x1="292" y1="${y}" x2="300" y2="${y}" stroke="currentColor" stroke-opacity="0.55" stroke-width="0.8"/>`);
      parts.push(`<line x1="340" y1="${y}" x2="348" y2="${y}" stroke="currentColor" stroke-opacity="0.55" stroke-width="0.8"/>`);
    }
    // Harmonic pressure waveform trace flanking left and right
    let wave = 'M 36 128';
    for (let x = 36; x <= 230; x += 6) {
      const amp = 4 + ((x - 36) / 194) * 26;
      const py = 128 + Math.sin(x * 0.14 + rng.next() * 0.1) * amp * Math.sin((x - 36) * 0.025);
      wave += ` L ${x} ${f(py)}`;
    }
    parts.push(`<path d="${wave}" fill="none" stroke="var(--accent-blue, #1d4e89)" stroke-opacity="0.72" stroke-width="1.1"/>`);
    let waveR = 'M 410 128';
    for (let x = 410; x <= 604; x += 6) {
      const amp = 30 - ((x - 410) / 194) * 25;
      const py = 128 + Math.sin(x * 0.14) * amp * Math.cos((x - 410) * 0.025);
      waveR += ` L ${x} ${f(py)}`;
    }
    parts.push(`<path d="${waveR}" fill="none" stroke="var(--accent-blue, #1d4e89)" stroke-opacity="0.72" stroke-width="1.1"/>`);
    parts.push(`<text x="128" y="88" text-anchor="middle" font-family="monospace" font-size="8" fill="var(--accent-blue, #1d4e89)">${rng.int(11, 29)} Hz ECHO</text>`);
    parts.push(`<text x="510" y="88" text-anchor="middle" font-family="monospace" font-size="8" fill="currentColor" fill-opacity="0.65">SLAB GAP 1.8m</text>`);
    return plateFrame(parts.join('\n  '), (meta && meta.captionTitle) || 'Twin-Slab Subsea Tide Gauge', (meta && meta.plateCode) || 'TAB. ABYSS.');
  }

  function renderCardanGrille(rng, meta) {
    const parts = [];
    const cols = 12;
    const rows = 5;
    const cw = 40;
    const ch = 28;
    const startX = 80;
    const startY = 66;
    const word = String((meta && meta.grilleWord) || 'OCTOBRIS').toUpperCase().replace(/[^A-Z]/g, '');
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    // Choose exact open cell indices deterministically
    const openSet = new Set();
    const openSlots = [];
    for (let i = 0; i < Math.min(word.length || 8, 12); i++) {
      const r = rng.int(0, rows - 1);
      const c = Math.min(cols - 1, Math.floor((i * cols) / Math.max(word.length || 8, 1)));
      const idx = r * cols + c;
      openSet.add(idx);
      openSlots.push({ idx, ch: word[i] || rng.pick(letters.split('')) });
    }
    const slotMap = new Map(openSlots.map((s) => [s.idx, s.ch]));

    // Corner registration fiducials
    [[startX - 12, startY - 12], [startX + cols * cw + 12, startY - 12], [startX - 12, startY + rows * ch + 12], [startX + cols * cw + 12, startY + rows * ch + 12]].forEach(([fx, fy]) => {
      parts.push(`<line x1="${fx - 5}" y1="${fy}" x2="${fx + 5}" y2="${fy}" stroke="currentColor" stroke-opacity="0.7" stroke-width="0.9"/>`);
      parts.push(`<line x1="${fx}" y1="${fy - 5}" x2="${fx}" y2="${fy + 5}" stroke="currentColor" stroke-opacity="0.7" stroke-width="0.9"/>`);
    });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * cw;
        const y = startY + r * ch;
        const idx = r * cols + c;
        const isOpen = openSet.has(idx);
        const char = isOpen ? slotMap.get(idx) : letters[rng.int(0, 25)];
        if (isOpen) {
          parts.push(`<rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" fill="none" stroke="var(--accent-crimson, #9e2a2b)" stroke-width="1.3"/>`);
          parts.push(`<text x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="bold" fill="var(--accent-crimson, #9e2a2b)">${esc(char)}</text>`);
        } else {
          parts.push(`<rect x="${x + 1}" y="${y + 1}" width="${cw - 2}" height="${ch - 2}" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.22" stroke-width="0.6"/>`);
          parts.push(`<text x="${x + cw / 2}" y="${y + ch / 2 + 3}" text-anchor="middle" font-family="monospace" font-size="10" fill="currentColor" fill-opacity="0.3">${esc(char)}</text>`);
        }
      }
    }
    parts.push(`<text x="320" y="226" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" font-style="italic" fill="currentColor" fill-opacity="0.68">Alignment Notch: Folio IV · Invert plate after October 4th</text>`);
    return plateFrame(parts.join('\n  '), (meta && meta.captionTitle) || 'Perforated Cardan Grille Plate', (meta && meta.plateCode) || 'TAB. CIPH.');
  }

  function renderStemmaTree(rng, meta) {
    const parts = [];
    const nodes = [
      { id: 'ω', x: 320, y: 54, label: 'Archetype ω (Lost)' },
      { id: 'B', x: 175, y: 112, label: 'Ed. B · 1611' },
      { id: 'α', x: 465, y: 112, label: 'Witness α (Burned)' },
      { id: 'D', x: 110, y: 178, label: 'Ed. D · 1741' },
      { id: 'A', x: 250, y: 178, label: 'Ed. A · 1894' },
      { id: 'C', x: 395, y: 178, label: 'Ed. C · 1919' },
      { id: 'F', x: 530, y: 178, label: 'Ed. F · 1927' },
      { id: 'E', x: 320, y: 222, label: 'Ed. E · 1968' },
      { id: 'G', x: 530, y: 222, label: 'Ed. G · 2047' },
    ];
    const edges = [
      [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 7], [5, 7], [6, 8], [3, 4],
    ];
    edges.forEach(([a, b], i) => {
      const n1 = nodes[a], n2 = nodes[b];
      const dashed = i >= 8;
      parts.push(`<line x1="${n1.x}" y1="${n1.y + 11}" x2="${n2.x}" y2="${n2.y - 11}" stroke="${dashed ? 'var(--accent-crimson, #9e2a2b)' : 'currentColor'}" stroke-opacity="${dashed ? 0.72 : 0.45}" stroke-width="${dashed ? 1.1 : 0.9}" ${dashed ? 'stroke-dasharray="4,3"' : ''}/>`);
    });
    nodes.forEach((n, i) => {
      const isHighlight = i === 0 || i === 4 || i === 8;
      parts.push(`<rect x="${n.x - 42}" y="${n.y - 11}" width="84" height="22" fill="var(--bg-paper, #f6f0e2)" stroke="${isHighlight ? 'var(--accent-crimson, #9e2a2b)' : 'currentColor'}" stroke-opacity="${isHighlight ? 0.88 : 0.55}" stroke-width="${isHighlight ? 1.2 : 0.85}"/>`);
      parts.push(`<text x="${n.x}" y="${n.y + 3}" text-anchor="middle" font-family="Georgia, serif" font-size="8.2" fill="currentColor">${esc(n.label)}</text>`);
    });
    return plateFrame(parts.join('\n  '), (meta && meta.captionTitle) || 'Stemma Codicum — Seven Witnesses', (meta && meta.plateCode) || 'TAB. STEM.');
  }

  function renderPelagicSpecimen(rng, meta) {
    const parts = [];
    // Geometric non-Earth-cliche silica-lattice / accordion-frond specimen
    const cx = 320;
    const baseY = 208;
    const tiers = rng.int(6, 9);
    // Central vertical crystalline spine
    parts.push(`<line x1="${cx}" y1="48" x2="${cx}" y2="${baseY}" stroke="currentColor" stroke-opacity="0.72" stroke-width="1.3"/>`);
    // Alternating chevron-lattice silica fins
    for (let i = 0; i < tiers; i++) {
      const y = baseY - 14 - i * (135 / tiers);
      const span = 28 + Math.sin((i / (tiers - 1)) * Math.PI) * rng.int(68, 108);
      const lift = rng.int(12, 26);
      parts.push(`<polygon points="${cx},${f(y)} ${f(cx - span)},${f(y - lift)} ${f(cx - span * 0.72)},${f(y + 6)}" fill="var(--accent-green, #2a7b6f)" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.72" stroke-width="0.95"/>`);
      parts.push(`<polygon points="${cx},${f(y)} ${f(cx + span)},${f(y - lift)} ${f(cx + span * 0.72)},${f(y + 6)}" fill="var(--accent-green, #2a7b6f)" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.72" stroke-width="0.95"/>`);
      // Fine venation hatching
      parts.push(`<line x1="${cx}" y1="${f(y)}" x2="${f(cx - span * 0.85)}" y2="${f(y - lift * 0.45)}" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.55"/>`);
      parts.push(`<line x1="${cx}" y1="${f(y)}" x2="${f(cx + span * 0.85)}" y2="${f(y - lift * 0.45)}" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.55"/>`);
    }
    // Holdfast tripod roots
    parts.push(`<path d="M ${cx} ${baseY} L ${cx - 42} ${baseY + 20} M ${cx} ${baseY} L ${cx + 42} ${baseY + 20} M ${cx} ${baseY} L ${cx} ${baseY + 22}" stroke="currentColor" stroke-opacity="0.65" stroke-width="1"/>`);
    // Scale bar & callout labels
    parts.push(`<line x1="60" y1="224" x2="140" y2="224" stroke="currentColor" stroke-opacity="0.75" stroke-width="1.1"/>`);
    parts.push(`<line x1="60" y1="220" x2="60" y2="228" stroke="currentColor" stroke-opacity="0.75" stroke-width="1"/>`);
    parts.push(`<line x1="140" y1="220" x2="140" y2="228" stroke="currentColor" stroke-opacity="0.75" stroke-width="1"/>`);
    parts.push(`<text x="100" y="217" text-anchor="middle" font-family="monospace" font-size="8" fill="currentColor" fill-opacity="0.7">50 mm</text>`);
    parts.push(`<text x="530" y="106" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" font-style="italic" fill="currentColor" fill-opacity="0.7">Silica-Lattice Frond</text>`);
    parts.push(`<text x="530" y="120" text-anchor="middle" font-family="monospace" font-size="7.5" fill="var(--accent-green, #2a7b6f)">Fig. ${rng.int(1, 48)}.${rng.int(1, 9)}</text>`);
    return plateFrame(parts.join('\n  '), (meta && meta.captionTitle) || 'Abyssal Lattice Specimen', (meta && meta.plateCode) || 'TAB. NAT.');
  }

  function generatePlateSVG(plateType, seedInput, meta) {
    const rng = prng.createRNG(`plate:${plateType}:${seedInput || '0'}`);
    switch (plateType) {
      case 'nautical_chart': return renderNauticalChart(rng, meta);
      case 'horological_schematic': return renderHorologicalSchematic(rng, meta);
      case 'monolith_tide_gauge': return renderMonolithTideGauge(rng, meta);
      case 'cardan_grille': return renderCardanGrille(rng, meta);
      case 'stemma_tree': return renderStemmaTree(rng, meta);
      case 'pelagic_specimen': return renderPelagicSpecimen(rng, meta);
      default: return renderNauticalChart(rng, meta);
    }
  }

  const exportsObj = {
    PLATE_TYPES: ['nautical_chart', 'horological_schematic', 'monolith_tide_gauge', 'cardan_grille', 'stemma_tree', 'pelagic_specimen'],
    generatePlateSVG,
  };

  Object.assign(CODEX, exportsObj);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
