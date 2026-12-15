(() => {
  'use strict';
  const { $, $$, esc, icon, read, store, localize, makeLightbox } = window.RehabUI;
  const data = window.REHAB_LAB_DATA;
  // Accepts a direct MP4, YouTube or Vimeo URL. Keep empty for a chapter preview.
  const VIDEO_EMBED_URL = '';
  const CHAPTERS = [
    { time: '00:00', en: ['Between visits', 'The exercises patients are asked to repeat at home, and the feedback they miss.'],
      zh: ['居家康复的难题', '从一次复诊到下一次复诊，患者在家练习时缺少哪些反馈？'] },
    { time: '00:50', en: ['Camera & kit', 'Setting up a camera with the portable PETG case and starting a session in the H5 app.'],
      zh: ['硬件与应用', '打开 PETG 便携收纳盒，摆好摄像头，在 H5 应用中开始训练。'] },
    { time: '02:15', en: ['Motion analysis', 'Follow a single squat from pose landmarks to an angle comparison and rep-level findings.'],
      zh: ['动作分析', '以一次深蹲为例，从姿态关键点到角度曲线，逐次查看偏差。'] },
    { time: '03:35', en: ['Care & access', 'How a family shares a pain-stop record and a clinic reassigns a seat after recovery.'],
      zh: ['安全与服务', '家庭如何分享疼痛停练记录，诊所如何在患者结疗后将席位转给下一位使用者。'] },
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
    },
    zh: {
      nav: '主要导航', lang: '切换至英文', menu: '导航菜单', hero: '伸膝动作参考示范与训练画面对比，含关节角度曲线示意',
      story: '运动者在家中使用手机摄像头进行臀桥训练', views: '套装实拍角度', angle: '斜视图，打开的 PETG 收纳盒内放有摄像头和转接头',
      top: '俯视图，展示双隔间收纳结构与广角摄像头', zoom: '放大基准测试图表', bench: '孪生 TCN 与双向 LSTM 的分类准确率与推理耗时',
      chapters: '影片章节', team: '团队成员在白板前讨论原型设计', benchmark: ['模型', '准确率', 'AUC', '参数量', '毫秒 / 对'],
      matrix: ['服务类型', '费用方式', '训练反馈', '所需设备'], kit: '套装', annual: '年度席位包', perMonth: '/ 月', link: '查看文献', film: '康莱德创新影片',
    },
  };
  const copy = $$('[data-zh]').map(el => [el, el.textContent]);
  const lightbox = makeLightbox('lightbox');
  let lang = read('rehab_lang') === 'zh' ? 'zh' : 'en';
  let view = 'angle';
  let chapter = 0;
  const report = window.createMotionReport({
    host: $('#dash'), getLang: () => lang, openImage: lightbox,
    onLoaded(meta) {
      $('#open-review').href = `./app/?case=${meta.id}#review`;
      $('#open-live').href = `./app/?exercise=${meta.exerciseId}#live`;
    },
  });

  function photo() {
    const image = $('#kit-photo');
    image.src = `./shared/brand/hardware-kit-${view}.jpg`;
    image.alt = strings[lang][view];
    image.classList.toggle('overhead', view === 'top');
    $$('[data-view]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.view === view));
  }

  function renderResearch(t) {
    const { benchmarks, references } = data;
    $('#stats-row').innerHTML = benchmarks.stats.map(stat =>
      `<div><strong>${stat.value}</strong><p>${esc(stat.label[lang])}</p></div>`).join('');
    $('#bench-note').textContent = benchmarks.note[lang];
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
        <h3>${esc(plan.tier[lang])}</h3>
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

  function renderChapters() {
    const host = $('#cinema-chapters');
    if (!host.childElementCount) {
      host.innerHTML = CHAPTERS.map((ch, i) => `<button type="button" data-chapter="${i}"><small>${ch.time}</small><span></span></button>`).join('');
    }
    CHAPTERS.forEach((ch, i) => {
      host.children[i].querySelector('span').textContent = ch[lang][0];
      host.children[i].setAttribute('aria-pressed', i === chapter);
    });
    $('#cinema-chapter-detail').textContent = CHAPTERS[chapter][lang][1];
  }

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
      frame.src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}?start=${seconds}`
        : `https://player.vimeo.com/video/${vimeo[1]}#t=${seconds}s`;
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
        host.replaceChildren(video);
      }
      if (seconds || video.currentTime) video.currentTime = seconds;
    }
  }

  function render() {
    const t = strings[lang];
    localize(lang, t);
    copy.forEach(([el, en]) => el.textContent = lang === 'zh' ? el.dataset.zh : en);
    document.title = 'Rehab Motion Lab · ' + (lang === 'zh' ? '居家康复训练' : 'Home rehabilitation');
    const safety = data.safety[lang];
    $('#footer-safety').textContent = safety.summary + ' ' + safety.stopRule;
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
  const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', syncHeader, {passive: true});
  syncHeader();
  $('#lang-toggle').onclick = () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    store('rehab_lang', lang);
    render();
  };
  $$('[data-view]').forEach(btn => btn.onclick = () => { view = btn.dataset.view; photo(); });
  $('.bench-chart').onclick = () => lightbox($('.bench-chart img'), $('.benchmark h3').textContent);
  $('#cinema-chapters').onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    chapter = Number(btn.dataset.chapter);
    renderChapters();
    const [m,s] = CHAPTERS[chapter].time.split(':').map(Number);
    embedVideo(m * 60 + s);
  };
  render();
  embedVideo();
})();
