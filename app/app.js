/**
 * Rehab Motion Lab — Gamified H5 App Controller
 * Reads window.REHAB_LAB_DATA (../shared/project-data.js) and real engine exports
 * under ../shared/demos/. All progress state is local-only (localStorage).
 */
(function () {
  'use strict';

  const DATA = window.REHAB_LAB_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'rehab_motion_lab_state_v1';
  const DAILY_QUEST_GOAL = 2;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 84;
  const RAIL_RING_CIRCUMFERENCE = 2 * Math.PI * 26;

  const I18N = {
    en: {
      backHome: 'Overview',
      appSubtitle: 'Gamified H5 Companion',
      painStopBtn: 'Pain / Stop',
      tabTrain: 'Train',
      tabLive: 'Live AI',
      tabReview: 'Review',
      tabProgress: 'Progress',
      railQuestLabel: "Today's quest",
      railSafetyLabel: 'Safety',
      railSafetyText: 'Stop immediately if you feel pain, swelling, dizziness, or sharp joint discomfort.',
      questEyebrow: "TODAY'S REHAB QUEST",
      questRingLabel: 'Today',
      streakDays: 'day streak',
      levelTitle: 'Level {n} · Consistency Builder',
      questSub: '{done} / {goal} sessions completed today',
      xpLabel: '{inLevel} / 100 XP · {total} total',
      chooseExercise: 'Choose Your Exercise',
      chooseExerciseSub: 'Pick one prescribed movement to practice with live guidance or check against the clinical reference.',
      repsLabel: 'reps',
      cameraTipLabel: 'Camera tip: ',
      startLiveBtn: 'Start Live Session',
      viewReviewBtn: 'View Expert Review',
      quickLogBtn: 'Quick log (+{xp} XP)',
      liveEyebrow: 'ON-DEVICE MEDIAPIPE WASM',
      livePrivacy: 'Camera frames run 100% locally in your browser and are never uploaded.',
      cameraLabel: 'Camera',
      startCamera: 'Start Camera',
      stopCamera: 'Stop',
      saveLiveSession: 'Complete & Log',
      repProgress: 'Reps',
      trackedAngle: 'Tracked Angle',
      gateReady: 'Ready',
      cameraStandby: 'Camera Preview Standby',
      liveStatusReady: 'Press Start Camera to test live joint tracking.',
      countdownLabel: 'Get in position',
      jointAnglesTitle: 'Live 10-Joint Angle Telemetry',
      liveHeadingSuffix: 'Live Pose',
      targetReached: 'Target reached ({n} reps)! Tap Complete & Log for +{xp} XP.',
      jShoulder: 'Shoulder',
      jElbow: 'Elbow',
      jHip: 'Hip',
      jKnee: 'Knee',
      jAnkle: 'Ankle',
      reviewEyebrow: 'TCN · LSTM · DTW ENGINE OUTPUTS',
      reviewTitle: 'Expert Reference Review',
      reviewSub: 'Inspect real comparison reports exported from our Python YOLO/TCN/LSTM/DTW pipeline without needing a backend server.',
      reviewScoreLabel: 'Similarity',
      dashRatingLabel: 'Engine rating',
      reviewTimelineTitle: 'Rep-level error timeline',
      zoomHint: 'Click to enlarge',
      repChecklistTitle: 'Repetition & Error Findings',
      downloadJson: 'Download Report JSON',
      localFlaskTitle: 'Want to upload your own MP4 video?',
      localFlaskDesc:
        'Run the consolidated local Python Flask engine (engine/leg_tcn_lstm/web_app/app.py on port 5055 or engine/fullbody_wrist_mediapipe/web_app.py on port 5050) for full offline YOLO/MediaPipe video inference.',
      kpiScore: 'Sequence similarity',
      kpiError: 'Weighted angle error',
      kpiRom: 'Knee ROM',
      evDepth: 'Depth',
      evInward: 'Inward',
      evLeft: 'Left knee',
      evRight: 'Right knee',
      evRep: 'Rep',
      evNoFlags: 'No range-of-motion or knee-path errors were flagged.',
      evNoEvents: 'No rep-level events were exported for this case.',
      graphCaptionMethod: 'Method',
      graphCaptionDuration: 'Standard clip',
      graphCaptionUser: 'User clip',
      jsonNote: 'Serve over HTTP to load comparison JSON.',
      progressEyebrow: 'ADHERENCE & SAFETY LOG',
      progressTitle: 'Progress & Clinician Report',
      rolePatient: 'Patient',
      roleTherapist: 'Therapist / Family',
      weeklyTitle: '7-Day Adherence Calendar',
      badgeWallTitle: 'Achievement Wall',
      selfCheckTitle: 'Daily Comfort & Fatigue Check-In',
      painLevelLabel: 'Pain (0 = none, 10 = severe):',
      painScale0: 'No pain',
      painScale5: 'Moderate',
      painScale10: 'Severe',
      fatigueLabel: 'Fatigue / Note:',
      notePlaceholder: 'e.g., Mild tightness after 2 sets',
      saveCheckinBtn: 'Save Daily Check-In',
      defaultNote: 'Daily check-in',
      kpiSessions: 'Sessions',
      kpiStreak: 'Day streak',
      kpiPainStops: 'Pain stops',
      adherenceLabel: '7-day adherence',
      flaggedReviewed: 'Flagged cases reviewed this session',
      clinicianSummaryTitle: 'De-Identified Clinician & Family Summary',
      exportSummaryBtn: 'Export JSON',
      clinicianDisclaimer:
        'Contains anonymous session counts, ROM flags, and pain-stop timestamps only—no PII or raw video uploaded.',
      recentLogsTitle: 'Recent Session & Safety Events',
      logSession: 'Session',
      logCheckin: 'Check-in',
      logPain: 'Pain stop',
      sampleTime: 'Sample session',
      sampleExercise: 'Bodyweight Squat',
      sampleDetail: 'Logged 8 reps · 90.0 similarity review inspected',
      sessionDetail: 'Completed {n} reps · Earned +{xp} XP',
      checkinDetail: 'Pain {pain}/10 · {note}',
      painStopDetail: 'User triggered Pain/Stop safety halt; flagged for clinician review.',
      badge1: 'First Session',
      badge2: '3-Day Streak',
      badge3: '100 XP Milestone',
      badge4: 'Reference Reviewer',
      safetyModalTag: 'SAFETY ESCALATION',
      safetyModalTitle: 'Session Paused — Pain or Discomfort Reported',
      safetyPoint1: 'Stop the exercise now and sit or lie down comfortably.',
      safetyPoint2: 'Do not resume until a clinician has reviewed the symptom.',
      confirmPainLog: 'Log Stop Event for Therapist',
      closeModal: 'Resume Viewing',
      celebrateTitle: 'Session logged',
      celebrateBody: 'Nice work on {exercise}. Your streak and XP are updated locally.',
      celebrateClose: 'View progress',
      celebrateXp: 'XP earned',
      celebrateStreak: 'Day streak',
      celebrateLevel: 'Level',
    },
    zh: {
      backHome: '返回官网',
      appSubtitle: '游戏化 H5 康复应用',
      painStopBtn: '疼痛停练',
      tabTrain: '训练',
      tabLive: '实时 AI',
      tabReview: '复盘',
      tabProgress: '进度',
      railQuestLabel: '今日任务',
      railSafetyLabel: '安全提示',
      railSafetyText: '若出现疼痛、肿胀、头晕或关节明显不适，请立即停止训练。',
      questEyebrow: '今日康复任务',
      questRingLabel: '今日',
      streakDays: '天连续打卡',
      levelTitle: 'Lv.{n} · 居家康复坚持者',
      questSub: '今日已完成 {done} / {goal} 次训练',
      xpLabel: '{inLevel} / 100 XP · 累计 {total}',
      chooseExercise: '选择今日训练动作',
      chooseExerciseSub: '选择物理治疗师建议的基础动作，可开启浏览器实时 AI 追踪或查看标准动作对照。',
      repsLabel: '次',
      cameraTipLabel: '机位建议：',
      startLiveBtn: '开始实时跟练',
      viewReviewBtn: '查看标准对比复盘',
      quickLogBtn: '快速打卡 (+{xp} XP)',
      liveEyebrow: '浏览器本地 MEDIAPIPE WASM',
      livePrivacy: '摄像头画面 100% 在本地浏览器内处理，不上传任何视频至云端。',
      cameraLabel: '选择摄像头',
      startCamera: '开启摄像头',
      stopCamera: '停止',
      saveLiveSession: '完成并打卡',
      repProgress: '完成次数',
      trackedAngle: '主监测角度',
      gateReady: '待机',
      cameraStandby: '摄像头预览待机中',
      liveStatusReady: '点击“开启摄像头”即可测试实时关节追踪。',
      countdownLabel: '请站到机位前',
      jointAnglesTitle: '十关节实时角度监测表',
      liveHeadingSuffix: '实时姿态追踪',
      targetReached: '太棒了！已完成 {n} 次目标动作，点击“完成并打卡”领取 +{xp} XP。',
      jShoulder: '肩关节',
      jElbow: '肘关节',
      jHip: '髋关节',
      jKnee: '膝关节',
      jAnkle: '踝关节',
      reviewEyebrow: 'TCN · LSTM · DTW 本地引擎实测结果',
      reviewTitle: '专家动作对比复盘',
      reviewSub: '直接查看本地 Python 引擎导出的真实对比报告、角度曲线与逐次错误检测记录（零后端稳定展示）。',
      reviewScoreLabel: '相似度',
      dashRatingLabel: '引擎评级',
      reviewTimelineTitle: '逐次动作错误时间轴',
      zoomHint: '点击放大查看',
      repChecklistTitle: '逐次动作检查与提示',
      downloadJson: '下载评估报告 JSON',
      localFlaskTitle: '需要上传自定义本地视频进行深度评分？',
      localFlaskDesc:
        '在本地运行整合后的 Flask 服务（engine/leg_tcn_lstm/web_app/app.py 端口 5055 或 engine/fullbody_wrist_mediapipe/web_app.py 端口 5050）即可处理任意本地视频。',
      kpiScore: '动作相似度',
      kpiError: '加权角度误差',
      kpiRom: '膝关节幅度',
      evDepth: '深度',
      evInward: '内扣',
      evLeft: '左膝',
      evRight: '右膝',
      evRep: '第',
      evNoFlags: '未检出活动幅度或膝轨迹异常。',
      evNoEvents: '该案例未导出逐次事件数据。',
      graphCaptionMethod: '方法',
      graphCaptionDuration: '标准视频',
      graphCaptionUser: '用户视频',
      jsonNote: '需通过 HTTP 服务读取 JSON 对比数据。',
      progressEyebrow: '依从性与安全留痕',
      progressTitle: '康复进度与治疗师/家属看板',
      rolePatient: '患者视角',
      roleTherapist: '治疗师 / 家属视角',
      weeklyTitle: '近 7 天训练打卡记录',
      badgeWallTitle: '成就勋章墙',
      selfCheckTitle: '每日疼痛与疲劳自评',
      painLevelLabel: '当前疼痛感（0 = 无痛，10 = 剧痛）：',
      painScale0: '无痛',
      painScale5: '中度',
      painScale10: '剧痛',
      fatigueLabel: '疲劳度 / 备注：',
      notePlaceholder: '例如：做完后大腿略有酸胀',
      saveCheckinBtn: '保存今日自评',
      defaultNote: '日常自我评估',
      kpiSessions: '累计完成次',
      kpiStreak: '连续打卡天',
      kpiPainStops: '疼痛停练记录',
      adherenceLabel: '近 7 天依从率',
      flaggedReviewed: '本次会话查看过的异常案例',
      clinicianSummaryTitle: '匿名化治疗师与家属月报摘要',
      exportSummaryBtn: '导出 JSON 档案',
      clinicianDisclaimer: '仅包含匿名训练次数、角度异常标记与疼痛停练时间，不含任何个人隐私或原始视频。',
      recentLogsTitle: '近期训练与安全事件记录',
      logSession: '训练',
      logCheckin: '自评',
      logPain: '疼痛停练',
      sampleTime: '示例训练',
      sampleExercise: '徒手深蹲（正面）',
      sampleDetail: '完成 8 次训练 · 已查看 90.0 相似度复盘',
      sessionDetail: '完成 {n} 次训练 · 获得 +{xp} XP',
      checkinDetail: '疼痛 {pain}/10 · {note}',
      painStopDetail: '用户触发疼痛停练保护机制，已标记待物理治疗师复核。',
      badge1: '首次启程',
      badge2: '连续 3 天',
      badge3: '100 XP 里程碑',
      badge4: '标准动作复盘',
      safetyModalTag: '安全红线提示',
      safetyModalTitle: '训练已暂停 — 已触发疼痛/不适保护机制',
      safetyPoint1: '请立即停止训练，选择舒适姿势坐下或平躺。',
      safetyPoint2: '在专业治疗师复核症状前，不要恢复训练。',
      confirmPainLog: '记录本次停练并提示治疗师复核',
      closeModal: '关闭弹窗',
      celebrateTitle: '训练已打卡',
      celebrateBody: '{exercise} 完成得很棒。连续天数与经验值已在本地更新。',
      celebrateClose: '查看进度',
      celebrateXp: '获得 XP',
      celebrateStreak: '连续天数',
      celebrateLevel: '等级',
    },
  };

  /* ----------------------------------------------------------------------
     Exercise camera diagrams (inline SVG, purely illustrative)
     ---------------------------------------------------------------------- */
  const EX_ICONS = {
    squat_front:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.4" r="2"/><path d="M12 6.6v6.2M12 12.8l-3 4.6M12 12.8l3 4.6M9 9.4l3 1.2 3-1.2"/><rect x="8.6" y="19" width="6.8" height="3" rx="1"/><path d="M12 16.4v2.2" stroke-dasharray="1.4 1.4"/></svg>',
    sit_to_stand:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="4.6" r="2"/><path d="M9 6.8v5.4h5.2l2.6 5.2M9 12.2l-3.4 4.8"/><path d="M15.6 12.4h4.2v7.4M15.6 19.8h4.2"/></svg>',
    glute_bridge:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.6" cy="14.6" r="2"/><path d="M7.6 14.6l5.2-4.4 4.6 4.4 2.6-2.6"/><path d="M3 18.6h18"/><rect x="19" y="9" width="3" height="4.6" rx="1"/></svg>',
    wrist_extension:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15.4h9.6l4.6-4.4"/><circle cx="13.6" cy="15.4" r="1.4"/><path d="M18.2 11l2.4-2.2M19.4 12.6l2.2-.8"/><path d="M4 18.6h12" stroke-dasharray="1.6 1.8"/></svg>',
  };

  const MEDAL_ICONS = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.6 2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.6l-5.1 2.7 1.1-5.7-4.3-4 5.8-.7z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1.3 3.2 4.4 4.8 4.4 8.8a4.4 4.4 0 0 1-8.8 0c0-1.8.8-2.9 1.7-4 .4 1.4 1 2.1 1.9 2.4C11 7.6 11.2 5.2 12 3Z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13.4 2.8 5 13.4h5.6l-1 7.8L18 10.6h-5.6z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.4h16M6.4 16V9.4M12 16V4.8M17.6 16v-4.4"/></svg>',
  ];

  const JOINT_KEYS = ['shoulder', 'elbow', 'hip', 'knee', 'ankle'];
  const JOINT_LABELS = {
    shoulder: 'jShoulder',
    elbow: 'jElbow',
    hip: 'jHip',
    knee: 'jKnee',
    ankle: 'jAnkle',
  };

  /* ----------------------------------------------------------------------
     State
     ---------------------------------------------------------------------- */

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      xp: 40,
      streak: 1,
      selectedExerciseId: DATA.exercises[0].id,
      completedSessions: 1,
      todaySessions: 1,
      todayDate: todayKey(),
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
      const parsed = Object.assign(defaultState(), JSON.parse(raw));
      if (parsed.todayDate !== todayKey()) {
        parsed.todayDate = todayKey();
        parsed.todaySessions = 0;
      }
      if (!Array.isArray(parsed.weekDays) || parsed.weekDays.length !== 7) {
        parsed.weekDays = [false, false, false, false, false, false, false];
      }
      return parsed;
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let lang = localStorage.getItem('rehab_lang') === 'zh' ? 'zh' : 'en';
  let activeTab = 'train';
  let activeRole = 'patient';
  let activeCaseId = DATA.demoCases[0].id;
  let lastLevel = null;
  let countdownTimer = null;
  const reviewCache = {};
  const flaggedReviewed = new Set();

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const t = (key, vars) => {
    let s = I18N[lang][key] || '';
    if (vars) Object.keys(vars).forEach((k) => (s = s.replace(`{${k}}`, vars[k])));
    return s;
  };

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

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ----------------------------------------------------------------------
     Live pose controller (real MediaPipe WASM)
     ---------------------------------------------------------------------- */

  const liveCtrl = window.createLivePoseController({
    videoEl: $('#live-video'),
    canvasEl: $('#live-canvas'),
    cameraSelectEl: $('#live-camera-select'),
    startBtn: $('#live-start-btn'),
    stopBtn: $('#live-stop-btn'),
    placeholderEl: $('#live-placeholder'),
    stageEl: $('#live-stage'),
    statusEl: $('#live-status-text'),
    repEl: $('#live-rep-count'),
    angleEl: $('#live-primary-angle'),
    gateEl: $('#live-gate-status'),
    gateWrapEl: $('#live-gate-wrap'),
    romFillEl: $('#rom-meter-fill'),
    gaugeEl: $('#rom-gauge-value'),
    getExercise: getSelectedExercise,
    getLang: () => lang,
    onTelemetry: renderJointTelemetry,
    onRepCompleted: (count, ex) => {
      if (count === ex.targetReps) {
        $('#live-status-text').textContent = t('targetReached', { n: ex.targetReps, xp: ex.xp });
      }
    },
  });

  function renderJointTelemetry({ readings }) {
    JOINT_KEYS.forEach((key) => {
      const l = $('#jc-l-' + key);
      const r = $('#jc-r-' + key);
      const val = readings[key] || { left: null, right: null };
      if (l) l.textContent = val.left != null ? `${val.left}°` : '—';
      if (r) r.textContent = val.right != null ? `${val.right}°` : '—';
    });
  }

  function buildJointGrid() {
    $('#joint-grid').innerHTML = JOINT_KEYS.map(
      (key) => `<div class="joint-chip">
        <span class="jc-name" data-joint-label="${key}">${escapeHtml(t(JOINT_LABELS[key]))}</span>
        <div class="jc-vals"><span id="jc-l-${key}">—</span><span id="jc-r-${key}">—</span></div>
      </div>`
    ).join('');
  }

  /* ----------------------------------------------------------------------
     Tabs
     ---------------------------------------------------------------------- */

  function switchTab(tabName) {
    activeTab = tabName;
    cancelCountdown();
    if (tabName !== 'live') liveCtrl.stop();

    $$('.tab-panel').forEach((sec) => {
      sec.hidden = sec.id !== `tab-${tabName}`;
    });
    $$('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });

    if (tabName === 'live') {
      const ex = getSelectedExercise();
      $('#live-exercise-heading').textContent = `${ex.name[lang]} · ${t('liveHeadingSuffix')}`;
      $('#live-camera-tip').textContent = ex.cameraTip[lang];
      liveCtrl.resetReps();
    } else if (tabName === 'review') {
      renderReviewSwitcher();
      loadReviewCase(activeCaseId);
    } else if (tabName === 'progress') {
      renderProgress();
    } else if (tabName === 'train') {
      renderTrainTab();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ----------------------------------------------------------------------
     Train
     ---------------------------------------------------------------------- */

  function getBadges() {
    return [
      { label: t('badge1'), ok: state.completedSessions >= 1 },
      { label: t('badge2'), ok: state.streak >= 3 },
      { label: t('badge3'), ok: state.xp >= 100 },
      { label: t('badge4'), ok: flaggedReviewed.size > 0 || state.completedSessions >= 2 },
    ];
  }

  function setRing(el, pct, circumference) {
    if (!el) return;
    el.style.strokeDasharray = String(circumference);
    el.style.strokeDashoffset = String(circumference);
    requestAnimationFrame(() => {
      el.style.strokeDashoffset = String(circumference * (1 - Math.min(100, Math.max(0, pct)) / 100));
    });
  }

  function renderQuestHeader() {
    const level = Math.floor(state.xp / 100) + 1;
    const xpInLevel = state.xp % 100;
    const pct = Math.min(100, Math.round((state.todaySessions / DAILY_QUEST_GOAL) * 100));

    $('#quest-level-title').textContent = t('levelTitle', { n: level });
    $('#quest-ring-pct').textContent = `${pct}%`;
    $('#quest-ring-sub').textContent = t('questSub', { done: state.todaySessions, goal: DAILY_QUEST_GOAL });
    setRing($('#quest-ring-value'), pct, RING_CIRCUMFERENCE);

    $('#streak-count').textContent = String(state.streak);
    $('#xp-fill').style.width = `${xpInLevel}%`;
    const xpLabel = $('#xp-label');
    xpLabel.textContent = t('xpLabel', { inLevel: xpInLevel, total: state.xp });
    if (lastLevel !== null && level > lastLevel) {
      xpLabel.classList.remove('level-up');
      void xpLabel.offsetWidth;
      xpLabel.classList.add('level-up');
    }
    lastLevel = level;

    const badges = getBadges();
    $('#badge-row').innerHTML = badges
      .map(
        (b, i) => `<div class="medal ${b.ok ? 'unlocked' : ''}" data-medal="${i}">
          ${MEDAL_ICONS[i]}<span>${escapeHtml(b.label)}</span>
        </div>`
      )
      .join('');

    // Rail summary (desktop Studio)
    $('#rail-ring-pct').textContent = `${pct}%`;
    setRing($('#rail-ring-value'), pct, RAIL_RING_CIRCUMFERENCE);
    $('#rail-quest-title').textContent = t('levelTitle', { n: level });
    $('#rail-quest-sub').textContent = t('questSub', { done: state.todaySessions, goal: DAILY_QUEST_GOAL });
    $('#rail-xp-fill').style.width = `${xpInLevel}%`;
    $('#rail-xp-label').textContent = `${xpInLevel} / 100 XP`;
  }

  function renderTrainTab() {
    renderQuestHeader();

    const list = $('#exercise-list');
    list.innerHTML = DATA.exercises
      .map(
        (ex) => `<button type="button" class="ex-card ${ex.id === state.selectedExerciseId ? 'active' : ''}" data-ex="${ex.id}">
          <span class="ex-icon" aria-hidden="true">${EX_ICONS[ex.id] || EX_ICONS.squat_front}</span>
          <span class="ex-body">
            <strong>${escapeHtml(ex.name[lang])}</strong>
            <span class="ex-meta">
              <span>${escapeHtml(ex.viewLabel[lang])}</span>
              <span>${ex.targetReps} ${escapeHtml(t('repsLabel'))}</span>
              <span class="xp">+${ex.xp} XP</span>
            </span>
          </span>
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
    $('#selected-exercise-card').innerHTML = `
      <div class="selected-top">
        <div>
          <h3>${escapeHtml(ex.name[lang])}</h3>
          <p class="muted">${escapeHtml(ex.targetJoints[lang])} · ${escapeHtml(ex.model)}</p>
        </div>
        <span class="pill-badge">+${ex.xp} XP</span>
      </div>
      <p>${escapeHtml(ex.description[lang])}</p>
      <p class="tip"><strong>${escapeHtml(t('cameraTipLabel'))}</strong>${escapeHtml(ex.cameraTip[lang])}</p>
      <div class="selected-actions">
        <button id="go-live-btn" type="button" class="btn-solid">${escapeHtml(t('startLiveBtn'))} ↗</button>
        <button id="go-review-btn" type="button" class="btn-outline">${escapeHtml(t('viewReviewBtn'))}</button>
        <button id="quick-checkin-btn" type="button" class="btn-outline">${escapeHtml(t('quickLogBtn', { xp: ex.xp }))}</button>
      </div>
    `;

    $('#go-live-btn').addEventListener('click', () => {
      switchTab('live');
      runCountdown();
    });
    $('#go-review-btn').addEventListener('click', () => switchTab('review'));
    $('#quick-checkin-btn').addEventListener('click', () => completeSession(ex, ex.targetReps));

    const safety = DATA.safety[lang];
    $('#train-safety-banner').textContent = `${safety.badge}: ${safety.stopRule}`;
  }

  function cancelCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    const overlay = $('#live-countdown');
    if (overlay) overlay.hidden = true;
    const startBtn = $('#live-start-btn');
    if (startBtn && !liveCtrl.isRunning()) startBtn.disabled = false;
  }

  function runCountdown() {
    const overlay = $('#live-countdown');
    const numEl = $('#countdown-num');
    const startBtn = $('#live-start-btn');
    let n = 3;

    cancelCountdown();
    startBtn.disabled = true;
    overlay.hidden = false;
    numEl.textContent = String(n);
    // Restart the pop animation for the first frame.
    numEl.style.animation = 'none';
    void numEl.offsetWidth;
    numEl.style.animation = '';

    countdownTimer = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        countdownTimer = null;
        overlay.hidden = true;
        liveCtrl.start();
        return;
      }
      numEl.textContent = String(n);
      numEl.style.animation = 'none';
      void numEl.offsetWidth;
      numEl.style.animation = '';
    }, 800);
  }

  function completeSession(ex, repsDone) {
    const xpBefore = state.xp;
    state.xp += ex.xp;
    state.completedSessions += 1;
    state.todaySessions = (state.todaySessions || 0) + 1;

    const todayIdx = new Date().getDay();
    if (!state.weekDays[todayIdx]) {
      state.weekDays[todayIdx] = true;
      state.streak += 1;
    }

    state.logs.unshift({
      time: new Date().toLocaleString(),
      type: 'session',
      exercise: ex.name[lang],
      detail: t('sessionDetail', { n: repsDone, xp: ex.xp }),
      pain: Number($('#pain-slider')?.value || 0),
    });
    state.logs = state.logs.slice(0, 20);
    saveState();

    renderQuestHeader();
    showCelebration(ex, state.xp - xpBefore);
  }

  function showCelebration(ex, xpGained) {
    const level = Math.floor(state.xp / 100) + 1;
    $('#celebrate-body').textContent = t('celebrateBody', { exercise: ex.name[lang] });
    $('#celebrate-stats').innerHTML = `
      <div class="kpi-tile"><strong>+${xpGained}</strong><span>${escapeHtml(t('celebrateXp'))}</span></div>
      <div class="kpi-tile"><strong>${state.streak}</strong><span>${escapeHtml(t('celebrateStreak'))}</span></div>
      <div class="kpi-tile"><strong>${level}</strong><span>${escapeHtml(t('celebrateLevel'))}</span></div>
    `;
    $('#celebrate-modal').hidden = false;
  }

  /* ----------------------------------------------------------------------
     Review
     ---------------------------------------------------------------------- */

  function renderReviewSwitcher() {
    const sw = $('#review-case-switcher');
    sw.innerHTML = DATA.demoCases
      .map(
        (c) => `<button type="button" class="case-chip ${c.id === activeCaseId ? 'active' : ''}" data-tone="${
          c.statusTone
        }" data-case="${c.id}">
          <span class="tab-dot"></span>${escapeHtml(c.title[lang])}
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

  function buildEvents(report) {
    const ed = report.error_detection;
    if (!ed) return `<span class="event-pill ok">${escapeHtml(t('evNoEvents'))}</span>`;

    const range = ed.insufficient_range || {};
    const flaggedRange = new Set((range.events || []).map((e) => e.rep));
    const pills = [];

    (range.percent_of_reference_per_rep || []).forEach((pct, i) => {
      const rep = i + 1;
      const time = (range.rep_times_sec || [])[i];
      const tone = flaggedRange.has(rep) ? '' : 'ok';
      const timeTxt = time != null ? `<span class="ev-time">${time.toFixed(2)}s</span>` : '';
      pills.push(
        `<span class="event-pill ${tone}"><span class="ev-time">${escapeHtml(t('evRep'))} ${rep}</span>${timeTxt}${escapeHtml(
          t('evDepth')
        )} ${pct}%</span>`
      );
    });

    const valgus = ed.knee_valgus || {};
    (valgus.events || []).forEach((e) => {
      const side = e.leg === 'left' ? t('evLeft') : t('evRight');
      const pct = Math.round(Math.abs(e.extra_vs_reference_leg_lengths || 0) * 100);
      pills.push(
        `<span class="event-pill"><span class="ev-time">${escapeHtml(t('evRep'))} ${e.rep}</span><span class="ev-time">${e.time_sec.toFixed(
          2
        )}s</span>${escapeHtml(side)} +${pct}% ${escapeHtml(t('evInward'))}</span>`
      );
    });

    if (!pills.length) return `<span class="event-pill ok">${escapeHtml(t('evNoFlags'))}</span>`;
    return pills.join('');
  }

  async function loadReviewCase(caseId) {
    const meta = DATA.demoCases.find((c) => c.id === caseId) || DATA.demoCases[0];
    $('#review-title').textContent = meta.title[lang];
    $('#review-subtitle').textContent = meta.subtitle[lang];

    const badge = $('#review-badge');
    badge.textContent = meta.scoreBadge[lang];
    badge.className = `pill-badge ${meta.statusTone === 'warn' ? 'warn' : ''}`;

    $('#review-graph').src = `../shared/${meta.folder}/comparison_graph.png`;
    $('#review-json-download').href = `../shared/${meta.folder}/comparison_report.json`;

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

    const kpis = $('#review-kpis');
    const findings = $('#review-findings');
    const events = $('#review-events');
    const scoreEl = $('#review-score');
    const ratingEl = $('#review-rating');
    const caption = $('#review-graph-caption');

    if (!report) {
      setRing($('#review-ring-value'), 0, RING_CIRCUMFERENCE);
      scoreEl.textContent = '—';
      ratingEl.textContent = '—';
      kpis.innerHTML = '';
      events.innerHTML = `<span class="event-pill ok">${escapeHtml(t('jsonNote'))}</span>`;
      findings.innerHTML = `<li>${escapeHtml(t('jsonNote'))}</li>`;
      caption.textContent = '';
      return;
    }

    const hasFlags = Boolean(report.error_detection && (report.error_detection.findings || []).length);
    if (hasFlags) flaggedReviewed.add(caseId);

    setRing($('#review-ring-value'), Number(report.similarity_score || 0), RING_CIRCUMFERENCE);
    scoreEl.textContent = Number(report.similarity_score || 0).toFixed(1);
    ratingEl.textContent = report.rating || '—';

    kpis.innerHTML = `
      <div class="kpi-tile"><strong>${escapeHtml(report.similarity_score)} / 100</strong><span>${escapeHtml(t('kpiScore'))}</span></div>
      <div class="kpi-tile"><strong>${escapeHtml(report.weighted_mean_angle_error_deg)}°</strong><span>${escapeHtml(t('kpiError'))}</span></div>
      <div class="kpi-tile"><strong>${escapeHtml(report.user_knee_range_deg)}°</strong><span>${escapeHtml(t('kpiRom'))}</span></div>
    `;

    events.innerHTML = buildEvents(report);
    findings.innerHTML = (report.observations || [])
      .map((o) => `<li class="${/error check/i.test(o) ? 'is-flag' : ''}">${escapeHtml(o)}</li>`)
      .join('');

    const parts = [];
    if (report.similarity_method) parts.push(`${t('graphCaptionMethod')}: ${report.similarity_method}`);
    if (report.standard_duration_sec != null) parts.push(`${t('graphCaptionDuration')}: ${report.standard_duration_sec}s`);
    if (report.user_duration_sec != null) parts.push(`${t('graphCaptionUser')}: ${report.user_duration_sec}s`);
    caption.textContent = parts.join(' · ');

    if (activeTab === 'progress') renderProgress();
  }

  /* ----------------------------------------------------------------------
     Progress
     ---------------------------------------------------------------------- */

  function painFace(pain) {
    if (pain <= 1) return '🙂';
    if (pain <= 3) return '😐';
    if (pain <= 5) return '😕';
    if (pain <= 7) return '😣';
    return '😖';
  }

  function renderProgress() {
    const painStops = state.logs.filter((l) => l.type === 'pain_stop').length;
    const summaryHtml = `
      <div class="kpi-tile"><strong>${state.completedSessions}</strong><span>${escapeHtml(t('kpiSessions'))}</span></div>
      <div class="kpi-tile"><strong>${state.streak}</strong><span>${escapeHtml(t('kpiStreak'))}</span></div>
      <div class="kpi-tile"><strong>${painStops}</strong><span>${escapeHtml(t('kpiPainStops'))}</span></div>
    `;
    $('#patient-summary-grid').innerHTML = summaryHtml;
    $('#clinician-summary-grid').innerHTML = summaryHtml;

    const dayLabels = lang === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayIdx = new Date().getDay();
    $('#week-grid').innerHTML = dayLabels
      .map(
        (d, i) => `<div class="day-cell ${state.weekDays[i] ? 'done' : ''} ${i === todayIdx ? 'today' : ''}">
          ${d}<span class="dc-mark">${state.weekDays[i] ? '✓' : '·'}</span>
        </div>`
      )
      .join('');

    const badges = getBadges();
    $('#badge-wall').innerHTML = badges
      .map(
        (b, i) => `<div class="medal ${b.ok ? 'unlocked' : ''}">${MEDAL_ICONS[i]}<span>${escapeHtml(b.label)}</span></div>`
      )
      .join('');

    const adherence = Math.round((state.weekDays.filter(Boolean).length / 7) * 100);
    setRing($('#adherence-ring-value'), adherence, RING_CIRCUMFERENCE);
    $('#adherence-pct').textContent = `${adherence}%`;

    const typeLabel = { session: t('logSession'), checkin: t('logCheckin'), pain_stop: t('logPain') };
    $('#flagged-reviewed-line').textContent = `${t('flaggedReviewed')}: ${flaggedReviewed.size}`;
    $('#clinician-log-list').innerHTML = state.logs
      .map(
        (l) => `<li class="${l.type === 'pain_stop' ? 'is-pain' : ''}">
          <span class="lg-time">${escapeHtml(l.time)}</span>
          <span class="lg-type">${escapeHtml(typeLabel[l.type] || l.type)}</span>
          <span><strong>${escapeHtml(l.exercise)}</strong> — ${escapeHtml(l.detail)}</span>
        </li>`
      )
      .join('');
  }

  function updatePainUi() {
    const pain = Number($('#pain-slider').value);
    $('#pain-value').textContent = `${pain} / 10`;
    const face = $('#pain-face');
    face.textContent = painFace(pain);
    face.style.transform = `scale(${1 + pain * 0.012})`;
    face.style.background = pain >= 6 ? 'var(--danger-bg)' : pain >= 3 ? 'var(--amber-soft)' : 'var(--surface-tint)';
  }

  /* ----------------------------------------------------------------------
     Language
     ---------------------------------------------------------------------- */

  function applyLanguage() {
    const d = I18N[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

    $$('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (d[k]) el.textContent = d[k];
    });

    $$('[data-joint-label]').forEach((el) => {
      el.textContent = t(JOINT_LABELS[el.getAttribute('data-joint-label')]);
    });

    $$('#app-lang-toggle span').forEach((el) => {
      el.classList.toggle('active', el.classList.contains(lang === 'en' ? 'lang-en' : 'lang-zh'));
    });

    $('#safety-modal-body').textContent = `${DATA.safety[lang].stopRule} ${DATA.safety[lang].summary}`;
    $('#session-note-input').placeholder = t('notePlaceholder');
    if (!liveCtrl.isRunning()) {
      $('#live-status-text').textContent = t('liveStatusReady');
      $('#live-gate-status').textContent = t('gateReady');
    }

    renderTrainTab();
    if (activeTab === 'review') {
      renderReviewSwitcher();
      loadReviewCase(activeCaseId);
    }
    if (activeTab === 'progress') renderProgress();
    updatePainUi();
    liveCtrl.refreshCameras();
  }

  /* ----------------------------------------------------------------------
     Events
     ---------------------------------------------------------------------- */

  $$('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  $('#app-lang-toggle').addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    try {
      localStorage.setItem('rehab_lang', lang);
    } catch {
      /* storage unavailable */
    }
    applyLanguage();
  });

  $('#live-complete-btn').addEventListener('click', () => {
    const ex = getSelectedExercise();
    const reps = Math.max(liveCtrl.getReps(), 1);
    liveCtrl.stop();
    completeSession(ex, reps);
  });

  $$('.role-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeRole = btn.getAttribute('data-role');
      $$('.role-btn').forEach((b) => b.classList.toggle('active', b === btn));
      $('.role-toggle').setAttribute('data-role', activeRole);
      $('#patient-view').hidden = activeRole !== 'patient';
      $('#therapist-view').hidden = activeRole !== 'therapist';
    });
  });

  $('#pain-slider').addEventListener('input', updatePainUi);

  $('#save-checkin-btn').addEventListener('click', () => {
    const pain = Number($('#pain-slider').value);
    const note = $('#session-note-input').value.trim() || t('defaultNote');
    state.logs.unshift({
      time: new Date().toLocaleString(),
      type: pain >= 6 ? 'pain_stop' : 'checkin',
      exercise: getSelectedExercise().name[lang],
      detail: t('checkinDetail', { pain, note }),
      pain,
    });
    state.logs = state.logs.slice(0, 20);
    saveState();
    renderProgress();
    if (pain >= 6) $('#safety-modal').hidden = false;
  });

  $('#pain-stop-btn').addEventListener('click', () => {
    liveCtrl.stop();
    $('#safety-modal').hidden = false;
  });

  $('#close-safety-modal-btn').addEventListener('click', () => {
    $('#safety-modal').hidden = true;
  });

  $('#confirm-pain-log-btn').addEventListener('click', () => {
    state.logs.unshift({
      time: new Date().toLocaleString(),
      type: 'pain_stop',
      exercise: getSelectedExercise().name[lang],
      detail: t('painStopDetail'),
      pain: Number($('#pain-slider').value),
    });
    state.logs = state.logs.slice(0, 20);
    saveState();
    $('#safety-modal').hidden = true;
    switchTab('progress');
  });

  $('#close-celebrate-btn').addEventListener('click', () => {
    $('#celebrate-modal').hidden = true;
    switchTab('progress');
  });

  $('#export-log-btn').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'De-identified adherence and safety log (no PII).',
      streakDays: state.streak,
      completedSessions: state.completedSessions,
      painStops: state.logs.filter((l) => l.type === 'pain_stop').length,
      flaggedCasesReviewed: Array.from(flaggedReviewed),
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

  // Lightbox
  $('#review-zoom').addEventListener('click', () => {
    $('#app-lightbox-img').src = $('#review-graph').src;
    $('#app-lightbox-caption').textContent = $('#review-title').textContent;
    $('#app-lightbox').hidden = false;
  });
  $('#app-lightbox-close').addEventListener('click', () => {
    $('#app-lightbox').hidden = true;
  });
  $('#app-lightbox').addEventListener('click', (e) => {
    if (e.target === $('#app-lightbox')) $('#app-lightbox').hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $('#app-lightbox').hidden = true;
      $('#safety-modal').hidden = true;
      $('#celebrate-modal').hidden = true;
    }
  });

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */

  buildJointGrid();
  applyLanguage();

  const initialHash = window.location.hash.replace('#', '');
  if (['train', 'live', 'review', 'progress'].includes(initialHash)) {
    switchTab(initialHash);
  }
})();
