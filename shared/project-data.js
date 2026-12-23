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
        name: { en: 'Bodyweight Squat', zh: '徒手深蹲' },
        viewLabel: { en: 'Front view', zh: '正面机位' },
        targetJoints: { en: 'Hip · Knee · Knee Path', zh: '髋关节 · 膝关节 · 膝内扣检测' },
        cameraTip: {
          en: 'Face the camera from 2–2.5 m away. Keep your whole body in the frame.',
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
        name: { en: 'Sit-to-Stand', zh: '坐站训练' },
        viewLabel: { en: 'Front / oblique', zh: '正面 / 斜侧机位' },
        targetJoints: { en: 'Hip Extension · Knee Range', zh: '髋伸展幅度 · 膝关节行程' },
        cameraTip: {
          en: 'Use a stable chair on a flat surface. Keep hips, knees and ankles in view.',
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
        name: { en: 'Glute Bridge', zh: '双腿臀桥' },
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
        name: { en: 'Wrist Extension Curl', zh: '手腕伸展' },
        viewLabel: { en: 'Upper-limb view', zh: '上肢局部机位' },
        targetJoints: { en: 'Elbow · Wrist · Hand Axis', zh: '肘-腕-掌关节角度' },
        cameraTip: {
          en: 'Rest forearm on a table side-on to the camera with elbow, wrist, and fingers visible.',
          zh: '前臂平放桌面侧面入镜，保持肘部、腕部与手指清晰可见。',
        },
        description: {
          en: 'The local engine measures wrist movement. Live counting uses the elbow angle as a proxy.',
          zh: '本地引擎分析手腕活动幅度。实时跟练使用肘关节角度辅助计数。',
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
        tab: { en: 'Squat deviations', zh: '深蹲偏差' },
        title: {
          en: 'Front squat with deviations',
          zh: '正面深蹲 · 幅度不足与膝内扣',
        },
        subtitle: {
          en: 'A wall-supported squat compared with an unsupported reference.',
          zh: '将靠墙深蹲与无支撑深蹲参考视频对比。',
        },
        statusTone: 'warn',
      },
      {
        id: 'squat_match',
        exerciseId: 'squat_front',
        folder: 'demos/squat_match',
        tab: { en: 'Squat on target', zh: '深蹲达标' },
        title: {
          en: 'Front squat within range',
          zh: '正面深蹲 · 动作达标',
        },
        subtitle: {
          en: 'Four complete repetitions compared with the front-view reference.',
          zh: '对比正面深蹲参考视频，4 次动作均未检出幅度与膝轨迹偏差。',
        },
        statusTone: 'ok',
      },
      {
        id: 'glute_bridge',
        exerciseId: 'glute_bridge',
        folder: 'demos/glute_bridge',
        tab: { en: 'Glute bridge', zh: '侧面臀桥' },
        title: {
          en: 'Side-view glute bridge',
          zh: '侧面臀桥 · 不同时长对比',
        },
        subtitle: {
          en: 'DTW aligns two recordings of different lengths.',
          zh: '使用动态时间规整（DTW）对齐两段时长不同的视频。',
        },
        statusTone: 'ok',
      },
    ],

    benchmarks: {
      note: {
        en: 'We tested both models on the same 1,000 augmented pairs from 20 clips of one demonstrator. Pair classification accuracy does not establish clinical accuracy across patients.',
        zh: '两种模型均使用同一位示范者的 20 段视频生成的 1,000 组增强序列对进行分类测试。结果尚未经过多患者临床验证。',
      },
      models: [
        { name: 'TCN (Siamese)', accuracy: '97.6%', auc: '100.0%', params: '97,952', latency: '0.885 ms/pair' },
        { name: 'Bi-LSTM (Siamese)', accuracy: '94.7%', auc: '98.4%', params: '151,648', latency: '0.752 ms/pair' },
      ],
      stats: [
        {
          value: '2.31M',
          label: {
            en: 'Estimated U.S. youth lower-body injury ER visits across five sports. 10-year total, 2015–2024 (NEISS).',
            zh: '2015–2024 年美国青少年五项运动下肢损伤急诊十年估算合计（NEISS）。',
          },
        },
        {
          value: '3.5M+',
          label: {
            en: 'Sports injuries among U.S. children and teens each year (Johns Hopkins).',
            zh: '美国青少年每年运动损伤人次（约翰霍普金斯）。',
          },
        },
        {
          value: '~680K',
          label: {
            en: 'Estimated knee injury visits over the same 10 years, 29.3% of the NEISS total.',
            zh: '同期膝关节损伤急诊估算人次，占 NEISS 下肢损伤总量的 29.3%。',
          },
        },
      ],
    },

    business: {
      strategy: {
        en: 'Clinics and school teams buy 60 seats a year. At discharge, the clinic reassigns the seat to the next patient. This B2B2C model keeps the annual contract active when individual subscriptions would end.',
        zh: '诊所与校队按年购买 60 个席位。患者出院或队员归队后，机构收回席位，分给下一位伤员。B2B2C 年约让同一个席位接续服务多位患者，减少“伤好即退订”带来的流失。',
      },
      competitors: [
        {
          type: { en: 'Hospital rehab', zh: '公立医院康复科' },
          cost: { en: 'Per visit, with travel time', zh: '按次就诊，需往返医院' },
          feedback: { en: 'In-person assessment during visits', zh: '就诊时由治疗师当面评估' },
          hardware: { en: 'Clinic equipment', zh: '院内器械' },
        },
        {
          type: { en: 'Private clinics', zh: '私立康复诊所' },
          cost: { en: 'Individual appointments', zh: '按次预约一对一训练' },
          feedback: { en: 'Personal coaching at appointments', zh: '预约时段内个别指导' },
          hardware: { en: 'Clinic equipment', zh: '诊所器械' },
        },
        {
          type: { en: 'Fitness apps', zh: '跟练应用' },
          cost: { en: 'Personal subscription', zh: '个人订阅' },
          feedback: { en: 'Follow-along videos and reminders', zh: '视频示范与训练提醒' },
          hardware: { en: 'Phone or tablet', zh: '手机或平板' },
        },
        {
          type: { en: 'Sensor-based rehab', zh: '传感器康复平台' },
          cost: { en: 'Devices and service fees', zh: '设备与服务费' },
          feedback: { en: 'Movement data from wearable sensors', zh: '通过穿戴设备采集动作数据' },
          hardware: { en: 'Wearables or depth camera', zh: '穿戴设备或深度相机' },
        },
        {
          type: { en: 'Camera-based trackers', zh: '摄像头动作追踪平台' },
          cost: { en: 'Clinic, employer, or gym licenses', zh: '面向诊所、企业或健身房授权' },
          feedback: { en: 'CV form feedback or video prescription (Kemtai, Exer.ai, Physitrack)', zh: '计算机视觉动作反馈或视频处方（Kemtai、Exer.ai、Physitrack）' },
          hardware: { en: 'Standard camera (enterprise-focused)', zh: '普通摄像头（偏机构端）' },
        },
        {
          type: { en: 'Rehab Motion Lab', zh: 'Rehab Motion Lab' },
          cost: { en: 'Reusable seats or home plan', zh: '循环席位或家庭订阅' },
          feedback: { en: 'Rep-level feedback and shared reports', zh: '逐次动作反馈与可分享的训练报告' },
          hardware: { en: 'Standard camera or Pro kit', zh: '普通摄像头或 Pro 套装' },
          highlight: true,
        },
      ],
      pricing: [
        {
          tier: { en: 'Home Essential', zh: '家庭基础订阅版' },
          price: '$19.90 / mo',
          subtitle: { en: 'Use your phone or laptop camera', zh: '使用自带的手机或电脑摄像头' },
          features: {
            en: ['Live tracking for 10 joints', 'Daily goals and form comparisons', 'Weekly summary for your therapist'],
            zh: ['实时追踪 10 处关节', '每日任务与标准动作对照', '可与治疗师分享训练周报'],
          },
        },
        {
          tier: { en: 'Pro Home Kit', zh: '软硬一体 Pro 套装' },
          price: '$19.90 / mo + $59.90 Kit',
          features: {
            en: ['All Home Essential features', 'Wide-angle USB camera and USB-C adapter', '3D-printed PETG case with two compartments'],
            zh: ['包含家庭基础版的全部功能', '广角 USB 摄像头与 USB-C 转接头', '定制 3D 打印 PETG 双隔间收纳盒'],
          },
        },
        {
          tier: { en: 'Clinic & Team', zh: '康复诊所与校队席位包' },
          price: '$2,400 / yr',
          subtitle: {
            en: '60 reusable seats · $3.33 / seat / mo',
            zh: '60 个可轮换席位 · 合 $3.33/人/月',
          },
          featured: true,
          features: {
            en: ['Reassign seats after discharge', '30-second weekly therapist review', 'Time-stamped pain stops and interruptions'],
            zh: ['结疗或归队后即可重新分配席位', '治疗师 30 秒看完的周报', '带时间戳的疼痛停练与中断记录'],
          },
        },
      ],
    },

    team: [
      {
        name: 'Alicia',
        avatar: './shared/brand/team-alicia.jpg',
        role: { en: 'Team lead · MediaPipe Pose upper-limb tracking', zh: '队长 · 项目统筹与 MediaPipe 上肢姿态追踪' },
        dept: { en: 'Decision-Making & Algorithm R&D', zh: '决策统筹 & 算法研发部' },
        detail: {
          en: 'Led GitHub coordination, MediaPipe Pose upper-limb tracking (offline wrist landmarks; live elbow-angle proxy), and system integration.',
          zh: '负责项目统筹、GitHub 整合协作，并主导 MediaPipe 上肢姿态评估链路（离线腕部关键点，实时肘角代理）。',
        },
      },
      {
        name: 'Scott',
        avatar: './shared/brand/team-scott.jpg',
        role: { en: 'Lower-limb scoring and web development', zh: '下肢 TCN/LSTM 评分与网页原型负责人' },
        dept: { en: 'Algorithm R&D & Frontend', zh: '算法研发 & 前端原型' },
        detail: {
          en: 'Built the YOLO Pose + Siamese TCN/LSTM scoring pipeline, rep-level error detector, and bilingual web UI.',
          zh: '构建 YOLO Pose + Siamese TCN/LSTM 评分模型、逐次错误检测器与中英双语原型界面。',
        },
      },
      {
        name: 'Lucy',
        avatar: './shared/brand/team-lucy.jpg',
        role: { en: 'Bystander filtering & market research', zh: '陪护分离与市场调研' },
        dept: { en: 'Algorithm & Business', zh: '算法与商业调研' },
        detail: {
          en: 'Developed caregiver-patient separation classifier, competitor research, and optional wide-angle camera accessory prototyping.',
          zh: '负责陪护与患者目标分离二分类、市场竞品分析及可选广角镜头配件设计。',
        },
      },
      {
        name: 'Ethan',
        avatar: './shared/brand/team-ethan.jpg',
        role: { en: 'Product strategy and school outreach', zh: '产品定义与校园推广' },
        dept: { en: 'Business Operations', zh: '商业运营部' },
        detail: {
          en: 'Defined beachhead user pain points, campus sports outreach, and Conrad narrative.',
          zh: '负责校园运动康复痛点梳理、种子用户触达路径与康莱德产品故事线。',
        },
      },
      {
        name: 'Zi Chi',
        avatar: './shared/brand/team-zichi.jpg',
        role: { en: 'Market sizing, pricing and fundraising', zh: '市场测算、定价与融资规划' },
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
          'Liao, Y., Vakanski, A., & Xian, M. (2020). A deep learning framework for assessing physical rehabilitation exercises. IEEE TNSRE, 28(2), 468–477.',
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
          'Maji, D., Nagori, S., Mathew, M., & Poddar, D. (2022). YOLO-Pose: Enhancing YOLO for multi person pose estimation using object keypoint similarity loss. CVPR Workshops, 2637–2646.',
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
          'Hochreiter, S., & Schmidhuber, J. (1997). Long short-term memory. Neural Computation, 9(8), 1735–1780.',
        doi: 'https://doi.org/10.1162/neco.1997.9.8.1735',
        url: 'https://pubmed.ncbi.nlm.nih.gov/9377276/',
        note: {
          en: 'Introduced long short-term memory (LSTM), the recurrent architecture behind our motion sequence comparison model.',
          zh: '提出长短期记忆网络（LSTM），为项目中对比动作序列的循环神经网络提供基础。',
        },
      },
      {
        citation:
          'U.S. Youth Lower-Body Sports Emergency Department Injury Estimates (2015–2024 NEISS study). Orthopaedic Journal of Sports Medicine.',
        doi: 'https://doi.org/10.1177/23259671261416130',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12924982/',
        note: {
          en: 'The estimated 10-year total for five sports was 2.31M U.S. youth lower-body injury emergency visits, including about 680K knee injuries (2015–2024).',
          zh: '2015–2024 年十年估算合计，美国青少年五项运动下肢损伤急诊约 231 万人次，其中膝损伤约 68 万人次。',
        },
      },
      {
        citation: '2023–2024 China Sports Rehab Industry White Paper & National Bureau of Statistics of China (2025).',
        citationZh: '《2023–2024 中国运动康复产业白皮书》与中华人民共和国国家统计局 2025 年 1 月 17 日人口公报。',
        url: 'https://www.stats.gov.cn/english/PressRelease/202501/t20250117_1958330.html',
        industryUrl: 'https://www.sport.gov.cn/n20001280/n20067608/n20067635/c28091642/content.html',
        note: {
          en: 'The white paper describes demand for sports rehabilitation in China. On January 17, 2025, the National Bureau of Statistics reported that 310.31 million people were aged 60 or older at the end of 2024, 22.0% of the population.',
          zh: '白皮书梳理了中国运动康复需求。国家统计局公布，2024 年末全国 60 岁及以上人口为 31,031 万人，占总人口的 22.0%。',
        },
      },
      {
        citation:
          'Johns Hopkins Medicine. Sports injury statistics: more than 3.5 million sports injuries among U.S. children and teens each year.',
        url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/sports-injuries/sports-injury-statistics',
        note: {
          en: 'Source for the annual U.S. youth sports injury figure (>3.5 million across all body regions) used in our Opportunity and upper-bound TAM estimate.',
          zh: '美国青少年每年运动损伤超过 350 万例（全部位）的来源，用于机会背景与 TAM 上限估算。',
        },
      },
    ],
  };

  global.REHAB_LAB_DATA = REHAB_LAB_DATA;
})(window);
