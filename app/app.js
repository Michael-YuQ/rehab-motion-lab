(() => {
  'use strict';
  const { $, $$, icon, ring, setRing, esc, store, read, localize, makeLightbox } = window.RehabUI;
  const { exercises, safety, demoCases } = window.REHAB_LAB_DATA;
  const STORAGE_KEY = 'rehab_motion_lab_state_v1';
  const DAILY_GOAL = 2;
  const tabs = ['train', 'live', 'review', 'progress'];
  const strings = {
    en: {
      navigation: 'App navigation', lang: 'Switch to Chinese', back: 'Back to overview',
      exercises: 'Exercises', views: 'History views', camera: 'Choose camera',
      trainHero: 'Rehab Motion Lab live squat guide showing skeleton tracking and rep feedback',
      train: 'Today’s training', live: 'Live AI', review: 'Review', progress: 'Progress',
      joints: ['Shoulder', 'Elbow', 'Hip', 'Knee', 'Ankle'],
      angle: { hipAvg: 'Hip angle', kneeAvg: 'Knee angle', elbowAvg: 'Elbow angle' },
      summary: ['Sessions', 'Day streak', 'Pain stops'], badges: ['First session', '3-day streak', '100 XP', 'Report review'],
      celebrate: ['XP earned', 'Day streak', 'Level'],
      note: 'How did training feel?', saved: 'Check-in saved on this device.',
      blocked: 'Device storage is unavailable. Changes will only last for this visit.',
      ready: 'Start the camera when you are ready. Complete a rep to log your session.',
      logStop: 'Log stop for therapist review', recorded: 'View safety record',
      stopped: 'Log the stop on this device to include it in your next summary. Nothing is sent automatically.',
      alerted: 'This check-in has been logged as a pain stop. Include it in your next summary for your therapist.',
      log: { session: 'Training', checkin: 'Check-in', pain_stop: 'Pain stop' },
      sampleTime: 'Example', sampleDetail: '8 reps completed · 90.0 similarity report reviewed',
      stoppedDetail: 'Exercise stopped for clinician review.', defaultNote: 'Daily check-in',
      noNotes: 'De-identified exercise and safety summary. Free-text notes and camera frames excluded.',
    },
    zh: {
      navigation: '应用导航', lang: '切换至英文', back: '返回官网', exercises: '训练动作', views: '记录视角', camera: '选择摄像头',
      trainHero: 'Rehab Motion Lab 实时深蹲引导界面截图，展示骨架追踪与动作反馈',
      train: '今日训练', live: '实时追踪', review: '动作复盘', progress: '训练进度',
      joints: ['肩关节', '肘关节', '髋关节', '膝关节', '踝关节'],
      angle: { hipAvg: '髋关节角度', kneeAvg: '膝关节角度', elbowAvg: '肘关节角度' },
      summary: ['累计完成', '连续打卡', '疼痛停练'], badges: ['首次训练', '连续 3 天', '累计 100 XP', '查看复盘'],
      celebrate: ['获得经验值', '连续天数', '等级'],
      note: '记录训练后的感受', saved: '今日自评已保存在本机。', blocked: '本机存储不可用，本次记录只能在当前页面查看。',
      ready: '准备好后开启摄像头，完成一次动作即可打卡。',
      logStop: '记录停练，供治疗师复核', recorded: '查看安全记录',
      stopped: '停练记录将保存在本机，可随摘要导出。系统不会自动发送消息。',
      alerted: '本次自评已记为疼痛停练，可在下次复诊时将摘要交给治疗师。',
      log: { session: '训练', checkin: '自评', pain_stop: '疼痛停练' },
      sampleTime: '示例记录', sampleDetail: '完成 8 次动作，已查看相似度为 90.0 的报告',
      stoppedDetail: '已停止训练，等待专业人员复核。', defaultNote: '日常自评',
      noNotes: '匿名训练与安全摘要，不含自由填写的备注或摄像头画面。',
    },
  };
  const copy = $$('[data-zh]').map(el => [el, el.textContent]);
  const joints = ['shoulder', 'elbow', 'hip', 'knee', 'ankle'];
  const params = new URLSearchParams(location.search);
  const flagged = new Set();
  let lang = read('rehab_lang') === 'zh' ? 'zh' : 'en';
  let activeTab = '';
  let role = 'patient';
  let countdown = null;
  let stopRecorded = false;
  let currentCase = params.get('case') || demoCases[0].id;
  const t = () => strings[lang];
  const zh = () => lang === 'zh';
  const dayKey = (offset = 0, date = new Date()) => {
    const d = new Date(date);
    d.setDate(d.getDate() + offset);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  };

  function loadState() {
    const today = dayKey();
    let saved;
    try { saved = JSON.parse(read(STORAGE_KEY)); } catch { /* Start with the example below. */ }
    const initial = {
      selectedExerciseId: exercises[0].id, todayDate: today, todaySessions: 1,
      xp: 40, streak: 1, completedSessions: 1, trainingDays: [today], painStops: 0, reviewed: false,
      logs: [{ example: true, exerciseId: exercises[0].id, type: 'session', reps: 8, xp: 40, pain: 1 }],
    };
    if (!saved) return initial;
    const result = {...initial, ...saved};
    if (!Array.isArray(saved.logs)) result.logs = [];
    result.painStops = saved.painStops ?? result.logs.filter(l => l.type === 'pain_stop').length;
    // Migrate the old Sunday-indexed week into dated records, preserving previous logs.
    if (!Array.isArray(saved.trainingDays)) {
      const date = new Date(result.todayDate + 'T12:00:00');
      result.trainingDays = Array.from({length:7}, (_, i) => i)
        .filter(i => saved.weekDays?.[(date.getDay() - i + 7) % 7]).map(i => dayKey(-i, date));
      if (result.todaySessions && !result.trainingDays.includes(result.todayDate)) result.trainingDays.push(result.todayDate);
      delete result.weekDays;
    }
    return result;
  }

  const state = loadState();
  const selected = () => exercises.find(e => e.id === state.selectedExerciseId) || exercises[0];
  const save = () => store(STORAGE_KEY, JSON.stringify(state));
  if (exercises.some(ex => ex.id === params.get('exercise'))) state.selectedExerciseId = params.get('exercise');
  function refreshDate() {
    const today = dayKey();
    if (state.todayDate === today) return;
    state.todaySessions = 0;
    state.todayDate = today;
    if (!state.trainingDays.includes(dayKey(-1))) state.streak = 0;
    save();
  }
  function logEvent(type, fields = {}) {
    state.logs.unshift({time: new Date().toISOString(), type, exerciseId: selected().id, ...fields});
    state.logs.length = Math.min(20, state.logs.length);
    if (type === 'pain_stop') state.painStops++;
    return save();
  }
  function metrics(values, labels) {
    return values.map((v,i) => `<div><strong>${esc(v)}</strong><span>${labels[i]}</span></div>`).join('');
  }

  $('#rail-ring').innerHTML = ring('rail-ring-value', 'rail-ring-pct');
  $('#quest-ring').innerHTML = ring('quest-ring-value', 'quest-ring-pct');
  $('#adherence-ring').innerHTML = ring('adherence-ring-value', 'adherence-pct');
  $('#celebrate-ring').innerHTML = ring('celebrate-ring-value', 'celebrate-score-num');
  $('#joint-grid').innerHTML = joints.map(j => `<tr><th scope="row"></th>
    <td id="jc-l-${j}">—</td><td id="jc-r-${j}">—</td></tr>`).join('');

  const guide = window.createLiveGuideAndCurve({
    guideCanvas: $('#guide-canvas'),
    curveCanvas: $('#live-curve-canvas'),
    playBtn: $('#guide-play-btn'),
    paceBtn: $('#guide-pace-btn'),
    phaseEl: $('#guide-phase-text'),
    targetEl: $('#guide-target-text'),
    scoreEl: $('#live-score-value'),
    hudScoreEl: $('#hud-live-score'),
    deltaEl: $('#live-delta-value'),
    depthEl: $('#live-depth-value'),
    getExercise: selected,
    getLang: () => lang,
  });

  // The tracking loop only writes telemetry and the status of the active camera.
  const live = window.createLivePoseController({
    videoEl: $('#live-video'), canvasEl: $('#live-canvas'), cameraSelectEl: $('#live-camera-select'),
    startBtn: $('#live-start-btn'), stopBtn: $('#live-stop-btn'), placeholderEl: $('#live-placeholder'),
    stageEl: $('#live-stage'), statusEl: $('#live-status-text'), repEl: $('#live-rep-count'),
    angleEl: $('#live-primary-angle'), gateEl: $('#live-gate-status'), gateWrapEl: $('#live-gate-wrap'),
    romFillEl: $('#rom-meter-fill'), getExercise: selected, getLang: () => lang,
    onTelemetry({ readings, primary, assessable, symDiff }) {
      for (const joint of joints) {
        for (const side of ['left','right']) {
          const cell = document.getElementById('jc-' + side[0] + '-' + joint);
          const degrees = readings[joint]?.[side];
          const text = degrees == null ? '—' : degrees + '°';
          if (cell.textContent !== text) cell.textContent = text;
        }
      }
      guide.pushSample(assessable ? primary : null, symDiff);
    },
    onRepCompleted(count, exercise, repInfo) {
      $('#live-complete-btn').disabled = false;
      guide.recordRep(repInfo);
      if (count === exercise.targetReps) {
        $('#live-status-text').textContent = zh() ? `已完成 ${count} 次目标动作，可以打卡了。` :
          `You reached your ${count}-rep goal. Log this session when ready.`;
      }
    },
  });

  function cancelCountdown() {
    window.clearTimeout(countdown);
    countdown = null;
    $('#live-countdown').hidden = true;
    if (!live.isRunning()) $('#live-start-btn').disabled = false;
  }
  function startCountdown() {
    cancelCountdown();
    $('#live-countdown').hidden = false;
    $('#live-start-btn').disabled = true;
    let seconds = 3;
    const tick = () => {
      if (activeTab !== 'live' || $('#safety-modal').open) return cancelCountdown();
      if (seconds === 0) {
        cancelCountdown();
        live.start();
        return;
      }
      $('#countdown-num').textContent = seconds--;
      countdown = window.setTimeout(tick, 1000);
    };
    tick();
  }
  function resetLive() {
    cancelCountdown();
    live.stop();
    live.resetReps();
    guide.reset();
    $('#live-complete-btn').disabled = true;
    $('#live-status-text').textContent = t().ready;
  }
  window.addEventListener('pagehide', cancelCountdown);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelCountdown(); live.stop(); }
    else { refreshDate(); renderDaily(); if (activeTab === 'progress') renderProgress(); }
  });

  function renderDaily() {
    const pct = Math.min(100, Math.round(state.todaySessions / DAILY_GOAL * 100));
    const level = Math.floor(state.xp / 100) + 1;
    const progress = state.xp % 100;
    const label = zh() ? `已完成 ${state.todaySessions} / ${DAILY_GOAL} 次训练` : `${state.todaySessions} of ${DAILY_GOAL} sessions`;
    for (const key of ['rail','quest']) {
      $('#' + key + '-ring-pct').textContent = pct + '%';
      setRing(key + '-ring-value', pct);
    }
    $('#quest-ring-sub').textContent = $('#rail-quest-sub').textContent = label;
    $('#streak-count').textContent = state.streak;
    $('#streak-unit').textContent = zh() ? '天' : state.streak === 1 ? 'day' : 'days';
    $('#quest-level-title').textContent = (zh() ? '等级 ' : 'Level ') + level;
    $('#xp-fill').style.width = progress + '%';
    $('#xp-label').textContent = progress;
  }

  function renderExercises() {
    const ex = selected();
    const list = $('#exercise-list');
    if (!list.childElementCount) list.innerHTML = exercises.map(item =>
      `<button class="ex-card" data-ex="${item.id}"></button>`).join('');
    exercises.forEach((item,i) => {
      const btn = list.children[i];
      const active = ex.id === item.id;
      btn.setAttribute('aria-pressed', active);
      btn.classList.toggle('active', active);
      btn.innerHTML = `<span class="selection">${active ? icon('check') : ''}</span>
        <span class="ex-body"><strong>${esc(item.name[lang])}</strong>
        <span>${esc(item.viewLabel[lang])} · ${item.targetReps} ${zh() ? '次' : 'reps'}</span></span>
        <span class="ex-points">+${item.xp} XP</span>`;
    });
    $('#exercise-name').textContent = ex.name[lang];
    $('#exercise-desc').textContent = ex.description[lang];
    $('#camera-position').textContent = ex.viewLabel[lang];
    $('#train-camera-tip').textContent = $('#live-camera-tip').textContent = ex.cameraTip[lang];
    $('#quick-checkin-btn').textContent = zh() ? `手动打卡 · +${ex.xp} XP` : `Quick log · +${ex.xp} XP`;
    $('#train-safety-banner').textContent = safety[lang].badge + ' · ' + safety[lang].stopRule;
    $('#live-exercise-heading').textContent = ex.name[lang];
    $('#guide-view-badge').textContent = ex.viewLabel[lang];
    $('#rom-label').textContent = t().angle[ex.liveAngleKey];
    const proxyNote = $('#wrist-proxy-note');
    if (proxyNote) proxyNote.hidden = ex.id !== 'wrist_extension';
    $$('#joint-grid th').forEach((cell,i) => cell.textContent = t().joints[i]);
    guide.refresh();
  }

  function completeSession(reps, summary = null) {
    if (!reps) return;
    refreshDate();
    const ex = selected();
    state.completedSessions++;
    state.todaySessions++;
    state.xp += ex.xp;
    if (!state.trainingDays.includes(dayKey())) {
      state.streak = state.trainingDays.includes(dayKey(-1)) ? state.streak + 1 : 1;
      state.trainingDays.push(dayKey());
      state.trainingDays = state.trainingDays.filter(d => d >= dayKey(-6));
    }
    const hasScore = summary && summary.score != null;
    const saved = logEvent('session', {
      reps,
      xp: ex.xp,
      ...(hasScore ? { score: summary.score, meanErrorDeg: summary.meanErrorDeg, avgDepthPct: summary.avgDepthPct } : {}),
    });
    renderDaily();
    $('#celebrate-body').textContent = !saved ? t().blocked : zh() ?
      `${ex.name[lang]}完成 ${reps} 次，训练记录已保存在本机。` :
      `${ex.name[lang]} · ${reps} ${reps === 1 ? 'rep' : 'reps'} saved on this device.`;

    const scoreWrap = $('#celebrate-score-wrap');
    const curveEl = $('#celebrate-curve');
    if (hasScore) {
      scoreWrap.hidden = false;
      $('#celebrate-score-num').textContent = String(summary.score);
      setRing('celebrate-ring-value', summary.score);
      $('#celebrate-rating').textContent = summary.rating || '';
      const errStr = summary.meanErrorDeg != null ? (zh() ? `平均角度误差 ${summary.meanErrorDeg}°` : `Mean diff ${summary.meanErrorDeg}°`) : '';
      const depthStr = summary.avgDepthPct != null ? (zh() ? `幅度达标 ${summary.avgDepthPct}%` : `Depth ${summary.avgDepthPct}%`) : '';
      $('#celebrate-sub').textContent = [errStr, depthStr].filter(Boolean).join(' · ');
      if (summary.samples?.length >= 2) {
        curveEl.hidden = false;
        requestAnimationFrame(() => guide.drawSummaryChart(curveEl, summary, lang));
      } else {
        curveEl.hidden = true;
      }
    } else {
      scoreWrap.hidden = true;
      curveEl.hidden = true;
    }

    $('#celebrate-stats').innerHTML = metrics(['+' + ex.xp, state.streak, Math.floor(state.xp / 100) + 1], t().celebrate);
    $('#celebrate-modal').showModal();
  }

  const report = window.createMotionReport({
    host: $('#review-report'), app: true, getLang: () => lang, openImage: makeLightbox('app-lightbox'),
    onLoaded(meta, result) {
      currentCase = meta.id;
      $('#review-json-download').href = `../shared/${meta.folder}/comparison_report.json`;
      if (result.error_detection?.findings?.length) flagged.add(meta.id);
      if (!state.reviewed) { state.reviewed = true; save(); }
      if (activeTab === 'progress') renderProgress();
    },
  });

  // Old versions stored presentation strings. Decode their known fields on read
  // so language changes also apply to previously saved records.
  function describeLog(log) {
    const sample = log.example || log.time === 'Sample session' || log.time === '示例训练';
    const ex = exercises.find(e => e.id === log.exerciseId ||
      [e.name.en,e.name.zh].some(name => log.exercise?.startsWith(name)));
    const date = new Date(log.time);
    const time = sample ? t().sampleTime : (isNaN(date) ? '—' : date.toLocaleString(zh() ? 'zh-CN' : 'en-US',
      {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}));
    let detail;
    if (sample) detail = t().sampleDetail;
    else if (log.type === 'session') {
      const reps = log.reps ?? log.detail?.match(/\d+/)?.[0] ?? ex?.targetReps ?? '—';
      const xp = log.xp ?? ex?.xp ?? '—';
      const scorePart = log.score != null ? (zh() ? ` · 评分 ${log.score}/100` : ` · Score ${log.score}/100`) : '';
      detail = zh() ? `完成 ${reps} 次动作${scorePart} · 获得 ${xp} XP` : `${reps} reps${scorePart} · +${xp} XP`;
    } else if (log.kind === 'checkin' || log.type === 'checkin' || log.detail?.includes('/10')) {
      const note = log.note ?? log.detail?.split(' · ').slice(1).join(' · ');
      const localNote = !note || ['Daily check-in','日常自我评估'].includes(note) ? t().defaultNote : note;
      detail = (zh() ? '疼痛 ' : 'Pain ') + log.pain + '/10 · ' + localNote;
    } else detail = t().stoppedDetail;
    return `<li class="${log.type === 'pain_stop' ? 'is-pain' : ''}"><time>${esc(time)}</time>
      <span>${esc(t().log[log.type])}</span><div><strong>${esc(ex?.name[lang])}</strong><p>${esc(detail)}</p></div></li>`;
  }

  function renderProgress() {
    const stats = metrics([state.completedSessions, state.streak, state.painStops], t().summary);
    $('#patient-summary-grid').innerHTML = $('#clinician-summary-grid').innerHTML = stats;
    const days = Array.from({length:7}, (_,i) => {
      const date = new Date();
      date.setDate(date.getDate() - 6 + i);
      return { date, done: state.trainingDays.includes(dayKey(0,date)) };
    });
    $('#week-grid').innerHTML = days.map(({date,done},i) => {
      const weekday = zh() ? '日一二三四五六'[date.getDay()] : date.toLocaleString('en-US',{weekday:'short'});
      const label = done ? (zh() ? '已打卡' : 'Completed') : (zh() ? '未打卡' : 'No session');
      return `<div class="day ${done ? 'done' : ''}" ${i === 6 ? 'aria-current="date"' : ''}>
        ${weekday}<span aria-label="${date.getDate()} · ${label}">${done ? icon('check') : date.getDate()}</span></div>`;
    }).join('');
    const earned = [state.completedSessions > 0, state.streak >= 3, state.xp >= 100, state.reviewed];
    $('#badge-wall').innerHTML = ['star','flame','bolt','medal'].map((symbol,i) =>
      `<div class="award ${earned[i] ? 'earned' : ''}"><span>${icon(symbol)}</span>${t().badges[i]}</div>`).join('');
    const pct = Math.round(100 * days.filter(day => day.done).length / 7);
    setRing('adherence-ring-value', pct);
    $('#adherence-pct').textContent = pct + '%';
    $('#flagged-reviewed-line').textContent = zh() ? `本次已查看 ${flagged.size} 组偏差案例` :
      `Flagged reports reviewed this visit · ${flagged.size}`;
    $('#clinician-log-list').innerHTML = state.logs.map(describeLog).join('');
  }

  function chooseRole(next) {
    role = next;
    $$('.role-btn').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.role === role));
    $('#patient-view').hidden = role !== 'patient';
    $('#therapist-view').hidden = role !== 'therapist';
  }

  function showSafety(recorded) {
    cancelCountdown();
    live.stop();
    $('#live-complete-btn').disabled = true;
    stopRecorded = recorded;
    $('#confirm-pain-log-btn').textContent = recorded ? t().recorded : t().logStop;
    $('#safety-modal-body').textContent = recorded ? t().alerted : t().stopped;
    $('#safety-modal').showModal();
  }

  function exportSummary() {
    // Whitelist numeric and categorical fields. Free text can contain private details.
    const payload = {
      exportedAt: new Date().toISOString(), note: t().noNotes, streakDays: state.streak,
      completedSessions: state.completedSessions, painStops: state.painStops,
      flaggedCasesReviewed: Array.from(flagged),
      logs: state.logs.map(l => ({
        type: l.type, time: l.example || l.time === 'Sample session' ? null : l.time,
        example: Boolean(l.example || l.time === 'Sample session'), exerciseId: l.exerciseId,
        reps: l.reps, xp: l.xp, pain: l.pain, score: l.score ?? null,
      })),
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)], {type:'application/json'}));
    a.download = 'rehab-motion-lab-clinician-summary.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function updateTitle() {
    $('#page-title').textContent = t()[activeTab];
    document.title = t()[activeTab] + ' · Rehab Motion Lab';
  }

  function switchTab(name, writeHash = true) {
    const tab = tabs.includes(name) ? name : 'train';
    if (tab === activeTab) return;
    refreshDate();
    resetLive();
    activeTab = tab;
    $$('.tab-panel').forEach(el => el.hidden = el.id !== 'tab-' + tab);
    $$('.nav-item').forEach(btn => {
      if (btn.dataset.tab === tab) btn.setAttribute('aria-current','page');
      else btn.removeAttribute('aria-current');
    });
    if (writeHash) history.pushState(null,'','#' + tab);
    updateTitle();
    renderDaily();
    if (tab === 'live') guide.start();
    else guide.stop();
    if (tab === 'review') report.show(currentCase);
    if (tab === 'progress') renderProgress();
    window.scrollTo({top:0,behavior:'instant'});
  }

  function applyLanguage() {
    localize(lang, t());
    copy.forEach(([el,en]) => el.textContent = zh() ? el.dataset.zh : en);
    if (activeTab) updateTitle();
    $('#session-note-input').placeholder = t().note;
    $('#save-status').textContent = '';
    if (!live.isRunning()) $('#live-status-text').textContent = t().ready;
    live.refreshCameras();
    renderDaily();
    renderExercises();
    if (activeTab === 'review') report.show(report.getCase());
    if (activeTab === 'progress') renderProgress();
  }

  $$('.nav-item').forEach(btn => btn.onclick = () => switchTab(btn.dataset.tab));
  window.addEventListener('hashchange', () => switchTab(location.hash.slice(1), false));
  $('#app-lang-toggle').onclick = () => {
    lang = zh() ? 'en' : 'zh';
    store('rehab_lang', lang);
    applyLanguage();
  };
  $('#exercise-list').onclick = e => {
    const btn = e.target.closest('[data-ex]');
    if (!btn) return;
    state.selectedExerciseId = btn.dataset.ex;
    save();
    renderExercises();
  };
  $('#go-live-btn').onclick = () => { switchTab('live'); startCountdown(); };
  $('#go-review-btn').onclick = () => {
    currentCase = (demoCases.find(c => c.exerciseId === selected().id) || demoCases[0]).id;
    switchTab('review');
  };
  $('#quick-checkin-btn').onclick = () => completeSession(selected().targetReps);
  $('#live-complete-btn').onclick = () => {
    const count = live.getReps();
    const summary = guide.getSessionSummary();
    resetLive();
    completeSession(count, summary);
  };
  window.__rehabLiveDebug = {
    guide,
    completeWithSummary: (reps) => {
      const summary = guide.getSessionSummary();
      completeSession(reps, summary);
    },
  };
  $('#close-celebrate-btn').onclick = () => {
    $('#celebrate-modal').close();
    chooseRole('patient');
    switchTab('progress');
  };
  $$('.role-btn').forEach(btn => btn.onclick = () => chooseRole(btn.dataset.role));
  const pain = $('#pain-slider');
  const note = $('#session-note-input');
  function renderPain() {
    $('#pain-value').textContent = pain.value + ' / 10';
    pain.style.setProperty('--value', pain.value * 10 + '%');
    $('#save-status').textContent = '';
  }
  pain.oninput = renderPain;
  note.oninput = () => $('#save-status').textContent = '';
  $('#check-form').onsubmit = e => {
    e.preventDefault();
    const score = Number(pain.value);
    state.lastCheckin = {date: dayKey(), pain: score, note: note.value.trim()};
    const saved = logEvent(score >= 6 ? 'pain_stop' : 'checkin', { kind: 'checkin', pain: score, note: note.value.trim() });
    $('#save-status').textContent = saved ? t().saved : t().blocked;
    renderProgress();
    if (score >= 6) showSafety(true);
  };
  $('#pain-stop-btn').onclick = () => showSafety(false);
  $('#close-safety-modal-btn').onclick = () => $('#safety-modal').close();
  $('#confirm-pain-log-btn').onclick = () => {
    if (!stopRecorded) logEvent('pain_stop');
    $('#safety-modal').close();
    chooseRole('therapist');
    if (activeTab === 'progress') { renderProgress(); window.scrollTo(0,0); }
    else switchTab('progress');
  };
  $('#export-log-btn').onclick = exportSummary;

  refreshDate();
  if (state.lastCheckin?.date === dayKey()) {
    pain.value = state.lastCheckin.pain;
    note.value = state.lastCheckin.note;
  }
  renderPain();
  chooseRole(role);
  applyLanguage();
  switchTab(location.hash.slice(1), false);
})();
