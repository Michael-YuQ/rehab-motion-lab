(() => {
  'use strict';
  const { $, $$, esc, icon, read, store, localize, makeLightbox } = window.RehabUI;
  const data = window.REHAB_LAB_DATA;
  // Accepts a direct MP4, YouTube or Vimeo URL. Keep empty for a chapter preview.
  const VIDEO_EMBED_URL = './shared/brand/rehab-pitch-film.mp4';
  // Chapter starts in seconds drive the preview, chapter buttons and embedded playback.
  const CHAPTERS = [
    {
      start: 0, title: ['The home rehab gap', '居家康复痛点'],
      detail: ['Between clinic visits, patients train blind. Opening hook narrated by Lucy with real injury context.', '两次复诊之间，患者往往在盲练。由 Lucy 实录开场痛点并结合真实损伤数据展开。'],
      slides: [
        ['film-cover.jpg', 'Rehab Motion Lab · AI Home Rehab Coach', 'Rehab Motion Lab · AI 居家康复教练'],
        ['why-us-rehab.jpg', 'It’s easy to miss a shallow rep.', '自己练，很难发现下蹲偏浅。'],
        ['app-live-screenshot.jpg', 'Daily goals help keep you on track.', '每天一个目标，让训练更容易坚持。'],
      ],
    },
    {
      start: 12, title: ['AI tracking & 3D kit', 'AI 追踪与便携套装'],
      detail: ['Alicia explains markerless pose capture and Scott walks through rep-level error checks, the optional wide-angle bundle, and the therapist weekly summary.', 'Alicia 讲解无标记姿态追踪原理，Scott 介绍逐次偏差检测、可选广角镜头配件与复诊周报闭环。'],
      slides: [
        ['why-us-rehab.jpg', 'Start with the camera you have.', '用手边的摄像头就能开始。'],
        ['hardware-kit-angle.jpg', 'A wider view in a small space.', '小空间，也能有宽视野。'],
        ['hardware-kit-top.jpg', 'One case for the camera and adapter.', '镜头和转接头，一盒收好。'],
      ],
    },
    {
      start: 107, title: ['Validation & safety', '实测数据与安全边界'],
      detail: ['Ethan shares Siamese TCN (97.6%) vs. Bi-LSTM (94.7%), 7.17° DTW alignment and our one-tap Pain / Stop guardrail.', 'Ethan 出镜介绍孪生 TCN（97.6%）对比 Bi-LSTM（94.7%）、7.17° DTW 对齐与疼痛一键停练红线。'],
      slides: [
        ['film-cover.jpg', 'Choose a movement and set the pace.', '选好动作，调到合适的节奏。'],
        ['hero-comparison.jpg', 'Track 10 joint angles on your device.', '在本机追踪 10 处关节角度。'],
        ['why-us-rehab.jpg', 'See how your range changes with each rep.', '逐次对比，看看动作幅度有何不同。'],
      ],
    },
    {
      start: 146, title: ['B2B2C & $50K seed', '商业闭环与团队路演'],
      detail: ['Lucy covers reusable clinic/team seats ($19.90/mo & $59.90 kit), Zi Chi presents moat and $50K seed ask, closing with the team.', 'Lucy 阐述机构席位复用与三档定价（$19.90/月、$59.90 可选套件），Zi Chi 出镜讲解壁垒与 5 万美元种子轮规划，五人团队收尾。'],
      slides: [
        ['film-cover.jpg', 'Feel pain? Stop with one tap.', '感到疼痛，一键停练。'],
        ['why-us-rehab.jpg', 'Your camera feed stays on your device.', '摄像头画面留在本机。'],
        ['training-day.jpg', 'Share a 30-second weekly report.', '分享治疗师 30 秒看完的周报。'],
      ],
    },
  ];
  const strings = {
    en: {
      nav: 'Primary navigation', lang: 'Switch to Chinese', menu: 'Navigation menu',
      glance: 'At a glance', workflow: 'From clinic to home and back',
      hero: 'Illustration of a reference and recorded knee extension, with a joint angle chart',
      filmCover: 'Video cover: Rehab Motion Lab in two minutes',
      story: 'An athlete performing a glute bridge with a phone camera at home',
      views: 'Camera kit views', angle: 'Open PETG case with a USB webcam and adapter, angled view',
      top: 'The two storage bays and the wide-angle camera seen from above',
      zoom: 'Enlarge benchmark chart', bench: 'Siamese TCN and bidirectional LSTM pair classification and latency',
      chapters: 'Film chapters', team: 'Team members planning the prototype together at a whiteboard',
      benchmark: ['Model', 'Accuracy', 'AUC', 'Parameters', 'ms / pair'],
      matrix: ['Service', 'Cost structure', 'Feedback', 'Equipment'],
      link: 'View publication', industry: 'White paper coverage', population: 'Population release', film: 'Innovation pitch film',
      home: 'Home', clinic: 'Clinics', units: { '/ mo': '/ mo', '/ yr': '/ yr', Kit: 'Kit' },
      galleryControls: 'Highlight controls', galleryPages: 'Highlight pages',
      galleryPlay: 'Play automatic highlights', galleryPause: 'Pause automatic highlights',
      previous: 'Previous highlight', next: 'Next highlight',
      launch: 'Launch Web App', recommended: 'Recommended', preview: 'Preview', scrub: 'Preview position',
      filmPlay: 'Play', filmPause: 'Pause', page: 'Highlight',
    },
    zh: {
      nav: '主要导航', lang: '切换至英文', menu: '导航菜单', hero: '伸膝动作参考示范与训练画面对比，含关节角度曲线示意',
      filmCover: '影片封面：Rehab Motion Lab 康莱德路演与实机演示',
      glance: '产品速览', workflow: '从诊所到居家再到复诊的三步流程',
      story: '运动者在家中使用手机摄像头进行臀桥训练', views: '套装实拍角度', angle: '斜视图，打开的 PETG 收纳盒内放有摄像头和转接头',
      top: '俯视图，展示双隔间收纳结构与广角摄像头', zoom: '放大基准测试图表', bench: '孪生 TCN 与双向 LSTM 的分类准确率与推理耗时',
      chapters: '影片章节', team: '团队成员在白板前讨论原型设计', benchmark: ['模型', '准确率', 'AUC', '参数量', '毫秒 / 对'],
      matrix: ['服务类型', '费用方式', '训练反馈', '所需设备'], link: '查看文献', film: '康莱德路演影片',
      industry: '白皮书报道', population: '人口公报',
      home: '家庭', clinic: '诊所', units: { '/ mo': '/ 月', '/ yr': '/ 年', Kit: '套装' },
      galleryControls: '亮点轮播控制', galleryPages: '亮点页面',
      galleryPlay: '自动播放亮点', galleryPause: '暂停自动播放',
      previous: '上一个亮点', next: '下一个亮点',
      launch: '打开网页应用', recommended: '推荐方案', preview: '图文预览', scrub: '预览进度',
      filmPlay: '播放', filmPause: '暂停', page: '亮点',
    },
  };
  const copy = $$('[data-zh]').map(el => [el, el.textContent]);
  const lightbox = makeLightbox('lightbox');
  let lang = read('rehab_lang') === 'zh' ? 'zh' : 'en';
  let view = 'angle';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const report = window.createMotionReport({
    host: $('#dash'), getLang: () => lang, openImage: lightbox,
    onLoaded(meta, result) {
      $('#open-review').href = `./app/?case=${meta.id}#review`;
      $('#open-live').href = `./app/?exercise=${meta.exerciseId}#live`;
      $('#case-finding').textContent = caseFinding(meta, result);
    },
  });

  function caseFinding(meta, result) {
    const zh = lang === 'zh';
    if (meta.id === 'squat_error') {
      const { insufficient_range, knee_valgus } = result.error_detection || {};
      const [first, second] = insufficient_range?.percent_of_reference_per_rep || [];
      const drift = leg => knee_valgus?.events.find(e => e.rep === 3 && e.leg === leg)?.extra_vs_reference_leg_lengths;
      const left = drift('left'), right = drift('right');
      if (![first, second, left, right].every(Number.isFinite)) return meta.subtitle[lang];
      return zh
        ? `第 1、2 次下蹲偏浅，仅达到参考深度的 ${first}% 和 ${second}%。第 3 次出现膝内扣，较参考动作多出的偏移量按腿长计算，左膝 +${Math.round(left * 100)}%，右膝 +${Math.round(right * 100)}%。`
        : `Squats 1 and 2 were shallow at ${first}% and ${second}% of reference depth. On rep 3, both knees drifted inward relative to the reference by +${Math.round(left * 100)}% (left) and +${Math.round(right * 100)}% (right) of leg length.`;
    }
    if (meta.id === 'glute_bridge') {
      return zh
        ? `DTW 将 ${result.user_duration_sec} 秒的臀桥与 ${result.standard_duration_sec} 秒的示范对齐，加权平均角度误差为 ${result.weighted_mean_angle_error_deg}°。`
        : `DTW aligned a ${result.user_duration_sec}-second bridge with a ${result.standard_duration_sec}-second reference. The weighted mean angle error was ${result.weighted_mean_angle_error_deg}°.`;
    }
    return zh ? '4 次深蹲均达到参考深度，左右膝未检出内扣。' : 'All four squats met the depth target. Neither knee triggered an inward drift alert.';
  }

  function photo() {
    const image = $('#kit-photo');
    const src = `./shared/brand/hardware-kit-${view}.jpg`;
    if (image.getAttribute('src') !== src) image.src = src;
    image.alt = strings[lang][view];
    image.classList.toggle('overhead', view === 'top');
    $$('[data-view]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.view === view));
  }

  function renderResearch(t) {
    const { benchmarks, references } = data;
    $('#stats-row').innerHTML = benchmarks.stats.map(stat =>
      `<div><strong>${stat.value}</strong><p>${esc(stat.label[lang])}</p></div>`).join('');
    $('#bench-note').textContent = benchmarks.note[lang];
    const [tcn] = benchmarks.models;
    $('#bench-accuracy').textContent = tcn.accuracy;
    $('#bench-latency').textContent = tcn.latency.split(' ')[0];
    $('#bench-models').innerHTML = `<table><thead><tr>${t.benchmark.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead>
      <tbody>${benchmarks.models.map(model => `<tr>
        <th scope="row">${model.name.split(' ')[0]}</th><td>${model.accuracy}</td>
        <td>${model.auc}</td><td>${model.params}</td><td>${model.latency.split(' ')[0]}</td></tr>`).join('')}</tbody></table>`;

    const openItems = new Set($$('#ref-list details[open]').map(el => el.dataset.ref));
    $('#ref-list').innerHTML = references.map((ref, i) => `
      <details data-ref="${i}" ${openItems.has(String(i)) ? 'open' : ''}>
        <summary><span class="index">0${i + 1}</span><span>${esc(lang === 'zh' && ref.citationZh ? ref.citationZh : ref.citation)}</span>${icon('add')}</summary>
        <div><p>${esc(ref.note[lang])}</p>
        ${ref.industryUrl ? `<a href="${esc(ref.industryUrl)}" rel="noopener noreferrer" target="_blank">${t.industry} ↗</a>` : ''}
        <a href="${esc(ref.url)}" rel="noopener noreferrer" target="_blank">${ref.industryUrl ? t.population : t.link} ↗</a>
        ${ref.doi ? `<a href="${esc(ref.doi)}" rel="noopener noreferrer" target="_blank">DOI ↗</a>` : ''}</div>
      </details>`).join('');
  }

  function renderBusiness(t) {
    const { pricing, competitors, strategy } = data.business;
    $('#strategy').textContent = strategy[lang];
    const home = pricing[0];
    const clinic = pricing.find(plan => plan.featured);
    const formatRate = rate => {
      const [amount, ...unit] = rate.split(' ');
      const label = unit.join(' ');
      return `${esc(amount)} <small>${esc(t.units[label] || label)}</small>`;
    };
    $('#hero-plans').innerHTML = `<span>${t.home} ${formatRate(home.price)}</span> · <span>${t.clinic} ${formatRate(clinic.price)}</span>`;
    $('#pricing-grid').innerHTML = pricing.map(plan => {
      const [rate, kit] = plan.price.split(' + ');
      return `<article class="plan ${plan.featured ? 'featured' : ''}">
        <div class="plan-title"><h3>${esc(plan.tier[lang])}</h3>
          ${plan.featured ? `<span>${t.recommended}</span>` : ''}</div>
        <div class="price">${formatRate(rate)}${kit ? ` <span>+ ${formatRate(kit)}</span>` : ''}
          ${plan.subtitle ? `<p>${esc(plan.subtitle[lang])}</p>` : ''}</div>
        <ul>${plan.features[lang].map(s => `<li>${icon('check')}${esc(s)}</li>`).join('')}</ul>
      </article>`;
    }).join('');
    $('#matrix-scroll').innerHTML = `<table class="matrix"><thead><tr>${t.matrix.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead>
      <tbody>${competitors.map(row => `<tr class="${row.highlight ? 'featured' : ''}">
      <th scope="row">${esc(row.type[lang])}</th>${['cost','feedback','hardware'].map((field,i) =>
        `<td data-field="${t.matrix[i + 1]}">${esc(row[field][lang])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('#team-grid').innerHTML = data.team.map(person => `<div class="team-member">
      <img class="team-avatar" src="${esc(person.avatar)}" width="56" height="56" loading="lazy" alt="${esc(person.name)}">
      <div><h3>${esc(person.name)}</h3><p>${esc(person.role[lang])}</p></div></div>`).join('');
  }

  // Keep horizontal motion local to the track, including when it leaves the viewport.
  function setupHighlights() {
    const track = $('#highlight-track');
    const cards = [...track.children];
    const pages = $('#highlight-pagination');
    const play = $('#highlight-play');
    let index = 0;
    let playing = !reduced.matches;
    let visible = false;
    let timer;
    let settling;
    pages.innerHTML = cards.map((_, i) =>
      `<button type="button" data-page="${i}"><span></span></button>`).join('');

    function update() {
      const t = strings[lang];
      play.setAttribute('aria-pressed', playing);
      play.setAttribute('aria-label', playing ? t.galleryPause : t.galleryPlay);
      [...pages.children].forEach((btn, i) => {
        btn.setAttribute('aria-current', i === index);
        btn.setAttribute('aria-label', t.page + ' ' + (i + 1));
      });
      // The progress bar itself keeps time. Pausing preserves its position.
      if (playing && visible && !document.hidden) timer.play();
      else timer.pause();
    }

    function select(next) {
      index = (next + cards.length) % cards.length;
      timer?.cancel();
      const fill = pages.children[index].firstChild;
      timer = fill.animate([{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], {duration: 6500, fill: 'both'});
      timer.onfinish = () => move(index + 1);
      update();
    }

    function move(next) {
      // An earlier scroll may still have a pending snap correction on rapid taps.
      clearTimeout(settling);
      select(next);
      track.scrollTo({
        left: cards[index].offsetLeft - cards[0].offsetLeft,
        behavior: reduced.matches ? 'instant' : 'smooth',
      });
    }

    function manual(next) {
      playing = false;
      move(next);
    }

    play.onclick = () => { playing = !playing; update(); };
    $('#highlight-prev').onclick = () => manual(index - 1);
    $('#highlight-next').onclick = () => manual(index + 1);
    pages.onclick = e => {
      const btn = e.target.closest('button');
      if (btn) manual(Number(btn.dataset.page));
    };
    track.onkeydown = e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Home' || e.key === 'End') manual(e.key === 'Home' ? 0 : cards.length - 1);
      else manual(index + (e.key === 'ArrowRight' ? 1 : -1));
    };
    const pause = () => { playing = false; update(); };
    track.addEventListener('pointerdown', pause);
    track.addEventListener('wheel', e => { if (e.deltaX) pause(); }, {passive: true});
    track.addEventListener('scroll', () => {
      clearTimeout(settling);
      settling = setTimeout(() => {
        const step = cards[1].offsetLeft - cards[0].offsetLeft;
        const nearest = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / step)));
        if (nearest !== index) select(nearest);
      }, 100);
    }, {passive: true});
    select(0);
    reduced.addEventListener('change', pause);
    document.addEventListener('visibilitychange', update);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.4;
      update();
    }, {threshold: 0.4}).observe(track);
    return update;
  }

  const updateHighlights = setupHighlights();
  const chapters = $('#cinema-chapters');
  const filmPlay = $('#film-play');
  const timeline = $('.film-timeline');
  const scrub = timeline.querySelector('input');
  const hasFilm = Boolean(VIDEO_EMBED_URL.trim());
  const duration = Number(scrub.max);
  const chapterAt = seconds => CHAPTERS.findLastIndex(ch => ch.start <= seconds);
  const formatTime = seconds => [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map(value => String(value).padStart(2, '0')).join(':');
  let chapter = 0;
  let position = 0;
  let playing = false;
  let previewTimer = null;

  chapters.innerHTML = CHAPTERS.map((ch, i) =>
    `<button type="button" data-chapter="${i}"><small>${formatTime(ch.start)}</small><span></span></button>`).join('');

  function renderChapters() {
    const t = strings[lang];
    const column = lang === 'zh' ? 1 : 0;
    $('#film-format').textContent = hasFilm ? t.film : t.preview;
    filmPlay.setAttribute('aria-label', (playing ? t.filmPause : t.filmPlay) + ' · ' + $('#film-format').textContent);
    filmPlay.setAttribute('aria-pressed', playing);
    CHAPTERS.forEach((ch, i) => {
      chapters.children[i].querySelector('span').textContent = ch.title[column];
      chapters.children[i].setAttribute('aria-pressed', i === chapter);
    });
    const current = CHAPTERS[chapter];
    const detail = $('#cinema-chapter-detail');
    if (detail.textContent !== current.detail[column]) detail.textContent = current.detail[column];
    if (timeline.hidden || hasFilm) return;
    const end = CHAPTERS[chapter + 1]?.start ?? duration;
    const progress = (position - current.start) / (end - current.start);
    const last = current.slides.length - 1;
    const [source, en, zh] = current.slides[Math.min(last, Math.floor(progress * current.slides.length))];
    const img = $('#film-image');
    const path = './shared/brand/' + source;
    if (img.getAttribute('src') !== path) img.src = path;
    img.classList.toggle('overhead', source === 'hardware-kit-top.jpg');
    $('.film-copy span').textContent = current.title[column];
    $('.film-copy strong').textContent = column ? zh : en;
  }

  function seek(seconds) {
    position = Math.min(duration, Math.max(0, seconds));
    chapter = chapterAt(position);
    if (hasFilm) {
      embedVideo(position);
      renderChapters();
      return;
    }
    timeline.hidden = $('.film-copy').hidden = false;
    renderChapters();
    updateTime();
  }

  function updateTime() {
    $('#film-time').textContent = formatTime(position);
    scrub.value = Math.floor(position);
    scrub.setAttribute('aria-valuetext', $('#film-time').textContent);
  }

  function playPreview(next) {
    clearInterval(previewTimer);
    playing = next;
    if (playing) {
      seek(position === duration ? 0 : position);
      let last = performance.now();
      previewTimer = setInterval(() => {
        const now = performance.now();
        const seconds = position + (now - last) / 1000;
        last = now;
        if (seconds >= duration) {
          seek(duration);
          playPreview(false);
        } else if (Math.floor(seconds) !== Math.floor(position)) seek(seconds);
        else position = seconds;
      }, 250);
    }
    renderChapters();
  }
  filmPlay.onclick = () => hasFilm ? seek(position) : playPreview(!playing);
  scrub.oninput = () => seek(Number(scrub.value));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) playPreview(false);
  });
  chapters.onclick = e => {
    const btn = e.target.closest('button');
    if (btn) seek(CHAPTERS[btn.dataset.chapter].start);
  };

  function embedVideo(seconds = 0) {
    const url = VIDEO_EMBED_URL.trim();
    if (!url) return;
    const host = $('#cinema-embed');
    const yt = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?.*?v=|shorts\/))([\w-]+)/i);
    const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    $('#cinema-placeholder').hidden = true;
    host.hidden = false;
    if (yt || vimeo) {
      const frame = document.createElement('iframe');
      frame.src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&start=${seconds}`
        : `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1#t=${seconds}s`;
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      frame.title = strings[lang].film;
      host.replaceChildren(frame);
    } else {
      let video = host.querySelector('video');
      if (!video) {
        video = document.createElement('video');
        video.controls = video.playsInline = true;
        video.preload = 'metadata';
        video.poster = './shared/brand/film-cover.jpg';
        video.src = url;
        video.ontimeupdate = () => {
          const next = chapterAt(video.currentTime);
          if (next !== chapter) { chapter = next; renderChapters(); }
        };
        host.replaceChildren(video);
      }
      if (seconds || video.currentTime) video.currentTime = seconds;
      video.play().catch(() => { /* Native controls remain available. */ });
    }
  }

  function render() {
    const t = strings[lang];
    localize(lang, t);
    updateHighlights();
    copy.forEach(([el, en]) => el.textContent = lang === 'zh' ? el.dataset.zh : en);
    document.title = 'Rehab Motion Lab · ' + (lang === 'zh' ? 'AI 居家康复教练' : 'AI Home Rehab Coach');
    const safety = data.safety[lang];
    $('#footer-safety').textContent = '2. ' + safety.summary + ' ' + safety.stopRule;
    photo();
    renderResearch(t);
    renderBusiness(t);
    renderChapters();
    if ($('#cinema-embed iframe')) $('#cinema-embed iframe').title = t.film;
    report.show();
  }

  const header = $('#site-header');
  const menu = $('.menu-btn');
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', open);
    menu.innerHTML = icon(open ? 'close' : 'menu');
    header.classList.toggle('menu-open', open);
  }
  menu.onclick = () => toggleMenu(!header.classList.contains('menu-open'));
  document.addEventListener('click', e => {
    // The button swaps its SVG before this click bubbles to the document.
    if (header.classList.contains('menu-open') && !e.composedPath().includes(menu)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) { toggleMenu(false); menu.focus(); }
  });
  $('#lang-toggle').onclick = () => {
    const section = $$('main section').find(el => el.getBoundingClientRect().bottom > 55);
    const offset = section?.getBoundingClientRect().top;
    lang = lang === 'zh' ? 'en' : 'zh';
    store('rehab_lang', lang);
    render();
    if (section && offset < 52) {
      requestAnimationFrame(() => window.scrollBy({top: section.getBoundingClientRect().top - offset, behavior: 'instant'}));
    }
  };
  $$('[data-view]').forEach(btn => btn.onclick = () => { view = btn.dataset.view; photo(); });
  $('.bench-chart').onclick = () => lightbox($('.bench-chart img'), $('.benchmark h3').textContent);
  render();
})();
