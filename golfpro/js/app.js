/**
 * SwingArc — Single-Page Controller with Interactive Zoom/Pan & Pure Data-Only Persistence
 */

import { decodeVideoFrames, ingestSwingFiles, analyzeGolfSwing, renderSwingComposite } from './vision-engine.js?v=9';
import {
  saveSwingDataRecord,
  getAllSwingRecords,
  deleteSwingRecord,
  clearAllSwingRecords,
  computeImprovementSummary,
  seedExampleDataHistory
} from './db.js?v=9';
import { renderTrendChart } from './charts.js?v=9';

const state = {
  currentAnalysis: null,
  showArc: true,
  records: [],
  // Interactive Viewport Zoom & Pan State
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

function setBusy(busy, text = 'Analyzing your swing...') {
  el('statusText').textContent = text;
  el('statusOverlay').classList.toggle('hidden', !busy);
}

/* Interactive Zoom & Tap/Click-Drag Pan Engine */
function clampPan(panX, panY, zoom) {
  const stage = el('viewerStage');
  const sw = stage.clientWidth || 640;
  const sh = stage.clientHeight || 360;
  // Allow generous dragging even at 1x (±25% of stage) and full edge-to-edge inspection when zoomed in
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

function setZoom(nextZoom, resetPanIfOne = false) {
  state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
  if (resetPanIfOne && Math.abs(state.zoom - 1.0) < 0.02) {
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

  // Mouse wheel / trackpad zoom inside viewing area
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.18 : -0.18;
      setZoom(state.zoom + delta);
    },
    { passive: false }
  );

  // Double-click / double-tap toggles 1x <-> 2x zoom
  stage.addEventListener('dblclick', () => {
    if (state.zoom > 1.15) {
      resetViewport();
    } else {
      setZoom(2.0);
    }
  });

  // Unified Pointer Events for Mouse Click-Drag & Touch Tap-Drag + 2-Finger Pinch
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
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      state.panX = state.panOriginX + dx;
      state.panY = state.panOriginY + dy;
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

/* Canvas Redraw & Saved-Data Blueprint Renderer */
function redrawCanvas() {
  if (!state.currentAnalysis) return;
  renderSwingComposite(state.currentAnalysis, el('swingCanvas'), {
    mode: state.showArc ? 'pro-arc' : 'pure',
    ghostOpacity: 0.58,
    arcTheme: 'gold'
  });
}

/**
 * Generates a clean visual Swing Data Diagram on the canvas strictly from saved numerical data
 * (when clicking a past session row whose original photo was never saved).
 */
function drawSavedDataBlueprint(metrics, dateStr) {
  const c = el('swingCanvas');
  const W = 1280;
  const H = 720;
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#081b14');
  grad.addColorStop(1, '#0d291f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle range grid
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.07)';
  ctx.lineWidth = 1;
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

  // Reconstruct swing-plane arc purely from saved planeDiffDeg & tempoRatio telemetry
  const ballX = 560;
  const ballY = 530;
  const planeShift = (metrics.planeDiffDeg || 0) * 8;
  const topX = 365 + planeShift;
  const topY = 185;

  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(245, 178, 86, 0.85)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.bezierCurveTo(topX - 30, 390, ballX - 110, 515, ballX, ballY);
  ctx.bezierCurveTo(ballX + 95, 540, 640, 310, 505, 245);
  ctx.stroke();

  // Ball flight vector
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ballX, ballY);
  ctx.quadraticCurveTo(750, 310, 960, 260);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ballX, ballY, 7, 0, Math.PI * 2);
  ctx.fill();

  // Telemetry Title Overlay
  ctx.fillStyle = '#ffd28a';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(`SAVED SWING DATA SUMMARY • ${dateStr.toUpperCase()}`, 64, 72);
  ctx.fillStyle = '#a9c6b8';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText('Generated purely from stored swing metrics (no photo stored)', 64, 102);

  ctx.fillStyle = '#f4faf7';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(
    `Score: ${metrics.swingScore}/100  |  Hip Hinge: ${metrics.hipHingeDeg ?? 35}°  |  Knee Bend: ${metrics.kneeBendDeg ?? 19}°  |  Takeaway: ${metrics.takeawayLabel || 'On-Plane'}  |  Head: ${metrics.headDriftIn} in`,
    64,
    602
  );
}

function displayPlainStats(metrics) {
  el('valScore').textContent = metrics.swingScore;

  const verdict =
    metrics.swingScore >= 86
      ? 'Great Swing — Solid & Balanced'
      : metrics.swingScore >= 75
        ? 'Good Swing — Nice Foundation'
        : 'Room to Smooth Out Posture';
  el('scoreVerdict').textContent = verdict;

  if (state.records.length >= 2) {
    const firstScore = state.records[0].metrics.swingScore;
    const diff = metrics.swingScore - firstScore;
    if (diff > 0) {
      el('scoreDeltaBadge').textContent = `+${diff} pts better than your first swing`;
      el('scoreDeltaBadge').style.color = 'var(--accent-emerald)';
    } else if (diff < 0) {
      el('scoreDeltaBadge').textContent = `${diff} pts vs. your first swing`;
      el('scoreDeltaBadge').style.color = 'var(--accent-gold)';
    } else {
      el('scoreDeltaBadge').textContent = 'Consistent with your baseline';
    }
  } else {
    el('scoreDeltaBadge').textContent = 'Saved as your baseline swing data';
  }

  const hinge = metrics.hipHingeDeg ?? 35;
  const knee = metrics.kneeBendDeg ?? 19;
  const arm = metrics.leadArmDeg ?? 170;

  el('valHinge').textContent = `${hinge}°`;
  if (metrics.isSinglePhoto && metrics.detectedPoseLabel === 'High Finish') {
    el('hintHinge').textContent = 'Tall posted finish posture';
  } else {
    el('hintHinge').textContent =
      hinge >= 28 && hinge <= 46
        ? 'Athletic hip bow (30°–45° ideal)'
        : hinge < 28
          ? 'Slightly upright — bow more from hips'
          : 'Deep forward bend';
  }

  el('valKnee').textContent = `${knee}°`;
  if (metrics.isSinglePhoto && metrics.detectedPoseLabel === 'High Finish') {
    el('hintKnee').textContent = 'Posted onto front leg';
  } else {
    el('hintKnee').textContent =
      knee >= 13 && knee <= 28
        ? 'Soft athletic flex (14°–26° ideal)'
        : knee < 13
          ? 'Slightly stiff — soften knees'
          : 'Deep squat — stand a bit taller';
  }

  if (metrics.isSinglePhoto) {
    el('valTakeaway').textContent = `${arm}° Arm`;
    el('hintTakeaway').textContent = `${metrics.detectedPoseLabel} • ${arm >= 162 ? 'Straight lead arm' : 'Soft elbow'}`;
    el('valHead').textContent = `${metrics.addrSpineDeg}° Spine`;
    el('hintHead').textContent = 'Single photo posture check';
    el('valPath').textContent = `${metrics.finishBalancePct}% Bal`;
    el('hintPath').textContent = 'Drop burst photos or video for takeaway & tempo';
  } else {
    const takeShort = (metrics.takeawayLabel || 'On-Plane Takeaway').replace(' Takeaway', '');
    el('valTakeaway').textContent = takeShort;
    el('hintTakeaway').textContent = `Lead arm ${arm}° (${arm >= 162 ? 'straight width' : 'slightly bent'})`;

    const steadyWord =
      metrics.headDriftIn <= 1.8 ? 'Very Steady' : metrics.headDriftIn <= 3.0 ? 'Steady' : 'Moved a Bit';
    el('valHead').textContent = `${metrics.headDriftIn} in`;
    el('hintHead').textContent = `${steadyWord} (under 2.0 in ideal)`;

    el('valPath').textContent = `${metrics.tempoRatio} : 1`;
    el('hintPath').textContent = `Balance ${metrics.finishBalancePct}% • ${Math.abs(metrics.planeDiffDeg) <= 3.2 ? 'On-plane path' : 'Slightly off-plane'}`;
  }

  el('tipText').textContent = metrics.coaching?.prescribedDrill || 'Hold your finish balanced for 3 seconds.';
}

/**
 * Analyzes uploaded photo/video to render the view, then saves ONLY the collected data (zero photo saved).
 */
async function processAndSaveDataOnly(ingested, label = 'Swing') {
  try {
    el('stagePlaceholder').classList.add('hidden');
    resetViewport();
    setBusy(true, 'Analyzing swing positions...');

    const analysis = await analyzeGolfSwing(ingested, { club: 'Driver' }, (msg) => setBusy(true, msg));
    state.currentAnalysis = analysis;
    redrawCanvas();
    el('toggleArcBtn').disabled = false;

    // Save ONLY numerical telemetry data (zero photo/image data stored!)
    await saveSwingDataRecord({
      captureMode: analysis.isSinglePhoto ? 'Single Photo' : 'Swing Sequence',
      metrics: analysis.metrics
    });

    await refreshProgressSection();
    displayPlainStats(analysis.metrics);
    setBusy(false);
    showToast(`${label} analyzed — swing data saved.`);
  } catch (err) {
    console.error(err);
    setBusy(false);
    showToast(err.message || 'Could not read that photo or video.');
  }
}

async function runSampleSwing() {
  try {
    el('stagePlaceholder').classList.add('hidden');
    setBusy(true, 'Loading sample swing...');
    const ingested = await decodeVideoFrames('./assets/sample-driver-swing.mp4', 34, (msg) => setBusy(true, msg));
    await processAndSaveDataOnly(ingested, 'Sample swing');
  } catch (err) {
    console.error(err);
    setBusy(false);
    showToast('Could not load sample swing.');
  }
}

async function handleFiles(files) {
  if (!files || files.length === 0) return;
  try {
    el('stagePlaceholder').classList.add('hidden');
    setBusy(true, 'Reading your photo...');
    const ingested = await ingestSwingFiles(files, (msg) => setBusy(true, msg));
    await processAndSaveDataOnly(ingested, 'Swing');
  } catch (err) {
    console.error(err);
    setBusy(false);
    showToast(err.message || 'Please choose a photo or video file.');
  }
}

async function refreshProgressSection() {
  state.records = await getAllSwingRecords();
  const count = state.records.length;
  el('clearHistoryBtn').style.display = count > 0 ? 'inline-flex' : 'none';

  const summary = computeImprovementSummary(state.records);
  if (count >= 2 && !summary.isSingle) {
    el('gainPillsRow').style.display = 'grid';
    el('gainScore').textContent = `${summary.scoreGain >= 0 ? '+' : ''}${summary.scoreGain} pts (${summary.baseScore} → ${summary.currScore})`;
    el('gainHead').textContent =
      summary.headDriftPct >= 0 ? `${summary.headDriftPct}% steadier` : `${summary.currHead} in avg`;
    el('gainPosture').textContent =
      summary.spineGainPct >= 0 ? `${summary.spineGainPct}% more consistent` : `${summary.currSpine}° avg`;
    el('progressSubtitle').textContent = `Tracking data from ${count} swings (zero photos stored):`;
  } else {
    el('gainPillsRow').style.display = 'none';
    el('progressSubtitle').textContent =
      count === 1
        ? '1 swing data record saved. Upload your next swing anytime to calculate your improvement.'
        : 'Only your swing numbers are stored to track your improvement across sessions.';
  }

  renderTrendChart(el('trendChartContainer'), state.records, 'swingScore');

  const logList = el('dataLogList');
  if (count === 0) {
    logList.innerHTML = '';
    return;
  }

  const newestFirst = [...state.records].sort((a, b) => b.timestamp - a.timestamp);
  logList.innerHTML = newestFirst
    .map((r, idx) => {
      const dt = new Date(r.timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      });
      const m = r.metrics;
      const num = count - idx;
      return `
        <div class="data-log-row tabular" data-open-id="${r.id}">
          <div class="data-log-metrics">
            <strong style="color:var(--accent-gold-bright);">Swing #${num} &bull; ${dt}</strong>
            <span>Score: <strong>${m.swingScore}/100</strong></span>
            <span>Hinge: <strong>${m.hipHingeDeg ?? 35}°</strong></span>
            <span>Knee: <strong>${m.kneeBendDeg ?? 19}°</strong></span>
            <span>Takeaway: <strong>${(m.takeawayLabel || 'On-Plane').replace(' Takeaway', '')}</strong></span>
            <span>Head: <strong>${m.isSinglePhoto ? m.addrSpineDeg + '°' : m.headDriftIn + ' in'}</strong></span>
          </div>
          <button class="row-delete-btn" data-del-id="${r.id}" aria-label="Delete swing data">Remove</button>
        </div>
      `;
    })
    .join('');

  logList.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteSwingRecord(btn.dataset.delId);
      await refreshProgressSection();
      showToast('Removed swing data record.');
    });
  });

  logList.querySelectorAll('[data-open-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const item = state.records.find((r) => r.id === row.dataset.openId);
      if (!item) return;
      const dt = new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      state.currentAnalysis = null;
      el('stagePlaceholder').classList.add('hidden');
      el('toggleArcBtn').disabled = true;
      resetViewport();
      drawSavedDataBlueprint(item.metrics, dt);
      displayPlainStats(item.metrics);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

async function init() {
  initViewerZoomAndPan();
  await refreshProgressSection();

  const openPicker = () => el('swingFileInput').click();
  el('topUploadBtn').addEventListener('click', openPicker);
  el('mainUploadBtn').addEventListener('click', openPicker);
  el('swingFileInput').addEventListener('change', (e) => handleFiles(e.target.files));

  el('topSampleBtn').addEventListener('click', runSampleSwing);
  el('mainSampleBtn').addEventListener('click', runSampleSwing);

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

  el('toggleArcBtn').addEventListener('click', () => {
    state.showArc = !state.showArc;
    el('toggleArcBtn').classList.toggle('active', state.showArc);
    el('toggleArcLabel').textContent = state.showArc ? 'Swing Arc: On' : 'Swing Arc: Off';
    redrawCanvas();
  });

  el('loadDemoBtn').addEventListener('click', async () => {
    await seedExampleDataHistory();
    await refreshProgressSection();
    if (state.currentAnalysis) displayPlainStats(state.currentAnalysis.metrics);
    showToast('Loaded example swing data history.');
  });

  el('clearHistoryBtn').addEventListener('click', async () => {
    await clearAllSwingRecords();
    await refreshProgressSection();
    showToast('Cleared all saved swing data.');
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
