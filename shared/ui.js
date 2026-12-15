/* Small UI primitives shared by the site and the app. */
(() => {
  'use strict';
  const paths = {
    upRight: 'M5 19 19 5M6 5h13v13',
    back: 'M20 12H4m7-7-7 7 7 7',
    forward: 'M4 12h16m-7-7 7 7-7 7',
    down: 'M12 4v16m-7-7 7 7 7-7',
    close: 'M5 5l14 14M19 5 5 19',
    menu: 'M3 8h18M3 16h18',
    camera: 'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    activity: 'M2 12h5l3-9 4 18 3-9h5',
    lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM12 14v3',
    shield: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5l-8-3ZM8.5 11.5l2.5 2.6 4.9-5.2',
    check: 'm5 12 4.5 4.5L19 7',
    add: 'M5 12h14M12 5v14',
    zoom: 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    train: 'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    live: 'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    review: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Zm0 0v6h6m-13 5h2l2-3 2 6 2-3h2',
    progress: 'M4 20v-6m5 6V9m5 11V5m5 15V2',
    stop: 'M8 2h8l6 6v8l-6 6H8l-6-6V8l6-6ZM12 7v6m0 3.5v.1',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.1',
    star: 'm12 2 3 6 6.7 1-4.9 4.8L18 21l-6-3.4L6 21l1.2-7.2L2.3 9 9 8Z',
    flame: 'M12 22a8 8 0 0 1-8-8c0-3 2-6 4-7 0 3 1 4 2 4 3-2 3-6 2-9 5 3 8 7 8 12a8 8 0 0 1-8 8Z',
    bolt: 'M14 2 4 14h7l-1 8 10-12h-7Z',
    medal: 'M18 15a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM8 10 3 3h6l3 5 3-5h6l-5 7m-6 5 1.5 1.5 3-3',
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

  function ring(id, textId, classes = '') {
    return `<div class="ring ${classes}"><svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47"/><circle class="arc" id="${id}" cx="50" cy="50" r="47" pathLength="100"/>
      </svg>${textId ? `<strong id="${textId}"></strong>` : ''}</div>`;
  }
  function setRing(id, value) {
    document.getElementById(id).style.strokeDashoffset = 100 - Math.min(100, Math.max(0, value));
  }

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<','&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'",'&#39;');
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }
  function localize(lang, strings) {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    $$('[data-i18n]').forEach(el => el.textContent = strings[el.dataset.i18n]);
    $$('[data-label]').forEach(el => el.setAttribute('aria-label', strings[el.dataset.label]));
    $$('[data-alt]').forEach(el => el.alt = strings[el.dataset.alt]);
    $$('.lang-switch span').forEach(el => el.classList.toggle('active', el.classList.contains('lang-' + lang)));
  }

  function makeLightbox(id) {
    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.id = id;
    box.setAttribute('aria-labelledby', id + '-caption');
    box.innerHTML = `<header><span id="${id}-caption"></span><button id="${id}-close" type="button">${icon('close')}</button></header><figure></figure>`;
    document.body.append(box);
    const close = box.querySelector('button');
    const figure = box.querySelector('figure');
    close.onclick = () => box.close();
    box.onclick = e => { if (e.target === box) box.close(); };
    return (image, caption) => {
      close.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Close' : '关闭');
      box.querySelector('span').textContent = caption;
      const copy = image.cloneNode(false);
      copy.id = id + '-img';
      if (image instanceof HTMLCanvasElement) copy.getContext('2d').drawImage(image, 0, 0);
      figure.replaceChildren(copy);
      box.showModal();
      figure.scrollLeft = 0;
    };
  }
  window.RehabUI = { $, $$, icon, ring, setRing, esc, read, store, localize, makeLightbox };
})();
