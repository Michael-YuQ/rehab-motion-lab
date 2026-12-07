/**
 * Rehab Motion Lab Gamified H5 App Controller
 */
(function () {
  'use strict';

  const DATA = window.REHAB_LAB_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'rehab_motion_lab_state_v1';

  const I18N = {
    en: {
      backHome: '← Overview',
      appSubtitle: 'Gamified H5 Companion',
      painStopBtn: 'Pain / Stop',
      questEyebrow: "TODAY'S REHAB QUEST",
      streakDays: 'day streak',
      chooseExercise: 'Choose Your Exercise',
      chooseExerciseSub: 'Pick one prescribed movement to practice with live guidance or check against the clinical reference.',
      liveEyebrow: 'ON-DEVICE MEDIAPIPE WASM',
      livePrivacy: 'Camera frames run 100% locally in your browser and are never uploaded.',
      cameraLabel: 'Camera',
      startCamera: 'Start Camera',
      stopCamera: 'Stop',
      saveLiveSession: 'Complete & Log',
      repProgress: 'Reps',
      trackedAngle: 'Tracked Angle',
      assessGate: 'Quality Gate',
      cameraStandby: 'Camera Preview Standby',
      jointAnglesTitle: 'Live 10-Joint Angle Telemetry',
      colJoint: 'Joint',
      colLeft: 'Left',
      colRight: 'Right',
      jShoulder: 'Shoulder',
      jElbow: 'Elbow',
      jHip: 'Hip',
      jKnee: 'Knee',
      jAnkle: 'Ankle',
      reviewEyebrow: 'TCN · LSTM · DTW ENGINE OUTPUTS',
      reviewTitle: 'Expert Reference Review',
      reviewSub: 'Inspect real comparison reports exported from our Python YOLO/TCN/LSTM/DTW pipeline without needing a backend server.',
      repChecklistTitle: 'Repetition & Error Findings',
      downloadJson: 'Download Report JSON',
      localFlaskTitle: 'Want to upload your own MP4 video?',
      localFlaskDesc:
        'Run the consolidated local Python Flask engine (engine/leg_tcn_lstm/web_app/app.py on port 5055 or engine/fullbody_wrist_mediapipe/web_app.py on port 5050) for full offline YOLO/MediaPipe video inference.',
      progressEyebrow: 'ADHERENCE & SAFETY LOG',
      progressTitle: 'Progress & Clinician Report',
      rolePatient: 'Patient',
      roleTherapist: 'Therapist / Family',
      weeklyTitle: '7-Day Adherence Calendar',
      selfCheckTitle: 'Daily Comfort & Fatigue Check-In',
      painLevelLabel: 'Pain (0 = none, 10 = severe):',
      fatigueLabel: 'Fatigue / Note:',
      saveCheckinBtn: 'Save Daily Check-In',
      clinicianSummaryTitle: 'De-Identified Clinician & Family Summary',
      exportSummaryBtn: 'Export JSON',
      clinicianDisclaimer:
        'Contains anonymous session counts, ROM flags, and pain-stop timestamps only—no PII or raw video uploaded.',
      recentLogsTitle: 'Recent Session & Safety Events',
      tabTrain: 'Train',
      tabLive: 'Live AI',
      tabReview: 'Review',
      tabProgress: 'Progress',
      safetyModalTag: 'SAFETY ESCALATION',
      safetyModalTitle: 'Session Paused — Pain or Discomfort Reported',
      confirmPainLog: 'Log Stop Event for Therapist',
      closeModal: 'Resume Viewing',
    },
    zh: {
      backHome: '← 返回官网',
      appSubtitle: '游戏化 H5 康复应用',
      painStopBtn: '疼痛停练',
      questEyebrow: '今日康复任务',
      streakDays: '天连续打卡',
      chooseExercise: '选择今日训练动作',
      chooseExerciseSub: '选择物理治疗师建议的基础动作，可开启浏览器实时 AI 追踪或查看标准动作对照。',
      liveEyebrow: '浏览器本地 MEDIAPIPE WASM',
      livePrivacy: '摄像头画面 100% 在本地浏览器内处理，不上传任何视频至云端。',
      cameraLabel: '选择摄像头',
      startCamera: '开启摄像头',
      stopCamera: '停止',
      saveLiveSession: '完成并打卡',
      repProgress: '完成次数',
      trackedAngle: '主监测角度',
      assessGate: '可信状态',
      cameraStandby: '摄像头预览待机中',
      jointAnglesTitle: '十关节实时角度监测表',
      colJoint: '关节',
      colLeft: '左侧',
      colRight: '右侧',
      jShoulder: '肩关节',
      jElbow: '肘关节',
      jHip: '髋关节',
      jKnee: '膝关节',
      jAnkle: '踝关节',
      reviewEyebrow: 'TCN · LSTM · DTW 本地引擎实测结果',
      reviewTitle: '专家动作对比复盘',
      reviewSub: '直接查看本地 Python 引擎导出的真实对比报告、角度曲线与逐次错误检测记录（零后端稳定展示）。',
      repChecklistTitle: '逐次动作检查与提示',
      downloadJson: '下载评估报告 JSON',
      localFlaskTitle: '需要上传自定义本地视频进行深度评分？',
      localFlaskDesc:
        '在本地运行整合后的 Flask 服务（engine/leg_tcn_lstm/web_app/app.py 端口 5055 或 engine/fullbody_wrist_mediapipe/web_app.py 端口 5050）即可处理任意本地视频。',
      progressEyebrow: '依从性与安全留痕',
      progressTitle: '康复进度与治疗师/家属看板',
      rolePatient: '患者视角',
      roleTherapist: '治疗师 / 家属视角',
      weeklyTitle: '近 7 天训练打卡记录',
      selfCheckTitle: '每日疼痛与疲劳自评',
      painLevelLabel: '当前疼痛感（0 = 无痛，10 = 剧痛）：',
      fatigueLabel: '疲劳度 / 备注：',
      saveCheckinBtn: '保存今日自评',
      clinicianSummaryTitle: '匿名化治疗师与家属月报摘要',
      exportSummaryBtn: '导出 JSON 档案',
      clinicianDisclaimer: '仅包含匿名训练次数、角度异常标记与疼痛停练时间，不含任何个人隐私或原始视频。',
      recentLogsTitle: '近期训练与安全事件记录',
      tabTrain: '训练',
      tabLive: '实时 AI',
      tabReview: '复盘',
      tabProgress: '进度',
      safetyModalTag: '安全红线提示',
      safetyModalTitle: '训练已暂停 — 已触发疼痛/不适保护机制',
      confirmPainLog: '记录本次停练并提示治疗师复核',
      closeModal: '关闭弹窗',
    },
  };

  function defaultState() {
    return {
      xp: 40,
      streak: 1,
      selectedExerciseId: DATA.exercises[0].id,
      completedSessions: 1,
      weekDays: [true, false, false, false, false, false, false],
      logs: [
        {
          time: 'Sample session',
          type: 'session',
          exercise: 'Bodyweight Squat',
          detail: 'Logged 8 reps · 90.0 similarity review inspected',
          pain: 1,
        },
      ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let lang = localStorage.getItem('rehab_lang') === 'zh' ? 'zh' : 'en';
  let activeTab = 'train';
  let activeRole = 'patient';
  let activeCaseId = DATA.demoCases[0].id;
  const reviewCache = {};

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors.
    }
  }

  function getSelectedExercise() {
    return DATA.exercises.find((e) => e.id === state.selectedExerciseId) || DATA.exercises[0];
  }

  const liveCtrl = window.createLivePoseController({
    videoEl: document.getElementById('live-video'),
    canvasEl: document.getElementById('live-canvas'),
    cameraSelectEl: document.getElementById('live-camera-select'),
    startBtn: document.getElementById('live-start-btn'),
    stopBtn: document.getElementById('live-stop-btn'),
    placeholderEl: document.getElementById('live-placeholder'),
    statusEl: document.getElementById('live-status-text'),
    repEl: document.getElementById('live-rep-count'),
    angleEl: document.getElementById('live-primary-angle'),
    gateEl: document.getElementById('live-gate-status'),
    romFillEl: document.getElementById('rom-meter-fill'),
    getExercise: getSelectedExercise,
    getLang: () => lang,
    onRepCompleted: (count, ex) => {
      if (count === ex.targetReps) {
        document.getElementById('live-status-text').textContent =
          lang === 'zh'
            ? `太棒了！已完成 ${ex.targetReps} 次目标动作，点击“完成并打卡”领取 +${ex.xp} XP。`
            : `Target reached (${ex.targetReps} reps)! Tap Complete & Log for +${ex.xp} XP.`;
      }
    },
  });

  function switchTab(tabName) {
    activeTab = tabName;
    if (tabName !== 'live') liveCtrl.stop();

    document.querySelectorAll('.tab-panel').forEach((sec) => {
      sec.hidden = sec.id !== `tab-${tabName}`;
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });

    if (tabName === 'live') {
      const ex = getSelectedExercise();
      document.getElementById('live-exercise-heading').textContent = `${ex.name[lang]} · ${
        lang === 'zh' ? '实时姿态追踪' : 'Live Pose'
      }`;
      document.getElementById('live-camera-tip').textContent = ex.cameraTip[lang];
      liveCtrl.resetReps();
    } else if (tabName === 'review') {
      renderReviewSwitcher();
      loadReviewCase(activeCaseId);
    } else if (tabName === 'progress') {
      renderProgress();
    }
  }

  function renderQuestHeader() {
    const level = Math.floor(state.xp / 100) + 1;
    const xpInLevel = state.xp % 100;
    document.getElementById('quest-level-title').textContent =
      lang === 'zh' ? `Lv.${level} · 居家康复坚持者` : `Level ${level} · Consistency Builder`;
    document.getElementById('streak-count').textContent = String(state.streak);
    document.getElementById('xp-fill').style.width = `${xpInLevel}%`;
    document.getElementById('xp-label').textContent = `${xpInLevel} / 100 XP (${state.xp} total)`;

    const badges = [
      { label: lang === 'zh' ? '首次启程' : 'First Session', ok: state.completedSessions >= 1 },
      { label: lang === 'zh' ? '连续 3 天' : '3-Day Streak', ok: state.streak >= 3 },
      { label: lang === 'zh' ? '100 XP 里程碑' : '100 XP Milestone', ok: state.xp >= 100 },
      { label: lang === 'zh' ? '标准动作复盘' : 'Reference Reviewer', ok: Object.keys(reviewCache).length > 0 || state.completedSessions >= 2 },
    ];
    document.getElementById('badge-row').innerHTML = badges
      .map((b) => `<span class="achievement-chip ${b.ok ? 'unlocked' : ''}">${b.ok ? '★ ' : ''}${b.label}</span>`)
      .join('');
  }

  function renderTrainTab() {
    renderQuestHeader();

    const list = document.getElementById('exercise-list');
    list.innerHTML = DATA.exercises
      .map(
        (ex) => `<button type="button" class="ex-card ${ex.id === state.selectedExerciseId ? 'active' : ''}" data-ex="${ex.id}">
          <strong>${ex.name[lang]}</strong>
          <small>${ex.viewLabel[lang]} · ${ex.targetReps} ${lang === 'zh' ? '次' : 'reps'} · +${ex.xp} XP</small>
        </button>`
      )
      .join('');

    list.querySelectorAll('.ex-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedExerciseId = btn.getAttribute('data-ex');
        saveState();
        renderTrainTab();
      });
    });

    const ex = getSelectedExercise();
    document.getElementById('selected-exercise-card').innerHTML = `
      <div class="selected-top">
        <div>
          <h3>${ex.name[lang]}</h3>
          <p class="muted">${ex.targetJoints[lang]} · ${ex.model}</p>
        </div>
        <span class="pill-badge">+${ex.xp} XP</span>
      </div>
      <p>${ex.description[lang]}</p>
      <p class="muted"><strong>${lang === 'zh' ? '机位建议：' : 'Camera tip: '}</strong>${ex.cameraTip[lang]}</p>
      <div class="selected-actions">
        <button id="go-live-btn" type="button" class="btn-solid">${lang === 'zh' ? '开始实时跟练 ↗' : 'Start Live Session ↗'}</button>
        <button id="go-review-btn" type="button" class="btn-outline">${lang === 'zh' ? '查看标准对比复盘' : 'View Expert Review'}</button>
        <button id="quick-checkin-btn" type="button" class="btn-outline">${lang === 'zh' ? `完成 ${ex.targetReps} 次打卡 (+${ex.xp} XP)` : `Complete ${ex.targetReps} Reps (+${ex.xp} XP)`}</button>
      </div>
    `;

    document.getElementById('go-live-btn').addEventListener('click', () => switchTab('live'));
    document.getElementById('go-review-btn').addEventListener('click', () => switchTab('review'));
    document.getElementById('quick-checkin-btn').addEventListener('click', () => completeSession(ex, ex.targetReps));

    const safety = DATA.safety[lang];
    document.getElementById('train-safety-banner').textContent = `${safety.badge}: ${safety.stopRule}`;
  }

  function completeSession(ex, repsDone) {
    state.xp += ex.xp;
    state.completedSessions += 1;
    const todayIdx = new Date().getDay();
    if (!state.weekDays[todayIdx]) {
      state.weekDays[todayIdx] = true;
      state.streak += 1;
    }
    state.logs.unshift({
      time: new Date().toLocaleString(),
      type: 'session',
      exercise: ex.name[lang],
      detail:
        lang === 'zh'
          ? `完成 ${repsDone} 次训练 · 获得 +${ex.xp} XP`
          : `Completed ${repsDone} reps · Earned +${ex.xp} XP`,
      pain: Number(document.getElementById('pain-slider')?.value || 0),
    });
    state.logs = state.logs.slice(0, 20);
    saveState();
    renderQuestHeader();
    switchTab('progress');
  }

  function renderReviewSwitcher() {
    const sw = document.getElementById('review-case-switcher');
    sw.innerHTML = DATA.demoCases
      .map(
        (c) => `<button type="button" class="case-chip ${c.id === activeCaseId ? 'active' : ''}" data-case="${c.id}">
          ${c.title[lang]}
        </button>`
      )
      .join('');
    sw.querySelectorAll('.case-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCaseId = btn.getAttribute('data-case');
        renderReviewSwitcher();
        loadReviewCase(activeCaseId);
      });
    });
  }

  async function loadReviewCase(caseId) {
    const meta = DATA.demoCases.find((c) => c.id === caseId) || DATA.demoCases[0];
    document.getElementById('review-title').textContent = meta.title[lang];
    document.getElementById('review-subtitle').textContent = meta.subtitle[lang];

    const badge = document.getElementById('review-badge');
    badge.textContent = meta.scoreBadge[lang];
    badge.className = `pill-badge ${meta.statusTone === 'warn' ? 'warn' : ''}`;

    document.getElementById('review-graph').src = `../shared/${meta.folder}/comparison_graph.png`;
    document.getElementById('review-json-download').href = `../shared/${meta.folder}/comparison_report.json`;

    let report = reviewCache[caseId];
    if (!report) {
      try {
        const res = await fetch(`../shared/${meta.folder}/comparison_report.json`);
        report = await res.json();
        reviewCache[caseId] = report;
      } catch {
        report = null;
      }
    }

    const kpis = document.getElementById('review-kpis');
    const findings = document.getElementById('review-findings');

    if (!report) {
      kpis.innerHTML = '';
      findings.innerHTML = `<li>${lang === 'zh' ? '需通过 HTTP 服务读取 JSON 对比数据。' : 'Serve over HTTP to load comparison JSON.'}</li>`;
      return;
    }

    kpis.innerHTML = `
      <div class="kpi-tile"><strong>${report.similarity_score} / 100</strong><span>${lang === 'zh' ? '动作相似度' : 'Similarity'}</span></div>
      <div class="kpi-tile"><strong>${report.weighted_mean_angle_error_deg}°</strong><span>${lang === 'zh' ? '加权角度误差' : 'Mean Error'}</span></div>
      <div class="kpi-tile"><strong>${report.user_knee_range_deg}°</strong><span>${lang === 'zh' ? '用户膝关节幅度' : 'Knee ROM'}</span></div>
    `;
    findings.innerHTML = (report.observations || []).map((o) => `<li>${o}</li>`).join('');
  }

  function renderProgress() {
    const painStops = state.logs.filter((l) => l.type === 'pain_stop').length;
    const summaryHtml = `
      <div class="kpi-tile"><strong>${state.completedSessions}</strong><span>${lang === 'zh' ? '累计完成次' : 'Sessions'}</span></div>
      <div class="kpi-tile"><strong>${state.streak}</strong><span>${lang === 'zh' ? '连续打卡天' : 'Day Streak'}</span></div>
      <div class="kpi-tile"><strong>${painStops}</strong><span>${lang === 'zh' ? '疼痛停练记录' : 'Pain Stops'}</span></div>
    `;
    document.getElementById('patient-summary-grid').innerHTML = summaryHtml;
    document.getElementById('clinician-summary-grid').innerHTML = summaryHtml;

    const dayLabels = lang === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    document.getElementById('week-grid').innerHTML = dayLabels
      .map((d, i) => `<div class="day-cell ${state.weekDays[i] ? 'done' : ''}">${d}<br>${state.weekDays[i] ? '✓' : '·'}</div>`)
      .join('');

    document.getElementById('clinician-log-list').innerHTML = state.logs
      .map((l) => `<li><strong>[${l.time}]</strong> ${l.exercise} — ${l.detail}</li>`)
      .join('');
  }

  function applyLanguage() {
    const dict = I18N[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelector('#app-lang-toggle .lang-en').classList.toggle('active', lang === 'en');
    document.querySelector('#app-lang-toggle .lang-zh').classList.toggle('active', lang === 'zh');
    document.getElementById('safety-modal-body').textContent = `${DATA.safety[lang].stopRule} ${DATA.safety[lang].summary}`;

    renderTrainTab();
    if (activeTab === 'review') {
      renderReviewSwitcher();
      loadReviewCase(activeCaseId);
    }
    if (activeTab === 'progress') renderProgress();
    liveCtrl.refreshCameras();
  }

  // Event bindings
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  document.getElementById('app-lang-toggle').addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    localStorage.setItem('rehab_lang', lang);
    applyLanguage();
  });

  document.getElementById('live-complete-btn').addEventListener('click', () => {
    const ex = getSelectedExercise();
    const reps = Math.max(liveCtrl.getReps(), 1);
    liveCtrl.stop();
    completeSession(ex, reps);
  });

  document.querySelectorAll('.role-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeRole = btn.getAttribute('data-role');
      document.querySelectorAll('.role-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.getElementById('patient-view').hidden = activeRole !== 'patient';
      document.getElementById('therapist-view').hidden = activeRole !== 'therapist';
    });
  });

  const painSlider = document.getElementById('pain-slider');
  painSlider.addEventListener('input', () => {
    document.getElementById('pain-value').textContent = `${painSlider.value} / 10`;
  });

  document.getElementById('save-checkin-btn').addEventListener('click', () => {
    const pain = Number(painSlider.value);
    const note = document.getElementById('session-note-input').value.trim() || (lang === 'zh' ? '日常自我评估' : 'Daily check-in');
    state.logs.unshift({
      time: new Date().toLocaleString(),
      type: pain >= 6 ? 'pain_stop' : 'checkin',
      exercise: getSelectedExercise().name[lang],
      detail: `Pain ${pain}/10 · ${note}`,
      pain,
    });
    saveState();
    renderProgress();
    if (pain >= 6) {
      document.getElementById('safety-modal').hidden = false;
    }
  });

  document.getElementById('pain-stop-btn').addEventListener('click', () => {
    liveCtrl.stop();
    document.getElementById('safety-modal').hidden = false;
  });

  document.getElementById('close-safety-modal-btn').addEventListener('click', () => {
    document.getElementById('safety-modal').hidden = true;
  });

  document.getElementById('confirm-pain-log-btn').addEventListener('click', () => {
    state.logs.unshift({
      time: new Date().toLocaleString(),
      type: 'pain_stop',
      exercise: getSelectedExercise().name[lang],
      detail:
        lang === 'zh'
          ? '用户触发疼痛停练保护机制，已标记待物理治疗师复核。'
          : 'User triggered Pain/Stop safety halt; flagged for clinician review.',
      pain: Number(painSlider.value),
    });
    saveState();
    document.getElementById('safety-modal').hidden = true;
    switchTab('progress');
  });

  document.getElementById('export-log-btn').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'De-identified adherence and safety log (no PII).',
      streakDays: state.streak,
      completedSessions: state.completedSessions,
      logs: state.logs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rehab-motion-lab-clinician-summary.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  applyLanguage();

  const initialHash = window.location.hash.replace('#', '');
  if (['train', 'live', 'review', 'progress'].includes(initialHash)) {
    switchTab(initialHash);
  }
})();
