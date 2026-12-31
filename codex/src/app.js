(function () {
  'use strict';

  const C = window.CODEX;
  const STORAGE_KEY = 'codex_uncounted_century_book_v2';

  const defaultState = {
    started: false,
    currentCoord: 'I.1894.000001.A.0',
    lastMainCoord: 'I.1894.000001.A.0',
    edition: 'A',
    compareMode: false,
    compareTarget: 'B',
    theme: 'paper',
    textSize: 'md',
    showPlates: true,
    sandMode: false,
    soundEnabled: false,
    inkFilter: 'all',
    visited: {},
    totalWordsRead: 0,
    maxDepth: 0,
    unlockedKeys: [],
    readerNotes: {},
    bookmarks: [],
    path: [],
    commentatorClicks: {},
  };

  let state = loadState();
  let activeFolio = null;
  let activeEphemera = null;
  let lampLit = false;
  let audioCtx = null;
  let cachedIndex = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      return Object.assign(JSON.parse(JSON.stringify(defaultState)), JSON.parse(raw));
    } catch (_) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function playPageTurn() {
    if (!state.soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      const dur = 0.08;
      const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.032 * Math.sin((i / data.length) * Math.PI);
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const filt = audioCtx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1700;
      src.connect(filt);
      filt.connect(audioCtx.destination);
      src.start();
    } catch (_) {}
  }

  function getUnlockedSet() {
    return new Set(state.unlockedKeys.map((k) => C.normalizeKey(k)));
  }

  function getFavoriteCommentatorName() {
    let best = 'omega', max = -1;
    Object.keys(state.commentatorClicks || {}).forEach((k) => {
      if (k !== 'all' && state.commentatorClicks[k] > max) {
        max = state.commentatorClicks[k];
        best = k;
      }
    });
    return (C.COMMENTATORS[best] || C.COMMENTATORS.omega).name;
  }

  function getSessionStats() {
    const life = C.estimateLifetimeStats(state.totalWordsRead);
    return {
      foliosRead: Object.keys(state.visited).length,
      wordsRead: state.totalWordsRead,
      maxDepth: state.maxDepth,
      notesCount: Object.values(state.readerNotes).filter((v) => String(v || '').trim().length > 0).length,
      favoriteCommentator: getFavoriteCommentatorName(),
      percentFormatted: life.percentFormatted,
      yearsRemainingContinuous: life.yearsRemainingContinuous,
    };
  }

  function applyAppearance() {
    document.documentElement.setAttribute('data-theme', state.theme || 'paper');
    document.documentElement.setAttribute('data-size', state.textSize || 'md');
    document.querySelectorAll('.pop-pill[data-theme]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-theme') === (state.theme || 'paper'));
    });
    document.querySelectorAll('.pop-pill[data-size]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-size') === (state.textSize || 'md'));
    });
    const chkP = document.getElementById('chkPlates');
    const chkS = document.getElementById('chkSandMode');
    const chkA = document.getElementById('chkSound');
    if (chkP) chkP.checked = !!state.showPlates;
    if (chkS) chkS.checked = !!state.sandMode;
    if (chkA) chkA.checked = !!state.soundEnabled;
  }

  function setLampState(on) {
    lampLit = !!on;
    const page = document.getElementById('bookPage');
    const btn = document.getElementById('btnToggleLamp');
    const pill = document.getElementById('lampPill');
    if (page) page.classList.toggle('lamp-lit', lampLit);
    if (btn) {
      btn.classList.toggle('active', lampLit);
      btn.setAttribute('aria-pressed', lampLit ? 'true' : 'false');
    }
    if (pill) pill.classList.toggle('hidden', !lampLit);
    if (lampLit) showToast('Holding page to the lamp — hidden mill watermark glowing.');
  }

  function closeAllDrawers() {
    document.getElementById('drawerBackdrop').classList.add('hidden');
    ['drawerContents', 'drawerMargins', 'drawerMysteries'].forEach((id) => {
      document.getElementById(id).classList.add('hidden');
    });
    document.getElementById('aaPopover').classList.add('hidden');
    document.getElementById('btnToggleAa').setAttribute('aria-expanded', 'false');
  }

  function openDrawer(id) {
    closeAllDrawers();
    document.getElementById('drawerBackdrop').classList.remove('hidden');
    document.getElementById(id).classList.remove('hidden');
  }

  function renderLendingSlip() {
    const tbody = document.getElementById('lendingTableBody');
    if (!tbody || !C.getLendingCardEntries) return;
    tbody.innerHTML = '';
    C.getLendingCardEntries().forEach((row) => {
      const tr = document.createElement('tr');
      if (row.violet) tr.className = 'is-today';
      tr.innerHTML = `<td>${C.escapeHTML(row.date)}</td><td>${C.escapeHTML(row.reader)}</td><td>${C.escapeHTML(row.place)}</td><td>${C.escapeHTML(row.note)}</td>`;
      tbody.appendChild(tr);
    });
  }

  function showCover() {
    closeAllDrawers();
    setLampState(false);
    document.getElementById('bookHeader').classList.add('hidden');
    document.getElementById('readerView').classList.add('hidden');
    document.getElementById('coverView').classList.remove('hidden');
    renderLendingSlip();

    const visitedCount = Object.keys(state.visited).length;
    const btnStart = document.getElementById('btnStartReading');
    const btnCont = document.getElementById('btnContinueReading');
    const note = document.getElementById('coverProgressNote');
    if (visitedCount > 0 && state.currentCoord) {
      const f = C.generateFolio(state.currentCoord, { edition: state.edition });
      btnStart.classList.add('hidden');
      btnCont.classList.remove('hidden');
      btnCont.textContent = `Continue Reading: ${f.title}`;
      note.classList.remove('hidden');
      note.textContent = `${visitedCount} chapter${visitedCount === 1 ? '' : 's'} read · ${state.unlockedKeys.length} of 5 lost days unlocked`;
    } else {
      btnStart.classList.remove('hidden');
      btnCont.classList.add('hidden');
      note.classList.add('hidden');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function showReader() {
    document.getElementById('coverView').classList.add('hidden');
    document.getElementById('bookHeader').classList.remove('hidden');
    document.getElementById('readerView').classList.remove('hidden');
  }

  function openBetweenLeaf(leftCoord, rightCoord, bitPath, basePageNum) {
    const folio = C.generateBetweenFolio(leftCoord, rightCoord, bitPath, basePageNum, { edition: state.edition });
    activeFolio = folio;
    state.currentCoord = folio.coord;
    setLampState(false);

    if (!state.visited[folio.coord]) {
      state.totalWordsRead += folio.wordCount;
    }
    state.visited[folio.coord] = {
      count: (state.visited[folio.coord] ? state.visited[folio.coord].count : 0) + 1,
      title: folio.title,
      kind: 'between',
      coord: folio.coord,
      words: folio.wordCount,
      depth: folio.depth,
      entities: folio.entities || [],
    };
    if (!state.path.some((p) => p.coord === folio.coord)) {
      state.path.push({ coord: folio.coord, title: folio.chapterLabel, kind: 'between', depth: folio.depth });
      if (state.path.length > 30) state.path = state.path.slice(-30);
    }

    saveState();
    closeAllDrawers();
    showReader();
    playPageTurn();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openChapter(coordStr, opts) {
    const options = opts || {};
    if (typeof coordStr === 'string' && coordStr.startsWith('BETWEEN:')) {
      const parts = coordStr.split(':');
      openBetweenLeaf(parts[1], parts[2], parts[3] || '1', options.basePageNum || 1);
      return;
    }

    const parsed = C.parseCoord(coordStr);
    if (!parsed) {
      showToast('That page code could not be found.');
      return;
    }

    const reqEd = options.preserveEdition
      ? (options.edition || state.edition)
      : (parsed.edition || state.edition);

    if (options.entityHint && parsed.kind === 'deep') {
      C.bindCoordToEntity(parsed.canonical, options.entityHint.entityType, options.entityHint.entityId);
    }

    const baseKey = parsed.kind === 'core'
      ? `${parsed.book}.${parsed.year}.${parsed.stack}.A.0`
      : parsed.kind === 'sealed'
        ? `S.0000.${parsed.stack}.G.0`
        : `${parsed.book}.${parsed.year}.${parsed.stack}.${reqEd}.${parsed.depth}`;

    const prevVisit = state.visited[baseKey];
    const visitCount = prevVisit ? prevVisit.count + 1 : 1;

    const folio = C.generateFolio(parsed.canonical, {
      edition: parsed.kind === 'sealed' ? 'G' : reqEd,
      sandMode: state.sandMode,
      visitCount,
      entityHint: options.entityHint,
      sessionStats: getSessionStats(),
    });

    activeFolio = folio;
    state.started = true;
    state.currentCoord = folio.coord;
    setLampState(false);
    if (folio.kind === 'core') state.lastMainCoord = folio.coord;
    if (folio.kind !== 'sealed') state.edition = folio.edition;

    if (!prevVisit) state.totalWordsRead += folio.wordCount;
    state.visited[baseKey] = {
      count: visitCount,
      title: folio.title,
      kind: folio.kind,
      coord: folio.coord,
      words: folio.wordCount,
      depth: folio.depth,
      entities: folio.entities || [],
    };
    if (folio.depth > state.maxDepth) state.maxDepth = folio.depth;

    if (!options.fromPath) {
      const idx = state.path.findIndex((p) => p.coord === folio.coord);
      if (idx !== -1 && options.trimPath) state.path = state.path.slice(0, idx + 1);
      else if (idx === -1) {
        state.path.push({ coord: folio.coord, title: folio.title, kind: folio.kind, depth: folio.depth });
        if (state.path.length > 30) state.path = state.path.slice(-30);
      }
    }

    saveState();
    closeAllDrawers();
    showReader();
    playPageTurn();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHeader() {
    if (!activeFolio) return;
    const crumb = document.getElementById('headerBreadcrumb');
    const retBtn = document.getElementById('btnReturnMainTop');
    if (activeFolio.kind === 'core') {
      const idx = C.ALL_CORE.findIndex((c) => c.coord === activeFolio.baseCoord);
      crumb.textContent = idx === 0 ? 'Front Note' : `Chapter ${idx} of ${C.ALL_CORE.length - 1}`;
      retBtn.classList.add('hidden');
    } else {
      crumb.textContent = activeFolio.chapterLabel;
      retBtn.classList.remove('hidden');
    }
    document.getElementById('hdrSealCount').textContent = `${state.unlockedKeys.length}/5`;
    const mCount = (activeFolio.marginalia || []).length + (state.readerNotes[activeFolio.coord] ? 1 : 0);
    const mBadge = document.getElementById('hdrMarginCount');
    mBadge.textContent = String(mCount);
    mBadge.classList.toggle('hidden', mCount === 0);
  }

  // Subtle graphite pencil underline injection for up to 3 entity mentions in prose
  function decoratePencilLinks(paragraphEl, folio) {
    const hints = [
      { match: 'SS Cormorant', entityType: 'vessel', entityId: 'VES-01', year: 1894, tip: 'SS Cormorant — click to read her salvage trail' },
      { match: 'HMS Albatross', entityType: 'vessel', entityId: 'VES-02', year: 1916, tip: 'HMS Albatross — click to trace Jutland 1916' },
      { match: 'R/V Borealis', entityType: 'vessel', entityId: 'VES-04', year: 1968, tip: 'R/V Borealis — click to follow her acoustic survey' },
      { match: 'Chronometer No. 412', entityType: 'artifact', entityId: 'ART-01', year: 1841, tip: 'Chronometer No. 412 — click for the maker’s record' },
      { match: 'Abbey of Santa Clara', entityType: 'location', entityId: 'LOC-02', year: 1741, tip: 'Abbey of Santa Clara — click to visit Cádiz' },
      { match: 'Station Borealis-9', entityType: 'location', entityId: 'LOC-03', year: 1968, tip: 'Station Borealis-9 — click to visit the listening post' },
      { match: 'Valletta Salt Hall', entityType: 'location', entityId: 'LOC-06', year: 1842, tip: 'Valletta Salt Hall — click to trace Lot #412' },
    ];
    if (!decoratePencilLinks._used) decoratePencilLinks._used = new Set();
    let html = paragraphEl.innerHTML;
    let added = 0;
    hints.forEach((h) => {
      if (added >= 2 || decoratePencilLinks._used.has(h.match)) return;
      if (html.includes(h.match)) {
        const idx = html.indexOf(h.match);
        // Avoid replacing inside HTML tags
        const before = html.slice(0, idx);
        if ((before.match(/</g) || []).length !== (before.match(/>/g) || []).length) return;
        const replacement = `<button type="button" class="pencil-link" data-etype="${h.entityType}" data-eid="${h.entityId}" data-year="${h.year}" title="${C.escapeHTML(h.tip)}">${C.escapeHTML(h.match)}</button>`;
        html = before + replacement + html.slice(idx + h.match.length);
        decoratePencilLinks._used.add(h.match);
        added++;
      }
    });
    if (added > 0) {
      paragraphEl.innerHTML = html;
      paragraphEl.querySelectorAll('.pencil-link').forEach((btn) => {
        btn.addEventListener('click', () => {
          const et = btn.getAttribute('data-etype');
          const eid = btn.getAttribute('data-eid');
          const yr = parseInt(btn.getAttribute('data-year'), 10) || 1894;
          const target = C.entityToCoord(et, eid, yr, (folio.depth || 0) + 1, state.edition);
          openChapter(target, { entityHint: { entityType: et, entityId: eid } });
        });
      });
    }
  }

  function renderPage() {
    if (!activeFolio) return;
    const f = activeFolio;
    const unlocked = getUnlockedSet();

    // Update backlit watermark SVG
    if (C.generateWatermarkSVG) {
      const wm = C.generateWatermarkSVG(f);
      document.getElementById('watermarkLayer').innerHTML = wm.svg;
    }

    // Update tucked ephemera tab
    if (C.getEphemeraForFolio) {
      activeEphemera = C.getEphemeraForFolio(f);
      document.getElementById('ephemeraTabLabel').textContent = activeEphemera.tabLabel;
      document.getElementById('ephemeraTabWrap').classList.remove('hidden');
    }

    document.getElementById('pageVolume').textContent = f.volumeTitle;
    document.getElementById('pageEditionNote').textContent = f.kind === 'sealed'
      ? 'Mirror Edition'
      : f.kind === 'between'
        ? 'Inserted Leaf'
        : f.edition === 'A'
          ? ''
          : `${f.editionMeta.name} (${f.editionMeta.year})`;
    document.getElementById('pageChapterLabel').textContent = f.chapterLabel;
    document.getElementById('pageTitle').textContent = f.title;
    document.getElementById('pageSubtitle').textContent = f.subtitle || '';
    document.getElementById('pageDateline').textContent = f.dateline;

    const plateWrap = document.getElementById('pagePlateWrap');
    if (state.showPlates && f.plateSVG) {
      plateWrap.classList.remove('hidden');
      document.getElementById('pagePlateSvg').innerHTML = f.plateSVG;
      document.getElementById('pagePlateCaption').textContent = f.plateCaption || '';
    } else {
      plateWrap.classList.add('hidden');
    }

    const sealedPanel = document.getElementById('sealedPanel');
    const proseEl = document.getElementById('pageProse');
    const trimRow = document.getElementById('folioTrimRow');
    const threadsSec = document.getElementById('threadsSection');
    const cmpBanner = document.getElementById('compareBanner');

    if (f.kind === 'sealed' && f.requiredKey && !unlocked.has(f.requiredKey)) {
      const meta = C.MASTER_KEYS.find((k) => k.key === f.requiredKey);
      sealedPanel.classList.remove('hidden');
      proseEl.innerHTML = '';
      trimRow.classList.add('hidden');
      threadsSec.classList.add('hidden');
      cmpBanner.classList.add('hidden');
      document.getElementById('sealedTitle').textContent = `${f.title} — Sealed`;
      document.getElementById('sealedDesc').textContent = meta
        ? `A hidden word waits inside ${meta.sourceLabel}. Enter it in Mysteries to break this seal.`
        : 'Enter this chapter’s secret word inside the Mysteries drawer.';
      document.getElementById('btnGoToClueChapter').onclick = () => {
        if (meta) openChapter(meta.sourceCoord, { edition: 'A', preserveEdition: true });
      };
      document.getElementById('btnOpenMysteriesFromSeal').onclick = () => openDrawer('drawerMysteries');
      renderNavButtons();
      return;
    }

    sealedPanel.classList.add('hidden');
    trimRow.classList.remove('hidden');
    threadsSec.classList.remove('hidden');

    let diffResult = null;
    if (state.compareMode && state.compareTarget !== f.edition && f.kind !== 'sealed' && f.kind !== 'between') {
      diffResult = C.compareEditions(f.coord, f.edition, state.compareTarget, {
        sandMode: state.sandMode,
        sessionStats: getSessionStats(),
      });
      cmpBanner.classList.remove('hidden');
      document.getElementById('compareBannerText').textContent =
        `${C.EDITIONS[f.edition].name} vs. ${C.EDITIONS[state.compareTarget].name} (${diffResult.changedCount} passage${diffResult.changedCount === 1 ? '' : 's'} differ)`;
    } else {
      cmpBanner.classList.add('hidden');
    }

    decoratePencilLinks._used = new Set();
    proseEl.innerHTML = '';
    (f.paragraphs || []).forEach((rawText, idx) => {
      const pEl = document.createElement('p');
      const isLog = rawText.includes('\n');
      if (idx === 0 && !isLog && !diffResult) pEl.classList.add('drop-cap');
      if (isLog) pEl.classList.add('verse-log');

      if (diffResult && diffResult.diffs[idx] && diffResult.diffs[idx].changed) {
        pEl.innerHTML = diffResult.diffs[idx].tokens.map((tok) => {
          const safe = C.escapeHTML(tok.text);
          if (tok.type === 'del') return `<span class="diff-del">${safe}</span>`;
          if (tok.type === 'add') return `<span class="diff-add">${safe}</span>`;
          return safe;
        }).join(' ');
      } else {
        pEl.innerHTML = C.escapeHTML(rawText).replace(/\[\[REDACT:([A-Z0-9_]+)\|([\s\S]*?)\]\]/g, (_, rawKey, secret) => {
          const key = C.normalizeKey(rawKey);
          if (unlocked.has(key)) return `<span class="redact-revealed" title="Unsealed">${secret}</span>`;
          return `<button type="button" class="redact-bar" data-key="${key}" title="Find the secret word in the main story to reveal this passage">Sealed passage</button>`;
        });
        if (!isLog) decoratePencilLinks(pEl, f);
      }

      pEl.querySelectorAll('.redact-bar').forEach((btn) => {
        btn.addEventListener('click', () => {
          openDrawer('drawerMysteries');
          showToast('This passage is sealed. Check Mysteries for clues to unlock it.');
        });
      });

      proseEl.appendChild(pEl);
    });

    // Signature mark, Catchword & Uncut Leaf Crease buttons!
    document.getElementById('sigMarkLabel').textContent = f.signatureMark || 'Sig. A1r';
    const cwEl = document.getElementById('catchwordLabel');
    cwEl.textContent = f.catchword || '';
    cwEl.title = f.catchwordHint || '';
    cwEl.classList.toggle('mismatch', !!f.catchwordMismatch);

    const creaseWrap = document.getElementById('creaseButtonsWrap');
    creaseWrap.innerHTML = '';
    if (f.kind === 'between') {
      const bLeft = document.createElement('button');
      bLeft.type = 'button';
      bLeft.className = 'crease-btn';
      bLeft.textContent = `Pry open ${f.leftSubLabel} (left crease)`;
      bLeft.addEventListener('click', () => openBetweenLeaf(f.leftCoord, f.rightCoord, f.leftSubBits, f.basePageNum));

      const bRight = document.createElement('button');
      bRight.type = 'button';
      bRight.className = 'crease-btn';
      bRight.textContent = `Pry open ${f.rightSubLabel} (right crease)`;
      bRight.addEventListener('click', () => openBetweenLeaf(f.leftCoord, f.rightCoord, f.rightSubBits, f.basePageNum));

      creaseWrap.appendChild(bLeft);
      creaseWrap.appendChild(bRight);
    } else if (f.nextCoordForCrease) {
      const baseNum = f.kind === 'core' ? Math.max(1, f.basePageNum) : (f.basePageNum || 1);
      const fracLbl = C.formatFractionLabel ? C.formatFractionLabel(baseNum, '1') : `Page ${baseNum}½`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crease-btn';
      btn.textContent = `Pry open uncut leaf tucked ahead (${fracLbl})`;
      btn.addEventListener('click', () => openBetweenLeaf(f.coord, f.nextCoordForCrease, '1', baseNum));
      creaseWrap.appendChild(btn);
    }

    // Story Threads cards (zero hex codes)
    const grid = document.getElementById('threadsGrid');
    grid.innerHTML = '';
    (f.footnotes || []).slice(0, 6).forEach((fn) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'thread-card';
      const cleanLabel = String(fn.label || 'Follow thread').replace(/\s*\([A-Z0-9]+\)\s*$/, '');
      card.innerHTML = `
        <span class="thread-card-title">${C.escapeHTML(cleanLabel)}</span>
        <span class="thread-card-hook">${C.escapeHTML(fn.gloss || 'Step into this linked story.')}</span>
        <span class="thread-card-cta">Read this thread →</span>
      `;
      card.addEventListener('click', () => {
        openChapter(fn.targetCoord, {
          entityHint: fn.entityType && fn.entityId ? { entityType: fn.entityType, entityId: fn.entityId } : null,
        });
      });
      grid.appendChild(card);
    });

    renderNavButtons();

    const readCount = Object.keys(state.visited).length;
    document.getElementById('btnQuietStats').textContent =
      `You have read ${readCount} chapter${readCount === 1 ? '' : 's'} (${state.totalWordsRead.toLocaleString('en-US')} words). Over 1.35 trillion interwoven chapters — plus uncut leaves between every page — wait beyond this line.`;
    const aboutCnt = document.getElementById('aboutReadCount');
    if (aboutCnt) aboutCnt.textContent = `${readCount} chapter${readCount === 1 ? '' : 's'} (${state.totalWordsRead.toLocaleString('en-US')} words)`;
  }

  function renderNavButtons() {
    const prevBtn = document.getElementById('btnPrevPage');
    const nextBtn = document.getElementById('btnNextPage');
    const retMid = document.getElementById('btnReturnMainMid');
    if (!activeFolio) return;

    if (activeFolio.kind === 'core') {
      retMid.classList.add('hidden');
      const idx = C.ALL_CORE.findIndex((c) => c.coord === activeFolio.baseCoord);
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx === -1 || idx >= C.ALL_CORE.length - 1;
      prevBtn.textContent = idx > 0 ? `← ${C.ALL_CORE[idx - 1].title}` : '← Beginning';
      nextBtn.textContent = (idx !== -1 && idx < C.ALL_CORE.length - 1) ? `Next: ${C.ALL_CORE[idx + 1].title} →` : 'End of Main Story';
      prevBtn.onclick = () => { if (idx > 0) openChapter(C.ALL_CORE[idx - 1].coord, { edition: state.edition, preserveEdition: true }); };
      nextBtn.onclick = () => { if (idx < C.ALL_CORE.length - 1) openChapter(C.ALL_CORE[idx + 1].coord, { edition: state.edition, preserveEdition: true }); };
    } else if (activeFolio.kind === 'between') {
      retMid.classList.remove('hidden');
      prevBtn.disabled = false;
      nextBtn.disabled = false;
      prevBtn.textContent = '← Return to Left Page';
      nextBtn.textContent = 'Continue to Right Page →';
      prevBtn.onclick = () => openChapter(activeFolio.leftCoord, { edition: state.edition, preserveEdition: true });
      nextBtn.onclick = () => openChapter(activeFolio.rightCoord, { edition: state.edition, preserveEdition: true });
    } else if (activeFolio.kind === 'sealed') {
      retMid.classList.remove('hidden');
      const idx = C.SEALED_FOLIOS.findIndex((s) => s.coord === activeFolio.baseCoord);
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx >= C.SEALED_FOLIOS.length - 1;
      prevBtn.textContent = '← Previous Lost Day';
      nextBtn.textContent = 'Next Lost Day →';
      prevBtn.onclick = () => { if (idx > 0) openChapter(C.SEALED_FOLIOS[idx - 1].coord); };
      nextBtn.onclick = () => { if (idx < C.SEALED_FOLIOS.length - 1) openChapter(C.SEALED_FOLIOS[idx + 1].coord); };
    } else {
      retMid.classList.remove('hidden');
      prevBtn.disabled = state.path.length <= 1;
      prevBtn.textContent = '← Back to Previous Page';
      prevBtn.onclick = () => {
        if (state.path.length > 1) openChapter(state.path[state.path.length - 2].coord, { trimPath: true });
      };
      nextBtn.disabled = false;
      nextBtn.textContent = activeFolio.continueLabel || 'Continue This Story →';
      nextBtn.onclick = () => {
        if (activeFolio.continueCoord) openChapter(activeFolio.continueCoord, { edition: state.edition, preserveEdition: true });
        else openChapter(C.randomDeepCoord());
      };
    }
  }

  function openEphemeraModal() {
    if (!activeEphemera) return;
    const card = document.getElementById('ephCard');
    card.className = 'eph-card ' + (activeEphemera.styleClass || 'eph-card-stock');
    card.querySelector('.eph-front').classList.remove('hidden');
    card.querySelector('.eph-back').classList.add('hidden');
    document.getElementById('ephBadge').textContent = activeEphemera.badge || '';
    document.getElementById('ephTitleFront').textContent = activeEphemera.frontTitle || '';
    document.getElementById('ephMetaFront').textContent = activeEphemera.frontMeta || '';
    document.getElementById('ephBodyFront').textContent = activeEphemera.frontBody || '';
    document.getElementById('ephStampFront').textContent = activeEphemera.frontStamp || '';
    document.getElementById('ephBackHeading').textContent = activeEphemera.backHeading || '';
    document.getElementById('ephBackText').textContent = activeEphemera.backHandwriting || '';
    document.getElementById('ephBackSig').textContent = activeEphemera.backSignature || '';
    document.getElementById('ephemeraModal').classList.remove('hidden');
  }

  function openIndexModal(query) {
    closeAllDrawers();
    if (!cachedIndex && C.buildBackIndex) cachedIndex = C.buildBackIndex();
    const list = cachedIndex || [];
    const q = String(query || '').trim().toLowerCase();
    const filtered = q ? list.filter((e) => e.term.toLowerCase().includes(q) || e.tag.toLowerCase().includes(q)) : list;
    const wrap = document.getElementById('indexColumns');
    wrap.innerHTML = '';
    if (!filtered.length) {
      wrap.innerHTML = '<p class="empty-note">No index entries match that search.</p>';
    } else {
      filtered.forEach((e) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'index-entry';
        btn.innerHTML = `<span>${C.escapeHTML(e.term)}</span><span class="index-tag">${C.escapeHTML(e.tag)}</span>`;
        btn.addEventListener('click', () => {
          document.getElementById('indexModal').classList.add('hidden');
          openChapter(e.targetCoord, { entityHint: e.entityHint || null });
        });
        wrap.appendChild(btn);
      });
    }
    document.getElementById('indexModal').classList.remove('hidden');
  }

  function renderContentsDrawer() {
    const tocEl = document.getElementById('tocList');
    const unlocked = getUnlockedSet();
    tocEl.innerHTML = '';

    const groups = new Map();
    C.ALL_CORE.forEach((ch) => {
      if (!groups.has(ch.volumeId)) groups.set(ch.volumeId, { title: ch.volumeId === '0' ? 'Opening Note' : ch.volumeTitle, items: [], sealed: false });
      groups.get(ch.volumeId).items.push(ch);
    });
    groups.set('S', { title: 'The Five Lost Days (Sealed)', items: C.SEALED_FOLIOS, sealed: true });

    groups.forEach((grp) => {
      const lbl = document.createElement('div');
      lbl.className = 'toc-vol-label' + (grp.sealed ? ' sealed' : '');
      lbl.textContent = grp.title;
      tocEl.appendChild(lbl);
      grp.items.forEach((ch) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isCurr = activeFolio && activeFolio.baseCoord === ch.coord;
        const isVis = !!state.visited[ch.coord];
        const isLocked = grp.sealed && !unlocked.has(ch.requiredKey);
        btn.className = 'toc-btn' + (isCurr ? ' active' : '') + (isVis ? ' visited' : '');
        btn.innerHTML = `<span class="toc-title">${C.escapeHTML(ch.title)}</span><span>${grp.sealed ? (isLocked ? '🔒' : '✦') : ''}</span>`;
        btn.addEventListener('click', () => openChapter(ch.coord, { edition: grp.sealed ? 'G' : state.edition, preserveEdition: !grp.sealed }));
        tocEl.appendChild(btn);
      });
    });

    const bmSec = document.getElementById('bookmarksSection');
    const bmList = document.getElementById('bookmarksList');
    if (state.bookmarks.length) {
      bmSec.classList.remove('hidden');
      bmList.innerHTML = '';
      state.bookmarks.forEach((bm, idx) => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'path-btn';
        b.textContent = bm.title;
        b.addEventListener('click', () => openChapter(bm.coord));
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'btn-quiet';
        rm.textContent = '×';
        rm.addEventListener('click', () => { state.bookmarks.splice(idx, 1); saveState(); renderContentsDrawer(); });
        row.appendChild(b);
        row.appendChild(rm);
        bmList.appendChild(row);
      });
    } else bmSec.classList.add('hidden');

    const pathList = document.getElementById('readingPathList');
    if (!state.path.length) pathList.innerHTML = '<p class="empty-note">Your footsteps will appear here as you read.</p>';
    else {
      pathList.innerHTML = '';
      state.path.slice().reverse().slice(0, 12).forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'path-btn';
        b.textContent = p.title;
        b.addEventListener('click', () => openChapter(p.coord, { fromPath: true }));
        pathList.appendChild(b);
      });
    }
    const advCode = document.getElementById('activeCodeDisplay');
    if (advCode && activeFolio) advCode.textContent = `Current page code: ${activeFolio.coord}`;
  }

  function renderMarginsDrawer() {
    if (!activeFolio) return;
    const list = document.getElementById('marginsList');
    const items = (activeFolio.marginalia || []).slice();
    const myNote = state.readerNotes[activeFolio.coord] || state.readerNotes[activeFolio.baseCoord];
    if (myNote && myNote.trim()) items.push({ commentator: 'reader', year: 'Your note', text: myNote });

    const filtered = state.inkFilter === 'all' ? items : items.filter((m) => m.commentator === state.inkFilter);
    list.innerHTML = '';
    if (!filtered.length) list.innerHTML = '<p class="empty-note">No notes in this ink on this chapter yet.</p>';
    else {
      filtered.forEach((m) => {
        const meta = C.COMMENTATORS[m.commentator] || C.COMMENTATORS.omega;
        const card = document.createElement('div');
        card.className = `margin-card ink-${m.commentator}`;
        card.innerHTML = `<div class="margin-card-head"><span>${C.escapeHTML(meta.shortName)}</span><span class="margin-era">${C.escapeHTML(m.year || meta.era)}</span></div><p class="margin-body">${C.escapeHTML(m.text)}</p>`;
        list.appendChild(card);
      });
    }
    document.getElementById('readerNoteInput').value = myNote || '';
  }

  function renderMysteriesDrawer() {
    const unlocked = getUnlockedSet();
    const wrap = document.getElementById('sealSlotsList');
    wrap.innerHTML = '';
    C.MASTER_KEYS.forEach((k) => {
      const open = unlocked.has(k.key);
      const slot = document.createElement('div');
      slot.className = 'seal-slot' + (open ? ' unlocked' : '');
      slot.innerHTML = `
        <div class="seal-slot-head"><span>${open ? '✦' : '🔒'} ${C.escapeHTML(k.sealedTitle)}</span>${open ? `<code>${C.escapeHTML(k.key)}</code>` : ''}</div>
        ${open
          ? `<button type="button" class="link-subtle slot-open">Read this chapter →</button>`
          : `<div style="font-size:0.74rem;color:var(--text-muted)">Clue hidden in <button type="button" class="link-subtle slot-src">${C.escapeHTML(k.sourceLabel)}</button></div>
             <details><summary>Need a gentle hint?</summary><ol>${k.hints.map((h) => `<li>${C.escapeHTML(h)}</li>`).join('')}</ol></details>`}
      `;
      const srcBtn = slot.querySelector('.slot-src');
      if (srcBtn) srcBtn.addEventListener('click', () => openChapter(k.sourceCoord, { edition: 'A', preserveEdition: true }));
      const openBtn = slot.querySelector('.slot-open');
      if (openBtn) openBtn.addEventListener('click', () => openChapter(k.sealedCoord));
      wrap.appendChild(slot);
    });
    document.getElementById('editionSelect').value = state.edition;
    document.getElementById('compareTargetSelect').value = state.compareTarget;
    document.getElementById('compareTargetSelect').classList.toggle('hidden', !state.compareMode);
    document.getElementById('btnToggleCompare').textContent = state.compareMode ? 'Stop Comparing Editions' : 'Compare With Another Edition';
  }

  function updateScratchpad() {
    const input = document.getElementById('cipherInput').value;
    const mode = document.getElementById('cipherMode').value;
    const isCaesar = mode === 'caesar';
    document.getElementById('caesarShiftWrap').classList.toggle('hidden', !isCaesar);
    document.getElementById('vigKeyWrap').classList.toggle('hidden', isCaesar);
    let out = '';
    if (isCaesar) {
      const shift = parseInt(document.getElementById('caesarShiftRange').value, 10) || 0;
      document.getElementById('caesarShiftVal').textContent = shift > 0 ? `+${shift}` : String(shift);
      out = C.caesarShift(input, shift);
    } else {
      out = C.vigenereDecode(input, document.getElementById('vigKeyInput').value, false);
    }
    document.getElementById('cipherOutput').textContent = out || '—';
  }

  function renderMapModal() {
    const wrap = document.getElementById('mapSvgWrap');
    const nodeMap = new Map();
    const edges = [];
    Object.values(state.visited).slice(0, 26).forEach((v) => {
      nodeMap.set(`f:${v.coord}`, { id: `f:${v.coord}`, label: v.title.length > 20 ? v.title.slice(0, 18) + '…' : v.title, fullTitle: v.title, kind: (v.kind === 'deep' || v.kind === 'between') ? 'deep' : 'core', coord: v.coord });
      (v.entities || []).slice(0, 3).forEach((ent) => {
        const eid = `${ent.type}:${ent.id}`;
        if (!nodeMap.has(eid)) nodeMap.set(eid, { id: eid, label: ent.label.length > 18 ? ent.label.slice(0, 16) + '…' : ent.label, fullTitle: ent.label, kind: ent.type, coord: C.entityToCoord(ent.type, ent.id, 1894, 1, 'A'), entityHint: { entityType: ent.type, entityId: ent.id } });
        edges.push([`f:${v.coord}`, eid]);
      });
    });
    const nodes = Array.from(nodeMap.values()).slice(0, 56);
    const W = 820, H = 400, cx = W / 2, cy = H / 2;
    const rng = C.createRNG(`map:${nodes.length}`);
    const pos = new Map();
    nodes.forEach((n, i) => {
      const r = (n.kind === 'core' || n.kind === 'deep') ? 70 + (i % 3) * 28 : 140 + (i % 3) * 28;
      const a = (i / Math.max(1, nodes.length)) * Math.PI * 2 + (rng.next() - 0.5) * 0.2;
      pos.set(n.id, { x: Math.max(60, Math.min(W - 60, cx + Math.cos(a) * r * 1.4)), y: Math.max(36, Math.min(H - 36, cy + Math.sin(a) * r * 0.8)) });
    });
    const colors = { core: 'var(--accent-crimson)', deep: 'var(--accent-blue)', vessel: 'var(--accent-blue)', artifact: 'var(--accent-gold)', location: 'var(--accent-green)', lineage: 'var(--accent-violet)', order: 'var(--accent-gold)' };
    const edgeSvg = edges.map(([a, b]) => { const pa = pos.get(a), pb = pos.get(b); return pa && pb ? `<line x1="${pa.x.toFixed(1)}" y1="${pa.y.toFixed(1)}" x2="${pb.x.toFixed(1)}" y2="${pb.y.toFixed(1)}" stroke="var(--text-faint)" stroke-opacity="0.3" stroke-width="0.9"/>` : ''; }).join('');
    const nodeSvg = nodes.map((n, i) => { const p = pos.get(n.id); const r = (n.kind === 'core' || n.kind === 'deep') ? 7.5 : 5.5; return `<g class="map-node" data-idx="${i}"><title>${C.escapeHTML(n.fullTitle)}</title><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${colors[n.kind] || 'var(--accent-gold)'}" stroke="var(--bg-page)" stroke-width="1.2"/><text x="${p.x.toFixed(1)}" y="${(p.y + r + 11).toFixed(1)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.6" fill="var(--text-ink)">${C.escapeHTML(n.label)}</text></g>`; }).join('');
    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${edgeSvg}${nodeSvg}</svg>`;
    wrap.querySelectorAll('.map-node').forEach((g) => {
      g.addEventListener('click', () => {
        const node = nodes[parseInt(g.getAttribute('data-idx'), 10)];
        if (node) { document.getElementById('mapModal').classList.add('hidden'); openChapter(node.coord, { entityHint: node.entityHint || null }); }
      });
    });
  }

  function exportChapterMD() {
    if (!activeFolio) return;
    const f = activeFolio;
    const unlocked = getUnlockedSet();
    const lines = [`# ${f.title}`, f.subtitle ? `*${f.subtitle}*` : '', '', `*${f.dateline}*`, ''];
    f.paragraphs.forEach((p) => { lines.push(C.renderRedactions(p, unlocked, { mode: 'markdown' }), ''); });
    if (f.footnotes && f.footnotes.length) {
      lines.push('---', '### Threads to Follow');
      f.footnotes.forEach((fn) => lines.push(`- **${fn.label}** — ${fn.gloss}`));
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${f.title.replace(/[^a-z0-9]+/gi, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 100);
    showToast('Saved chapter as Markdown.');
  }

  function renderAll() {
    applyAppearance();
    renderHeader();
    renderPage();
    renderContentsDrawer();
    renderMarginsDrawer();
    renderMysteriesDrawer();
  }

  function bindEvents() {
    document.getElementById('btnStartReading').addEventListener('click', () => openChapter('I.1894.000001.A.0', { edition: 'A', preserveEdition: true }));
    document.getElementById('btnContinueReading').addEventListener('click', () => openChapter(state.currentCoord || 'I.1894.000001.A.0'));
    document.getElementById('btnCoverPrologue').addEventListener('click', () => openChapter('0.1894.000000.A.0', { edition: 'A', preserveEdition: true }));
    document.getElementById('btnCoverContents').addEventListener('click', () => {
      showReader();
      if (!activeFolio) openChapter('I.1894.000001.A.0', { edition: 'A', preserveEdition: true });
      openDrawer('drawerContents');
    });
    document.getElementById('btnToggleLending').addEventListener('click', () => {
      const slip = document.getElementById('lendingSlipWrap');
      slip.classList.toggle('hidden');
      renderLendingSlip();
    });

    document.getElementById('btnShowCover').addEventListener('click', showCover);
    document.getElementById('btnReturnMainTop').addEventListener('click', () => openChapter(state.lastMainCoord || 'I.1894.000001.A.0', { edition: state.edition, preserveEdition: true }));
    document.getElementById('btnReturnMainMid').addEventListener('click', () => openChapter(state.lastMainCoord || 'I.1894.000001.A.0', { edition: state.edition, preserveEdition: true }));

    document.getElementById('btnToggleLamp').addEventListener('click', () => setLampState(!lampLit));
    document.getElementById('lampPill').addEventListener('click', () => setLampState(false));
    document.getElementById('btnFooterLamp').addEventListener('click', () => { setLampState(!lampLit); window.scrollTo({ top: 0, behavior: 'smooth' }); });

    document.getElementById('btnOpenEphemera').addEventListener('click', openEphemeraModal);
    document.getElementById('btnFlipEphemera').addEventListener('click', () => {
      const card = document.getElementById('ephCard');
      card.querySelector('.eph-front').classList.add('hidden');
      card.querySelector('.eph-back').classList.remove('hidden');
    });
    document.getElementById('btnUnflipEphemera').addEventListener('click', () => {
      const card = document.getElementById('ephCard');
      card.querySelector('.eph-back').classList.add('hidden');
      card.querySelector('.eph-front').classList.remove('hidden');
    });

    document.getElementById('btnOpenContents').addEventListener('click', () => openDrawer('drawerContents'));
    document.getElementById('btnOpenMargins').addEventListener('click', () => openDrawer('drawerMargins'));
    document.getElementById('btnOpenMysteries').addEventListener('click', () => openDrawer('drawerMysteries'));
    document.getElementById('drawerBackdrop').addEventListener('click', closeAllDrawers);
    document.querySelectorAll('[data-close-drawers]').forEach((b) => b.addEventListener('click', closeAllDrawers));

    document.getElementById('btnToggleAa').addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = document.getElementById('aaPopover');
      const willOpen = pop.classList.contains('hidden');
      closeAllDrawers();
      if (willOpen) { pop.classList.remove('hidden'); e.currentTarget.setAttribute('aria-expanded', 'true'); }
    });
    document.addEventListener('click', (e) => {
      const pop = document.getElementById('aaPopover');
      if (!pop.classList.contains('hidden') && !pop.contains(e.target) && e.target.id !== 'btnToggleAa') {
        pop.classList.add('hidden');
        document.getElementById('btnToggleAa').setAttribute('aria-expanded', 'false');
      }
    });

    // Keyboard shortcut 'L' toggles holding page to the lamp when not typing
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if ((e.key === 'l' || e.key === 'L') && !document.getElementById('readerView').classList.contains('hidden')) {
        setLampState(!lampLit);
      } else if (e.key === 'Escape') {
        closeAllDrawers();
        document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
      }
    });

    document.querySelectorAll('.pop-pill[data-theme]').forEach((b) => {
      b.addEventListener('click', () => { state.theme = b.getAttribute('data-theme'); saveState(); applyAppearance(); });
    });
    document.querySelectorAll('.pop-pill[data-size]').forEach((b) => {
      b.addEventListener('click', () => { state.textSize = b.getAttribute('data-size'); saveState(); applyAppearance(); });
    });
    document.getElementById('chkPlates').addEventListener('change', (e) => { state.showPlates = e.target.checked; saveState(); renderPage(); });
    document.getElementById('chkSandMode').addEventListener('change', (e) => {
      state.sandMode = e.target.checked; saveState();
      showToast(state.sandMode ? 'Living Book mode on: revisited chapters remember you.' : 'Fixed Book mode on.');
      if (activeFolio && activeFolio.kind !== 'between') openChapter(activeFolio.coord, { fromPath: true });
    });
    document.getElementById('chkSound').addEventListener('change', (e) => { state.soundEnabled = e.target.checked; saveState(); if (state.soundEnabled) playPageTurn(); });

    document.getElementById('btnOpenIndexPop').addEventListener('click', () => openIndexModal(''));
    document.getElementById('btnOpenIndexDrawer').addEventListener('click', () => openIndexModal(''));
    document.getElementById('btnFooterIndex').addEventListener('click', () => openIndexModal(''));
    document.getElementById('indexSearchInput').addEventListener('input', (e) => openIndexModal(e.target.value));

    document.getElementById('btnOpenMap').addEventListener('click', () => { closeAllDrawers(); renderMapModal(); document.getElementById('mapModal').classList.remove('hidden'); });
    document.getElementById('btnOpenAbout').addEventListener('click', () => { closeAllDrawers(); document.getElementById('aboutModal').classList.remove('hidden'); });
    document.getElementById('btnQuietStats').addEventListener('click', () => document.getElementById('aboutModal').classList.remove('hidden'));
    document.getElementById('btnPrintChapter').addEventListener('click', () => { closeAllDrawers(); window.print(); });
    document.getElementById('btnExportMD').addEventListener('click', () => { closeAllDrawers(); exportChapterMD(); });

    document.querySelectorAll('[data-close-modal]').forEach((b) => {
      b.addEventListener('click', () => document.getElementById(b.getAttribute('data-close-modal')).classList.add('hidden'));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); });
    });

    document.getElementById('btnRandomSideStory').addEventListener('click', () => { openChapter(C.randomDeepCoord()); showToast('Opened a random side story.'); });
    document.getElementById('btnBookmarkPage').addEventListener('click', () => {
      if (!activeFolio) return;
      if (!state.bookmarks.some((b) => b.coord === activeFolio.coord)) {
        state.bookmarks.unshift({ coord: activeFolio.coord, title: activeFolio.title });
        saveState();
        renderContentsDrawer();
      }
      showToast('Bookmarked this chapter.');
    });
    document.getElementById('btnClearPath').addEventListener('click', () => {
      state.path = activeFolio ? [{ coord: activeFolio.coord, title: activeFolio.title, kind: activeFolio.kind, depth: activeFolio.depth }] : [];
      saveState();
      renderContentsDrawer();
    });
    document.getElementById('jumpCodeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('jumpCodeInput').value.trim();
      if (val) openChapter(val);
    });

    document.querySelectorAll('.filter-pill').forEach((p) => {
      p.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach((x) => x.classList.remove('active'));
        p.classList.add('active');
        state.inkFilter = p.getAttribute('data-ink');
        state.commentatorClicks[state.inkFilter] = (state.commentatorClicks[state.inkFilter] || 0) + 1;
        saveState();
        renderMarginsDrawer();
      });
    });
    document.getElementById('btnSaveNote').addEventListener('click', () => {
      if (!activeFolio) return;
      const val = document.getElementById('readerNoteInput').value.trim();
      if (val) state.readerNotes[activeFolio.coord] = val;
      else delete state.readerNotes[activeFolio.coord];
      saveState();
      renderHeader();
      renderMarginsDrawer();
      document.getElementById('noteSaveHint').textContent = val ? 'Saved ✓' : 'Cleared';
      showToast('Note saved to your margin.');
    });

    document.getElementById('keyForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('keyInput');
      const fb = document.getElementById('keyFeedback');
      const match = C.checkMasterKey(inp.value);
      if (!match) {
        fb.className = 'key-feedback err';
        fb.textContent = 'That word does not open any seal. Check the hints below.';
        return;
      }
      if (!state.unlockedKeys.includes(match.key)) { state.unlockedKeys.push(match.key); saveState(); }
      inp.value = '';
      fb.className = 'key-feedback ok';
      fb.textContent = `✦ Unlocked: ${match.sealedTitle}!`;
      showToast(`Seal broken! "${match.sealedTitle}" is now open.`);
      renderAll();
    });

    document.getElementById('editionSelect').addEventListener('change', (e) => {
      if (!activeFolio) return;
      if (activeFolio.kind === 'sealed') { showToast('Lost Day chapters exist only in the Mirror Edition.'); e.target.value = 'G'; return; }
      state.edition = e.target.value;
      saveState();
      if (activeFolio.kind === 'between') {
        openBetweenLeaf(activeFolio.leftCoord, activeFolio.rightCoord, activeFolio.bitPath, activeFolio.basePageNum);
      } else {
        openChapter(activeFolio.baseCoord, { edition: state.edition, preserveEdition: true, fromPath: true });
      }
    });
    document.getElementById('btnToggleCompare').addEventListener('click', () => {
      state.compareMode = !state.compareMode;
      if (state.compareMode && activeFolio && state.compareTarget === activeFolio.edition) {
        state.compareTarget = activeFolio.edition === 'B' ? 'A' : 'B';
      }
      saveState();
      renderPage();
      renderMysteriesDrawer();
    });
    document.getElementById('btnStopCompare').addEventListener('click', () => {
      state.compareMode = false;
      saveState();
      renderPage();
      renderMysteriesDrawer();
    });
    document.getElementById('compareTargetSelect').addEventListener('change', (e) => {
      state.compareTarget = e.target.value;
      saveState();
      renderPage();
    });

    ['cipherInput', 'cipherMode', 'caesarShiftRange', 'vigKeyInput'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateScratchpad);
      document.getElementById(id).addEventListener('change', updateScratchpad);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    applyAppearance();
    updateScratchpad();
    showCover();
  });
})();
