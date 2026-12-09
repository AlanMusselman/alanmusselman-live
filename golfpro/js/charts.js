/**
 * SwingArc AI — High-DPI SVG Longitudinal Trend & Tour Target Zone Chart Renderer
 */

const METRIC_CONFIG = {
  swingScore: {
    label: 'Tour Swing Score',
    unit: ' pts',
    min: 45,
    max: 100,
    tourLow: 82,
    tourHigh: 98,
    higherIsBetter: true,
    color: '#F5B256'
  },
  tempoRatio: {
    label: 'Tempo Ratio (Back : Down)',
    unit: ':1',
    min: 1.6,
    max: 4.2,
    tourLow: 2.75,
    tourHigh: 3.25,
    higherIsBetter: null, // Target band centered at 3.0
    targetCenter: 3.0,
    color: '#38BDF8'
  },
  headDriftIn: {
    label: 'Head Drift (Address to Impact)',
    unit: '"',
    min: 0,
    max: 6.5,
    tourLow: 0.3,
    tourHigh: 2.1,
    higherIsBetter: false,
    color: '#34D399'
  },
  spineDeltaDeg: {
    label: 'Spine Tilt Variance (Early Extension)',
    unit: '°',
    min: 0,
    max: 13,
    tourLow: 0,
    tourHigh: 3.8,
    higherIsBetter: false,
    color: '#A78BFA'
  },
  planeDiffDeg: {
    label: 'Swing Plane Delivery Delta',
    unit: '°',
    min: -9,
    max: 11,
    tourLow: -2.5,
    tourHigh: 2.2,
    higherIsBetter: null,
    targetCenter: 0.0,
    color: '#FB923C'
  }
};

export function getMetricConfig(key) {
  return METRIC_CONFIG[key] || METRIC_CONFIG.swingScore;
}

export function renderTrendChart(container, sessions, metricKey = 'swingScore') {
  const cfg = getMetricConfig(metricKey);
  if (!sessions || sessions.length === 0) {
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:210px;color:#729383;text-align:center;padding:1rem;">
        <p style="margin:0 0 0.35rem;font-weight:600;color:#a9c6b8;">No swings saved yet.</p>
        <p style="margin:0;font-size:0.85rem;">Upload a photo or video above (or tap Load Example History) to see your progress line.</p>
      </div>
    `;
    return;
  }

  const sorted = [...sessions].sort((a, b) => a.timestamp - b.timestamp);
  const values = sorted.map((s) => Number(s.metrics?.[metricKey] ?? 0));

  const W = 860;
  const H = 265;
  const padL = 52;
  const padR = 26;
  const padT = 22;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const dataMin = Math.min(cfg.min, ...values);
  const dataMax = Math.max(cfg.max, ...values);
  const span = Math.max(1e-3, dataMax - dataMin);

  const xOf = (i) =>
    sorted.length === 1 ? padL + plotW * 0.5 : padL + (i / (sorted.length - 1)) * plotW;
  const yOf = (v) => padT + plotH - ((v - dataMin) / span) * plotH;

  // Shaded PGA Tour Target Zone Band
  const bandY1 = Math.max(padT, Math.min(padT + plotH, yOf(cfg.tourHigh)));
  const bandY2 = Math.max(padT, Math.min(padT + plotH, yOf(cfg.tourLow)));
  const bandH = Math.max(2, Math.abs(bandY2 - bandY1));

  // Horizontal grid lines
  let gridSvg = '';
  for (let g = 0; g <= 4; g++) {
    const val = dataMin + (span * g) / 4;
    const gy = yOf(val);
    const label = Math.abs(val) >= 10 ? val.toFixed(0) : val.toFixed(1);
    gridSvg += `
      <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="rgba(167,243,208,0.09)" stroke-width="1"/>
      <text x="${padL - 9}" y="${(gy + 4).toFixed(1)}" fill="#6f9181" font-size="11" text-anchor="end">${label}${cfg.unit}</text>
    `;
  }

  // Linear regression trendline across sessions
  let regSvg = '';
  if (sorted.length >= 2) {
    const n = values.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumXX += i * i;
    }
    const slope = (n * sumXY - sumX * sumY) / Math.max(1e-6, n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    const yStart = yOf(intercept);
    const yEnd = yOf(intercept + slope * (n - 1));
    regSvg = `
      <line x1="${xOf(0).toFixed(1)}" y1="${yStart.toFixed(1)}" x2="${xOf(n - 1).toFixed(1)}" y2="${yEnd.toFixed(1)}"
        stroke="rgba(255,255,255,0.34)" stroke-width="1.6" stroke-dasharray="5 5"/>
    `;
  }

  // Polyline & gradient area
  const pts = values.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const areaPts =
    `${xOf(0).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
    pts +
    ` ${xOf(values.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)}`;

  // Data nodes + date labels
  const stepLabel = Math.max(1, Math.ceil(sorted.length / 8));
  let nodesSvg = '';
  sorted.forEach((s, i) => {
    const cx = xOf(i);
    const cy = yOf(values[i]);
    const fmtDate = new Date(s.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (i % stepLabel === 0 || i === sorted.length - 1) {
      nodesSvg += `<text x="${cx.toFixed(1)}" y="${H - 12}" fill="#8ab09e" font-size="11" text-anchor="middle">${fmtDate}</text>`;
    }
    nodesSvg += `
      <g class="chart-node">
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#071510" stroke="${cfg.color}" stroke-width="2.6"/>
        <title>${fmtDate} (${s.club}): ${values[i]}${cfg.unit}</title>
      </g>
    `;
  });

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="265" role="img" aria-label="${cfg.label} progression chart">
      <defs>
        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cfg.color}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${cfg.color}" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridSvg}
      <rect x="${padL}" y="${Math.min(bandY1, bandY2).toFixed(1)}" width="${plotW}" height="${bandH.toFixed(1)}"
        fill="rgba(52, 211, 153, 0.11)" stroke="rgba(52, 211, 153, 0.26)" stroke-dasharray="3 3"/>
      <text x="${W - padR - 6}" y="${(Math.min(bandY1, bandY2) + 13).toFixed(1)}" fill="#6ee7b7" font-size="10.5" font-weight="600" text-anchor="end">
        PGA TOUR TARGET ZONE (${cfg.tourLow}${cfg.unit} – ${cfg.tourHigh}${cfg.unit})
      </text>
      ${regSvg}
      <polygon points="${areaPts}" fill="url(#trendGrad)"/>
      <polyline points="${pts}" fill="none" stroke="${cfg.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${nodesSvg}
    </svg>
  `;
}
