/**
 * ChainArc — SVG Throw Score Progression Chart
 */

export function renderThrowTrendChart(container, records) {
  if (!records || records.length === 0) {
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:210px;color:#749c96;text-align:center;padding:1rem;">
        <p style="margin:0 0 0.35rem;font-weight:600;color:#abd0ca;">No throws logged yet.</p>
        <p style="margin:0;font-size:0.85rem;">Upload a throw photo or video above (or tap Load Example Data) to track your form progress.</p>
      </div>
    `;
    return;
  }

  const sorted = [...records].sort((a, b) => a.timestamp - b.timestamp);
  const values = sorted.map((s) => Number(s.metrics?.throwScore ?? 0));

  const W = 860;
  const H = 255;
  const padL = 52;
  const padR = 26;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const dataMin = Math.min(50, ...values);
  const dataMax = Math.max(100, ...values);
  const span = Math.max(1, dataMax - dataMin);

  const xOf = (i) => (sorted.length === 1 ? padL + plotW * 0.5 : padL + (i / (sorted.length - 1)) * plotW);
  const yOf = (v) => padT + plotH - ((v - dataMin) / span) * plotH;

  let gridSvg = '';
  for (let g = 0; g <= 4; g++) {
    const val = dataMin + (span * g) / 4;
    const gy = yOf(val);
    gridSvg += `
      <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="rgba(153,246,228,0.09)" stroke-width="1"/>
      <text x="${padL - 9}" y="${(gy + 4).toFixed(1)}" fill="#749c96" font-size="11" text-anchor="end">${val.toFixed(0)} pts</text>
    `;
  }

  const bandY1 = yOf(98);
  const bandY2 = yOf(84);

  const pts = values.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const areaPts =
    `${xOf(0).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
    pts +
    ` ${xOf(values.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)}`;

  const stepLabel = Math.max(1, Math.ceil(sorted.length / 8));
  let nodesSvg = '';
  sorted.forEach((s, i) => {
    const cx = xOf(i);
    const cy = yOf(values[i]);
    const fmtDate = new Date(s.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (i % stepLabel === 0 || i === sorted.length - 1) {
      nodesSvg += `<text x="${cx.toFixed(1)}" y="${H - 11}" fill="#8cb6b0" font-size="11" text-anchor="middle">${fmtDate}</text>`;
    }
    nodesSvg += `
      <g>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#061614" stroke="#22D3EE" stroke-width="2.6"/>
        <title>${fmtDate}: Throw Score ${values[i]}/100 (Arm ${s.metrics.reachArmDeg}°, Brace ${s.metrics.plantBraceDeg}°)</title>
      </g>
    `;
  });

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="255" role="img" aria-label="Disc golf throw form progression chart">
      <defs>
        <linearGradient id="dgTrendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#22D3EE" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridSvg}
      <rect x="${padL}" y="${bandY1.toFixed(1)}" width="${plotW}" height="${Math.abs(bandY2 - bandY1).toFixed(1)}"
        fill="rgba(251, 191, 36, 0.09)" stroke="rgba(251, 191, 36, 0.28)" stroke-dasharray="3 3"/>
      <text x="${W - padR - 6}" y="${(bandY1 + 13).toFixed(1)}" fill="#FDE68A" font-size="10.5" font-weight="600" text-anchor="end">
        PRO FIELDWORK TARGET ZONE (84 – 98 pts)
      </text>
      <polygon points="${areaPts}" fill="url(#dgTrendGrad)"/>
      <polyline points="${pts}" fill="none" stroke="#22D3EE" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${nodesSvg}
    </svg>
  `;
}
