(() => {
  'use strict';
  const { $, $$, esc, icon, read, store, localize, makeLightbox } = window.RehabUI;
  const data = window.REHAB_LAB_DATA;
  // Accepts a direct MP4, YouTube or Vimeo URL. Keep empty for a chapter preview.
  const VIDEO_EMBED_URL = '';
  // Three ten-second stills per chapter when a finished film isn't configured.
  const CHAPTERS = [
    {
      time: '00:00', title: ['Between visits', '两次复诊之间'],
      detail: ['What can a therapist see about the sessions you do at home?', '离开诊室后，怎样让治疗师了解在家的训练情况？'],
      slides: [
        ['film-cover.jpg', 'Rehab Motion Lab', 'Rehab Motion Lab'],
        ['why-us-rehab.jpg', 'Did the last rep feel different?', '最后一次，感觉有变化吗？'],
        ['training-day.jpg', 'Bring the details to your next visit.', '下次复诊，带上每次练习的细节。'],
      ],
    },
    {
      time: '00:30', title: ['Camera and kit', '摄像头与套装'],
      detail: ['A phone or laptop camera is enough to get started. The optional wide-angle kit fits smaller spaces.', '用手机或电脑摄像头就能开始。空间有限时，可选用广角套装。'],
      slides: [
        ['why-us-rehab.jpg', 'Start with the camera you have.', '用手边的摄像头就能开始。'],
        ['hardware-kit-angle.jpg', 'A wider view in a small space.', '小空间，也能有宽视野。'],
        ['hardware-kit-top.jpg', 'One case for the camera and adapter.', '镜头和转接头，一盒收好。'],
      ],
    },
    {
      time: '01:00', title: ['Motion analysis', '动作分析'],
      detail: ['Follow the guide. Compare joint angles and spot the reps where your movement changed.', '跟着动态示范练习，对照关节角度，找出动作发生变化的那一次。'],
      slides: [
        ['film-cover.jpg', 'Choose a movement and set the pace.', '选好动作，调到合适的节奏。'],
        ['hero-comparison.png', 'Track 10 joint angles on your device.', '在本机追踪 10 处关节角度。'],
        ['why-us-rehab.jpg', 'See how your range changes with each rep.', '逐次对比，看看动作幅度有何不同。'],
      ],
    },
    {
      time: '01:30', title: ['Safety and review', '停练与复盘'],
      detail: ['Log discomfort on your device and choose when to share a summary with your therapist.', '停练记录保存在本机，由你决定何时向治疗师分享摘要。'],
      slides: [
        ['film-cover.jpg', 'Feel pain? Stop with one tap.', '感到疼痛，一键停练。'],
        ['why-us-rehab.jpg', 'Your camera feed stays on your device.', '摄像头画面留在本机。'],
        ['training-day.jpg', 'Share the week’s progress at your next visit.', '下次复诊，一起回顾这周的进展。'],
      ],
    },
  ];
  const strings = {
    en: {
      nav: 'Primary navigation', lang: 'Switch to Chinese', menu: 'Navigation menu',
      hero: 'Illustration of a reference and recorded knee extension, with a joint angle chart',
      story: 'An athlete performing a glute bridge with a phone camera at home',
      views: 'Camera kit views', angle: 'Open PETG case with a USB webcam and adapter, angled view',
      top: 'The two storage bays and the wide-angle camera seen from above',
      zoom: 'Enlarge benchmark chart', bench: 'Siamese TCN and bidirectional LSTM pair classification and latency',
      chapters: 'Film chapters', team: 'Team members planning the prototype together at a whiteboard',
      benchmark: ['Model', 'Accuracy', 'AUC', 'Parameters', 'ms / pair'],
      matrix: ['Service', 'Cost structure', 'Feedback', 'Equipment'],
      kit: 'Kit', annual: 'Annual Seat Pack', perMonth: '/ mo', link: 'View publication', film: 'Conrad Innovation Film',
      galleryControls: 'Highlight controls', galleryPages: 'Highlight pages',
      galleryPlay: 'Play automatic highlights', galleryPause: 'Pause automatic highlights',
      previous: 'Previous highlight', next: 'Next highlight',
      launch: 'Launch H5 App', recommended: 'Recommended', preview: 'Photo preview', scrub: 'Preview position',
      filmPlay: 'Play', filmPause: 'Pause', page: 'Highlight',
    },
    zh: {
      nav: '主要导航', lang: '切换至英文', menu: '导航菜单', hero: '伸膝动作参考示范与训练画面对比，含关节角度曲线示意',
      story: '运动者在家中使用手机摄像头进行臀桥训练', views: '套装实拍角度', angle: '斜视图，打开的 PETG 收纳盒内放有摄像头和转接头',
      top: '俯视图，展示双隔间收纳结构与广角摄像头', zoom: '放大基准测试图表', bench: '孪生 TCN 与双向 LSTM 的分类准确率与推理耗时',
      chapters: '影片章节', team: '团队成员在白板前讨论原型设计', benchmark: ['模型', '准确率', 'AUC', '参数量', '毫秒 / 对'],
      matrix: ['服务类型', '费用方式', '训练反馈', '所需设备'], kit: '套装', annual: '年度席位包', perMonth: '/ 月', link: '查看文献', film: '康莱德创新影片',
      galleryControls: '亮点轮播控制', galleryPages: '亮点页面',
      galleryPlay: '自动播放亮点', galleryPause: '暂停自动播放',
      previous: '上一个亮点', next: '下一个亮点',
      launch: '打开 H5 应用', recommended: '推荐方案', preview: '图文预览', scrub: '预览进度',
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
    onLoaded(meta) {
      $('#open-review').href = `./app/?case=${meta.id}#review`;
      $('#open-live').href = `./app/?exercise=${meta.exerciseId}#live`;
    },
  });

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
        <summary><span class="index">0${i + 1}</span><span>${esc(ref.citation)}</span>${icon('add')}</summary>
        <div><p>${esc(ref.note[lang])}</p>
        <a href="${esc(ref.url)}" rel="noopener noreferrer" target="_blank">${t.link} ↗</a>
        ${ref.doi ? `<a href="${esc(ref.doi)}" rel="noopener noreferrer" target="_blank">DOI ↗</a>` : ''}</div>
      </details>`).join('');
  }

  function renderBusiness(t) {
    const { pricing, competitors, strategy } = data.business;
    $('#strategy').textContent = strategy[lang];
    $('#pricing-grid').innerHTML = pricing.map(plan => {
      const [monthly, kit] = plan.price.split(' + ');
      const price = plan.featured ? t.annual :
        `${monthly.split(' ')[0]} <small>${t.perMonth}</small>${kit ? `<span> + ${kit.split(' ')[0]} <small>${t.kit}</small></span>` : ''}`;
      return `<article class="plan ${plan.featured ? 'featured' : ''}">
        <div class="plan-title"><h3>${esc(plan.tier[lang])}</h3>
          ${plan.featured ? `<span>${t.recommended}</span>` : ''}</div>
        <div class="price">${price}</div>
        <ul>${plan.features[lang].map(s => `<li>${icon('check')}${esc(s)}</li>`).join('')}</ul>
      </article>`;
    }).join('');
    $('#matrix-scroll').innerHTML = `<table class="matrix"><thead><tr>${t.matrix.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead>
      <tbody>${competitors.map(row => `<tr class="${row.highlight ? 'featured' : ''}">
      <th scope="row">${esc(row.type[lang])}</th>${['cost','feedback','hardware'].map((field,i) =>
        `<td data-field="${t.matrix[i + 1]}">${esc(row[field][lang])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('#team-grid').innerHTML = data.team.map(person => `<div>
      <h3>${esc(person.name)}</h3><p>${esc(person.role[lang])}</p></div>`).join('');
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
    let settling;
    track.addEventListener('scroll', () => {
      clearTimeout(settling);
      settling = setTimeout(() => {
        const step = cards[1].offsetLeft - cards[0].offsetLeft;
        const nearest = Math.round(track.scrollLeft / step);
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
  const chapterDuration = duration / CHAPTERS.length;
  let chapter = 0;
  let position = 0;
  let playing = false;
  let previewTimer = null;

  chapters.innerHTML = CHAPTERS.map((ch, i) =>
    `<button type="button" data-chapter="${i}"><small>${ch.time}</small><span></span></button>`).join('');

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
    $('#cinema-chapter-detail').textContent = current.detail[column];
    if (timeline.hidden || hasFilm) return;
    const [source, en, zh] = current.slides[Math.floor((position % chapterDuration) / 10)];
    const img = $('#film-image');
    img.src = './shared/brand/' + source;
    img.classList.toggle('overhead', source === 'hardware-kit-top.jpg');
    $('.film-copy span').textContent = current.title[column];
    $('.film-copy strong').textContent = column ? zh : en;
  }

  function seek(seconds) {
    position = seconds >= duration ? 0 : seconds;
    chapter = Math.floor(position / chapterDuration);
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
    const minutes = String(Math.floor(position / 60)).padStart(2,'0');
    const seconds = String(Math.floor(position % 60)).padStart(2,'0');
    $('#film-time').textContent = minutes + ':' + seconds;
    scrub.value = Math.floor(position);
    scrub.setAttribute('aria-valuetext', $('#film-time').textContent);
  }

  function playPreview(next) {
    clearInterval(previewTimer);
    playing = next;
    if (playing) {
      seek(position);
      let last = performance.now();
      previewTimer = setInterval(() => {
        const now = performance.now();
        const seconds = position + (now - last) / 1000;
        last = now;
        if (seconds >= duration) {
          timeline.hidden = $('.film-copy').hidden = true;
          position = chapter = 0;
          $('#film-image').src = './shared/brand/film-cover.jpg';
          playPreview(false);
        } else if (Math.floor(seconds / 10) !== Math.floor(position / 10)) seek(seconds);
        else { position = seconds; updateTime(); }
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
    if (btn) seek(Number(btn.dataset.chapter) * chapterDuration);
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
          const next = Math.min(CHAPTERS.length - 1, Math.floor(video.currentTime / chapterDuration));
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
    document.title = 'Rehab Motion Lab · ' + (lang === 'zh' ? '居家康复训练' : 'Home rehabilitation');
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
    if (header.classList.contains('menu-open') && !e.target.closest('.menu-btn')) toggleMenu(false);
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
