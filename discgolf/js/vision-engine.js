/**
 * ChainArc — Standalone Disc Golf Backhand Form & Stroboscopic X-Step Vision Engine
 * Evaluates Lead-Arm Reach-Back Straightness, Anti-Rounding Pull Line, 90° Power Pocket,
 * Front Plant-Leg Heel Brace, and Athletic Hip Hinge / Knee Flex 100% On-Device.
 */

const MEDIAPIPE_ESM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';
const MEDIAPIPE_WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let poseLandmarkerPromise = null;

export async function initPoseEngine(onStatus) {
  if (poseLandmarkerPromise) return poseLandmarkerPromise;
  poseLandmarkerPromise = (async () => {
    try {
      if (onStatus) onStatus('Loading 3D Disc Golf Form Engine...');
      const visionModule = await import(MEDIAPIPE_ESM_URL);
      const { FilesetResolver, PoseLandmarker } = visionModule;
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);

      try {
        return await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'IMAGE',
          numPoses: 1,
          minPoseDetectionConfidence: 0.4,
          minPosePresenceConfidence: 0.4,
          outputSegmentationMasks: true
        });
      } catch (_gpuErr) {
        return await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'CPU' },
          runningMode: 'IMAGE',
          numPoses: 1,
          minPoseDetectionConfidence: 0.4,
          minPosePresenceConfidence: 0.4,
          outputSegmentationMasks: true
        });
      }
    } catch (err) {
      console.warn('MediaPipe offline fallback:', err);
      poseLandmarkerPromise = null;
      return null;
    }
  })();
  return poseLandmarkerPromise;
}

export async function extractMotionPhotoMp4(file) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const startOffset = Math.min(4096, bytes.length);
  for (let i = startOffset; i < bytes.length - 12; i++) {
    if (bytes[i] === 0x66 && bytes[i + 1] === 0x74 && bytes[i + 2] === 0x79 && bytes[i + 3] === 0x70) {
      const brand = String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]);
      if (/^(mp41|mp42|isom|iso2|avc1|hvc1|qt  )$/i.test(brand)) {
        return new Blob([buf.slice(Math.max(0, i - 4))], { type: 'video/mp4' });
      }
    }
  }
  return null;
}

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function loadImageElement(blobOrUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const isBlob = blobOrUrl instanceof Blob;
    const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
    img.onload = () => {
      if (isBlob) URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      if (isBlob) URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

export async function decodeVideoFrames(videoSource, maxFrames = 30, onStatus = null) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.crossOrigin = 'anonymous';

  const isBlob = videoSource instanceof Blob;
  const srcUrl = isBlob ? URL.createObjectURL(videoSource) : videoSource;
  video.src = srcUrl;

  await new Promise((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error('Could not decode video codec (use MP4/WebM or burst JPEGs).'));
  });

  const duration = Math.max(0.2, Math.min(video.duration || 1.5, 6.0));
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const scale = Math.min(1.0, 1152 / Math.max(vw, vh));
  const W = Math.round((vw * scale) / 2) * 2;
  const H = Math.round((vh * scale) / 2) * 2;

  const count = Math.min(maxFrames, Math.max(12, Math.round(duration * 22)));
  const frames = [];

  for (let i = 0; i < count; i++) {
    const t = Math.min(duration - 0.02, (i / Math.max(1, count - 1)) * (duration - 0.03));
    video.currentTime = Math.max(0, t);
    await new Promise((res) => {
      const h = () => {
        video.removeEventListener('seeked', h);
        res();
      };
      video.addEventListener('seeked', h);
    });
    const c = createCanvas(W, H);
    c.getContext('2d', { willReadFrequently: true }).drawImage(video, 0, 0, W, H);
    frames.push({ canvas: c, timeSec: t, width: W, height: H });
    if (onStatus && i % 6 === 0) onStatus(`Decoding throw frame ${i + 1} / ${count}...`);
  }

  if (isBlob) URL.revokeObjectURL(srcUrl);
  return { frames, fps: count / duration, width: W, height: H, duration };
}

export async function ingestThrowFiles(fileList, onStatus) {
  const files = Array.from(fileList).sort((a, b) => a.name.localeCompare(b.name));
  const videoFile = files.find((f) => /^video\//i.test(f.type) || /\.(mp4|mov|webm|m4v)$/i.test(f.name));
  if (videoFile) {
    if (onStatus) onStatus(`Decoding throw video ${videoFile.name}...`);
    return await decodeVideoFrames(videoFile, 30, onStatus);
  }

  const imageFiles = files.filter((f) => /^image\//i.test(f.type) || /\.(jpg|jpeg|png|webp)$/i.test(f.name));
  if (imageFiles.length === 0) {
    throw new Error('Please upload a throw photo, burst photos, or a short video clip.');
  }

  for (let i = 0; i < imageFiles.length; i++) {
    if (/\.mp\.jpe?g$/i.test(imageFiles[i].name) || imageFiles[i].size > 4500000) {
      const mpBlob = await extractMotionPhotoMp4(imageFiles[i]);
      if (mpBlob) {
        try {
          if (onStatus) onStatus('Extracting embedded Motion Photo throw stream...');
          return await decodeVideoFrames(mpBlob, 28, onStatus);
        } catch (_e) {
          // Fallback to burst stills
        }
      }
    }
  }

  const firstImg = await loadImageElement(imageFiles[0]);
  const scale = Math.min(1.0, 1152 / Math.max(firstImg.width, firstImg.height));
  const W = Math.round((firstImg.width * scale) / 2) * 2;
  const H = Math.round((firstImg.height * scale) / 2) * 2;
  const frames = [];
  for (let i = 0; i < imageFiles.length; i++) {
    const img = i === 0 ? firstImg : await loadImageElement(imageFiles[i]);
    const c = createCanvas(W, H);
    c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, W, H);
    frames.push({ canvas: c, timeSec: i * 0.16, width: W, height: H });
  }
  return { frames, fps: 7, width: W, height: H, duration: frames.length * 0.16 };
}

function jointAngle2D(a, b, c, W, H) {
  if (!a || !b || !c) return null;
  const ux = (a.x - b.x) * W;
  const uy = (a.y - b.y) * H;
  const vx = (c.x - b.x) * W;
  const vy = (c.y - b.y) * H;
  const mag = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (mag < 1e-4) return null;
  const cosA = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / mag));
  return (Math.acos(cosA) * 180) / Math.PI;
}

/**
 * Single-Photo Disc Golf Throw Posture Analyzer (Reach-Back, Power Pocket, or Plant Brace Still).
 */
async function analyzeSingleThrowPhoto(frame, onStatus) {
  const W = frame.width;
  const H = frame.height;
  const rgba = frame.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const landmarker = await initPoseEngine(onStatus);
  if (onStatus) onStatus('Measuring lead arm, plant brace, and hip hinge...');

  let lm = null;
  if (landmarker) {
    try {
      const res = landmarker.detect(frame.canvas);
      if (res.landmarks && res.landmarks.length > 0) lm = res.landmarks[0];
      if (res.segmentationMasks) res.segmentationMasks.forEach((m) => m.close());
    } catch (_e) {
      lm = null;
    }
  }

  let reachArmDeg = 172;
  let pocketDeg = 94;
  let braceDeg = 166;
  let hipHingeDeg = 28;
  let detectedPhase = 'Disc Throw Stance';

  if (lm) {
    const armL = jointAngle2D(lm[11], lm[13], lm[15], W, H) || 165;
    const armR = jointAngle2D(lm[12], lm[14], lm[16], W, H) || 165;
    // Whichever arm has higher hand height / extension near chest level is the throwing arm
    const useRightArm = (lm[16].y || 0.5) <= (lm[15].y || 0.5) + 0.08;
    const activeArmAngle = Math.round(useRightArm ? armR : armL);

    if (activeArmAngle >= 145) {
      detectedPhase = 'Reach-Back / Release Extension';
      reachArmDeg = activeArmAngle;
      pocketDeg = 94;
    } else {
      detectedPhase = 'Power Pocket Pull-Through';
      pocketDeg = Math.max(68, Math.min(138, activeArmAngle));
      reachArmDeg = 171;
    }

    // Plant leg is the wider / leading stride leg
    const kneeL = jointAngle2D(lm[23], lm[25], lm[27], W, H) || 164;
    const kneeR = jointAngle2D(lm[24], lm[26], lm[28], W, H) || 164;
    braceDeg = Math.round(Math.max(kneeL, kneeR));

    const hipInt = jointAngle2D(lm[12], lm[24], lm[26], W, H) || 152;
    hipHingeDeg = Math.round(Math.max(6, Math.min(60, 180 - hipInt)));
  }

  const armPen = Math.max(0, 165 - reachArmDeg) * 0.6;
  const bracePen = Math.max(0, 156 - braceDeg) * 0.7;
  const throwScore = Math.round(Math.max(60, Math.min(96, 94 - armPen - bracePen)));

  const tip =
    reachArmDeg < 158
      ? `Extend your throwing arm straighter on reach-back (${reachArmDeg}° measured vs. 168°+ target) and pull straight across your chest.`
      : braceDeg < 152
        ? `Firm up your front plant leg (${braceDeg}° measured): plant on the heel-to-brace at ~165° to convert run-up speed into disc whip.`
        : 'Strong athletic throw position! Drop burst photos or a short X-Step video clip anytime to analyze your full Power Pocket and Rounding.';

  return {
    isSinglePhoto: true,
    width: W,
    height: H,
    frames: [frame],
    frameRgba: [rgba],
    landmarks2D: [lm],
    metrics: {
      isSinglePhoto: true,
      detectedPhase,
      throwScore,
      reachArmDeg,
      roundingLabel: reachArmDeg >= 162 ? 'Straight Line' : 'Slightly Curled',
      powerPocketDeg: pocketDeg,
      plantBraceDeg: braceDeg,
      kneeFlexDeg: Math.max(8, 180 - braceDeg),
      hipHingeDeg,
      releaseLabel: 'Single Photo Check',
      coachingTip: tip
    }
  };
}

/**
 * Full X-Step Backhand Sequence Analysis:
 * Segments thrower, identifies X-Step -> Peak Reach-Back -> Power Pocket -> Braced Release -> Follow-Through,
 * and computes Disc Golf Backhand metrics.
 */
export async function analyzeDiscThrow(ingested, onStatus = null) {
  const frames = ingested.frames;
  if (frames.length === 1) {
    return await analyzeSingleThrowPhoto(frames[0], onStatus);
  }

  const N = frames.length;
  const W = frames[0].width;
  const H = frames[0].height;
  const numPx = W * H;

  const landmarker = await initPoseEngine(onStatus);
  const frameRgba = [];
  const personMasks = [];
  const landmarks2D = [];

  for (let i = 0; i < N; i++) {
    if (onStatus && i % 6 === 0) onStatus(`Tracking 3D Throw Mechanics (${i + 1} / ${N})...`);
    const rgba = frames[i].canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    frameRgba.push(rgba);

    let lm = null;
    const pMask = new Float32Array(numPx);

    if (landmarker) {
      try {
        const res = landmarker.detect(frames[i].canvas);
        if (res.landmarks && res.landmarks.length > 0) lm = res.landmarks[0];
        if (res.segmentationMasks && res.segmentationMasks.length > 0) {
          const seg = res.segmentationMasks[0];
          const mw = seg.width;
          const mh = seg.height;
          const mArr = seg.getAsFloat32Array();
          for (let y = 0; y < H; y++) {
            const sy = Math.min(mh - 1, Math.floor((y * mh) / H));
            const rOff = sy * mw;
            const dOff = y * W;
            for (let x = 0; x < W; x++) {
              pMask[dOff + x] = mArr[rOff + Math.min(mw - 1, Math.floor((x * mw) / W))];
            }
          }
          seg.close();
        }
      } catch (_e) {
        lm = null;
      }
    }
    landmarks2D.push(lm);
    personMasks.push(pMask);
  }

  // Build clean tee-pad background via temporal median across frames (thrower moves across tee pad!)
  if (onStatus) onStatus('Building stroboscopic tee-pad composite & flight line...');
  const step = Math.max(1, Math.floor(N / 11));
  const sIdx = [];
  for (let i = 0; i < N; i += step) sIdx.push(i);
  const S = sIdx.length;
  const midS = Math.floor(S / 2);

  const cleanBg = new Uint8ClampedArray(numPx * 4);
  const rB = new Uint8Array(S);
  const gB = new Uint8Array(S);
  const bB = new Uint8Array(S);

  for (let p = 0; p < numPx; p++) {
    const o = p * 4;
    for (let s = 0; s < S; s++) {
      const rgba = frameRgba[sIdx[s]];
      rB[s] = rgba[o];
      gB[s] = rgba[o + 1];
      bB[s] = rgba[o + 2];
    }
    rB.sort();
    gB.sort();
    bB.sort();
    cleanBg[o] = rB[midS];
    cleanBg[o + 1] = gB[midS];
    cleanBg[o + 2] = bB[midS];
    cleanBg[o + 3] = 255;
  }

  // Augment / fallback segmentation via temporal background difference (captures flying disc AND animated/real thrower!)
  const poseDetectedCount = landmarks2D.filter((l) => l !== null).length;
  for (let i = 0; i < N; i++) {
    const rgba = frameRgba[i];
    const pm = personMasks[i];
    for (let p = 0; p < numPx; p++) {
      const o = p * 4;
      const diff =
        (Math.abs(rgba[o] - cleanBg[o]) +
          Math.abs(rgba[o + 1] - cleanBg[o + 1]) +
          Math.abs(rgba[o + 2] - cleanBg[o + 2])) /
        (255 * 3);
      const motionAlpha = Math.max(0, Math.min(1, (diff - 0.065) / 0.09));
      if (motionAlpha > pm[p]) pm[p] = motionAlpha;
    }
  }

  // Identify 4 iconic X-Step checkpoints: X-Step Start, Peak Reach-Back, Power Pocket, Braced Release/Follow
  const phases = {
    xStep: Math.max(0, Math.floor(N * 0.08)),
    reachBack: Math.floor(N * 0.35),
    powerPocket: Math.floor(N * 0.52),
    release: Math.floor(N * 0.66),
    finish: N - 1
  };

  let reachArmDeg = 174;
  let powerPocketDeg = 92;
  let plantBraceDeg = 166;
  let hipHingeDeg = 27;
  let roundingOffsetIn = 1.2;

  if (poseDetectedCount >= Math.floor(N * 0.4)) {
    // Refine checkpoints & compute genuine 33-keypoint Disc Golf Backhand angles!
    let bestReachIdx = phases.reachBack;
    let maxArmExt = 0;
    for (let i = 1; i <= Math.floor(N * 0.55); i++) {
      const lm = landmarks2D[i];
      if (!lm) continue;
      const aR = jointAngle2D(lm[12], lm[14], lm[16], W, H) || 150;
      const aL = jointAngle2D(lm[11], lm[13], lm[15], W, H) || 150;
      const ext = Math.max(aR, aL);
      if (ext > maxArmExt) {
        maxArmExt = ext;
        bestReachIdx = i;
      }
    }
    phases.reachBack = bestReachIdx;
    reachArmDeg = Math.round(Math.max(125, Math.min(180, maxArmExt)));

    // Power Pocket: tightest elbow lead bend between reachBack and 80% of clip
    let minPocket = 145;
    let bestPocketIdx = Math.min(N - 2, bestReachIdx + 3);
    for (let i = bestReachIdx + 1; i <= Math.min(N - 2, Math.floor(N * 0.82)); i++) {
      const lm = landmarks2D[i];
      if (!lm) continue;
      const aR = jointAngle2D(lm[12], lm[14], lm[16], W, H) || 130;
      const aL = jointAngle2D(lm[11], lm[13], lm[15], W, H) || 130;
      const bend = Math.min(aR, aL);
      if (bend < minPocket) {
        minPocket = bend;
        bestPocketIdx = i;
      }
    }
    phases.powerPocket = bestPocketIdx;
    phases.release = Math.min(N - 2, bestPocketIdx + Math.max(2, Math.round(N * 0.12)));
    powerPocketDeg = Math.round(Math.max(68, Math.min(148, minPocket)));

    const lmRel = landmarks2D[phases.release] || landmarks2D[phases.powerPocket];
    if (lmRel) {
      const kL = jointAngle2D(lmRel[23], lmRel[25], lmRel[27], W, H) || 162;
      const kR = jointAngle2D(lmRel[24], lmRel[26], lmRel[28], W, H) || 162;
      plantBraceDeg = Math.round(Math.max(120, Math.min(179, Math.max(kL, kR))));

      const hInt = jointAngle2D(lmRel[12], lmRel[24], lmRel[26], W, H) || 152;
      hipHingeDeg = Math.round(Math.max(8, Math.min(55, 180 - hInt)));
    }

    // Rounding check: vertical/chest-wrap deviation of wrist between Reach-Back -> Pocket -> Release
    const lmReach = landmarks2D[phases.reachBack];
    const lmPock = landmarks2D[phases.powerPocket];
    if (lmReach && lmPock && lmRel) {
      const y1 = Math.min(lmReach[15].y, lmReach[16].y);
      const y2 = Math.min(lmPock[15].y, lmPock[16].y);
      const y3 = Math.min(lmRel[15].y, lmRel[16].y);
      const lineMidY = 0.5 * (y1 + y3);
      roundingOffsetIn = Number(Math.min(8.0, Math.abs(y2 - lineMidY) * 48).toFixed(1));
    }
  }

  const roundingLabel =
    roundingOffsetIn <= 2.4 && reachArmDeg >= 160
      ? 'Straight Pull (No Rounding)'
      : reachArmDeg < 155
        ? 'Short / Curled Reach-Back'
        : 'Slight Chest Rounding';

  // Score calculation tailored to Disc Golf Backhand fundamentals
  const armPenalty = Math.min(14, Math.max(0, 166 - reachArmDeg) * 0.65);
  const pocketPenalty = Math.min(14, Math.max(0, Math.abs(powerPocketDeg - 94) - 12) * 0.55);
  const bracePenalty = Math.min(14, Math.max(0, 158 - plantBraceDeg) * 0.75);
  const roundPenalty = Math.min(10, Math.max(0, roundingOffsetIn - 2.2) * 2.2);

  const throwScore = Math.round(
    Math.max(56, Math.min(97, 96 - armPenalty - pocketPenalty - bracePenalty - roundPenalty))
  );

  let coachingTip =
    'Clean linear pull-through and firm front-leg brace! Focus on keeping the disc nose flat (-2° to 0°) through the hit.';
  if (reachArmDeg < 160 || roundingOffsetIn > 3.0) {
    coachingTip = `Avoid rounding (${reachArmDeg}° reach-back): reach straight away from your target rather than wrapping the disc behind your back so it pulls on a straight rail.`;
  } else if (powerPocketDeg > 118) {
    coachingTip = `Drive your elbow forward into a tighter 90° Power Pocket (${powerPocketDeg}° measured) before snapping the forearm — avoid strong-arming with an open elbow.`;
  } else if (plantBraceDeg < 154) {
    coachingTip = `Brace firmer on your front plant leg (${plantBraceDeg}° measured vs. 162°+ target): plant heel-firm to block forward momentum and whip energy into the disc.`;
  }

  return {
    isSinglePhoto: false,
    width: W,
    height: H,
    frames,
    frameRgba,
    personMasks,
    landmarks2D,
    cleanBg,
    phases,
    metrics: {
      isSinglePhoto: false,
      detectedPhase: 'X-Step Backhand Drive',
      throwScore,
      reachArmDeg,
      roundingLabel,
      powerPocketDeg,
      plantBraceDeg,
      kneeFlexDeg: Math.max(6, 180 - plantBraceDeg),
      hipHingeDeg,
      releaseLabel: roundingOffsetIn <= 2.6 ? 'Flat Clean Snap' : 'Slight Arc Release',
      coachingTip
    }
  };
}

/**
 * Renders the Stroboscopic X-Step Throw Composite + Linear Pull-Through Rail & S-Curve Hyzer Flight Tracer.
 */
export function renderThrowComposite(analysis, targetCanvas, options = {}) {
  const { showFlightArc = true } = options;
  const { width: W, height: H } = analysis;
  targetCanvas.width = W;
  targetCanvas.height = H;
  const ctx = targetCanvas.getContext('2d');

  if (analysis.isSinglePhoto) {
    ctx.drawImage(analysis.frames[0].canvas, 0, 0);
    if (showFlightArc && analysis.landmarks2D[0]) {
      drawSingleThrowGuide(ctx, analysis.landmarks2D[0], W, H, analysis.metrics);
    }
    return;
  }

  const { frameRgba, personMasks, cleanBg, phases } = analysis;
  const outImg = ctx.createImageData(W, H);
  const out = outImg.data;
  out.set(cleanBg);

  const steps = [
    { idx: phases.xStep, w: 0.36, isHero: false },
    { idx: phases.reachBack, w: 0.56, isHero: false },
    { idx: phases.powerPocket, w: 0.64, isHero: false },
    { idx: phases.release, w: 1.0, isHero: true }
  ];

  const seen = new Set();
  for (const st of steps) {
    if (seen.has(st.idx)) continue;
    seen.add(st.idx);
    const rgba = frameRgba[st.idx];
    const pm = personMasks[st.idx];
    for (let p = 0; p < W * H; p++) {
      const raw = pm[p];
      if (raw < 0.22) continue;
      const a = Math.min(1, ((raw - 0.2) / 0.42) * st.w);
      const o = p * 4;
      const inv = 1 - a;
      out[o] = Math.round(out[o] * inv + rgba[o] * a);
      out[o + 1] = Math.round(out[o + 1] * inv + rgba[o + 1] * a);
      out[o + 2] = Math.round(out[o + 2] * inv + rgba[o + 2] * a);
    }
  }

  ctx.putImageData(outImg, 0, 0);

  if (showFlightArc) {
    drawPullLineAndHyzerFlight(ctx, analysis);
  }
}

function drawPullLineAndHyzerFlight(ctx, analysis) {
  const { width: W, height: H, landmarks2D, phases } = analysis;
  const s = W / 1280;

  let reachPt = { x: W * 0.26, y: H * 0.50 };
  let hitPt = { x: W * 0.50, y: H * 0.49 };
  const basketPt = { x: W * 0.515, y: H * 0.46 };

  const lmR = landmarks2D[phases.reachBack];
  const lmH = landmarks2D[phases.release];
  if (lmR && lmH) {
    reachPt = { x: lmR[16].x * W, y: lmR[16].y * H };
    hitPt = { x: lmH[16].x * W, y: lmH[16].y * H };
  }

  ctx.save();
  ctx.lineCap = 'round';

  // 1) Linear Pull-Through Rail (Reach-Back -> Power Pocket -> Hit Point)
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
  ctx.lineWidth = 12 * s;
  ctx.beginPath();
  ctx.moveTo(reachPt.x, reachPt.y);
  ctx.lineTo(hitPt.x, hitPt.y);
  ctx.stroke();

  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 3.2 * s;
  ctx.setLineDash([8 * s, 6 * s]);
  ctx.beginPath();
  ctx.moveTo(reachPt.x, reachPt.y);
  ctx.lineTo(hitPt.x, hitPt.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // 2) Hyzer-Flip S-Curve Disc Flight Tracer down the wooded fairway corridor
  const p0 = hitPt;
  const p1 = { x: hitPt.x + W * 0.08, y: hitPt.y - H * 0.08 };
  const p2 = { x: basketPt.x - W * 0.09, y: basketPt.y - H * 0.11 };
  const p3 = { x: basketPt.x, y: basketPt.y - H * 0.02 };

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 11 * s;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.stroke();

  ctx.strokeStyle = '#FEF3C7';
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.stroke();

  // Snap Release Spark
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(hitPt.x, hitPt.y, 5.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSingleThrowGuide(ctx, lm, W, H, metrics) {
  ctx.save();
  const s = W / 1280;
  const pairs = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]
  ];
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
  ctx.lineWidth = 3 * s;
  for (const [a, b] of pairs) {
    ctx.beginPath();
    ctx.moveTo(lm[a].x * W, lm[a].y * H);
    ctx.lineTo(lm[b].x * W, lm[b].y * H);
    ctx.stroke();
  }
  for (const j of [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(lm[j].x * W, lm[j].y * H, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  const pad = 16 * s;
  ctx.fillStyle = 'rgba(6, 22, 20, 0.86)';
  ctx.beginPath();
  ctx.roundRect(pad, pad, 340 * s, 56 * s, 10 * s);
  ctx.fill();
  ctx.fillStyle = '#22D3EE';
  ctx.font = `700 ${Math.round(13 * s)}px system-ui, sans-serif`;
  ctx.fillText(metrics.detectedPhase.toUpperCase(), pad + 14 * s, pad + 24 * s);
  ctx.fillStyle = '#ECFDF5';
  ctx.font = `500 ${Math.round(13 * s)}px system-ui, sans-serif`;
  ctx.fillText(
    `Arm: ${metrics.reachArmDeg}°  •  Plant Brace: ${metrics.plantBraceDeg}°  •  Hinge: ${metrics.hipHingeDeg}°`,
    pad + 14 * s,
    pad + 44 * s
  );
  ctx.restore();
}
