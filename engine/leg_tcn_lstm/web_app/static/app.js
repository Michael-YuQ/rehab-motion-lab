const TEXT = {
  en: {
    liveTitle: 'Live joint tracking',
    liveHelp: 'See joint markers as you move. Keep your whole body in view.',
    livePrivacy: 'Camera frames are processed on this computer and discarded.',
    liveChooseCamera: 'Choose camera',
    liveDefaultCamera: 'Default camera',
    liveCameraHint: 'Start the camera and allow access to see camera names.',
    liveHideBackground: 'Hide background',
    liveMaskLoading: 'Removing background…',
    liveMaskSearching: 'Looking for your outline…',
    liveMaskMissing: 'The background removal model is missing. Turn off Hide background to continue.',
    liveCameraName: 'Camera',
    liveCameraMissing: 'That camera is unavailable. Choose another camera and try again.',
    liveCameraEnded: 'The camera feed ended. Choose a camera and start again.',
    liveStart: 'Start camera',
    liveStop: 'Stop camera',
    livePreview: 'Camera preview',
    liveOpening: 'Waiting for the camera…',
    liveLoading: 'Starting YOLO Pose…',
    liveTracking: 'Tracking joints',
    liveSearching: 'Looking for visible joints…',
    liveOff: 'Camera is off.',
    liveUnavailable: 'This browser cannot access the camera. Open this page in Chrome or Safari on this computer.',
    liveDenied: 'Allow camera access in your browser and try again.',
    liveCameraError: 'Could not open the camera. Check that it is connected and available.',
    livePoseError: 'Joint tracking stopped. Check that the local app is running and try again.',
    liveWeightsMissing: 'The local YOLO Pose model file is missing.',
    slogan: 'Move Better. Recover Smarter.', navStory: 'Why I built it', navProblem: 'Problem', navHow: 'How it works', navPrototype: 'Prototype', navEvidence: 'Evidence', tryPrototype: 'Try it',
    heroEyebrow: 'AI MOVEMENT REVIEW', heroTitle: 'Clearer rehab feedback at home.', heroText: 'Record an exercise. Compare it with an expert example. See the differences.', analyzeMovement: 'Analyze a movement', learnHow: 'How it works', prototypeLabel: 'Engineering prototype.', notDiagnosis: 'Movement review, not medical diagnosis.',
    illustrative: 'ILLUSTRATIVE VIEW', expertExample: 'Expert example', yourRecording: 'Your recording', movementPattern: 'Movement pattern', similar: 'Similar', rangeMotion: 'Range of motion', review: 'Review', formDifferences: 'Form differences', twoNotes: '2 notes', demoDisclaimer: 'Example only. Not participant results.',
    noSensors: 'No extra sensors', ordinaryCamera: 'Uses an ordinary camera', clearFeedback: 'Clear feedback', showsDifferences: 'Shows movement differences', homePractice: 'Home practice', betweenVisits: 'Between therapy visits',
    originEyebrow: 'WHY I BUILT IT · HEALTH & NUTRITION', originTitle: 'Training gives me numbers. Rehab needs feedback.', originQuestion: 'I train for triathlons. When I run, I can check my pace. On the bike, I can see speed and distance. In the pool, I can count laps. Those numbers tell me how much I trained, but not how I moved. That made me ask: if I injured my knee and had to do ten sit-to-stands at home, I could count all ten—but how would I know whether I was moving the way my physical therapist showed me?', originStatOne: 'estimated U.S. emergency-department visits for lower-body sports injuries among children and teens, 2015–2024.', originStatTwo: 'estimated visits involving knee injuries—about 29% of the total.', originSource: 'Read the U.S. youth sports injury study ↗', originSourceNote: 'National NEISS estimates covering football, baseball, basketball, ice hockey and soccer.', originTextOne: 'For patients who need rehabilitation, going home means losing the feedback they receive in the clinic. A demonstration can show how an exercise should look, but it is difficult to compare that example with your own movement while you are doing it.', originTextTwo: 'That is why I built Rehab Motion Lab for the Conrad Challenge. I have always been curious about how computers work, and I wanted to test whether Python could turn an ordinary phone video into something useful.', originTextThree: 'A user records a side-view sit-to-stand and uploads it to the website. The prototype tracks joint positions, places the recording beside the demonstration, and graphs how the knee angle changes. If the knee bends less than it does in the demonstration, the user can find and replay that moment. At the next appointment, they can show the clip and ask: “My knee bends less here. Is that something I should adjust?”', originTextFour: 'Building the prototype taught me that camera angle changes what the computer can measure. From the front, for example, it is harder to see how far the knee bends. My next step is to test whether people can spot movement differences more easily with the website than by watching a demonstration alone.', originCallout: 'What I care about is using data to notice something I would otherwise miss.',
    problemEyebrow: 'THE PROBLEM', problemTitle: 'Home exercise needs feedback.', problemText: 'A video can demonstrate an exercise, but it cannot see the person practicing.', problemOneTitle: 'Limited supervision', problemOneText: 'Therapists cannot watch every home session.', problemTwoTitle: 'Unclear form', problemTwoText: 'People may not notice movement differences.', problemThreeTitle: 'Hard to measure', problemThreeText: 'Small changes are easy to miss.',
    simpleEyebrow: 'THE SIMPLE VERSION', simpleTitle: 'Record. Compare. Improve.', recordTitle: 'Record', recordText: 'Film the full body doing the exercise.', compareTitle: 'Compare', compareText: 'AI compares both movement patterns.', improveTitle: 'Review', improveText: 'See the video, score and form notes.',
    techEyebrow: 'HOW THE AI WORKS', techTitle: 'Technical names, simply explained', yoloText: 'Finds body joints and draws the skeleton.', tcnText: 'Reads the movement over time and gives the main score.', lstmText: 'Reads the same sequence differently for a second score.', scoreQuestion: 'What does 0–100 mean?', scoreAnswer: 'It measures visible similarity to the expert video. It does not prove safety or medical correctness.',
    audienceEyebrow: 'WHO IT HELPS', audienceTitle: 'Built for home recovery.', patientsTitle: 'Patients', patientsText: 'Understand home movement more clearly.', currentFocus: 'CURRENT FOCUS', therapistsTitle: 'Therapists', therapistsText: 'Future tools could support remote review.', futureIdea: 'FUTURE IDEA', clinicsTitle: 'Clinics', clinicsText: 'Future dashboards could organize progress.',
    workingPrototype: 'WORKING PROTOTYPE', tryComparison: 'Try the comparison.', uploadPrivacy: 'Uploads stay on this computer.', stepOne: 'STEP 1', chooseMovement: 'Choose a movement', matchAngle: 'Match the exercise and camera angle.', stepTwo: 'STEP 2', addVideos: 'Add two videos', fullBody: 'Show the full body. Record 1–5 repetitions.',
    expertHelp: 'The movement to match.', useExample: 'Use example', uploadAnother: 'Upload another', exampleReady: 'Example ready', matchingExample: 'Matching expert video selected.', chooseReference: 'Choose reference video', usingExample: 'Using project example', yourHelp: 'The movement to review.', chooseVideo: 'Choose your video', clickOrDrag: 'Click or drag a file here', fileTypes: 'MP4, MOV, M4V or WebM · up to 750 MB',
    beforeAnalyze: 'Before analyzing', showFullBody: 'Show full body', matchReference: 'Match camera angle', keepStill: 'Keep camera still', analyzing: 'ANALYZING', readingVideos: 'Reading videos…', keepOpen: 'Keep this page open.', yourReview: 'YOUR REVIEW', movementComparison: 'Movement comparison', analyzeAnother: 'Analyze another', readTogether: 'Read together:', resultGuide: 'scores, checks, findings and review video.',
    tcnScore: 'TCN main score', patternComparison: 'Movement-pattern comparison', lstmScore: 'LSTM second score', secondModel: 'Same movement, different model', rangeHelp: 'Compared with the expert example', kneePath: 'Knee path', kneeHelp: 'Supported front-view exercises', poseReview: 'POSE REVIEW', videoFallback: 'If it does not play,', downloadHere: 'download it', noVideo: 'No review video was produced.', systemFound: 'WHAT THE SYSTEM FOUND', angleGraph: 'Angle graph', textReport: 'Text report', technicalData: 'Technical data', resultDisclaimer: 'Visible 2D similarity only—not a diagnosis or safety decision.',
    evidenceEyebrow: 'EVIDENCE', evidenceTitle: 'Research-based. Still being tested.', evidenceText: 'Published research supports the idea. Our prototype still needs testing with more people.', researchTitle: 'Research foundation', researchText: 'Pose estimation and rehabilitation-scoring studies.', readStudy: 'Read a study', workingTitle: 'Working prototype', workingText: 'Processes videos, draws joints and exports results.', nextTitle: 'Next step', nextText: 'Test with more consenting participants.', finalTitle: 'Make home exercise more visible.', seePrototype: 'See the prototype', footerPrototype: 'Conrad Challenge prototype', footerNote: 'Movement research · Not medical advice',
    chooseVideoFile: 'Choose an MP4, MOV, M4V or WebM video.', chooseExpertVideo: 'Choose an expert video', noReference: 'No reference uploaded', uploadReferenceNeeded: 'Upload an expert example for this exercise', projectExample: 'Project example', frontView: 'front-view', sideView: 'side-view', camera: 'camera',
    statusOk: 'No issue flagged', statusShallow: 'Some reps too shallow', statusSmall: 'Range too small', statusKneeLikely: 'Knee caving likely', statusKneePossible: 'Knee caving possible', statusCannot: 'Cannot assess', statusNotChecked: 'Not checked', noFocusedErrors: 'No focused movement errors were flagged.', comparedReference: 'Compared with the reference', medianReference: 'Median {value}% of reference range', noScore: 'No score returned', elapsed: 'elapsed',
    lostJob: 'The server restarted. Please try again.', serverUnavailable: 'Cannot reach the analysis server.', analysisFailed: 'The analysis could not be completed.', chooseOwnVideo: 'Choose your exercise video first.', chooseReferenceFirst: 'Choose an expert reference video first.', uploading: 'Uploading videos…', couldNotStart: 'Could not start the analysis.', analyzingMovement: 'Analyzing movement…',
    stageReading: 'Reading videos and finding body joints…', stagePose: 'Placing the skeleton on each video…', stageCached: 'Using saved skeleton data…', stageResults: 'Preparing results…', stageBrowser: 'Preparing the review video…', stageComplete: 'Analysis complete'
  },
  zh: {
    liveTitle: '即時關節追蹤',
    liveHelp: '一邊動作，一邊查看關節標記。請讓全身保持在畫面內。',
    livePrivacy: '畫面只在這台電腦上處理，不會儲存。',
    liveChooseCamera: '選擇相機',
    liveDefaultCamera: '預設相機',
    liveCameraHint: '開啟相機並允許存取後，即可看到相機名稱。',
    liveHideBackground: '隱藏背景',
    liveMaskLoading: '正在移除背景…',
    liveMaskSearching: '正在辨識身體輪廓…',
    liveMaskMissing: '找不到背景移除模型。請取消勾選「隱藏背景」再繼續。',
    liveCameraName: '相機',
    liveCameraMissing: '這台相機目前無法使用。請選擇其他相機再試一次。',
    liveCameraEnded: '相機畫面已中斷。請選擇相機並重新開啟。',
    liveStart: '開啟相機',
    liveStop: '關閉相機',
    livePreview: '相機預覽',
    liveOpening: '等待相機開啟…',
    liveLoading: '正在啟動 YOLO Pose…',
    liveTracking: '正在追蹤關節',
    liveSearching: '正在尋找畫面中的關節…',
    liveOff: '相機已關閉。',
    liveUnavailable: '這個瀏覽器無法使用相機。請在這台電腦上用 Chrome 或 Safari 開啟此頁面。',
    liveDenied: '請允許瀏覽器使用相機，再試一次。',
    liveCameraError: '無法開啟相機。請確認相機已連接且可以使用。',
    livePoseError: '關節追蹤已停止。請確認本機網站仍在執行，再試一次。',
    liveWeightsMissing: '找不到本機的 YOLO Pose 模型檔案。',
    slogan: '動得更好，恢復更聰明。', navStory: '我為什麼做', navProblem: '問題', navHow: '運作方式', navPrototype: '原型', navEvidence: '研究依據', tryPrototype: '立即體驗',
    heroEyebrow: 'AI 動作分析', heroTitle: '讓居家復健回饋更清楚。', heroText: '錄下動作，與專家示範比較，快速看出差異。', analyzeMovement: '分析動作', learnHow: '了解運作方式', prototypeLabel: '工程原型。', notDiagnosis: '用於動作比較，不是醫療診斷。',
    illustrative: '示意畫面', expertExample: '專家示範', yourRecording: '你的影片', movementPattern: '動作模式', similar: '相似', rangeMotion: '活動範圍', review: '需查看', formDifferences: '姿勢差異', twoNotes: '2 項提示', demoDisclaimer: '僅為示意，並非參與者結果。',
    noSensors: '不需額外感測器', ordinaryCamera: '使用一般攝影機', clearFeedback: '清楚回饋', showsDifferences: '看見動作差異', homePractice: '居家練習', betweenVisits: '治療間隔也能練習',
    originEyebrow: '我為什麼開始 · 營養與健康', originTitle: '訓練有數字，復健更需要回饋。', originQuestion: '我平時進行鐵人三項訓練。跑步時我可以看配速；騎車時可以看速度和距離；游泳時可以數趟數。這些數字告訴我訓練了多少，卻很少告訴我動作做得如何。這讓我想到：如果我的膝蓋受傷，物理治療師請我在家做十次坐姿站起，我當然可以數到十；但我怎麼知道自己的動作是否和治療師示範的一樣？', originStatOne: '2015 至 2024 年間，美國兒童與青少年因五項運動造成下肢傷害而前往急診的估計人次。', originStatTwo: '其中涉及膝部傷害的估計人次，約占總數的 29%。', originSource: '閱讀美國青少年運動傷害研究 ↗', originSourceNote: 'NEISS 全國估計資料，涵蓋美式足球、棒球、籃球、冰上曲棍球與足球。', originTextOne: '對需要復健的人來說，回到家也代表失去診間裡的即時回饋。示範影片可以告訴他們動作應該長什麼樣子，卻很難讓他們在練習時看出自己的動作與示範差在哪裡。', originTextTwo: '因此，我為 Conrad Challenge 做了 Rehab Motion Lab。我一直對電腦如何運作很有興趣，也想知道能不能用 Python 把一般手機影片變成有用的復健資訊。', originTextThree: '使用者可以從側面錄下坐姿站起並上傳網站。原型會追蹤關節位置，把使用者影片和示範並列，並畫出膝關節角度隨時間的變化。如果膝蓋彎曲角度比示範小，使用者可以找到差異出現的片段並重播；下次回診時，也能指著影片問：「我的膝蓋在這裡彎得比較少，這是我需要調整的地方嗎？」', originTextFour: '製作原型的過程也讓我看到限制：攝影角度會影響電腦能測量的內容。例如從正面拍攝時，較難判斷膝蓋彎曲的幅度。下一步，我想測試使用網站後，人們是否比單看示範影片更容易發現自己的動作差異。', originCallout: '我在乎的，是用資料看見原本可能忽略的事。',
    problemEyebrow: '問題', problemTitle: '居家復健需要回饋。', problemText: '影片能示範動作，卻看不到練習者做得如何。', problemOneTitle: '監督有限', problemOneText: '治療師無法觀看每次居家練習。', problemTwoTitle: '姿勢不清楚', problemTwoText: '練習者可能沒發現動作差異。', problemThreeTitle: '難以量化', problemThreeText: '細微進步很容易被忽略。',
    simpleEyebrow: '簡單三步驟', simpleTitle: '錄影、比較、改善。', recordTitle: '錄影', recordText: '拍下全身完成復健動作。', compareTitle: '比較', compareText: 'AI 比較兩段影片的動作模式。', improveTitle: '查看', improveText: '查看影片、分數與姿勢提示。',
    techEyebrow: 'AI 如何運作', techTitle: '技術名稱，簡單說明', yoloText: '找出身體關節並畫出骨架。', tcnText: '讀取一段時間內的動作，產生主要分數。', lstmText: '用另一種方式讀取同一動作，產生第二個分數。', scoreQuestion: '0–100 分代表什麼？', scoreAnswer: '代表畫面中的動作與專家影片有多相似，不等於安全或醫療正確性。',
    audienceEyebrow: '使用對象', audienceTitle: '為居家恢復而設計。', patientsTitle: '患者', patientsText: '更清楚理解自己的居家動作。', currentFocus: '目前重點', therapistsTitle: '治療師', therapistsText: '未來可支援遠端動作檢視。', futureIdea: '未來方向', clinicsTitle: '診所', clinicsText: '未來儀表板可整理復健進度。',
    workingPrototype: '可運作原型', tryComparison: '試用動作比較。', uploadPrivacy: '上傳影片只留在這台電腦。', stepOne: '步驟 1', chooseMovement: '選擇動作', matchAngle: '動作與攝影角度需一致。', stepTwo: '步驟 2', addVideos: '加入兩段影片', fullBody: '拍到全身，錄製 1–5 次重複動作。',
    expertHelp: '要比對的標準動作。', useExample: '使用範例', uploadAnother: '上傳其他影片', exampleReady: '範例已準備', matchingExample: '已選擇相符的專家影片。', chooseReference: '選擇參考影片', usingExample: '使用專案範例', yourHelp: '要分析的動作。', chooseVideo: '選擇你的影片', clickOrDrag: '點擊或拖曳檔案至此', fileTypes: 'MP4、MOV、M4V 或 WebM · 最大 750 MB',
    beforeAnalyze: '分析前請確認', showFullBody: '拍到全身', matchReference: '角度與範例一致', keepStill: '攝影機保持固定', analyzing: '分析中', readingVideos: '正在讀取影片…', keepOpen: '請保持此頁開啟。', yourReview: '分析結果', movementComparison: '動作比較', analyzeAnother: '分析另一段影片', readTogether: '請一起查看：', resultGuide: '分數、檢查、提示與比較影片。',
    tcnScore: 'TCN 主要分數', patternComparison: '動作模式比較', lstmScore: 'LSTM 第二分數', secondModel: '同一動作，不同模型', rangeHelp: '與專家示範比較', kneePath: '膝蓋路徑', kneeHelp: '支援正面角度動作', poseReview: '骨架比較影片', videoFallback: '若影片無法播放，', downloadHere: '請下載', noVideo: '未產生比較影片。', systemFound: '系統發現', angleGraph: '關節角度圖', textReport: '文字報告', technicalData: '技術資料', resultDisclaimer: '僅比較 2D 畫面，不是診斷或安全判定。',
    evidenceEyebrow: '研究依據', evidenceTitle: '以研究為基礎，持續測試中。', evidenceText: '研究支持這個概念，原型仍需更多參與者測試。', researchTitle: '研究基礎', researchText: '姿態估計與復健評分研究。', readStudy: '閱讀研究', workingTitle: '可運作原型', workingText: '處理影片、標示關節並輸出結果。', nextTitle: '下一步', nextText: '招募更多同意參與的測試者。', finalTitle: '讓居家復健動作看得更清楚。', seePrototype: '查看原型', footerPrototype: 'Conrad Challenge 原型', footerNote: '動作研究 · 非醫療建議',
    chooseVideoFile: '請選擇 MP4、MOV、M4V 或 WebM 影片。', chooseExpertVideo: '選擇專家影片', noReference: '尚未上傳參考影片', uploadReferenceNeeded: '此動作需要上傳專家範例', projectExample: '專案範例', frontView: '正面', sideView: '側面', camera: '攝影角度',
    statusOk: '未發現問題', statusShallow: '部分動作幅度較小', statusSmall: '活動範圍不足', statusKneeLikely: '可能有膝蓋內夾', statusKneePossible: '疑似膝蓋內夾', statusCannot: '無法判斷', statusNotChecked: '未檢查', noFocusedErrors: '目前檢查未標示特定動作問題。', comparedReference: '與參考影片比較', medianReference: '中位數為參考範圍的 {value}%', noScore: '未產生分數', elapsed: '已用時間',
    lostJob: '伺服器已重新啟動，請再試一次。', serverUnavailable: '無法連線至分析伺服器。', analysisFailed: '無法完成分析。', chooseOwnVideo: '請先選擇你的動作影片。', chooseReferenceFirst: '請先選擇專家參考影片。', uploading: '正在上傳影片…', couldNotStart: '無法開始分析。', analyzingMovement: '正在分析動作…',
    stageReading: '正在讀取影片並尋找身體關節…', stagePose: '正在為影片標示骨架…', stageCached: '正在使用已儲存的骨架資料…', stageResults: '正在準備結果…', stageBrowser: '正在準備比較影片…', stageComplete: '分析完成'
  }
};

const EXERCISE_TEXT = {
  en: {
    squat_front: ['Squat · front view', 'Checks depth and inward knee movement.', 'front camera'],
    sit_to_stand_front: ['Sit to stand · front view', 'Checks how far the hips rise.', 'front camera'],
    bridge_side: ['Glute bridge · side view', 'Checks hip-extension range.', 'side camera'],
    squat_side: ['Squat · side view', 'Checks knee-bend range.', 'side camera']
  },
  zh: {
    squat_front: ['深蹲 · 正面', '檢查深度與膝蓋是否內夾。', '正面攝影'],
    sit_to_stand_front: ['坐姿站起 · 正面', '檢查髖部上升幅度。', '正面攝影'],
    bridge_side: ['臀橋 · 側面', '檢查髖部伸展幅度。', '側面攝影'],
    squat_side: ['深蹲 · 側面', '檢查膝蓋彎曲幅度。', '側面攝影']
  }
};

const form = document.querySelector('#analysis-form');
const workspace = document.querySelector('#workspace');
const progressPanel = document.querySelector('#progress-panel');
const resultsPanel = document.querySelector('#results');
const progressTitle = document.querySelector('#progress-title');
const formMessage = document.querySelector('#form-message');
const analyzeButton = document.querySelector('#analyze-button');
const referenceMode = document.querySelector('#reference-mode');
const referenceInput = document.querySelector('#reference-video');
const userInput = document.querySelector('#user-video');
let referenceObjectUrl = null;
let userObjectUrl = null;
let latestResult = null;
let currentLanguage = localStorage.getItem('rehab-language') === 'zh' ? 'zh' : 'en';

function t(key) { return TEXT[currentLanguage][key] || TEXT.en[key] || key; }
function selectedExercise() { return document.querySelector('input[name="exercise"]:checked').value; }

function applyLanguage(language) {
  currentLanguage = language === 'zh' ? 'zh' : 'en';
  localStorage.setItem('rehab-language', currentLanguage);
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
  liveCameraSelect.querySelectorAll('[data-camera-number]').forEach(option => {
    option.textContent = `${t('liveCameraName')} ${option.dataset.cameraNumber}`;
  });
  document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === currentLanguage)));
  document.querySelectorAll('[data-exercise-key]').forEach(card => {
    const copy = EXERCISE_TEXT[currentLanguage][card.dataset.exerciseKey];
    card.querySelector('[data-exercise-name]').textContent = copy[0];
    card.querySelector('[data-exercise-description]').textContent = copy[1];
    card.querySelector('[data-view-tag]').textContent = copy[2];
  });
  updateExercise();
  if (latestResult) showResults(latestResult, false);
}

function setVideoPreview(input, video, placeholder, nameLabel, type) {
  const file = input.files[0];
  if (!file) return;
  if (!file.type.startsWith('video/') && !/\.(mp4|mov|m4v|webm)$/i.test(file.name)) {
    formMessage.textContent = t('chooseVideoFile'); input.value = ''; return;
  }
  if (type === 'reference' && referenceObjectUrl) URL.revokeObjectURL(referenceObjectUrl);
  if (type === 'user' && userObjectUrl) URL.revokeObjectURL(userObjectUrl);
  const url = URL.createObjectURL(file);
  if (type === 'reference') referenceObjectUrl = url; else userObjectUrl = url;
  video.removeAttribute('poster'); video.src = url; video.style.display = 'block'; placeholder.style.display = 'none';
  nameLabel.textContent = `${file.name} · ${formatSize(file.size)}`; formMessage.textContent = '';
}

function formatSize(bytes) { return bytes >= 1073741824 ? `${(bytes / 1073741824).toFixed(1)} GB` : `${Math.max(1, Math.round(bytes / 1048576))} MB`; }
function exerciseCopy(key = selectedExercise()) { return EXERCISE_TEXT[currentLanguage][key]; }
function referenceHelp() {
  const copy = exerciseCopy();
  return currentLanguage === 'zh' ? `請使用「${copy[0]}」相同角度的影片。` : `Use the same angle as ${copy[0].toLowerCase()}.`;
}

function updateExercise() {
  const config = window.EXERCISES[selectedExercise()];
  document.querySelectorAll('.exercise-card').forEach(card => card.classList.toggle('selected', card.querySelector('input').checked));
  document.querySelector('[data-mode="builtin"]').disabled = !config.has_reference;
  document.querySelector('#reference-help').textContent = referenceHelp();
  const keepUpload = referenceMode.value === 'upload' && referenceInput.files[0];
  setReferenceMode(config.has_reference && !keepUpload ? 'builtin' : 'upload');
}

function setReferenceMode(mode) {
  const key = selectedExercise();
  const config = window.EXERCISES[key];
  if (mode === 'builtin' && !config.has_reference) return;
  referenceMode.value = mode;
  document.querySelectorAll('.mode-button').forEach(button => button.classList.toggle('active', button.dataset.mode === mode));
  document.querySelector('#reference-file-button').classList.toggle('hidden', mode !== 'upload');
  const video = document.querySelector('#reference-preview');
  const placeholder = document.querySelector('#reference-placeholder');
  const name = document.querySelector('#reference-name');
  if (mode === 'builtin') {
    referenceInput.value = '';
    if (referenceObjectUrl) URL.revokeObjectURL(referenceObjectUrl);
    referenceObjectUrl = null;
    const src = `/api/reference/${key}`;
    if (video.getAttribute('src') !== src) { video.poster = `/api/reference-poster/${key}`; video.src = src; }
    video.style.display = 'block'; placeholder.style.display = 'none';
    name.textContent = `${t('projectExample')} · ${exerciseCopy(key)[0]}`;
  } else if (!referenceInput.files[0]) {
    video.removeAttribute('src'); video.removeAttribute('poster'); video.load(); video.style.display = 'none'; placeholder.style.display = 'flex';
    placeholder.querySelector('strong').textContent = t('chooseExpertVideo');
    document.querySelector('#reference-help').textContent = referenceHelp();
    name.textContent = config.has_reference ? t('noReference') : t('uploadReferenceNeeded');
  }
}

document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.language)));
document.querySelectorAll('input[name="exercise"]').forEach(input => input.addEventListener('change', updateExercise));
document.querySelectorAll('.mode-button').forEach(button => button.addEventListener('click', () => setReferenceMode(button.dataset.mode)));
referenceInput.addEventListener('change', () => setVideoPreview(referenceInput, document.querySelector('#reference-preview'), document.querySelector('#reference-placeholder'), document.querySelector('#reference-name'), 'reference'));
userInput.addEventListener('change', () => setVideoPreview(userInput, document.querySelector('#user-preview'), document.querySelector('#user-placeholder'), document.querySelector('#user-name'), 'user'));

const dropZone = document.querySelector('#user-drop-zone');
['dragenter', 'dragover'].forEach(event => dropZone.addEventListener(event, e => { e.preventDefault(); dropZone.classList.add('dragging'); }));
dropZone.addEventListener('dragleave', e => { if (!dropZone.contains(e.relatedTarget)) dropZone.classList.remove('dragging'); });
dropZone.addEventListener('drop', event => {
  event.preventDefault(); dropZone.classList.remove('dragging');
  if (event.dataTransfer.files.length) { const transfer = new DataTransfer(); transfer.items.add(event.dataTransfer.files[0]); userInput.files = transfer.files; userInput.dispatchEvent(new Event('change')); }
});

function friendlyStatus(value) {
  const keys = { ok: 'statusOk', inconsistent_range: 'statusShallow', insufficient_range: 'statusSmall', knee_valgus_likely: 'statusKneeLikely', knee_valgus_possible: 'statusKneePossible', cannot_assess: 'statusCannot', not_applicable: 'statusNotChecked', not_checked: 'statusNotChecked' };
  return keys[value] ? t(keys[value]) : value.replaceAll('_', ' ');
}
function statusClass(value) { if (value === 'ok') return 'status-good'; if (['cannot_assess','not_applicable','not_checked'].includes(value)) return 'status-muted'; return 'status-warn'; }
function localizedRating(value) {
  if (currentLanguage !== 'zh') return value;
  return ({ 'Very close to the standard movement': '與標準動作非常接近', 'Generally close to the standard movement': '大致接近標準動作', 'Noticeable movement differences': '有明顯動作差異', 'Large movement differences': '動作差異較大' })[value] || t('patternComparison');
}

function showResults(result, shouldScroll = true) {
  latestResult = result; stopElapsed();
  const score = Number(result.score);
  document.querySelector('#score-value').textContent = result.score == null || Number.isNaN(score) ? '—' : score.toFixed(1);
  document.querySelector('#score-rating').textContent = localizedRating(result.rating) || t('noScore');
  const lstmScore = Number(result.lstm_score);
  document.querySelector('#lstm-score-value').textContent = result.lstm_score == null || Number.isNaN(lstmScore) ? '—' : lstmScore.toFixed(1);
  const range = document.querySelector('#range-status'); range.textContent = friendlyStatus(result.range_status); range.className = `status-value ${statusClass(result.range_status)}`;
  document.querySelector('#range-detail').textContent = result.range_percent == null ? t('comparedReference') : t('medianReference').replace('{value}', result.range_percent);
  const knee = document.querySelector('#knee-status'); knee.textContent = friendlyStatus(result.knee_status); knee.className = `status-value ${statusClass(result.knee_status)}`;
  const findings = [...(result.findings || [])];
  if (result.range_reasons?.length) findings.push(...result.range_reasons);
  if (result.knee_reasons?.length) findings.push(...result.knee_reasons);
  if (!findings.length) findings.push(t('noFocusedErrors'));
  const list = document.querySelector('#findings-list'); list.innerHTML = '';
  [...new Set(findings)].slice(0, 8).forEach(text => { const item = document.createElement('li'); item.textContent = text; list.appendChild(item); });
  const resultVideo = document.querySelector('#result-video'); const hasVideo = Boolean(result.video_url);
  if (hasVideo) resultVideo.src = result.video_url; else resultVideo.removeAttribute('src');
  resultVideo.classList.toggle('hidden', !hasVideo); document.querySelector('#video-fallback').classList.toggle('hidden', !hasVideo); document.querySelector('#video-missing').classList.toggle('hidden', hasVideo); document.querySelector('#video-download').href = result.video_url || '#';
  setLink('#graph-link', result.graph_url); setLink('#report-link', result.report_url); setLink('#json-link', result.json_url);
  progressPanel.classList.add('hidden'); resultsPanel.classList.remove('hidden');
  if (shouldScroll) resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function setLink(selector, url) { const link = document.querySelector(selector); link.classList.toggle('hidden', !url); if (url) link.href = url; }

let elapsedTimer = null;
function startElapsed() { const started = Date.now(); const label = document.querySelector('#progress-elapsed'); const tick = () => { const seconds = Math.floor((Date.now() - started) / 1000); label.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} ${t('elapsed')}`; }; stopElapsed(); tick(); elapsedTimer = window.setInterval(tick, 1000); }
function stopElapsed() { if (elapsedTimer) window.clearInterval(elapsedTimer); elapsedTimer = null; }
function showFormError(message) { stopElapsed(); progressPanel.classList.add('hidden'); workspace.classList.remove('hidden'); formMessage.textContent = localizedError(message); analyzeButton.disabled = false; workspace.scrollIntoView({ behavior: 'smooth' }); }
function localizedError(message) { if (currentLanguage !== 'zh') return message; if (/reference/i.test(message)) return t('chooseReferenceFirst'); if (/video|file/i.test(message)) return t('chooseOwnVideo'); return t('analysisFailed'); }
function localizedStage(stage) {
  const stages = { 'Reading the videos and finding body joints…': 'stageReading', 'YOLO Pose is placing the skeleton on each video…': 'stagePose', 'Using saved skeleton data and comparing movement…': 'stageCached', 'Preparing your results…': 'stageResults', 'Making the review video ready for your browser…': 'stageBrowser', 'Analysis complete': 'stageComplete' };
  return stages[stage] ? t(stages[stage]) : (currentLanguage === 'zh' ? t('analyzingMovement') : stage);
}

async function pollJob(jobId, failures = 0) {
  let job;
  try {
    const response = await fetch(`/api/jobs/${jobId}`, { cache: 'no-store' });
    if (response.status === 404) return showFormError(t('lostJob'));
    if (!response.ok) throw new Error(`Status ${response.status}`);
    job = await response.json();
  } catch (error) {
    if (failures < 5) return window.setTimeout(() => pollJob(jobId, failures + 1), 3000);
    return showFormError(t('serverUnavailable'));
  }
  progressTitle.textContent = localizedStage(job.stage || t('analyzingMovement'));
  if (job.status === 'complete') return showResults(job.result);
  if (job.status === 'failed') return showFormError(job.error || t('analysisFailed'));
  window.setTimeout(() => pollJob(jobId), 1800);
}

form.addEventListener('submit', async event => {
  event.preventDefault(); formMessage.textContent = '';
  if (!userInput.files[0]) { formMessage.textContent = t('chooseOwnVideo'); return; }
  if (referenceMode.value === 'upload' && !referenceInput.files[0]) { formMessage.textContent = t('chooseReferenceFirst'); return; }
  analyzeButton.disabled = true; formMessage.textContent = t('uploading');
  const data = new FormData(form);
  try {
    const response = await fetch('/api/analyze', { method: 'POST', body: data });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || t('couldNotStart'));
    formMessage.textContent = ''; workspace.classList.add('hidden'); resultsPanel.classList.add('hidden'); progressTitle.textContent = t('readingVideos'); progressPanel.classList.remove('hidden'); progressPanel.scrollIntoView({ behavior: 'smooth' }); startElapsed(); pollJob(payload.job_id);
  } catch (error) { formMessage.textContent = localizedError(error.message); analyzeButton.disabled = false; }
});

document.querySelector('#new-analysis').addEventListener('click', () => { resultsPanel.classList.add('hidden'); document.querySelector('#result-video').pause(); workspace.classList.remove('hidden'); analyzeButton.disabled = false; formMessage.textContent = ''; workspace.scrollIntoView({ behavior: 'smooth' }); });

const liveToggle = document.querySelector('#live-toggle');
const liveCameraSelect = document.querySelector('#live-camera-select');
const liveCameraHint = document.querySelector('#live-camera-hint');
const liveHideBackground = document.querySelector('#live-hide-background');
const mediaDevices = navigator.mediaDevices;
const liveVideo = document.querySelector('#live-video');
const livePlaceholder = document.querySelector('#live-placeholder');
const liveStatus = document.querySelector('#live-status');
const liveCanvas = document.querySelector('#live-joints');
const liveContext = liveCanvas.getContext('2d');
const captureCanvas = document.createElement('canvas');
const captureContext = captureCanvas.getContext('2d');
const liveFrameIntervalMs = 50;
const skeleton = [
  [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], // Shoulders and arms
  [5, 11], [6, 12], [11, 12], // Torso
  [11, 13], [13, 15], [12, 14], [14, 16], // Hips to ankles
];
let cameraSession = null;
let cameraListRequest = 0;

function setLiveText(element, key) {
  if (element.dataset.i18n === key) return;
  element.dataset.i18n = key;
  element.textContent = t(key);
}

async function refreshCameraChoices() {
  if (!mediaDevices?.enumerateDevices) return;
  const requestId = ++cameraListRequest;
  let devices;
  try {
    devices = await mediaDevices.enumerateDevices();
  } catch {
    return;
  }
  if (requestId !== cameraListRequest) return;

  const cameras = devices.filter(device =>
    device.kind === 'videoinput' && device.deviceId && device.deviceId !== 'default'
  );
  const selected = liveCameraSelect.value;
  const defaultOption = liveCameraSelect.options[0];
  const options = cameras.map((camera, index) => {
    const option = new Option(camera.label || `${t('liveCameraName')} ${index + 1}`, camera.deviceId);
    if (!camera.label) option.dataset.cameraNumber = String(index + 1);
    return option;
  });
  liveCameraSelect.replaceChildren(defaultOption, ...options);
  liveCameraSelect.value = options.some(option => option.value === selected) ? selected : '';
  liveCameraHint.classList.toggle('hidden', cameras.some(camera => camera.label));
}

function drawLiveJoints(joints, cutout = null) {
  const { width, height } = liveCanvas;
  liveContext.clearRect(0, 0, width, height);
  if (cutout) liveContext.drawImage(cutout, 0, 0, width, height);
  liveContext.strokeStyle = '#63ed9d';
  liveContext.lineWidth = Math.max(2, width / 160);
  liveContext.lineCap = 'round';
  liveContext.beginPath();
  for (const [from, to] of skeleton) {
    if (!joints[from] || !joints[to]) continue;
    liveContext.moveTo(joints[from][0] * width, joints[from][1] * height);
    liveContext.lineTo(joints[to][0] * width, joints[to][1] * height);
  }
  liveContext.stroke();
  liveContext.fillStyle = '#c5ffdc';
  for (const [x, y] of joints.filter(Boolean)) {
    liveContext.beginPath();
    liveContext.arc(x * width, y * height, Math.max(3, width / 120), 0, 2 * Math.PI);
    liveContext.fill();
  }
}

function stopLiveCamera(status = 'liveOff') {
  cameraSession?.abort();
  cameraSession = null;
  liveVideo.srcObject?.getTracks().forEach(track => track.stop());
  liveVideo.srcObject = null;
  liveCameraSelect.disabled = false;
  liveVideo.classList.add('hidden');
  liveCanvas.classList.add('hidden');
  livePlaceholder.classList.remove('hidden');
  drawLiveJoints([]);
  setLiveText(liveToggle, 'liveStart');
  setLiveText(liveStatus, status);
}

async function trackLiveCamera(session) {
  // Let each prediction finish before sampling again so frames cannot queue.
  let lastVideoTime = -1;
  while (!session.signal.aborted) {
    const started = performance.now();
    const hideBackground = liveHideBackground.checked;
    const width = liveVideo.videoWidth;
    const height = liveVideo.videoHeight;
    if (liveVideo.readyState >= 2 && width && height && liveVideo.currentTime !== lastVideoTime) {
      lastVideoTime = liveVideo.currentTime;
      const scale = Math.min(1, 512 / Math.max(width, height));
      const frameWidth = Math.round(width * scale);
      const frameHeight = Math.round(height * scale);
      if (captureCanvas.width !== frameWidth || captureCanvas.height !== frameHeight) {
        captureCanvas.width = liveCanvas.width = frameWidth;
        captureCanvas.height = liveCanvas.height = frameHeight;
      }
      captureContext.drawImage(liveVideo, 0, 0, frameWidth, frameHeight);
      const frame = await new Promise(resolve => captureCanvas.toBlob(resolve, 'image/jpeg', 0.8));
      if (session.signal.aborted) return;
      if (!frame) throw new Error('Could not capture the camera frame.');
      const endpoint = hideBackground ? '/api/live-pose?background=hide' : '/api/live-pose';
      const response = await fetch(endpoint, {
        method: 'POST', body: frame, signal: session.signal,
      });
      if (session.signal.aborted) return;
      if (hideBackground !== liveHideBackground.checked) continue;
      if (response.status === 429) {
        drawLiveJoints([]);
      } else {
        const result = await response.json();
        if (session.signal.aborted) return;
        if (hideBackground !== liveHideBackground.checked) continue;
        if (!response.ok) {
          const messages = { weights_missing: 'liveWeightsMissing', segmentation_missing: 'liveMaskMissing' };
          stopLiveCamera(messages[result.error] || 'livePoseError');
          return;
        }
        let cutout = null;
        if (hideBackground && result.cutout) {
          cutout = new Image();
          cutout.src = `data:image/jpeg;base64,${result.cutout}`;
          await cutout.decode();
        }
        if (session.signal.aborted) return;
        if (hideBackground !== liveHideBackground.checked) continue;
        drawLiveJoints(result.joints, cutout);
        let status = result.joints.some(Boolean) ? 'liveTracking' : 'liveSearching';
        if (hideBackground && !cutout) status = 'liveMaskSearching';
        setLiveText(liveStatus, status);
      }
    }
    const remaining = liveFrameIntervalMs - (performance.now() - started);
    if (remaining > 0) await new Promise(resolve => window.setTimeout(resolve, remaining));
  }
}

async function startLiveCamera() {
  if (!mediaDevices?.getUserMedia) {
    setLiveText(liveStatus, 'liveUnavailable');
    return;
  }
  const session = new AbortController();
  const selectedCamera = liveCameraSelect.value;
  cameraSession = session;
  liveCameraSelect.disabled = true;
  setLiveText(liveToggle, 'liveStop');
  setLiveText(liveStatus, 'liveOpening');
  try {
    const stream = await mediaDevices.getUserMedia({
      audio: false,
      video: {
        ...(selectedCamera ? { deviceId: { exact: selectedCamera } } : { facingMode: 'user' }),
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });
    if (session.signal.aborted) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    liveVideo.srcObject = stream;
    stream.getVideoTracks().forEach(track => {
      track.addEventListener('ended', () => {
        stopLiveCamera('liveCameraEnded');
        refreshCameraChoices();
      }, { once: true, signal: session.signal });
    });
    await liveVideo.play();
  } catch (error) {
    if (!session.signal.aborted) {
      if (error.name === 'NotAllowedError') {
        stopLiveCamera('liveDenied');
      } else if (selectedCamera && ['NotFoundError', 'OverconstrainedError'].includes(error.name)) {
        stopLiveCamera('liveCameraMissing');
        refreshCameraChoices();
      } else {
        stopLiveCamera('liveCameraError');
      }
    }
    return;
  }
  if (session.signal.aborted) return;
  liveCameraSelect.disabled = false;
  refreshCameraChoices();
  liveVideo.classList.toggle('live-video-masked', liveHideBackground.checked);
  liveVideo.classList.remove('hidden');
  liveCanvas.classList.remove('hidden');
  livePlaceholder.classList.add('hidden');
  setLiveText(liveStatus, 'liveLoading');
  try {
    await trackLiveCamera(session);
  } catch {
    if (!session.signal.aborted) stopLiveCamera('livePoseError');
  }
}

liveToggle.addEventListener('click', () => {
  if (cameraSession) stopLiveCamera();
  else startLiveCamera();
});
liveCameraSelect.addEventListener('change', () => {
  if (!cameraSession) return;
  stopLiveCamera();
  startLiveCamera();
});
liveHideBackground.addEventListener('change', () => {
  liveVideo.classList.toggle('live-video-masked', liveHideBackground.checked);
  drawLiveJoints([]);
  if (liveVideo.srcObject && liveHideBackground.checked) setLiveText(liveStatus, 'liveMaskLoading');
});
mediaDevices?.addEventListener('devicechange', refreshCameraChoices);
window.addEventListener('pagehide', () => {
  if (cameraSession) stopLiveCamera();
});

applyLanguage(currentLanguage);
refreshCameraChoices();
