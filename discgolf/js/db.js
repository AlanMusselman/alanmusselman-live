/**
 * ChainArc — Pure Disc Golf Throw Telemetry Store (IndexedDB, Zero Saved Photos)
 */

const DB_NAME = 'ChainArcDiscGolf_DB';
const DB_VERSION = 1;
const STORE_NAME = 'throw_metrics';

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

export async function saveThrowDataRecord(input) {
  const db = await openDB();
  const m = input.metrics || {};
  const record = {
    id: input.id || `throw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: input.timestamp || Date.now(),
    isDemoSeed: Boolean(input.isDemoSeed),
    metrics: {
      isSinglePhoto: Boolean(m.isSinglePhoto),
      detectedPhase: m.detectedPhase || 'X-Step Backhand',
      throwScore: Number(m.throwScore || 0),
      reachArmDeg: Number(m.reachArmDeg ?? 172),
      roundingLabel: m.roundingLabel || 'Straight Pull (No Rounding)',
      powerPocketDeg: Number(m.powerPocketDeg ?? 92),
      plantBraceDeg: Number(m.plantBraceDeg ?? 166),
      kneeFlexDeg: Number(m.kneeFlexDeg ?? 14),
      hipHingeDeg: Number(m.hipHingeDeg ?? 27),
      releaseLabel: m.releaseLabel || 'Flat Clean Snap',
      coachingTip: m.coachingTip || ''
    }
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllThrowRecords() {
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

export async function deleteThrowRecord(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllThrowRecords() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function computeThrowImprovement(records) {
  if (!records || records.length === 0) return { hasHistory: false, count: 0 };
  const sorted = [...records].sort((a, b) => a.timestamp - b.timestamp);
  if (sorted.length === 1) {
    return { hasHistory: true, isSingle: true, count: 1, latest: sorted[0].metrics };
  }

  const win = sorted.length >= 4 ? 2 : 1;
  const avg = (arr, k) => arr.reduce((a, r) => a + Number(r.metrics[k] || 0), 0) / arr.length;
  const first = sorted.slice(0, win);
  const last = sorted.slice(-win);

  const baseScore = Math.round(avg(first, 'throwScore'));
  const currScore = Math.round(avg(last, 'throwScore'));
  const baseArm = Math.round(avg(first, 'reachArmDeg'));
  const currArm = Math.round(avg(last, 'reachArmDeg'));
  const baseBrace = Math.round(avg(first, 'plantBraceDeg'));
  const currBrace = Math.round(avg(last, 'plantBraceDeg'));

  return {
    hasHistory: true,
    isSingle: false,
    count: sorted.length,
    baseScore,
    currScore,
    scoreGain: currScore - baseScore,
    baseArm,
    currArm,
    armGain: currArm - baseArm,
    baseBrace,
    currBrace,
    braceGain: currBrace - baseBrace
  };
}

export async function seedExampleThrowHistory() {
  const existing = await getAllThrowRecords();
  for (const r of existing) {
    if (r.isDemoSeed) await deleteThrowRecord(r.id);
  }

  const now = Date.now();
  const dayMs = 86400 * 1000;
  const rows = [
    { daysAgo: 38, score: 65, arm: 146, pocket: 126, brace: 144, hinge: 18, round: 'Slight Chest Rounding' },
    { daysAgo: 31, score: 70, arm: 152, pocket: 119, brace: 148, hinge: 21, round: 'Slight Chest Rounding' },
    { daysAgo: 25, score: 75, arm: 158, pocket: 112, brace: 153, hinge: 23, round: 'Straight Pull (No Rounding)' },
    { daysAgo: 19, score: 80, arm: 164, pocket: 104, brace: 158, hinge: 25, round: 'Straight Pull (No Rounding)' },
    { daysAgo: 13, score: 84, arm: 168, pocket: 98,  brace: 162, hinge: 26, round: 'Straight Pull (No Rounding)' },
    { daysAgo: 7,  score: 88, arm: 172, pocket: 95,  brace: 165, hinge: 27, round: 'Straight Pull (No Rounding)' },
    { daysAgo: 2,  score: 91, arm: 175, pocket: 92,  brace: 167, hinge: 27, round: 'Straight Pull (No Rounding)' }
  ];

  for (const p of rows) {
    await saveThrowDataRecord({
      timestamp: now - p.daysAgo * dayMs,
      isDemoSeed: true,
      metrics: {
        isSinglePhoto: false,
        detectedPhase: 'X-Step Backhand Drive',
        throwScore: p.score,
        reachArmDeg: p.arm,
        roundingLabel: p.round,
        powerPocketDeg: p.pocket,
        plantBraceDeg: p.brace,
        kneeFlexDeg: 180 - p.brace,
        hipHingeDeg: p.hinge,
        releaseLabel: p.score >= 80 ? 'Flat Clean Snap' : 'Slight Nose-Up',
        coachingTip:
          p.score >= 84
            ? 'Crisp 90° power pocket and firm plant brace — keep the disc nose flat through release.'
            : 'Reach straight back away from the basket to eliminate rounding and lead forward with your elbow.'
      }
    });
  }
}
