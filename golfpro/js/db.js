/**
 * SwingArc — Pure Telemetry Data Store (IndexedDB)
 * Stores ONLY compact numerical swing metrics collected from photos/videos (zero saved images).
 */

const DB_NAME = 'SwingArcDataOnly_DB';
const DB_VERSION = 1;
const STORE_NAME = 'swing_metrics';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Saves ONLY the numerical data extracted from the swing (no photo/image pixels).
 */
export async function saveSwingDataRecord(recordInput) {
  const db = await openDB();
  const m = recordInput.metrics || {};
  const record = {
    id: recordInput.id || `data_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: recordInput.timestamp || Date.now(),
    captureMode: recordInput.captureMode || (m.isSinglePhoto ? 'Single Photo' : 'Swing Sequence'),
    isDemoSeed: Boolean(recordInput.isDemoSeed),
    metrics: {
      isSinglePhoto: Boolean(m.isSinglePhoto),
      detectedPoseLabel: m.detectedPoseLabel || 'Full Swing',
      swingScore: Number(m.swingScore || 0),
      hipHingeDeg: Number(m.hipHingeDeg ?? 35),
      kneeBendDeg: Number(m.kneeBendDeg ?? 19),
      leadArmDeg: Number(m.leadArmDeg ?? 170),
      takeawayLabel: m.takeawayLabel || 'On-Plane Takeaway',
      tempoRatio: Number(m.tempoRatio || 3.0),
      backswingMs: Number(m.backswingMs || 810),
      downswingMs: Number(m.downswingMs || 270),
      headDriftIn: Number(m.headDriftIn || 0),
      addrSpineDeg: Number(m.addrSpineDeg || 34),
      impSpineDeg: Number(m.impSpineDeg || 34),
      spineDeltaDeg: Number(m.spineDeltaDeg || 0),
      planeDiffDeg: Number(m.planeDiffDeg || 0),
      planeLabel: m.planeLabel || 'On-Plane',
      finishBalancePct: Number(m.finishBalancePct || 85),
      coaching: {
        topStrength: m.coaching?.topStrength || '',
        priorityTitle: m.coaching?.priorityTitle || '',
        priorityDetail: m.coaching?.priorityDetail || '',
        prescribedDrill: m.coaching?.prescribedDrill || ''
      }
    }
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllSwingRecords() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const list = req.result || [];
      list.sort((a, b) => a.timestamp - b.timestamp);
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSwingRecord(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllSwingRecords() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function computeImprovementSummary(records) {
  if (!records || records.length === 0) {
    return { hasHistory: false, count: 0 };
  }
  const sorted = [...records].sort((a, b) => a.timestamp - b.timestamp);
  if (sorted.length === 1) {
    const m = sorted[0].metrics;
    return { hasHistory: true, isSingle: true, count: 1, baseline: m, latest: m };
  }

  const win = sorted.length >= 4 ? 2 : 1;
  const avg = (arr, key) => arr.reduce((acc, r) => acc + Number(r.metrics[key] || 0), 0) / arr.length;

  const firstSlice = sorted.slice(0, win);
  const lastSlice = sorted.slice(-win);

  const baseScore = avg(firstSlice, 'swingScore');
  const currScore = avg(lastSlice, 'swingScore');
  const baseHead = avg(firstSlice, 'headDriftIn');
  const currHead = avg(lastSlice, 'headDriftIn');
  const baseSpine = avg(firstSlice, 'spineDeltaDeg');
  const currSpine = avg(lastSlice, 'spineDeltaDeg');

  return {
    hasHistory: true,
    isSingle: false,
    count: sorted.length,
    baseline: sorted[0].metrics,
    latest: sorted[sorted.length - 1].metrics,
    baseScore: Math.round(baseScore),
    currScore: Math.round(currScore),
    scoreGain: Math.round(currScore - baseScore),
    baseHead: Number(baseHead.toFixed(1)),
    currHead: Number(currHead.toFixed(1)),
    headDriftPct: baseHead > 0.2 ? Math.round(((baseHead - currHead) / baseHead) * 100) : 0,
    baseSpine: Number(baseSpine.toFixed(1)),
    currSpine: Number(currSpine.toFixed(1)),
    spineGainPct: baseSpine > 0.2 ? Math.round(((baseSpine - currSpine) / baseSpine) * 100) : 0
  };
}

/**
 * Seeds 8 pure numerical progression records over 6 weeks (zero image bytes stored).
 */
export async function seedExampleDataHistory() {
  const existing = await getAllSwingRecords();
  for (const r of existing) {
    if (r.isDemoSeed) await deleteSwingRecord(r.id);
  }

  const now = Date.now();
  const dayMs = 86400 * 1000;
  const rows = [
    { daysAgo: 42, score: 66, hinge: 21, knee: 33, arm: 151, take: 'Inside Takeaway', tempo: 2.24, head: 3.9, spine: 8.4, plane: 6.4, bal: 74 },
    { daysAgo: 36, score: 70, hinge: 24, knee: 30, arm: 155, take: 'Inside Takeaway', tempo: 2.38, head: 3.5, spine: 7.5, plane: 5.1, bal: 78 },
    { daysAgo: 29, score: 74, hinge: 27, knee: 27, arm: 159, take: 'On-Plane Takeaway', tempo: 2.52, head: 3.0, spine: 6.2, plane: 3.9, bal: 81 },
    { daysAgo: 23, score: 78, hinge: 30, knee: 24, arm: 163, take: 'On-Plane Takeaway', tempo: 2.68, head: 2.6, spine: 5.1, plane: 2.7, bal: 84 },
    { daysAgo: 17, score: 82, hinge: 32, knee: 22, arm: 166, take: 'On-Plane Takeaway', tempo: 2.81, head: 2.2, spine: 4.1, plane: 1.6, bal: 87 },
    { daysAgo: 11, score: 85, hinge: 34, knee: 21, arm: 169, take: 'On-Plane Takeaway', tempo: 2.89, head: 1.8, spine: 3.4, plane: 0.8, bal: 90 },
    { daysAgo: 5,  score: 88, hinge: 35, knee: 19, arm: 172, take: 'On-Plane Takeaway', tempo: 3.04, head: 1.5, spine: 2.7, plane: -0.4, bal: 92 },
    { daysAgo: 1,  score: 91, hinge: 36, knee: 19, arm: 174, take: 'On-Plane Takeaway', tempo: 2.98, head: 1.3, spine: 2.3, plane: -0.6, bal: 94 }
  ];

  for (const p of rows) {
    await saveSwingDataRecord({
      timestamp: now - p.daysAgo * dayMs,
      captureMode: 'Swing Data',
      isDemoSeed: true,
      metrics: {
        isSinglePhoto: false,
        detectedPoseLabel: 'Full Swing',
        swingScore: p.score,
        hipHingeDeg: p.hinge,
        kneeBendDeg: p.knee,
        leadArmDeg: p.arm,
        takeawayLabel: p.take,
        tempoRatio: p.tempo,
        backswingMs: Math.round(270 * p.tempo),
        downswingMs: 270,
        headDriftIn: p.head,
        addrSpineDeg: 35.0,
        impSpineDeg: Number((35.0 - p.spine).toFixed(1)),
        spineDeltaDeg: p.spine,
        planeDiffDeg: p.plane,
        planeLabel: p.plane > 3.2 ? 'Slightly Steep' : 'On Plane',
        finishBalancePct: p.bal,
        coaching: {
          topStrength: p.score >= 82 ? 'Smooth rhythm and steady head position.' : 'Balanced setup posture.',
          priorityTitle: p.plane > 3.2 ? 'Shallow Downswing Path' : 'Keep Consistent Rhythm',
          priorityDetail: `Head drift ${p.head} in, spine shift ${p.spine}°.`,
          prescribedDrill:
            p.plane > 3.2
              ? 'Drop your hands smoothly inside on the start of the downswing before rotating your chest.'
              : 'Great swing consistency — focus on holding a balanced 3-second finish.'
        }
      }
    });
  }
}
