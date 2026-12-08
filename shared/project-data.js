/**
 * Single source of truth shared between the Rehab Motion Lab Showcase Website
 * (`../index.html`) and the Gamified H5 App (`../app/index.html`).
 */
(function (global) {
  'use strict';

  const REHAB_LAB_DATA = {
    brand: {
      name: 'Rehab Motion Lab',
      slogan: {
        en: 'Move Better. Recover Smarter.',
        zh: '科学动作评估，轻松居家康复。',
      },
      category: 'Conrad Challenge · Health & Nutrition',
      tagline: {
        en: 'AI-powered, camera-based home rehabilitation guidance and adherence companion.',
        zh: '基于普通摄像头与姿态估计的居家康复训练评估与依从性陪伴系统。',
      },
    },

    safety: {
      en: {
        badge: 'Assistive Prototype · Not Medical Diagnosis',
        summary:
          'Rehab Motion Lab is an exercise-adherence and 2D motion-comparison prototype. It does not diagnose injuries, prescribe treatment, or replace physicians or physiotherapists.',
        stopRule:
          'Stop immediately and consult a clinician if you experience pain, swelling, dizziness, or sharp joint discomfort, or if the system flags prolonged keypoint loss.',
      },
      zh: {
        badge: '康复辅助原型 · 非医疗诊断工具',
        summary:
          'Rehab Motion Lab 为居家康复训练依从性与二维动作对比辅助工具，不提供疾病诊断、不开具处方，也不替代医生或物理治疗师。',
        stopRule:
          '训练中若出现疼痛、肿胀、头晕或关节明显不适，或系统提示关键点长时间缺失时，请立即停止训练并转由专业治疗师复核。',
      },
    },

    exercises: [
      {
        id: 'squat_front',
        view: 'front',
        model: 'YOLO Pose + DTW + TCN/LSTM',
        targetReps: 8,
        xp: 40,
        name: { en: 'Bodyweight Squat', zh: '徒手深蹲（正面）' },
        viewLabel: { en: 'Front view', zh: '正面机位' },
        targetJoints: { en: 'Hip · Knee · Knee Path', zh: '髋关节 · 膝关节 · 膝内扣检测' },
        cameraTip: {
          en: 'Stand 2–2.5 m from the camera facing forward with feet and shoulders fully visible.',
          zh: '正对摄像头站立约 2–2.5 米，确保头顶到双脚全身完整入镜。',
        },
        description: {
          en: 'Tracks hip drop depth and flags medial knee valgus at the bottom of each rep.',
          zh: '追踪下蹲髋部深度，并在最低点检测双膝是否出现内扣代偿。',
        },
        liveAngleKey: 'kneeAvg',
        downThresholdDeg: 135,
        upThresholdDeg: 162,
      },
      {
        id: 'sit_to_stand',
        view: 'front',
        model: 'YOLO Pose + DTW + TCN/LSTM',
        targetReps: 10,
        xp: 35,
        name: { en: 'Sit-to-Stand', zh: '坐站训练（正面/侧前）' },
        viewLabel: { en: 'Front / oblique', zh: '正面 / 斜侧机位' },
        targetJoints: { en: 'Hip Extension · Knee Range', zh: '髋伸展幅度 · 膝关节行程' },
        cameraTip: {
          en: 'Use a stable chair on a flat surface; keep both hips, knees, and ankles unobstructed.',
          zh: '在平整地面放置稳固座椅，保持髋、膝、踝关节点清晰可见无遮挡。',
        },
        description: {
          en: 'Evaluates full stand-up extension, symmetry, and steady repetition cadence.',
          zh: '评估起身伸直程度、左右对称性以及每次重复的节奏稳定性。',
        },
        liveAngleKey: 'kneeAvg',
        downThresholdDeg: 118,
        upThresholdDeg: 160,
      },
      {
        id: 'glute_bridge',
        view: 'side',
        model: 'YOLO Pose + DTW Angle Curve',
        targetReps: 10,
        xp: 35,
        name: { en: 'Glute Bridge', zh: '双腿臀桥（侧面）' },
        viewLabel: { en: 'Side view', zh: '侧面机位' },
        targetJoints: { en: 'Hip Angle · Thigh Tilt', zh: '髋屈伸角 · 大腿倾角' },
        cameraTip: {
          en: 'Place the camera perpendicular to your exercise mat at hip height.',
          zh: '将摄像头放在垫子正侧面，镜头高度尽量与髋部齐平。',
        },
        description: {
          en: 'Measures hip-extension range and hold consistency from a side profile.',
          zh: '从侧面视角量化抬髋角度变化幅度和动作周期节奏。',
        },
        liveAngleKey: 'hipAvg',
        downThresholdDeg: 135,
        upThresholdDeg: 165,
      },
      {
        id: 'wrist_extension',
        view: 'side',
        model: 'MediaPipe 33-pt + Curve DTW',
        targetReps: 12,
        xp: 30,
        name: { en: 'Wrist Extension Curl', zh: '手腕伸展训练（近景）' },
        viewLabel: { en: 'Upper-limb view', zh: '上肢局部机位' },
        targetJoints: { en: 'Elbow · Wrist · Hand Axis', zh: '肘-腕-掌关节角度' },
        cameraTip: {
          en: 'Rest forearm on a table side-on to the camera with elbow, wrist, and fingers visible.',
          zh: '前臂平放桌面侧面入镜，保持肘部、腕部与手指清晰可见。',
        },
        description: {
          en: 'Uses fine-grained MediaPipe landmarks to monitor distal wrist range of motion.',
          zh: '利用 MediaPipe 高密度关键点追踪远端腕关节屈伸幅度。',
        },
        liveAngleKey: 'elbowAvg',
        downThresholdDeg: 115,
        upThresholdDeg: 155,
      },
    ],

    demoCases: [
      {
        id: 'squat_error',
        exerciseId: 'squat_front',
        folder: 'demos/squat_error',
        title: {
          en: 'Squat · Form Deviations Flagged',
          zh: '正面深蹲 · 检出幅度不足与膝内扣',
        },
        subtitle: {
          en: 'Wall-supported squat vs. unsupported standard reference',
          zh: '对比标准深蹲样本，自动识别前两次下蹲深度不足及第 3 次双膝内扣',
        },
        scoreBadge: { en: '90.0 / 100 · 4 Error Notes', zh: '90.0 / 100 · 检出 4 条偏差提示' },
        statusTone: 'warn',
      },
      {
        id: 'squat_match',
        exerciseId: 'squat_front',
        folder: 'demos/squat_match',
        title: {
          en: 'Squat · Aligned Reference Run',
          zh: '正面深蹲 · 标准动作一致对照',
        },
        subtitle: {
          en: '4 complete cycles matched against front-view squat reference',
          zh: '4 个完整深蹲周期均达标，双侧膝内扣与幅度均处于正常参考区间',
        },
        scoreBadge: { en: '100.0 / 100 · No Flags', zh: '100.0 / 100 · 动作达标' },
        statusTone: 'ok',
      },
      {
        id: 'glute_bridge',
        exerciseId: 'glute_bridge',
        folder: 'demos/glute_bridge',
        title: {
          en: 'Glute Bridge · Side-View DTW',
          zh: '侧面臀桥 · 跨时长序列对齐对比',
        },
        subtitle: {
          en: '6.64 s user clip aligned to 14.96 s clinical reference via DTW',
          zh: '使用动态时间规整 (DTW) 对齐 6.64 秒用户视频与 14.96 秒标准视频',
        },
        scoreBadge: { en: '85.7 / 100 · 7.17° Mean Err', zh: '85.7 / 100 · 均角误差 7.17°' },
        statusTone: 'ok',
      },
    ],

    benchmarks: {
      note: {
        en: 'Evaluated on 1,000 augmented pairs derived from 20 single-demonstrator clips (pair-classification prototype benchmark, not independent patient clinical validation).',
        zh: '基于 20 段同源示范视频生成的 1,000 组增强序列对测试（用于验证动作类别/序列区分能力，非独立多患者临床准确率）。',
      },
      models: [
        { name: 'TCN (Siamese)', accuracy: '97.6%', auc: '100.0%', params: '97,952', latency: '0.885 ms/pair' },
        { name: 'Bi-LSTM (Siamese)', accuracy: '94.7%', auc: '98.4%', params: '151,648', latency: '0.752 ms/pair' },
      ],
      stats: [
        {
          value: '2.31M',
          label: {
            en: 'Estimated U.S. youth lower-body sports ED visits (2015–2024, NEISS)',
            zh: '美国青少年下肢运动损伤急诊估算（2015–2024, NEISS）',
          },
        },
        {
          value: '3.5M+',
          label: {
            en: 'Youth sports-related injuries each year in the U.S. (Johns Hopkins)',
            zh: '美国每年青少年运动相关损伤人数（约翰霍普金斯数据）',
          },
        },
        {
          value: '~680K',
          label: {
            en: 'Estimated knee-injury visits (~29% of youth lower-body total)',
            zh: '估算膝关节损伤就诊量（占下肢总损伤约 29%）',
          },
        },
      ],
    },

    business: {
      competitors: [
        {
          type: { en: 'Public Hospital Rehab', zh: '公立医院康复科' },
          cost: { en: 'Low/insured, high commute time', zh: '单次低/医保覆盖，往返排队成本高' },
          feedback: { en: 'In-clinic only; zero home tracking', zh: '仅门诊短时示范，回家无过程追踪' },
          hardware: { en: 'None at home', zh: '无居家设备' },
        },
        {
          type: { en: 'Private Rehab Clinics', zh: '私立运动康复诊所' },
          cost: { en: 'High ($100–$250 / session)', zh: '单次收费高，每周 2–3 次经济负担重' },
          feedback: { en: '1-on-1 during visit; no daily log', zh: '依赖到店 1v1，缺少日常居家记录' },
          hardware: { en: 'Clinical equipment', zh: '依赖诊所器械' },
        },
        {
          type: { en: 'Fitness / Follow-Along Apps', zh: '常规健身跟练 App' },
          cost: { en: 'Low subscription', zh: '低订阅费' },
          feedback: { en: 'Video playback only; no angle/form check', zh: '仅视频跟练，不做关节角与代偿评估' },
          hardware: { en: 'Phone screen', zh: '手机屏幕' },
        },
        {
          type: { en: 'Dedicated Sensor / Tele-Rehab', zh: '专用传感器 / 远程人工平台' },
          cost: { en: 'High hardware + therapist fee', zh: '专用穿戴硬件或高昂人工远程指导费' },
          feedback: { en: 'Accurate but complex to wear & set up', zh: '数据较准但穿戴繁琐、推广门槛高' },
          hardware: { en: 'Wearables / depth cams', zh: 'IMU 传感器 / 深度相机' },
        },
        {
          type: { en: 'Rehab Motion Lab (Ours)', zh: 'Rehab Motion Lab（本项目）' },
          cost: { en: 'Affordable subscription + optional kit', zh: '低门槛订阅 + 可选轻量化相机收纳套件' },
          feedback: { en: 'Rep-level ROM, valgus check & therapist sync', zh: '逐次幅度/膝内扣提示 + 游戏激励 + 治疗师复核' },
          hardware: { en: 'Ordinary webcam + 3D-printed kit', zh: '普通摄像头 + 3D 打印便携收纳盒' },
          highlight: true,
        },
      ],
      pricing: [
        {
          tier: { en: 'Home Essential', zh: '家庭基础订阅版' },
          price: '$19.9 / mo',
          badge: { en: 'Core Software', zh: '核心软件服务' },
          features: {
            en: [
              'Unlimited browser pose tracking & daily quests',
              'Side-by-side reference angle comparison',
              'Shareable weekly report for family & therapist',
            ],
            zh: [
              '不限次数摄像头实时姿态追踪与打卡任务',
              '标准视频对照、逐次关节角曲线与纠错报告',
              '支持生成家属/治疗师周报以便复诊沟通',
            ],
          },
        },
        {
          tier: { en: 'Pro Home Kit', zh: '软硬一体 Pro 套装' },
          price: '$19.9/mo + Hardware Kit',
          badge: { en: 'Camera + 3D Case', zh: '含广角镜头+3D收纳盒' },
          featured: true,
          features: {
            en: [
              'Everything in Home Essential',
              'Wide-angle USB webcam + USB-C adapter',
              'Custom 3D-printed PETG dual-bay travel case & quick-start guide',
            ],
            zh: [
              '包含家庭基础版全部软件与评估功能',
              '标配广角有线 USB 摄像头 + Type-C 转接头',
              '定制 3D 打印 PETG 双隔间收纳盒与机位摆放说明书',
            ],
          },
        },
        {
          tier: { en: 'Clinic & Team Pilot', zh: '康复诊所 / 校队合作版' },
          price: 'Annual License',
          badge: { en: 'B2B / Schools', zh: '机构 / 运动队渠道' },
          features: {
            en: [
              'Therapist adherence dashboard & escalation alerts',
              'De-identified session clips for remote check-ins',
              'Custom exercise library onboarding',
            ],
            zh: [
              '治疗师端依从性看板与疼痛/异常中断预警',
              '匿名化训练片段回看，辅助诊所高效随访',
              '支持按校队/康复科常用动作定制标准参考库',
            ],
          },
        },
      ],
    },

    team: [
      {
        name: 'Alicia',
        role: { en: 'Team Lead · Wrist MediaPipe & Core Pipeline', zh: '队长 · 整体统筹与手腕 MediaPipe 模块' },
        dept: { en: 'Decision-Making & Algorithm R&D', zh: '决策统筹 & 算法研发部' },
        detail: {
          en: 'Led GitHub coordination, MediaPipe 33-point upper-limb tracking, and system integration.',
          zh: '负责项目统筹、GitHub 整合协作，并主导 MediaPipe 手腕局部精细姿态评估链路。',
        },
      },
      {
        name: 'Scott',
        role: { en: 'Lower-Limb Modeling & Web Prototype Lead', zh: '下肢 TCN/LSTM 评分与网页原型负责人' },
        dept: { en: 'Algorithm R&D & Frontend', zh: '算法研发 & 前端原型' },
        detail: {
          en: 'Built the YOLO Pose + Siamese TCN/LSTM scoring pipeline, rep-level error detector, and bilingual web UI.',
          zh: '构建 YOLO Pose + Siamese TCN/LSTM 评分模型、逐次错误检测器与中英双语原型界面。',
        },
      },
      {
        name: 'Lucy',
        role: { en: 'Patient Isolation, Market & Hardware Kit', zh: '患者分离识别、竞品调研与硬件结构' },
        dept: { en: 'Algorithm, Business & Hardware', zh: '算法 / 商业运营 / 硬件结构' },
        detail: {
          en: 'Developed caregiver-patient separation classifier, competitor research, and 3D-printed camera case prototyping.',
          zh: '负责陪护与患者目标分离二分类、市场竞品分析及 3D 打印摄像头收纳盒设计。',
        },
      },
      {
        name: 'Ethan',
        role: { en: 'Product Positioning & Go-to-Market', zh: '产品定义与市场推广策略' },
        dept: { en: 'Business Operations', zh: '商业运营部' },
        detail: {
          en: 'Defined beachhead user pain points, campus sports outreach, and Conrad narrative.',
          zh: '负责校园运动康复痛点梳理、种子用户触达路径与康莱德产品故事线。',
        },
      },
      {
        name: 'Zi Chi (迟子程)',
        role: { en: 'Financial Modeling & Commercial Strategy', zh: '市场测算与商业模式设计' },
        dept: { en: 'Business Operations', zh: '商业运营部' },
        detail: {
          en: 'Modeled unit economics, subscription + clinic pricing tiers, and commercialization roadmap.',
          zh: '负责单位经济模型、订阅与机构定价测算及商业化落地路径梳理。',
        },
      },
    ],

    references: [
      {
        citation:
          'Mercadal-Baudart, C., Liu, C.-J., Farrell, G., Boyne, M., González Escribano, J., Smolic, A., & Simms, C. (2024). Exercise quantification from single camera view markerless 3D pose estimation. Heliyon, 10(6), e27596.',
        doi: 'https://doi.org/10.1016/j.heliyon.2024.e27596',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10951609/',
        note: {
          en: 'Supports single-camera physiotherapy joint-angle measurement and documents sensitivity to angle, lighting, and clothing.',
          zh: '验证单目摄像头用于康复关节角测量的可行性，并说明机位与光照的影响。',
        },
      },
      {
        citation:
          'Liao, Y., Vakanski, A., & Xian, M. (2020). A deep learning framework for assessing physical rehabilitation exercises. IEEE Transactions on Neural Systems and Rehabilitation Engineering, 28(2), 468–477.',
        doi: 'https://doi.org/10.1109/TNSRE.2020.2966249',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7032994/',
        note: {
          en: 'Presents an end-to-end framework converting skeletal sequences into numerical rehabilitation quality scores.',
          zh: '提出将人体骨架序列映射为康复动作质量数值评分的深度学习框架。',
        },
      },
      {
        citation:
          'Mottaghi, E., & Akbarzadeh-T., M.-R. (2022). Automatic evaluation of motor rehabilitation exercises based on deep mixture density neural networks. Journal of Biomedical Informatics, 130, 104077.',
        doi: 'https://doi.org/10.1016/j.jbi.2022.104077',
        url: 'https://pubmed.ncbi.nlm.nih.gov/35452866/',
        note: {
          en: 'Applies LSTM sequence modeling to joint trajectories for rehabilitation performance scoring.',
          zh: '采用 LSTM 建模关节轨迹时序关系以评估康复动作表现。',
        },
      },
      {
        citation:
          'Maji, D., Nagori, S., Mathew, M., & Poddar, D. (2022). YOLO-Pose: Enhancing YOLO for multi person pose estimation using object keypoint similarity loss. CVPR Workshops (pp. 2637–2646).',
        doi: '',
        url: 'https://openaccess.thecvf.com/content/CVPR2022W/ECV/html/Maji_YOLO-Pose_Enhancing_YOLO_for_Multi_Person_Pose_Estimation_Using_Object_CVPRW_2022_paper.html',
        note: {
          en: 'Foundation for single-pass multi-person 2D keypoint detection used in patient-caregiver separation.',
          zh: '单阶段多人关键点检测框架，支撑患者与陪护分离及下肢骨架提取。',
        },
      },
      {
        citation:
          'Bai, S., Kolter, J. Z., & Koltun, V. (2018). An empirical evaluation of generic convolutional and recurrent networks for sequence modeling. arXiv:1803.01271.',
        doi: 'https://doi.org/10.48550/arXiv.1803.01271',
        url: 'https://arxiv.org/abs/1803.01271',
        note: {
          en: 'Motivates benchmarking Temporal Convolutional Networks (TCN) alongside LSTM on motion sequences.',
          zh: '论证时序卷积网络 (TCN) 在序列建模中相对循环网络的效率与记忆优势。',
        },
      },
      {
        citation:
          'U.S. Youth Lower-Body Sports Emergency Department Injury Estimates (2015–2024 NEISS study). Orthopaedic Journal of Sports Medicine.',
        doi: 'https://doi.org/10.1177/23259671261416130',
        url: 'https://journals.sagepub.com/doi/full/10.1177/23259671261416130',
        note: {
          en: 'Documents ~2.31M estimated U.S. youth lower-body sports ED visits (~680K knee-related).',
          zh: '统计美国青少年下肢运动损伤急诊约 231 万例（其中膝损伤约 68 万例）。',
        },
      },
    ],
  };

  global.REHAB_LAB_DATA = REHAB_LAB_DATA;
})(window);
