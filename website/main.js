/**
 * Rehab Motion Lab — Showcase Website Controller
 * Single source of truth: window.REHAB_LAB_DATA (shared/project-data.js)
 * and the real engine exports under shared/demos/.
 */
(function () {
  'use strict';

  const DATA = window.REHAB_LAB_DATA;
  if (!DATA) return;

  /* ======================================================================
     Final pitch video — replace this one constant before the 12/25 deadline.
     Accepts a YouTube/Vimeo page URL or a direct .mp4 link.
     ====================================================================== */
  const VIDEO_EMBED_URL = '';

  const CHAPTERS = [
    {
      time: '0:00–0:50',
      title: { en: 'Problem & Story', zh: '痛点与故事' },
      detail: {
        en: 'Why home rehabilitation loses clinical feedback the moment a patient leaves the clinic.',
        zh: '为什么患者一离开诊所，居家康复就失去了专业反馈。',
      },
    },
    {
      time: '0:50–2:15',
      title: { en: 'Hardware + H5 App', zh: '硬件套件 + H5 应用' },
      detail: {
        en: 'Ordinary camera plus the 3D-printed PETG kit, and the gamified H5 companion that runs in the browser.',
        zh: '普通摄像头加 3D 打印 PETG 套件，以及浏览器内运行的游戏化 H5 陪练应用。',
      },
    },
    {
      time: '2:15–3:35',
      title: { en: 'AI Demo', zh: 'AI 实机演示' },
      detail: {
        en: 'YOLO Pose / MediaPipe landmarks, DTW angle alignment, and Siamese TCN / LSTM scoring on real clips.',
        zh: 'YOLO Pose / MediaPipe 关键点、DTW 角度对齐与 Siamese TCN / LSTM 在真实视频上的评分。',
      },
    },
    {
      time: '3:35–5:00',
      title: { en: 'Business & Safety', zh: '商业与安全' },
      detail: {
        en: 'Payer–user separation, three pricing tiers, and the one-tap Pain / Stop escalation loop.',
        zh: '使用者与付费方分离、三档定价，以及一键疼痛停练的安全闭环。',
      },
    },
  ];

  const I18N = {
    en: {
      slogan: DATA.brand.slogan.en,
      navStory: 'Story',
      navTech: 'Technology',
      navVideo: 'Pitch',
      navDemo: 'Live Data',
      navBusiness: 'Business',
      navTeam: 'Team',
      navRefs: 'References',
      launchApp: 'Launch H5 App',
      heroEyebrow: 'CONRAD CHALLENGE · HEALTH & NUTRITION',
      heroTitle: 'Safer rehab guidance, <em>right at home.</em>',
      heroLead:
        'We built Rehab Motion Lab so recovering athletes and post-operative patients can turn any ordinary camera into measurable joint-angle feedback, gamified daily quests, and therapist-ready summaries.',
      heroPrimaryBtn: 'Launch Interactive H5 App',
      heroSecondaryBtn: 'Explore Live Engine Data',
      trust1: 'Ordinary webcam or phone — no wearables',
      trust2: 'On-device pose tracking, zero video upload',
      trust3: 'One-tap Pain / Stop safety escalation',
      hudLabel: 'BIOMECH COMPARISON · ILLUSTRATIVE',
      hudBadge: 'Reference vs. Your Movement',
      hudCaptionTitle: 'Compare against a clinical reference',
      hudCaptionSub: 'Joint angles · Rep-level depth & valgus check · Instant feedback',
      capRefKnee: 'Reference knee',
      capYourKnee: 'Your knee',
      capDelta: 'Angle difference',
      capBench: 'TCN pair benchmark',
      strip1: 'Ordinary webcam or phone — zero expensive wearables',
      strip2: 'Real-time browser pose + Siamese TCN/LSTM & DTW check',
      strip3: 'Gamified H5 adherence quests + therapist escalation safety',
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
      bento1Step: 'STEP 1 · HARDWARE & CAPTURE',
      bento1Tag1: '3D-printed PETG',
      bento1Tag2: 'Wide-angle USB',
      bento1Tag3: 'USB-C adapter',
      bento2Step: 'STEP 2 · POSE & ISOLATION',
      bento2Legend1: 'MediaPipe 33 landmarks',
      bento2Legend2: 'YOLO Pose 17 keypoints',
      bento3Step: 'STEP 3 · SCORING & ERROR CHECK',
      bento4Step: 'STEP 4 · GAMIFIED H5 & SAFETY',
      bento4Tag1: '100% on-device',
      bento4Tag2: 'No video upload',
      bento4Tag3: 'Pain / Stop escalation',
      bento4VisualTitle: 'Frames never leave the browser',
      bento4VisualSub: 'Pose landmarks are computed locally; only de-identified angle logs are exported.',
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
      benchAcc: 'Pair accuracy',
      benchAuc: 'AUC',
      benchParams: 'Parameters',
      benchLatency: 'CPU latency',
      benchPairs: 'Evaluation set',
      videoEyebrow: 'INNOVATION VIDEO',
      videoTitle: '5-Minute Conrad Innovation Pitch & Live Walkthrough',
      videoDesc:
        'Structured around the official Conrad Challenge rubric: problem story, software-hardware architecture, real prototype validation, and go-to-market sustainability.',
      videoSlotTitle: 'Final 5-Minute Innovation Video Slot',
      videoSlotDesc:
        'Replace VIDEO_EMBED_URL in website/main.js with the final hosted MP4 / YouTube link before the December 25 Innovation Stage deadline.',
      videoMetaLang: 'EN · Subtitles',
      videoEmpty: 'The video slot is still empty. Set VIDEO_EMBED_URL in website/main.js to play the final cut here.',
      demoEyebrow: 'INTERACTIVE REAL OUTPUTS',
      demoTitle: 'Inspect actual engine outputs before opening the H5 App.',
      demoDesc:
        'Switch between real processed outputs exported from our Python engine—including rep-level range warnings and knee-valgus checks.',
      dashScoreLabel: 'Similarity / 100',
      dashRatingLabel: 'Engine rating',
      dashTimelineTitle: 'Rep-level error timeline',
      demoFindingsTitle: 'System Findings & Safety Notes',
      demoOpenReview: 'Open Full Review in H5 App',
      demoOpenLive: 'Try Live Camera AI',
      zoomHint: 'Click to enlarge',
      kpiScore: 'Sequence similarity',
      kpiError: 'Weighted mean angle error',
      kpiRom: 'User knee ROM',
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
      jsonNote: 'Serve over HTTP to inspect interactive JSON metrics.',
      bizEyebrow: 'MARKET & COMMERCIALIZATION',
      bizTitle: 'Accessible consumer pricing paired with clinic & school-team distribution.',
      bizDesc:
        'Designed around payer–user separation: patients and student athletes use the H5 companion daily, while parents, clinics, and athletic programs fund subscriptions and kits.',
      compTitle: 'Competitive Landscape',
      compSub: 'Our column is highlighted. Every cell describes the current alternative, not a clinical claim.',
      compRow1: 'Cost & Access',
      compRow2: 'Movement Feedback',
      compRow3: 'Hardware Required',
      compOurs: 'Ours',
      payerNote:
        'Users and payers are different people: the patient or student athlete trains daily, while parents, clinics, and school athletic programs pay for the subscription and kit.',
      priceRecommended: 'Recommended',
      teamEyebrow: '5-MEMBER TEAM',
      teamTitle: 'Built across Algorithm R&D, Business Operations, and Hardware.',
      teamDesc:
        'Our cross-disciplinary team combines YOLO/MediaPipe computer vision, sequence modeling, full-stack H5 prototyping, 3D CAD fabrication, and commercialization.',
      refEyebrow: 'ACADEMIC FOUNDATION',
      refTitle: 'Peer-reviewed literature grounding our pipeline.',
      refDesc:
        'All citations below are verified against publisher or PubMed records. Literature supports the technical methodology while multi-patient clinical validation remains our next milestone.',
      refDoi: 'DOI ↗',
      refPaper: 'Read Paper ↗',
      footerTag: 'Conrad Challenge · Health & Nutrition',
      footerArch: 'Architecture Docs',
      footerTop: 'Back to top ↑',
    },
    zh: {
      slogan: DATA.brand.slogan.zh,
      navStory: '项目故事',
      navTech: '技术架构',
      navVideo: '路演视频',
      navDemo: '实测数据',
      navBusiness: '商业模式',
      navTeam: '团队分工',
      navRefs: '参考文献',
      launchApp: '进入 H5 互动应用',
      heroEyebrow: '康莱德创新挑战赛 · 健康与营养赛道',
      heroTitle: '更安心的居家康复指导，<em>就在镜头前。</em>',
      heroLead:
        '我们打造的 Rehab Motion Lab 让术后与运动损伤康复人群只需一台普通摄像头，即可获得可量化的关节角度评估、游戏化每日打卡激励与可供治疗师复核的训练记录。',
      heroPrimaryBtn: '打开 H5 互动应用',
      heroSecondaryBtn: '查看真实引擎数据',
      trust1: '普通摄像头或手机即可，无需穿戴设备',
      trust2: '端侧姿态追踪，视频零上传',
      trust3: '一键「疼痛 / 停练」安全转介',
      hudLabel: '生物力学对比 · 示意画面',
      hudBadge: '标准动作 vs. 你的动作',
      hudCaptionTitle: '对照临床标准动作实时评估',
      hudCaptionSub: '关节角度曲线 · 逐次幅度与膝内扣检测 · 即时纠错建议',
      capRefKnee: '标准膝角',
      capYourKnee: '你的膝角',
      capDelta: '角度差',
      capBench: 'TCN 配对基线',
      strip1: '普通摄像头或手机即可运行——无需昂贵穿戴传感器',
      strip2: '浏览器端实时姿态追踪 + 本地 TCN/LSTM 与 DTW 序列评估',
      strip3: '游戏化打卡提升依从性 + 一键疼痛停练与治疗师复核闭环',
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
      bento1Step: '步骤 1 · 硬件与采集',
      bento1Tag1: '3D 打印 PETG',
      bento1Tag2: '广角 USB 镜头',
      bento1Tag3: 'Type-C 转接',
      bento2Step: '步骤 2 · 姿态与目标分离',
      bento2Legend1: 'MediaPipe 33 关键点',
      bento2Legend2: 'YOLO Pose 17 关键点',
      bento3Step: '步骤 3 · 评分与纠错',
      bento4Step: '步骤 4 · 游戏化 H5 与安全',
      bento4Tag1: '100% 端侧运行',
      bento4Tag2: '视频零上传',
      bento4Tag3: '疼痛停练转介',
      bento4VisualTitle: '画面不会离开浏览器',
      bento4VisualSub: '姿态关键点在本地计算，仅导出脱敏的角度记录。',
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
      benchAcc: '配对准确率',
      benchAuc: 'AUC',
      benchParams: '参数量',
      benchLatency: 'CPU 延迟',
      benchPairs: '评测集合',
      videoEyebrow: '创新路演视频',
      videoTitle: '5 分钟康莱德路演视频与实机流程演示',
      videoDesc: '紧扣康莱德评审维度：真实痛点故事、软硬件一体化架构、原型数据验证与商业化可持续方案。',
      videoSlotTitle: '5 分钟正式路演视频嵌入区',
      videoSlotDesc: '在 12 月 25 日创新阶段截止前，将 website/main.js 中的 VIDEO_EMBED_URL 替换为最终成片链接即可。',
      videoMetaLang: '英文 · 中文字幕',
      videoEmpty: '视频位仍为空。请在 website/main.js 中设置 VIDEO_EMBED_URL 后在此播放成片。',
      demoEyebrow: '真实引擎输出演示',
      demoTitle: '直接查看本地评分引擎产出的真实对比案例。',
      demoDesc: '点击切换不同真实处理结果（含逐次幅度不足与膝内扣提示），也可一键跳入 H5 应用体验。',
      dashScoreLabel: '相似度 / 100',
      dashRatingLabel: '引擎评级',
      dashTimelineTitle: '逐次动作错误时间轴',
      demoFindingsTitle: '系统识别发现与安全提示',
      demoOpenReview: '在 H5 应用中查看完整报告',
      demoOpenLive: '体验浏览器实时 AI 追踪',
      zoomHint: '点击放大查看',
      kpiScore: '序列相似度',
      kpiError: '加权平均角误差',
      kpiRom: '用户膝关节活动度',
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
      jsonNote: '请在本地 HTTP 服务或部署站点下查看完整 JSON 数据。',
      bizEyebrow: '市场与商业化路径',
      bizTitle: '高性价比家庭订阅 + 诊所/校队合作渠道并行。',
      bizDesc: '针对康复场景“使用者与付费方分离”特点：患者/青少年运动员日常使用 H5 陪练，由家长、康复机构或学校运动队买单。',
      compTitle: '竞品与现有方案对比',
      compSub: '高亮列为本项目。各单元格描述的是现有替代方案，并非临床结论。',
      compRow1: '成本与可及性',
      compRow2: '动作反馈能力',
      compRow3: '硬件门槛',
      compOurs: '本项目',
      payerNote: '使用者与付费方分离：患者或青少年运动员每天训练，由家长、康复机构与学校运动队为订阅与套件付费。',
      priceRecommended: '推荐',
      teamEyebrow: '五人跨学科团队',
      teamTitle: '覆盖算法研发、商业运营与硬件制造全链路。',
      teamDesc: '由决策统筹、算法研发、商业运营与硬件制造分工协同推进，完成从建模验证到双端产品交付。',
      refEyebrow: '学术文献支撑',
      refTitle: '基于同行评审研究的工程实现。',
      refDesc: '下列文献均已核对期刊或 PubMed 原文。相关研究支撑技术路径可行性，独立多患者临床验证仍为后续重点工作。',
      refDoi: 'DOI ↗',
      refPaper: '查看原文 ↗',
      footerTag: '康莱德创新挑战赛 · 健康与营养赛道',
      footerArch: '系统架构文档',
      footerTop: '回到顶部 ↑',
    },
  };

  let currentLang = localStorage.getItem('rehab_lang') === 'zh' ? 'zh' : 'en';
  let currentCaseId = DATA.demoCases[0].id;
  let activeChapter = 0;
  const reportCache = {};
  let benchMeta = null;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const dict = () => I18N[currentLang];
  const t = (key) => dict()[key] || '';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ----------------------------------------------------------------------
     Rendering — data-driven blocks
     ---------------------------------------------------------------------- */

  function renderStats() {
    $('#stats-row').innerHTML = DATA.benchmarks.stats
      .map(
        (s) => `<div class="stat-box"><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(
          s.label[currentLang]
        )}</span></div>`
      )
      .join('');
  }

  function renderKitSpecs() {
    const kit = DATA.business.pricing.find((p) => p.featured) || DATA.business.pricing[0];
    const host = $('#kit-specs');
    if (!host || !kit) return;
    host.innerHTML = kit.features[currentLang].map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  }

  function renderBenchmarks() {
    const cards = DATA.benchmarks.models
      .map((m, i) => {
        const isTcn = /tcn/i.test(m.name);
        const tag = isTcn ? 'TCN' : 'LSTM';
        return `<article class="bench-card ${isTcn ? 'is-tcn' : ''}">
          <h4><span>${escapeHtml(m.name)}</span><span class="tag ${isTcn ? 'tag-dark' : ''}">${tag}</span></h4>
          <div class="bench-metrics">
            <div><strong>${escapeHtml(m.accuracy)}</strong><span>${escapeHtml(t('benchAcc'))}</span></div>
            <div><strong>${escapeHtml(m.auc)}</strong><span>${escapeHtml(t('benchAuc'))}</span></div>
            <div><strong>${escapeHtml(m.params)}</strong><span>${escapeHtml(t('benchParams'))}</span></div>
            <div><strong>${escapeHtml(m.latency)}</strong><span>${escapeHtml(t('benchLatency'))}</span></div>
          </div>
        </article>`;
      })
      .join('');

    const pairs = benchMeta
      ? `<p class="muted" style="margin-top:12px">${escapeHtml(t('benchPairs'))}: ${benchMeta.pairs.toLocaleString()} pairs · ${
          benchMeta.source_sequences
        } source sequences · seed ${benchMeta.seed}</p>`
      : '';

    $('#bench-cards').innerHTML = cards + pairs;

    const tcn = DATA.benchmarks.models.find((m) => /tcn/i.test(m.name));
    const capValue = $('#cap-bench-value');
    if (tcn && capValue) capValue.textContent = tcn.accuracy;
  }

  function renderMatrix() {
    const rows = [
      { key: 'cost', label: t('compRow1') },
      { key: 'feedback', label: t('compRow2') },
      { key: 'hardware', label: t('compRow3') },
    ];
    const cols = DATA.business.competitors;

    const head = cols
      .map(
        (c) => `<th scope="col" class="${c.highlight ? 'is-ours' : ''}">${
          c.highlight ? `<span class="ours-badge">${escapeHtml(t('compOurs'))}</span><br>` : ''
        }${escapeHtml(c.type[currentLang])}</th>`
      )
      .join('');

    const body = rows
      .map(
        (r) => `<tr><th scope="row">${escapeHtml(r.label)}</th>${cols
          .map(
            (c) =>
              `<td class="${c.highlight ? 'is-ours' : ''}">${escapeHtml(c[r.key][currentLang])}</td>`
          )
          .join('')}</tr>`
      )
      .join('');

    $('#matrix-scroll').innerHTML = `<table class="matrix"><thead><tr><th scope="col"></th>${head}</tr></thead><tbody>${body}</tbody></table>`;

    $('#matrix-cards').innerHTML = cols
      .map(
        (c) => `<article class="matrix-card-item ${c.highlight ? 'is-ours' : ''}">
          <h4>${c.highlight ? `<span class="ours-badge">${escapeHtml(t('compOurs'))}</span> ` : ''}${escapeHtml(
          c.type[currentLang]
        )}</h4>
          <dl>
            ${rows
              .map(
                (r) =>
                  `<div><dt>${escapeHtml(r.label)}</dt><dd>${escapeHtml(c[r.key][currentLang])}</dd></div>`
              )
              .join('')}
          </dl>
        </article>`
      )
      .join('');
  }

  function renderPricing() {
    $('#pricing-grid').innerHTML = DATA.business.pricing
      .map(
        (p) => `<article class="price-card ${p.featured ? 'featured' : ''}">
          ${p.featured ? `<span class="price-ribbon">${escapeHtml(t('priceRecommended'))}</span>` : ''}
          <span class="pill-badge">${escapeHtml(p.badge[currentLang])}</span>
          <h3>${escapeHtml(p.tier[currentLang])}</h3>
          <div class="price-value">${escapeHtml(p.price)}</div>
          <ul>${p.features[currentLang].map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
        </article>`
      )
      .join('');
  }

  function renderTeam() {
    $('#team-grid').innerHTML = DATA.team
      .map(
        (member, i) => `<article class="team-card reveal" style="--d:${i * 60}ms">
          <div class="team-avatar" aria-hidden="true">${escapeHtml(member.name[0])}</div>
          <p class="team-dept">${escapeHtml(member.dept[currentLang])}</p>
          <h3>${escapeHtml(member.name)}</h3>
          <p class="team-role">${escapeHtml(member.role[currentLang])}</p>
          <p>${escapeHtml(member.detail[currentLang])}</p>
        </article>`
      )
      .join('');
  }

  function renderReferences() {
    $('#ref-list').innerHTML = DATA.references
      .map(
        (r, i) => `<details class="ref-item" ${i === 0 ? 'open' : ''}>
          <summary>
            <span class="ref-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="ref-cite">${escapeHtml(r.citation)}</span>
            <span class="ref-toggle" aria-hidden="true">+</span>
          </summary>
          <div class="ref-body">
            <p>${escapeHtml(r.note[currentLang])}</p>
            <div class="ref-links">
              ${r.doi ? `<a href="${escapeAttr(r.doi)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('refDoi'))}</a>` : ''}
              <a href="${escapeAttr(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('refPaper'))}</a>
            </div>
          </div>
        </details>`
      )
      .join('');
  }

  function renderChapters() {
    const host = $('#cinema-chapters');
    host.innerHTML = CHAPTERS.map(
      (c, i) => `<button type="button" class="chapter-btn ${i === activeChapter ? 'active' : ''}" role="tab"
          aria-selected="${i === activeChapter}" data-ch="${i}">
          <span class="ch-time">${escapeHtml(c.time)}</span>
          <span class="ch-title">${escapeHtml(c.title[currentLang])}</span>
          <span class="ch-bar"><i></i></span>
        </button>`
    ).join('');

    host.querySelectorAll('.chapter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChapter = Number(btn.getAttribute('data-ch'));
        renderChapters();
        updateChapterDetail();
      });
    });

    updateChapterDetail();
  }

  function updateChapterDetail() {
    const ch = CHAPTERS[activeChapter];
    $('#cinema-chapter-detail').textContent = `${ch.time} · ${ch.detail[currentLang]}`;
  }

  function renderDemoTabs() {
    const tabs = $('#demo-tabs');
    tabs.innerHTML = DATA.demoCases
      .map(
        (c) => `<button type="button" class="case-tab ${c.id === currentCaseId ? 'active' : ''}"
            role="tab" aria-selected="${c.id === currentCaseId}" data-tone="${c.statusTone}" data-case="${c.id}">
            <span class="tab-dot"></span>${escapeHtml(c.title[currentLang])}
          </button>`
      )
      .join('');

    tabs.querySelectorAll('.case-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCaseId = btn.getAttribute('data-case');
        renderDemoTabs();
        loadDemoCase(currentCaseId);
      });
    });
  }

  /* ----------------------------------------------------------------------
     Live data dashboard
     ---------------------------------------------------------------------- */

  const RING_CIRCUMFERENCE = 2 * Math.PI * 92;

  function animateNumber(el, to, decimals, suffix) {
    if (!el) return;
    if (prefersReducedMotion.matches) {
      el.textContent = `${to.toFixed(decimals)}${suffix}`;
      return;
    }
    const duration = 900;
    const start = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${(to * eased).toFixed(decimals)}${suffix}`;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function buildEvents(report) {
    const ed = report.error_detection;
    if (!ed) {
      return `<span class="event-pill ok">${escapeHtml(t('evNoEvents'))}</span>`;
    }

    const range = ed.insufficient_range || {};
    const flaggedRange = new Set((range.events || []).map((e) => e.rep));
    const pills = [];

    (range.percent_of_reference_per_rep || []).forEach((pct, i) => {
      const rep = i + 1;
      const time = (range.rep_times_sec || [])[i];
      const tone = flaggedRange.has(rep) ? '' : 'ok';
      const timeTxt = time != null ? `<span class="ev-time">${time.toFixed(2)}s</span>` : '';
      pills.push(
        `<span class="event-pill ${tone}"><span class="ev-time">${escapeHtml(t('evRep'))} ${rep}</span>${timeTxt}${
          escapeHtml(t('evDepth'))
        } ${pct}%</span>`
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

    if (!pills.length) {
      return `<span class="event-pill ok">${escapeHtml(t('evNoFlags'))}</span>`;
    }
    return pills.join('');
  }

  async function loadDemoCase(caseId) {
    const meta = DATA.demoCases.find((c) => c.id === caseId) || DATA.demoCases[0];

    $('#demo-case-title').textContent = meta.title[currentLang];
    $('#demo-case-subtitle').textContent = meta.subtitle[currentLang];

    const badge = $('#demo-score-badge');
    badge.textContent = meta.scoreBadge[currentLang];
    badge.className = `pill-badge ${meta.statusTone === 'warn' ? 'warn' : ''}`;

    const img = $('#demo-graph-img');
    img.src = `./shared/${meta.folder}/comparison_graph.png`;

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

    const kpisEl = $('#demo-kpis');
    const obsEl = $('#demo-observations');
    const eventsEl = $('#demo-events');
    const ring = $('#dash-ring');
    const scoreEl = $('#dash-score');
    const ratingEl = $('#dash-rating');
    const captionEl = $('#dash-graph-caption');
    const durationsEl = $('#dash-durations');

    if (!report) {
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
      scoreEl.textContent = '—';
      ratingEl.textContent = '—';
      kpisEl.innerHTML = '';
      durationsEl.innerHTML = '';
      eventsEl.innerHTML = `<span class="event-pill ok">${escapeHtml(t('jsonNote'))}</span>`;
      obsEl.innerHTML = `<li>${escapeHtml(t('jsonNote'))}</li>`;
      captionEl.textContent = '';
      return;
    }

    // Ring gauge
    ring.classList.toggle('warn', meta.statusTone === 'warn');
    ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    requestAnimationFrame(() => {
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - (report.similarity_score || 0) / 100));
    });
    animateNumber(scoreEl, Number(report.similarity_score || 0), 1, '');
    ratingEl.textContent = report.rating || '—';

    durationsEl.innerHTML = `
      <div><dt>${escapeHtml(t('graphCaptionDuration'))}</dt><dd>${escapeHtml(report.standard_duration_sec ?? '—')}s</dd></div>
      <div><dt>${escapeHtml(t('graphCaptionUser'))}</dt><dd>${escapeHtml(report.user_duration_sec ?? '—')}s</dd></div>
    `;

    // KPI cards
    const errDeg = report.weighted_mean_angle_error_deg;
    const kneeRange = report.user_knee_range_deg;
    kpisEl.innerHTML = `
      <div class="kpi-box"><strong class="num" id="kpi-score">0.0</strong><span>${escapeHtml(t('kpiScore'))}</span></div>
      <div class="kpi-box"><strong class="num" id="kpi-err">0.00°</strong><span>${escapeHtml(t('kpiError'))}</span></div>
      <div class="kpi-box"><strong class="num" id="kpi-rom">0.00°</strong><span>${escapeHtml(t('kpiRom'))}</span></div>
    `;
    animateNumber($('#kpi-score'), Number(report.similarity_score || 0), 1, ' / 100');
    animateNumber($('#kpi-err'), Number(errDeg || 0), 2, '°');
    animateNumber($('#kpi-rom'), Number(kneeRange || 0), 2, '°');

    eventsEl.innerHTML = buildEvents(report);

    const obs = Array.isArray(report.observations) ? report.observations : [];
    obsEl.innerHTML = obs
      .map((item) => `<li class="${/error check/i.test(item) ? 'is-flag' : ''}">${escapeHtml(item)}</li>`)
      .join('');

    const parts = [];
    if (report.similarity_method) parts.push(`${t('graphCaptionMethod')}: ${report.similarity_method}`);
    if (report.standard_duration_sec != null) parts.push(`${t('graphCaptionDuration')}: ${report.standard_duration_sec}s`);
    if (report.user_duration_sec != null) parts.push(`${t('graphCaptionUser')}: ${report.user_duration_sec}s`);
    captionEl.textContent = parts.join(' · ');
  }

  /* ----------------------------------------------------------------------
     Cinema player
     ---------------------------------------------------------------------- */

  function embedVideo() {
    const url = VIDEO_EMBED_URL.trim();
    const host = $('#cinema-embed');
    const placeholder = $('#cinema-placeholder');

    if (!url) {
      $('#cinema-chapter-detail').textContent = t('videoEmpty');
      return;
    }

    let html = '';
    if (/youtube\.com|youtu\.be|vimeo\.com/i.test(url)) {
      let src = url;
      const yt = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
      if (yt) src = `https://www.youtube.com/embed/${yt[1]}?rel=0`;
      else if (/vimeo\.com\/(\d+)/.test(url)) src = `https://player.vimeo.com/video/${url.match(/vimeo\.com\/(\d+)/)[1]}`;
      html = `<iframe src="${escapeAttr(src)}" title="Rehab Motion Lab pitch video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      html = `<video controls playsinline preload="metadata" src="${escapeAttr(url)}"></video>`;
    }

    host.innerHTML = html;
    host.hidden = false;
    placeholder.hidden = true;
  }

  /* ----------------------------------------------------------------------
     Lightbox
     ---------------------------------------------------------------------- */

  function openLightbox(src, caption) {
    const box = $('#lightbox');
    $('#lightbox-img').src = src;
    $('#lightbox-caption').textContent = caption || '';
    box.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    $('#lightbox').hidden = true;
    document.body.style.overflow = '';
  }

  /* ----------------------------------------------------------------------
     Scroll chrome, reveal, tilt
     ---------------------------------------------------------------------- */

  function initScrollChrome() {
    const bar = $('#scroll-progress-bar');
    const header = $('#site-header');

    function onScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${p})`;
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    const items = $$('.reveal');
    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    items.forEach((el) => io.observe(el));
  }

  function initTilt() {
    const panel = $('#hero-hud');
    if (!panel || prefersReducedMotion.matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    panel.addEventListener('mousemove', (e) => {
      const rect = panel.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      panel.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
      panel.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
    });

    panel.addEventListener('mouseleave', () => {
      panel.style.setProperty('--ry', '0deg');
      panel.style.setProperty('--rx', '0deg');
    });
  }

  /* ----------------------------------------------------------------------
     Language
     ---------------------------------------------------------------------- */

  function applyTranslations() {
    const d = dict();
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';

    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (d[key]) el.textContent = d[key];
    });
    $$('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (d[key]) el.innerHTML = d[key];
    });

    const safety = DATA.safety[currentLang];
    $('#hero-safety-line').textContent = `${safety.badge} · ${safety.summary}`;
    $('#footer-safety').textContent = `${safety.summary} ${safety.stopRule}`;
    $('#bench-note').textContent = DATA.benchmarks.note[currentLang];

    $$('#lang-toggle span').forEach((el) => {
      el.classList.toggle('active', el.classList.contains(currentLang === 'en' ? 'lang-en' : 'lang-zh'));
    });

    renderStats();
    renderKitSpecs();
    renderBenchmarks();
    renderMatrix();
    renderPricing();
    renderTeam();
    renderReferences();
    renderChapters();
    renderDemoTabs();
    loadDemoCase(currentCaseId);
    initReveal();
  }

  /* ----------------------------------------------------------------------
     Helpers
     ---------------------------------------------------------------------- */

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  async function loadBenchMeta() {
    try {
      const res = await fetch('./shared/demos/lstm_vs_tcn.json');
      benchMeta = await res.json();
    } catch {
      benchMeta = null;
    }
    renderBenchmarks();
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */

  $('#lang-toggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'zh' : 'en';
    try {
      localStorage.setItem('rehab_lang', currentLang);
    } catch {
      /* storage unavailable */
    }
    applyTranslations();
  });

  $('#cinema-play').addEventListener('click', embedVideo);

  $('#dash-zoom').addEventListener('click', () => {
    openLightbox($('#demo-graph-img').src, $('#demo-case-title').textContent);
  });

  $('#lightbox-close').addEventListener('click', closeLightbox);
  $('#lightbox').addEventListener('click', (e) => {
    if (e.target === $('#lightbox')) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#lightbox').hidden) closeLightbox();
  });

  initScrollChrome();
  initTilt();
  applyTranslations();
  loadBenchMeta();
})();
