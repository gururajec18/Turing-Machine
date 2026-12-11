(function () {
  const { TuringMachine, BLANK } = window.TMEngine;
  const PROBLEMS = window.TMProblems;

  const TIMELINE_EVENTS = [
    {
      year: '1912',
      era: 'early',
      title: 'Birth in Maida Vale, London',
      body: 'Alan Mathison Turing was born on 23 June 1912. From childhood he displayed an intense curiosity for chemistry, puzzles, and mathematics, later attending Sherborne School where his friendship with Christopher Morcom inspired his lifelong devotion to science and the nature of mind.',
    },
    {
      year: '1931–1935',
      era: 'early',
      title: "King's College, Cambridge & Probability Theory",
      body: 'Turing studied mathematics at King’s College, Cambridge, graduating with distinction in 1934. At 22, he independently rediscovered the Central Limit Theorem and was elected a Fellow of King’s College in 1935.',
    },
    {
      year: '1936',
      era: 'early',
      title: '“On Computable Numbers” — Inventing the Turing Machine',
      body: 'In his landmark paper answering David Hilbert’s Entscheidungsproblem, Turing defined an abstract automatic machine (“a-machine”) with an infinite tape and finite rule table. He proved the existence of a Universal Turing Machine capable of simulating any other machine—and proved that the Halting Problem is undecidable.',
    },
    {
      year: '1938',
      era: 'early',
      title: 'PhD at Princeton with Alonzo Church',
      body: 'Working alongside Alonzo Church (creator of lambda calculus), Turing completed his PhD on ordinal logics and helped establish the Church–Turing Thesis: that Turing Machines capture the exact mathematical essence of algorithmic computation.',
    },
    {
      year: '1939–1943',
      era: 'war',
      title: 'Bletchley Park, Hut 8 & Breaking Enigma',
      body: 'Joining the Government Code and Cypher School at Bletchley Park when WWII began, Turing led Hut 8—tasked with breaking German Naval Enigma. Alongside Gordon Welchman, he designed the electromechanical Bombe and invented Banburismus, cutting U-boat intelligence delays from weeks to hours.',
    },
    {
      year: '1942–1945',
      era: 'war',
      title: 'Lorenz Cipher (“Turingery”) & Speech Encryption',
      body: 'Turing developed “Turingery,” a statistical codebreaking technique against the German Lorenz teleprinter cipher that laid the groundwork for the Colossus electronic computer. He also engineered Delilah, a portable encrypted voice system.',
    },
    {
      year: '1945–1947',
      era: 'computing',
      title: 'National Physical Laboratory & the ACE Computer',
      body: 'Turing designed the Automatic Computing Engine (ACE), one of the world’s first complete designs for an electronic stored-program computer. His report detailed hardware architecture, subroutines, stack operations, and floating-point arithmetic years ahead of its time.',
    },
    {
      year: '1948–1950',
      era: 'computing',
      title: 'University of Manchester, Turochamp & The Turing Test',
      body: 'Joining Manchester University’s Computing Machine Laboratory, Turing contributed to the Manchester Mark 1, wrote its programmer’s manual, and created Turochamp—the first chess-playing program. In 1950, he published “Computing Machinery and Intelligence,” introducing the Imitation Game (Turing Test).',
    },
    {
      year: '1952',
      era: 'computing',
      title: 'The Chemical Basis of Morphogenesis',
      body: 'Turing pioneered mathematical biology by modeling how reacting and diffusing chemicals create natural patterns such as zebra stripes, leopard spots, and plant phyllotaxis—known today as Turing patterns.',
    },
    {
      year: '1954',
      era: 'legacy',
      title: 'Persecution and Untimely Death',
      body: 'In 1952, Turing was prosecuted under archaic UK laws for homosexuality and forced to undergo chemical castration, losing his security clearance. He died on 7 June 1954 at the age of 41, a profound loss to science and humanity.',
    },
    {
      year: '1966–Present',
      era: 'legacy',
      title: 'Turing Award, Royal Pardon & Global Recognition',
      body: 'In 1966, the ACM established the A.M. Turing Award—widely regarded as the Nobel Prize of Computing. In 2009, UK Prime Minister Gordon Brown issued an official apology; Queen Elizabeth II granted a Royal Pardon in 2013 (followed by the 2017 Turing Law); and in 2021, Turing appeared on the Bank of England £50 note.',
    },
  ];

  // State
  let activeProblem = PROBLEMS[0];
  let tm = new TuringMachine(activeProblem, activeProblem.defaultInput);
  let playTimer = null;
  let lastWrittenCell = null;

  // Elements
  const navTabs = document.querySelectorAll('.nav-tab');
  const pages = {
    simulator: document.getElementById('page-simulator'),
    'alan-turing': document.getElementById('page-alan-turing'),
  };
  const themeToggle = document.getElementById('theme-toggle');

  const problemGrid = document.getElementById('problem-grid');
  const problemCategory = document.getElementById('problem-category');
  const problemDifficulty = document.getElementById('problem-difficulty');
  const problemTitle = document.getElementById('problem-title');
  const problemStatement = document.getElementById('problem-statement');
  const solutionOverview = document.getElementById('solution-overview');
  const formalTupleGrid = document.getElementById('formal-tuple-grid');

  const tapeInput = document.getElementById('tape-input');
  const btnLoadInput = document.getElementById('btn-load-input');
  const inputHint = document.getElementById('input-hint');
  const inputError = document.getElementById('input-error');
  const presetPills = document.getElementById('preset-pills');

  const statusPill = document.getElementById('machine-status-pill');
  const metricStep = document.getElementById('metric-step');
  const metricState = document.getElementById('metric-state');
  const metricHead = document.getElementById('metric-head');
  const metricTapeOut = document.getElementById('metric-tape-out');

  const btnReset = document.getElementById('btn-reset');
  const btnBack = document.getElementById('btn-back');
  const btnPlay = document.getElementById('btn-play');
  const btnForward = document.getElementById('btn-forward');
  const btnRunAll = document.getElementById('btn-run-all');
  const speedRange = document.getElementById('speed-range');

  const headStateLabel = document.getElementById('head-state-label');
  const headReadLabel = document.getElementById('head-read-label');
  const tapeTrack = document.getElementById('tape-track');

  const expBox = document.getElementById('step-explanation-box');
  const expStepTag = document.getElementById('exp-step-tag');
  const expRulePill = document.getElementById('exp-rule-pill');
  const expText = document.getElementById('exp-text');

  const stateGraphSvg = document.getElementById('state-graph-svg');
  const traceList = document.getElementById('trace-list');
  const btnFullTrace = document.getElementById('btn-full-trace');
  const rulesTbody = document.getElementById('rules-tbody');

  const timelineFilters = document.getElementById('timeline-filters');
  const timelineList = document.getElementById('timeline-list');
  const btnGoSimulator = document.getElementById('btn-go-simulator');

  // ==================== NAVIGATION & THEME ====================
  function switchPage(pageName, updateHash = true) {
    const target = pages[pageName] ? pageName : 'simulator';
    navTabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.page === target);
    });
    Object.entries(pages).forEach(([key, el]) => {
      el.classList.toggle('active', key === target);
    });
    if (updateHash) {
      window.location.hash = target;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchPage(btn.dataset.page));
  });

  document.getElementById('brand-link').addEventListener('click', (e) => {
    e.preventDefault();
    switchPage('simulator');
  });

  btnGoSimulator.addEventListener('click', () => switchPage('simulator'));

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (pages[h]) switchPage(h, false);
  });

  function initTheme() {
    const saved = localStorage.getItem('tm_theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  }

  themeToggle.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme') || 'light';
    const next = curr === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('tm_theme', next);
  });

  // ==================== VISITOR COUNTER ====================
  function updateVisitorDisplay(uniqueVisitors, totalVisits) {
    const uStr = Number(uniqueVisitors).toLocaleString();
    const tStr = Number(totalVisits).toLocaleString();
    document.getElementById('unique-visitors-count').textContent = uStr;
    document.getElementById('total-visits-count').textContent = tStr;
    document.getElementById('footer-unique-visitors').textContent = uStr;
    document.getElementById('footer-total-visits').textContent = tStr;
  }

  async function trackVisit() {
    let visitorId = localStorage.getItem('tm_visitor_id');
    if (!visitorId) {
      visitorId = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('tm_visitor_id', visitorId);
    }

    try {
      const res = await fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      updateVisitorDisplay(data.uniqueVisitors, data.totalVisits);
    } catch {
      // Offline / file:// graceful fallback
      const localTotal = Number(localStorage.getItem('tm_local_visits') || '0') + 1;
      localStorage.setItem('tm_local_visits', String(localTotal));
      updateVisitorDisplay(1, localTotal);
    }
  }

  // ==================== SIMULATOR RENDERING ====================
  function stopPlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    btnPlay.textContent = '▶ Play';
  }

  function renderProblemCards() {
    problemGrid.innerHTML = '';
    PROBLEMS.forEach((prob) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `problem-card-btn ${prob.id === activeProblem.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="p-cat">${escapeHtml(prob.category)}</span>
        <span class="p-title">${escapeHtml(prob.title)}</span>
        <span class="p-diff">${escapeHtml(prob.difficulty)}</span>
      `;
      btn.addEventListener('click', () => selectProblem(prob.id));
      problemGrid.appendChild(btn);
    });
  }

  function selectProblem(problemId) {
    stopPlayback();
    const found = PROBLEMS.find((p) => p.id === problemId);
    if (!found) return;
    activeProblem = found;
    lastWrittenCell = null;
    tm = new TuringMachine(activeProblem, activeProblem.defaultInput);

    renderProblemCards();
    renderProblemBrief();
    renderPresets();
    renderRulesTable();

    tapeInput.value = activeProblem.defaultInput;
    inputHint.textContent = activeProblem.inputHint;
    inputError.textContent = '';

    renderAllState();
  }

  function renderProblemBrief() {
    problemCategory.textContent = activeProblem.category;
    problemDifficulty.textContent = activeProblem.difficulty;
    problemTitle.textContent = activeProblem.title;
    problemStatement.textContent = activeProblem.problemStatement;
    solutionOverview.textContent = activeProblem.solutionOverview;

    const fd = activeProblem.formalDefinition;
    formalTupleGrid.innerHTML = `
      <span class="tuple-k">Q:</span><span>${escapeHtml(fd.Q)}</span>
      <span class="tuple-k">Σ:</span><span>${escapeHtml(fd.Sigma)}</span>
      <span class="tuple-k">Γ:</span><span>${escapeHtml(fd.Gamma)}</span>
      <span class="tuple-k">q₀:</span><span>${escapeHtml(fd.q0)}</span>
      <span class="tuple-k">q<sub>acc</sub>:</span><span>${escapeHtml(fd.qAccept)}</span>
      <span class="tuple-k">q<sub>rej</sub>:</span><span>${escapeHtml(fd.qReject)}</span>
    `;
  }

  function renderPresets() {
    presetPills.innerHTML = '';
    activeProblem.presets.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        tapeInput.value = preset.input;
        loadInputIntoMachine(preset.input);
      });
      presetPills.appendChild(btn);
    });
  }

  function loadInputIntoMachine(raw) {
    stopPlayback();
    const clean = String(raw ?? '').trim();
    const regex = new RegExp(activeProblem.allowedPattern || '^.*$');
    if (!regex.test(clean)) {
      inputError.textContent = `Invalid input characters. ${activeProblem.inputHint}`;
      return;
    }
    inputError.textContent = '';
    lastWrittenCell = null;
    tm.reset(clean);
    renderAllState();
  }

  function renderTape(snapshot) {
    const WINDOW_RADIUS = 7; // 15 cells centered at head
    const startIdx = snapshot.head - WINDOW_RADIUS;
    const endIdx = snapshot.head + WINDOW_RADIUS;

    const readSym = tm.readAt(snapshot.tape, snapshot.head);
    headStateLabel.textContent = snapshot.state;
    headReadLabel.textContent = `Read: ${readSym === BLANK ? '␣' : readSym}`;

    tapeTrack.innerHTML = '';
    for (let idx = startIdx; idx <= endIdx; idx++) {
      const sym = tm.readAt(snapshot.tape, idx);
      const isBlank = sym === BLANK;
      const isHead = idx === snapshot.head;
      const isWritten = lastWrittenCell === idx && snapshot.step > 0;

      const wrap = document.createElement('div');
      wrap.className = 'tape-cell-wrap';

      const cell = document.createElement('div');
      cell.className = [
        'tape-cell',
        isBlank ? 'blank' : '',
        isHead ? 'active-head' : '',
        isWritten ? 'just-written' : '',
      ]
        .filter(Boolean)
        .join(' ');
      cell.textContent = isBlank ? '␣' : sym;

      const idxLabel = document.createElement('span');
      idxLabel.className = 'tape-idx';
      idxLabel.textContent = String(idx);

      wrap.appendChild(cell);
      wrap.appendChild(idxLabel);
      tapeTrack.appendChild(wrap);
    }
  }

  function renderStatusAndExplanation(snapshot) {
    const tapeOut = tm.getTapeString(snapshot);
    metricStep.textContent = String(snapshot.step);
    metricState.textContent = snapshot.state;
    metricHead.textContent = String(snapshot.head);
    metricTapeOut.textContent = tapeOut === '' ? '␣ (empty)' : tapeOut;

    statusPill.className = 'status-pill';
    expBox.className = 'step-explanation-box';

    if (snapshot.status === 'accepted') {
      statusPill.textContent = 'Accepted / Halted';
      statusPill.classList.add('accepted');
      expBox.classList.add('accepted');
    } else if (snapshot.status === 'rejected') {
      statusPill.textContent = 'Rejected / Halted';
      statusPill.classList.add('rejected');
      expBox.classList.add('rejected');
    } else if (snapshot.status === 'step_limit') {
      statusPill.textContent = 'Step Limit Reached';
      statusPill.classList.add('rejected');
    } else if (snapshot.step === 0) {
      statusPill.textContent = 'Ready';
    } else {
      statusPill.textContent = 'Running';
    }

    if (!snapshot.lastAction) {
      expStepTag.textContent = `Step 0 — Initial Configuration (State ${snapshot.state})`;
      expRulePill.textContent = `Input: "${tm.initialInput || '␣'}" · Head at cell 0`;
      expText.textContent = `Machine starts in initial state ${snapshot.state} at tape cell 0. Press Play or Step Forward to see the first transition.`;
    } else {
      const a = snapshot.lastAction;
      const rSym = a.readSymbol === BLANK ? '␣' : a.readSymbol;
      const wSym = a.writeSymbol === BLANK ? '␣' : a.writeSymbol;
      const dirWord = a.move === 'L' ? 'Left' : a.move === 'R' ? 'Right' : 'Stay';
      expStepTag.textContent = `Step ${snapshot.step} — ${a.fromState} → ${a.toState}`;
      expRulePill.textContent = `δ(${a.fromState}, ${rSym}) = (${a.toState}, ${wSym}, ${a.move})`;
      expText.textContent = `${a.explanation} (Cell ${a.cellIndex}: wrote ${wSym}, moved ${dirWord} to cell ${snapshot.head}.)`;
    }

    btnBack.disabled = !tm.canStepBack();
    btnForward.disabled = tm.isHalted() && tm.cursor === tm.history.length - 1;
    btnPlay.disabled = tm.isHalted() && tm.cursor === tm.history.length - 1;
    btnRunAll.disabled = tm.isHalted() && tm.cursor === tm.history.length - 1;
  }

  function renderTrace() {
    traceList.innerHTML = '';
    tm.history.forEach((snap, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `trace-item ${idx === tm.cursor ? 'active' : ''}`;

      let topRight = `State: ${snap.state}`;
      let desc = `Initial tape "${tm.initialInput || '␣'}" at cell 0.`;

      if (snap.lastAction) {
        const a = snap.lastAction;
        const rSym = a.readSymbol === BLANK ? '␣' : a.readSymbol;
        const wSym = a.writeSymbol === BLANK ? '␣' : a.writeSymbol;
        topRight = `δ(${a.fromState}, ${rSym}) → (${a.toState}, ${wSym}, ${a.move})`;
        desc = a.explanation;
      }

      btn.innerHTML = `
        <span class="trace-item-top">
          <span>Step ${snap.step}</span>
          <span>${escapeHtml(topRight)}</span>
        </span>
        <span class="trace-item-desc">${escapeHtml(desc)}</span>
      `;
      btn.addEventListener('click', () => {
        stopPlayback();
        lastWrittenCell = snap.lastAction ? snap.lastAction.cellIndex : null;
        tm.jumpToStep(idx);
        renderAllState();
      });

      li.appendChild(btn);
      traceList.appendChild(li);
    });

    const activeEl = traceList.querySelector('.trace-item.active');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function renderRulesTable(activeRuleKey = null) {
    rulesTbody.innerHTML = '';
    Object.entries(activeProblem.transitions).forEach(([key, rule]) => {
      const [fromState, readSym] = key.split(',');
      const tr = document.createElement('tr');
      if (key === activeRuleKey) {
        tr.classList.add('active-rule');
      }
      const rDisp = readSym === BLANK ? '␣' : readSym;
      const wDisp = rule.write === BLANK ? '␣' : rule.write;
      tr.innerHTML = `
        <td><code>${escapeHtml(fromState)}</code></td>
        <td><code>${escapeHtml(rDisp)}</code></td>
        <td><code>${escapeHtml(wDisp)}</code></td>
        <td><code>${escapeHtml(rule.move)}</code></td>
        <td><code>${escapeHtml(rule.nextState)}</code></td>
        <td>${escapeHtml(rule.explain)}</td>
      `;
      rulesTbody.appendChild(tr);
    });
  }

  function renderStateGraph(snapshot) {
    const meta = activeProblem.stateMeta;
    const transitions = activeProblem.transitions;
    const activeState = snapshot.state;
    const firedKey = snapshot.lastAction ? snapshot.lastAction.ruleKey : null;

    // Group edges by "from->to"
    const edgeGroups = {};
    Object.entries(transitions).forEach(([key, rule]) => {
      const [from, readSym] = key.split(',');
      const to = rule.nextState;
      const groupKey = `${from}->${to}`;
      if (!edgeGroups[groupKey]) {
        edgeGroups[groupKey] = { from, to, labels: [], keys: [] };
      }
      const rD = readSym === BLANK ? '␣' : readSym;
      const wD = rule.write === BLANK ? '␣' : rule.write;
      edgeGroups[groupKey].labels.push(`${rD}→${wD},${rule.move}`);
      edgeGroups[groupKey].keys.push(key);
    });

    const svgParts = [
      `<defs>
        <marker id="arrow-normal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)" />
        </marker>
        <marker id="arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>`,
    ];

    // Draw edges
    Object.values(edgeGroups).forEach((edge) => {
      const p1 = meta[edge.from];
      const p2 = meta[edge.to];
      if (!p1 || !p2) return;

      const isActiveEdge = firedKey && edge.keys.includes(firedKey);
      const stroke = isActiveEdge ? 'var(--accent)' : 'var(--muted)';
      const strokeWidth = isActiveEdge ? 2.6 : 1.4;
      const marker = isActiveEdge ? 'url(#arrow-active)' : 'url(#arrow-normal)';
      const opacity = isActiveEdge ? 1 : 0.6;
      const labelText = edge.labels.join(' | ');

      if (edge.from === edge.to) {
        // Self loop above node
        const cx = p1.x;
        const cy = p1.y;
        const pathD = `M ${cx - 14} ${cy - 22} C ${cx - 28} ${cy - 62}, ${cx + 28} ${cy - 62}, ${cx + 14} ${cy - 22}`;
        svgParts.push(
          `<path d="${pathD}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}" marker-end="${marker}" />`
        );
        svgParts.push(
          `<text x="${cx}" y="${cy - 54}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="${isActiveEdge ? '700' : '500'}" fill="${isActiveEdge ? 'var(--accent)' : 'var(--muted)'}">${escapeHtml(labelText)}</text>`
        );
      } else {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const r = 27;

        const hasReverse = Boolean(edgeGroups[`${edge.to}->${edge.from}`]);
        const curveOffset = hasReverse ? 24 : 10;
        const nx = -uy;
        const ny = ux;

        const sx = p1.x + ux * r + nx * (hasReverse ? 5 : 0);
        const sy = p1.y + uy * r + ny * (hasReverse ? 5 : 0);
        const ex = p2.x - ux * (r + 3) + nx * (hasReverse ? 5 : 0);
        const ey = p2.y - uy * (r + 3) + ny * (hasReverse ? 5 : 0);

        const mx = (sx + ex) / 2 + nx * curveOffset;
        const my = (sy + ey) / 2 + ny * curveOffset;

        svgParts.push(
          `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}" marker-end="${marker}" />`
        );
        const lx = (sx + 2 * mx + ex) / 4 + nx * 6;
        const ly = (sy + 2 * my + ey) / 4 + ny * 6;
        svgParts.push(
          `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="${isActiveEdge ? '700' : '500'}" fill="${isActiveEdge ? 'var(--accent)' : 'var(--muted)'}">${escapeHtml(labelText)}</text>`
        );
      }
    });

    // Draw nodes
    Object.entries(meta).forEach(([stateId, info]) => {
      const isCurrent = stateId === activeState;
      const isAccept = (activeProblem.acceptStates || []).includes(stateId);
      const isReject = (activeProblem.rejectStates || []).includes(stateId);
      const isInitial = stateId === activeProblem.initialState;

      let fill = 'var(--surface)';
      let stroke = 'var(--border)';
      if (isAccept) stroke = 'var(--accept)';
      if (isReject) stroke = 'var(--reject)';
      if (isCurrent) {
        fill = isAccept ? 'var(--accept-soft)' : isReject ? 'var(--reject-soft)' : 'var(--accent-soft)';
        stroke = isAccept ? 'var(--accept)' : isReject ? 'var(--reject)' : 'var(--accent)';
      }

      if (isInitial) {
        svgParts.push(
          `<path d="M ${info.x - 46} ${info.y} L ${info.x - 29} ${info.y}" stroke="var(--accent)" stroke-width="2" marker-end="url(#arrow-active)" />`
        );
      }

      svgParts.push(
        `<circle cx="${info.x}" cy="${info.y}" r="25" fill="${fill}" stroke="${stroke}" stroke-width="${isCurrent ? 3 : 1.8}" />`
      );
      if (isAccept || isReject) {
        svgParts.push(
          `<circle cx="${info.x}" cy="${info.y}" r="20" fill="none" stroke="${stroke}" stroke-width="1.2" />`
        );
      }
      svgParts.push(
        `<text x="${info.x}" y="${info.y + 4}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="var(--ink)">${escapeHtml(stateId)}</text>`
      );
      svgParts.push(
        `<text x="${info.x}" y="${info.y + 39}" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="var(--muted)">${escapeHtml(info.label)}</text>`
      );
    });

    stateGraphSvg.innerHTML = svgParts.join('');
  }

  function renderAllState() {
    const snap = tm.current;
    renderTape(snap);
    renderStatusAndExplanation(snap);
    renderTrace();
    renderStateGraph(snap);
    renderRulesTable(snap.lastAction ? snap.lastAction.ruleKey : null);
  }

  // ==================== PLAYBACK HANDLERS ====================
  function stepForwardAndRender() {
    const beforeStep = tm.current.step;
    const next = tm.stepForward();
    lastWrittenCell = next.step > beforeStep && next.lastAction ? next.lastAction.cellIndex : null;
    renderAllState();
    if (tm.isHalted() && tm.cursor === tm.history.length - 1) {
      stopPlayback();
    }
  }

  btnLoadInput.addEventListener('click', () => loadInputIntoMachine(tapeInput.value));
  tapeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadInputIntoMachine(tapeInput.value);
  });

  btnReset.addEventListener('click', () => loadInputIntoMachine(tm.initialInput));

  btnBack.addEventListener('click', () => {
    stopPlayback();
    tm.stepBackward();
    lastWrittenCell = tm.current.lastAction ? tm.current.lastAction.cellIndex : null;
    renderAllState();
  });

  btnForward.addEventListener('click', () => {
    stopPlayback();
    stepForwardAndRender();
  });

  btnPlay.addEventListener('click', () => {
    if (playTimer) {
      stopPlayback();
      return;
    }
    if (tm.isHalted() && tm.cursor === tm.history.length - 1) {
      tm.jumpToStep(0);
      lastWrittenCell = null;
      renderAllState();
    }
    btnPlay.textContent = '❚❚ Pause';
    const intervalMs = Math.max(80, 1280 - Number(speedRange.value));
    playTimer = setInterval(stepForwardAndRender, intervalMs);
  });

  speedRange.addEventListener('input', () => {
    if (playTimer) {
      clearInterval(playTimer);
      const intervalMs = Math.max(80, 1280 - Number(speedRange.value));
      playTimer = setInterval(stepForwardAndRender, intervalMs);
    }
  });

  btnRunAll.addEventListener('click', () => {
    stopPlayback();
    tm.runToEnd();
    lastWrittenCell = tm.current.lastAction ? tm.current.lastAction.cellIndex : null;
    renderAllState();
  });

  btnFullTrace.addEventListener('click', () => {
    stopPlayback();
    const savedCursor = tm.cursor;
    tm.runToEnd();
    // Stay on current cursor if user wants to read the trace while stepping, or jump to end if at step 0
    if (savedCursor === 0) {
      tm.jumpToStep(tm.history.length - 1);
    } else {
      tm.jumpToStep(savedCursor);
    }
    renderAllState();
  });

  // ==================== TIMELINE RENDERING ====================
  function renderTimeline(era = 'all') {
    timelineList.innerHTML = '';
    const items = era === 'all' ? TIMELINE_EVENTS : TIMELINE_EVENTS.filter((e) => e.era === era);
    items.forEach((ev) => {
      const div = document.createElement('div');
      div.className = 'timeline-item';
      div.innerHTML = `
        <span class="timeline-year">${escapeHtml(ev.year)}</span>
        <h4>${escapeHtml(ev.title)}</h4>
        <p>${escapeHtml(ev.body)}</p>
      `;
      timelineList.appendChild(div);
    });
  }

  timelineFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    timelineFilters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderTimeline(btn.dataset.era);
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== INIT ====================
  initTheme();
  selectProblem(PROBLEMS[0].id);
  renderTimeline('all');
  trackVisit();

  const initialHash = window.location.hash.replace('#', '');
  if (pages[initialHash]) {
    switchPage(initialHash, false);
  }
})();
