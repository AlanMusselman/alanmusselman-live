/**
 * ChainArc — Standalone Disc Golf Controller (Zoom/Pan Viewer + Data-Only Tracking)
 */

import { decodeVideoFrames, ingestThrowFiles, analyzeDiscThrow, renderThrowComposite } from './vision-engine.js?v=1';
import {
  saveThrowDataRecord,
  getAllThrowRecords,
  deleteThrowRecord,
  clearAllThrowRecords,
  computeThrowImprovement,
  seedExampleThrowHistory
} from './db.js?v=1';
import { renderThrowTrendChart } from './charts.js?v=1';

const state = {
  currentAnalysis: null,
  showFlightArc: true,
  records: [],
  zoom: 1.0,
  panX: 0,
  panY: 0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  panOriginX: 0,
  panOriginY: 0
};

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 4.0;
const el = (id) => document.getElementById(id);

function showToast(msg) {
  const t = el('appToast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3000);
}

function setBusy(busy, text = 'Analyzing throw mechanics...') {
  el('statusText').textContent = text;
  el('statusOverlay').classList.toggle('hidden', !busy);
}

function clampPan(panX, panY, zoom) {
  const stage = el('viewerStage');
  const sw = stage.clientWidth || 640;
  const sh = stage.clientHeight || 360;
  const maxX = sw * Math.max(0.25, Math.abs(zoom - 1) * 0.52 + 0.12);
  const maxY = sh * Math.max(0.25, Math.abs(zoom - 1) * 0.52 + 0.12);
  return {
    x: Math.max(-maxX, Math.min(maxX, panX)),
    y: Math.max(-maxY, Math.min(maxY, panY))
  };
}

function applyViewportTransform() {
  const clamped = clampPan(state.panX, state.panY, state.zoom);
  state.panX = clamped.x;
  state.panY = clamped.y;
  el('viewportLayer').style.transform = `translate3d(${state.panX.toFixed(1)}px, ${state.panY.toFixed(1)}px, 0) scale(${state.zoom.toFixed(3)})`;
  el('zoomResetBtn').textContent = `${Math.round(state.zoom * 100)}%`;
}

function setZoom(nextZoom, resetIfOne = false) {
  state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
  if (resetIfOne && Math.abs(state.zoom - 1.0) < 0.02) {
    state.zoom = 1.0;
    state.panX = 0;
    state.panY = 0;
  }
  applyViewportTransform();
}

function resetViewport() {
  state.zoom = 1.0;
  state.panX = 0;
  state.panY = 0;
  applyViewportTransform();
}

function initViewerZoomAndPan() {
  const stage = el('viewerStage');
  const activePointers = new Map();
  let initialPinchDist = null;
  let initialPinchZoom = 1.0;

  el('zoomInBtn').addEventListener('click', () => setZoom(state.zoom + 0.35));
  el('zoomOutBtn').addEventListener('click', () => setZoom(state.zoom - 0.35, true));
  el('zoomResetBtn').addEventListener('click', resetViewport);

  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      setZoom(state.zoom + (e.deltaY < 0 ? 0.18 : -0.18));
    },
    { passive: false }
  );

  stage.addEventListener('dblclick', () => {
    if (state.zoom > 1.15) resetViewport();
    else setZoom(2.0);
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.panOriginX = state.panX;
      state.panOriginY = state.panY;
      stage.classList.add('dragging');
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      initialPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      initialPinchZoom = state.zoom;
      state.isDragging = false;
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2 && initialPinchDist > 10) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      setZoom(initialPinchZoom * (dist / initialPinchDist));
      return;
    }

    if (state.isDragging && activePointers.size === 1) {
      state.panX = state.panOriginX + (e.clientX - state.dragStartX);
      state.panY = state.panOriginY + (e.clientY - state.dragStartY);
      applyViewportTransform();
    }
  });

  const endPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) initialPinchDist = null;
    if (activePointers.size === 0) {
      state.isDragging = false;
      stage.classList.remove('dragging');
    }
  };

  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
}

function redrawCanvas() {
  if (!state.currentAnalysis) return;
  renderThrowComposite(state.currentAnalysis, el('throwCanvas'), {
    showFlightArc: state.showFlightArc
  });
}

function drawSavedThrowBlueprint(m, dateStr) {
  const c = el('throwCanvas');
  const W = 1280;
  const H = 720;
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#061a17');
  grad.addColorStop(1, '#0b2d27');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(153, 246, 228, 0.07)';
  for (let x = 80; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 80; y < H; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Draw Pull-Through Rail & Hyzer S-Curve from saved numbers
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 7;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(280, 395);
  ctx.lineTo(610, 388);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(610, 388);
  ctx.bezierCurveTo(790, 320, 740, 210, 995, 190);
  ctx.stroke();

  ctx.fillStyle = '#67e8f9';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(`SAVED THROW DATA SUMMARY • ${dateStr.toUpperCase()}`, 64, 72);
  ctx.fillStyle = '#a7ccc6';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText('Generated purely from stored throw angles (no photo stored)', 64, 102);

  ctx.fillStyle = '#f2fbf9';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(
    `Score: ${m.throwScore}/100  |  Lead Arm: ${m.reachArmDeg}°  |  Power Pocket: ${m.powerPocketDeg}°  |  Plant Brace: ${m.plantBraceDeg}°  |  Hinge: ${m.hipHingeDeg}°`,
    64,
    602
  );
}

function displayThrowStats(m) {
  el('valScore').textContent = m.throwScore;
  el('scoreVerdict').textContent =
    m.throwScore >= 86
      ? 'Clean Whip — Flat & Braced'
      : m.throwScore >= 75
        ? 'Solid Throw — Good Kinetic Chain'
        : 'Room to Tighten Pocket & Brace';

  if (state.records.length >= 2) {
    const diff = m.throwScore - state.records[0].metrics.throwScore;
    el('scoreDeltaBadge').textContent =
      diff > 0
        ? `+${diff} pts better than your first logged throw`
        : diff < 0
          ? `${diff} pts vs. first logged throw`
          : 'Matching your baseline form';
  } else {
    el('scoreDeltaBadge').textContent = 'Saved as your baseline throw data';
  }

  el('valArm').textContent = `${m.reachArmDeg}°`;
  el('hintArm').textContent = `${m.roundingLabel} (168°+ straight reach ideal)`;

  el('valPocket').textContent = `${m.powerPocketDeg}°`;
  el('hintPocket').textContent =
    m.powerPocketDeg >= 80 && m.powerPocketDeg <= 112
      ? 'Crisp 90° elbow lead across chest'
      : 'Open elbow — lead more with elbow';

  el('valBrace').textContent = `${m.plantBraceDeg}°`;
  el('hintBrace').textContent =
    m.plantBraceDeg >= 156 ? 'Firm heel brace converts momentum' : 'Soft front knee — brace firmer on heel';

  el('valPosture').textContent = `${m.hipHingeDeg}° / ${m.kneeFlexDeg}°`;
  el('hintPosture').textContent = 'Hip hinge / athletic knee flex';

  el('valRelease').textContent = m.releaseLabel;
  el('hintRelease').textContent = m.isSinglePhoto ? m.detectedPhase : 'Pull-through rail & nose angle';

  el('tipText').textContent = m.coachingTip;
}

async function processAndSaveThrowData(ingested, label = 'Throw') {
  try {
    el('stagePlaceholder').classList.add('hidden');
    resetViewport();
    setBusy(true, 'Analyzing backhand throw positions...');

    const analysis = await analyzeDiscThrow(ingested, (msg) => setBusy(true, msg));
    state.currentAnalysis = analysis;
    redrawCanvas();
    el('toggleFlightBtn').disabled = false;

    await saveThrowDataRecord({ metrics: analysis.metrics });
    await refreshProgressSection();
    displayThrowStats(analysis.metrics);
    setBusy(false);
    showToast(`${label} analyzed — throw data saved.`);
  } catch (err) {
    console.error(err);
    setBusy(false);
    showToast(err.message || 'Could not analyze that photo or video.');
  }
}

async function runSampleThrow() {
  try {
    el('stagePlaceholder').classList.add('hidden');
    setBusy(true, 'Loading sample X-Step throw...');
    const ingested = await decodeVideoFrames('./assets/sample-backhand-throw.mp4', 30, (msg) => setBusy(true, msg));
    await processAndSaveThrowData(ingested, 'Sample X-Step throw');
  } catch (err) {
    console.error(err);
    setBusy(false);
    showToast('Could not load sample throw.');
  }
}

async function handleFiles(files) {
  if (!files || files.length === 0) return;
  try {
    el('stagePlaceholder').classList.add('hidden');
    setBusy(true, 'Reading your throw media...');
    const ingested = await ingestThrowFiles(files, (msg) => setBusy(true, msg));
    await processAndSaveThrowData(ingested, 'Throw');
  } catch (err) {
    console.error(err);
    setBusy(false);
    showToast(err.message || 'Please choose a photo or video file.');
  }
}

async function refreshProgressSection() {
  state.records = await getAllThrowRecords();
  const count = state.records.length;
  el('clearHistoryBtn').style.display = count > 0 ? 'inline-flex' : 'none';

  const summary = computeThrowImprovement(state.records);
  if (count >= 2 && !summary.isSingle) {
    el('gainPillsRow').style.display = 'grid';
    el('gainScore').textContent = `${summary.scoreGain >= 0 ? '+' : ''}${summary.scoreGain} pts (${summary.baseScore} → ${summary.currScore})`;
    el('gainArm').textContent = `${summary.armGain >= 0 ? '+' : ''}${summary.armGain}° straighter (${summary.currArm}°)`;
    el('gainBrace').textContent = `${summary.braceGain >= 0 ? '+' : ''}${summary.braceGain}° firmer (${summary.currBrace}°)`;
    el('progressSubtitle').textContent = `Tracking data from ${count} throws (zero photos stored):`;
  } else {
    el('gainPillsRow').style.display = 'none';
    el('progressSubtitle').textContent =
      count === 1
        ? '1 throw logged. Upload your next fieldwork throw anytime to measure form gains.'
        : 'Only your throw angles are saved locally so you can track form gains over time.';
  }

  renderThrowTrendChart(el('trendChartContainer'), state.records);

  const logList = el('dataLogList');
  if (count === 0) {
    logList.innerHTML = '';
    return;
  }

  const newestFirst = [...state.records].sort((a, b) => b.timestamp - a.timestamp);
  logList.innerHTML = newestFirst
    .map((r, idx) => {
      const dt = new Date(r.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const m = r.metrics;
      const num = count - idx;
      return `
        <div class="data-log-row tabular" data-open-id="${r.id}">
          <div class="data-log-metrics">
            <strong style="color:var(--accent-amber);">Throw #${num} &bull; ${dt}</strong>
            <span>Score: <strong>${m.throwScore}/100</strong></span>
            <span>Lead Arm: <strong>${m.reachArmDeg}°</strong></span>
            <span>Pocket: <strong>${m.powerPocketDeg}°</strong></span>
            <span>Plant Brace: <strong>${m.plantBraceDeg}°</strong></span>
          </div>
          <button class="row-delete-btn" data-del-id="${r.id}" aria-label="Delete throw data">Remove</button>
        </div>
      `;
    })
    .join('');

  logList.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteThrowRecord(btn.dataset.delId);
      await refreshProgressSection();
      showToast('Removed throw data record.');
    });
  });

  logList.querySelectorAll('[data-open-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const item = state.records.find((r) => r.id === row.dataset.openId);
      if (!item) return;
      const dt = new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      state.currentAnalysis = null;
      el('stagePlaceholder').classList.add('hidden');
      el('toggleFlightBtn').disabled = true;
      resetViewport();
      drawSavedThrowBlueprint(item.metrics, dt);
      displayThrowStats(item.metrics);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

async function init() {
  initViewerZoomAndPan();
  await refreshProgressSection();

  const openPicker = () => el('throwFileInput').click();
  el('topUploadBtn').addEventListener('click', openPicker);
  el('mainUploadBtn').addEventListener('click', openPicker);
  el('throwFileInput').addEventListener('change', (e) => handleFiles(e.target.files));

  el('topSampleBtn').addEventListener('click', runSampleThrow);
  el('mainSampleBtn').addEventListener('click', runSampleThrow);

  const dz = el('dropZone');
  ['dragenter', 'dragover'].forEach((ev) =>
    dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.add('dragover');
    })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.remove('dragover');
    })
  );
  dz.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
  });

  el('toggleFlightBtn').addEventListener('click', () => {
    state.showFlightArc = !state.showFlightArc;
    el('toggleFlightBtn').classList.toggle('active', state.showFlightArc);
    el('toggleFlightLabel').textContent = state.showFlightArc ? 'Flight Line: On' : 'Flight Line: Off';
    redrawCanvas();
  });

  el('loadDemoBtn').addEventListener('click', async () => {
    await seedExampleThrowHistory();
    await refreshProgressSection();
    if (state.currentAnalysis) displayThrowStats(state.currentAnalysis.metrics);
    showToast('Loaded example fieldwork data history.');
  });

  el('clearHistoryBtn').addEventListener('click', async () => {
    await clearAllThrowRecords();
    await refreshProgressSection();
    showToast('Cleared all saved throw data.');
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
