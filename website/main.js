/**
 * Showcase Website Controller — reads window.REHAB_LAB_DATA and ./shared/demos/
 */
(function () {
  'use strict';

  const DATA = window.REHAB_LAB_DATA;
  if (!DATA) return;

  const I18N = {
    en: {
      slogan: DATA.brand.slogan.en,
      navStory: 'Story',
      navTech: 'Technology',
      navDemo: 'Demo',
      navBusiness: 'Business',
      navTeam: 'Team',
      navRefs: 'References',
      launchApp: 'Launch H5 App',
      heroEyebrow: 'CONRAD CHALLENGE · HEALTH & NUTRITION',
      heroTitle: 'Safer rehab guidance, <span>right at home.</span>',
      heroLead:
        'We built Rehab Motion Lab so recovering athletes and post-operative patients can turn any ordinary camera into measurable joint-angle feedback, gamified daily quests, and therapist-ready summaries.',
      heroPrimaryBtn: 'Launch Interactive H5 App',
      heroSecondaryBtn: 'Explore Prototype Demo',
      heroVideoBtn: 'Watch 5-Min Pitch',
      visualLabel: 'TWO VIDEOS · ONE CLEARER PICTURE',
      visualBadge: 'Web + H5 Companion',
      visualCaptionTitle: 'Compare against a clinical reference',
      visualCaptionSub: 'Joint angles · Rep-level depth & valgus check · Instant feedback',
      strip1: 'Ordinary webcam or phone — zero expensive wearables',
      strip2: 'Real-time browser pose + Siamese TCN/LSTM & DTW check',
      strip3: 'Gamified H5 adherence quests + therapist escalation safety',
      videoEyebrow: 'INNOVATION VIDEO',
      videoTitle: '5-Minute Conrad Innovation Pitch & Live Walkthrough',
      videoDesc:
        'Structured around the official Conrad Challenge rubric: problem story, software-hardware architecture, real prototype validation, and go-to-market sustainability.',
      videoSlotTitle: 'Final 5-Minute Innovation Video Slot',
      videoSlotDesc:
        'Replace this embed container with the final hosted MP4 / YouTube pitch video before the December 25 Innovation Stage deadline.',
      storyEyebrow: 'WHY WE BUILT IT',
      storyTitle: 'Going home means losing clinical feedback.',
      storyDesc: 'Clinic visits last an hour, while recovery happens across hundreds of unsupervised repetitions at home.',
      pain1Title: 'No form feedback at home',
      pain1Desc:
        "Follow-along videos show what an exercise looks like, but cannot tell whether a patient's knee caved inward or stopped at 54% depth.",
      pain2Title: 'Tedious routines & drop-off',
      pain2Desc: 'Weeks of repetitive exercises make adherence hard without visible progress, streaks, and encouraging milestones.',
      pain3Title: 'Blind spots between visits',
      pain3Desc: 'Physical therapists rely on patient recall rather than objective range-of-motion logs and pain-stop records.',
      storyQuote:
        '“Our goal is to make sports-injury and post-op home recovery more accessible, affordable, and personalized—complementing clinicians without ever replacing them.”',
      techEyebrow: 'SYSTEM ARCHITECTURE',
      techTitle: 'Hardware kit, pose estimation, and sequence scoring in one loop.',
      techDesc:
        'We combine a zero-server H5 app for daily adherence with an offline/local Python engine for full-video TCN, LSTM, and DTW evaluation.',
      pipe1Title: 'Ordinary Camera + 3D-Printed Kit',
      pipe1Desc:
        'Works with any laptop or phone camera; optional Pro kit includes a wide-angle USB camera, USB-C adapter, and custom PETG dual-bay travel case.',
      pipe2Title: 'YOLO Pose (17-pt) & MediaPipe (33-pt)',
      pipe2Desc:
        'Extracts normalized T×K×C skeleton sequences, separates patient from caregiver in multi-person frames, and gates out low-visibility clips before scoring.',
      pipe3Title: 'DTW Angle Alignment + TCN / LSTM',
      pipe3Desc:
        'Measures hip/knee/wrist angle curves across repetitions, flags insufficient depth or knee valgus, and pairs sequence similarity with explainable notes.',
      pipe4Title: 'Daily Quests & Clinician Escalation',
      pipe4Desc:
        'Streaks, XP, and badges drive daily adherence, while a one-tap Pain/Stop control halts sessions and exports de-identified logs for therapist review.',
      benchEyebrow: 'PROTOTYPE BENCHMARK',
      benchTitle: 'TCN vs. Bidirectional LSTM Comparison',
      demoEyebrow: 'INTERACTIVE REAL OUTPUTS',
      demoTitle: 'Inspect actual engine outputs before opening the H5 App.',
      demoDesc:
        'Switch between real processed outputs exported from our Python engine—including rep-level range warnings and knee-valgus checks.',
      demoFindingsTitle: 'System Findings & Safety Notes',
      demoOpenReview: 'Open Full Review in H5 App ↗',
      demoOpenLive: 'Try Live Camera AI ↗',
      bizEyebrow: 'MARKET & COMMERCIALIZATION',
      bizTitle: 'Accessible consumer pricing paired with clinic & school-team distribution.',
      bizDesc:
        'Designed around payer–user separation: patients and student athletes use the H5 companion daily, while parents, clinics, and athletic programs fund subscriptions and kits.',
      compTitle: 'Competitive Landscape',
      compCol1: 'Alternative',
      compCol2: 'Cost & Access',
      compCol3: 'Movement Feedback',
      compCol4: 'Hardware Required',
      teamEyebrow: '5-MEMBER TEAM',
      teamTitle: 'Built across Algorithm R&D, Business Operations, and Hardware.',
      teamDesc:
        'Our cross-disciplinary team combines YOLO/MediaPipe computer vision, sequence modeling, full-stack H5 prototyping, 3D CAD fabrication, and commercialization.',
      refEyebrow: 'ACADEMIC FOUNDATION',
      refTitle: 'Peer-reviewed literature grounding our pipeline.',
      refDesc:
        'All citations below are verified against publisher or PubMed records. Literature supports the technical methodology while multi-patient clinical validation remains our next milestone.',
      footerTag: 'Conrad Challenge · Health & Nutrition',
      footerArch: 'Architecture Docs',
    },
    zh: {
      slogan: DATA.brand.slogan.zh,
      navStory: '项目故事',
      navTech: '技术架构',
      navDemo: '实测演示',
      navBusiness: '商业模式',
      navTeam: '团队分工',
      navRefs: '参考文献',
      launchApp: '进入 H5 互动应用',
      heroEyebrow: '康莱德创新挑战赛 · 健康与营养赛道',
      heroTitle: '更安心的居家康复指导，<span>就在镜头前。</span>',
      heroLead:
        '我们打造的 Rehab Motion Lab 让术后与运动损伤康复人群只需一台普通摄像头，即可获得可量化的关节角度评估、游戏化每日打卡激励与可供治疗师复核的训练记录。',
      heroPrimaryBtn: '打开 H5 互动应用',
      heroSecondaryBtn: '查看实测对比结果',
      heroVideoBtn: '观看 5 分钟路演区',
      visualLabel: '双端协同 · 动作差异一目了然',
      visualBadge: '官网 + H5 游戏化应用',
      visualCaptionTitle: '对照临床标准动作实时评估',
      visualCaptionSub: '关节角度曲线 · 逐次幅度与膝内扣检测 · 即时纠错建议',
      strip1: '普通摄像头或手机即可运行——无需昂贵穿戴传感器',
      strip2: '浏览器端实时姿态追踪 + 本地 TCN/LSTM 与 DTW 序列评估',
      strip3: '游戏化打卡提升依从性 + 一键疼痛停练与治疗师复核闭环',
      videoEyebrow: '创新路演视频',
      videoTitle: '5 分钟康莱德路演视频与实机流程演示',
      videoDesc: '紧扣康莱德评审维度：真实痛点故事、软硬件一体化架构、原型数据验证与商业化可持续方案。',
      videoSlotTitle: '5 分钟正式路演视频嵌入区',
      videoSlotDesc: '在 12 月 25 日创新阶段截止前，将本占位容器替换为最终成片链接或 MP4 播放器即可。',
      storyEyebrow: '项目初衷与痛点',
      storyTitle: '走出诊所，居家训练就失去了专业反馈。',
      storyDesc: '门诊每次仅几十分钟，而真正的肌肉与关节功能恢复取决于居家数百次重复动作的质量与坚持。',
      pain1Title: '居家不知动作对错',
      pain1Desc: '传统跟练视频只示范动作，却看不见患者是否下蹲深度不足、躯干代偿或出现膝内扣。',
      pain2Title: '训练枯燥难以坚持',
      pain2Desc: '康复周期长、进步感不明显，缺少阶段目标与即时反馈极易导致中途放弃。',
      pain3Title: '复诊沟通缺少过程数据',
      pain3Desc: '治疗师难以掌握两次门诊之间患者每天练了几组、动作是否达标及是否出现疼痛中断。',
      storyQuote: '“我们的目标是让运动损伤与术后居家康复更可及、可负担且个性化——辅助而非替代专业医生与物理治疗师。”',
      techEyebrow: '系统架构',
      techTitle: '轻量化硬件套件、姿态估计与时序评分闭环。',
      techDesc: '公网端由零服务器 H5 应用承接日常游戏化跟练，本地 Python 引擎负责完整视频的 TCN/LSTM 与 DTW 深度对比。',
      pipe1Title: '普通摄像头 + 3D 打印套件',
      pipe1Desc: '兼容电脑与手机自带摄像头；可选配 Pro 硬件套件（广角 USB 摄像头 + 转接头 + 定制 PETG 双隔间便携收纳盒）。',
      pipe2Title: 'YOLO Pose (17 点) & MediaPipe (33 点)',
      pipe2Desc: '提取归一化 T×K×C 骨架序列，支持患者与陪护目标分离，并在评分前先筛除遮挡或关键点缺失片段。',
      pipe3Title: 'DTW 关节角对齐 + TCN / LSTM',
      pipe3Desc: '逐次量化髋、膝、腕关节活动幅度与膝内扣趋势，结合序列相似度输出可解释的文字建议。',
      pipe4Title: '游戏化打卡 & 安全停练转介',
      pipe4Desc: '连续打卡、经验值与徽章提升依从性；提供一键“疼痛/不适停练”入口并生成脱敏档案供治疗师查看。',
      benchEyebrow: '模型基线对比',
      benchTitle: 'Siamese TCN 与双向 LSTM 序列对比测试',
      demoEyebrow: '真实引擎输出演示',
      demoTitle: '直接查看本地评分引擎产出的真实对比案例。',
      demoDesc: '点击切换不同真实处理结果（含逐次幅度不足与膝内扣提示），也可一键跳入 H5 应用体验。',
      demoFindingsTitle: '系统识别发现与安全提示',
      demoOpenReview: '在 H5 应用中查看完整报告 ↗',
      demoOpenLive: '体验浏览器实时 AI 追踪 ↗',
      bizEyebrow: '市场与商业化路径',
      bizTitle: '高性价比家庭订阅 + 诊所/校队合作渠道并行。',
      bizDesc: '针对康复场景“使用者与付费方分离”特点：患者/青少年运动员日常免费或低价使用，由家长、康复机构或学校运动队买单。',
      compTitle: '竞品与现有方案对比',
      compCol1: '现有方案类型',
      compCol2: '成本与可及性',
      compCol3: '动作反馈能力',
      compCol4: '硬件门槛',
      teamEyebrow: '五人跨学科团队',
      teamTitle: '覆盖算法研发、商业运营与硬件制造全链路。',
      teamDesc: '由决策统筹、算法研发、商业运营与硬件制造分工协同推进，完成从建模验证到双端产品交付。',
      refEyebrow: '学术文献支撑',
      refTitle: '基于同行评审研究的工程实现。',
      refDesc: '下列文献均已核对期刊或 PubMed 原文。相关研究支撑技术路径可行性，独立多患者临床验证仍为后续重点工作。',
      footerTag: '康莱德创新挑战赛 · 健康与营养赛道',
      footerArch: '系统架构文档',
    },
  };

  let currentLang = localStorage.getItem('rehab_lang') === 'zh' ? 'zh' : 'en';
  let currentCaseId = DATA.demoCases[0].id;
  const reportCache = {};

  function applyTranslations() {
    const dict = I18N[currentLang];
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key]) el.innerHTML = dict[key];
    });

    const safety = DATA.safety[currentLang];
    document.getElementById('hero-safety-line').textContent = `${safety.badge} · ${safety.summary}`;
    document.getElementById('footer-safety').textContent = `${safety.summary} ${safety.stopRule}`;
    document.getElementById('bench-note').textContent = DATA.benchmarks.note[currentLang];

    document.querySelector('.lang-en').classList.toggle('active', currentLang === 'en');
    document.querySelector('.lang-zh').classList.toggle('active', currentLang === 'zh');

    renderStats();
    renderBenchmarks();
    renderCompetitors();
    renderPricing();
    renderTeam();
    renderReferences();
    renderDemoTabs();
    loadDemoCase(currentCaseId);
  }

  function renderStats() {
    const container = document.getElementById('stats-row');
    container.innerHTML = DATA.benchmarks.stats
      .map(
        (s) =>
          `<div class="stat-box"><strong>${s.value}</strong><span>${s.label[currentLang]}</span></div>`
      )
      .join('');
  }

  function renderBenchmarks() {
    const tbody = document.getElementById('bench-tbody');
    tbody.innerHTML = DATA.benchmarks.models
      .map(
        (m) => `<tr>
          <td><strong>${m.name}</strong></td>
          <td>${m.accuracy}</td>
          <td>${m.auc}</td>
          <td>${m.params}</td>
          <td>${m.latency}</td>
        </tr>`
      )
      .join('');
  }

  function renderCompetitors() {
    const tbody = document.getElementById('competitor-tbody');
    tbody.innerHTML = DATA.business.competitors
      .map(
        (c) => `<tr class="${c.highlight ? 'highlight-row' : ''}">
          <td>${c.type[currentLang]}</td>
          <td>${c.cost[currentLang]}</td>
          <td>${c.feedback[currentLang]}</td>
          <td>${c.hardware[currentLang]}</td>
        </tr>`
      )
      .join('');
  }

  function renderPricing() {
    const grid = document.getElementById('pricing-grid');
    grid.innerHTML = DATA.business.pricing
      .map(
        (p) => `<article class="price-card ${p.featured ? 'featured' : ''}">
          <span class="pill-badge">${p.badge[currentLang]}</span>
          <h3>${p.tier[currentLang]}</h3>
          <div class="price-value">${p.price}</div>
          <ul>${p.features[currentLang].map((f) => `<li>${f}</li>`).join('')}</ul>
        </article>`
      )
      .join('');
  }

  function renderTeam() {
    const grid = document.getElementById('team-grid');
    grid.innerHTML = DATA.team
      .map(
        (member) => `<article class="team-card">
          <div class="team-avatar">${member.name[0]}</div>
          <h3>${member.name}</h3>
          <p class="team-role">${member.role[currentLang]}</p>
          <p>${member.detail[currentLang]}</p>
        </article>`
      )
      .join('');
  }

  function renderReferences() {
    const list = document.getElementById('ref-list');
    list.innerHTML = DATA.references
      .map(
        (r) => `<li>
          <div>${r.citation}</div>
          <div class="muted">${r.note[currentLang]}</div>
          <div class="ref-links">
            ${r.doi ? `<a href="${r.doi}" target="_blank" rel="noopener noreferrer">DOI ↗</a>` : ''}
            <a href="${r.url}" target="_blank" rel="noopener noreferrer">${currentLang === 'zh' ? '查看原文 ↗' : 'Read Paper ↗'}</a>
          </div>
        </li>`
      )
      .join('');
  }

  function renderDemoTabs() {
    const tabs = document.getElementById('demo-tabs');
    tabs.innerHTML = DATA.demoCases
      .map(
        (c) => `<button type="button" class="demo-tab ${c.id === currentCaseId ? 'active' : ''}" data-case="${c.id}">
          ${c.title[currentLang]}
        </button>`
      )
      .join('');

    tabs.querySelectorAll('.demo-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCaseId = btn.getAttribute('data-case');
        renderDemoTabs();
        loadDemoCase(currentCaseId);
      });
    });
  }

  async function loadDemoCase(caseId) {
    const meta = DATA.demoCases.find((c) => c.id === caseId) || DATA.demoCases[0];
    document.getElementById('demo-case-title').textContent = meta.title[currentLang];
    document.getElementById('demo-case-subtitle').textContent = meta.subtitle[currentLang];

    const badge = document.getElementById('demo-score-badge');
    badge.textContent = meta.scoreBadge[currentLang];
    badge.className = `pill-badge ${meta.statusTone === 'warn' ? 'warn' : ''}`;

    document.getElementById('demo-graph-img').src = `./shared/${meta.folder}/comparison_graph.png`;

    let report = reportCache[caseId];
    if (!report) {
      try {
        const res = await fetch(`./shared/${meta.folder}/comparison_report.json`);
        report = await res.json();
        reportCache[caseId] = report;
      } catch {
        report = null;
      }
    }

    const kpisEl = document.getElementById('demo-kpis');
    const obsEl = document.getElementById('demo-observations');

    if (!report) {
      kpisEl.innerHTML = '';
      obsEl.innerHTML = `<li>${currentLang === 'zh' ? '请在本地 HTTP 服务或部署站点下查看完整 JSON 数据。' : 'Serve over HTTP to inspect interactive JSON metrics.'}</li>`;
      return;
    }

    const errDeg = report.weighted_mean_angle_error_deg != null ? `${report.weighted_mean_angle_error_deg}°` : '—';
    const kneeRange = report.user_knee_range_deg != null ? `${report.user_knee_range_deg}°` : '—';
    const score = report.similarity_score != null ? `${report.similarity_score}` : '—';

    kpisEl.innerHTML = `
      <div class="kpi-box"><strong>${score} / 100</strong><span>${currentLang === 'zh' ? '序列相似度' : 'Similarity Score'}</span></div>
      <div class="kpi-box"><strong>${errDeg}</strong><span>${currentLang === 'zh' ? '加权平均角误差' : 'Mean Angle Error'}</span></div>
      <div class="kpi-box"><strong>${kneeRange}</strong><span>${currentLang === 'zh' ? '用户膝关节活动度' : 'User Knee ROM'}</span></div>
    `;

    const obs = Array.isArray(report.observations) ? report.observations : [];
    obsEl.innerHTML = obs.map((item) => `<li>${item}</li>`).join('');
  }

  document.getElementById('lang-toggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'zh' : 'en';
    localStorage.setItem('rehab_lang', currentLang);
    applyTranslations();
  });

  applyTranslations();
})();
