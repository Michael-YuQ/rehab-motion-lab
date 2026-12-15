/* The public dashboard and the in-app review use the same engine exports. */
(() => {
  'use strict';
  const { $, icon, ring, setRing, esc } = window.RehabUI;
  const cases = window.REHAB_LAB_DATA.demoCases;
  const labels = {
    en: {
      select: 'Choose a recording', score: 'Similarity', knee: 'Knee range', hip: 'Hip range', error: 'Mean angle error',
      timeline: 'Repetitions', findings: 'Findings', graph: 'Joint angles', zoom: 'Enlarge chart',
      reference: 'Reference', user: 'Recorded', empty: 'This report compares the full sequence. No individual repetitions were exported.',
      safety: 'Similarity describes visible movement only. It cannot establish a diagnosis or determine whether exercise is safe.',
      unavailable: 'The report could not be loaded. Please try again.', missing: 'Rating unavailable',
      same: 'The two recordings have similar durations.', clear: 'No range or knee alignment issues were flagged.',
      model: 'The Siamese LSTM model scores the sequence. The aligned angles explain the comparison.',
      kneeMatch: 'Knee range is close to the reference.', shorter: 'The shorter recording may reflect a faster pace or fewer repetitions.',
      depth: 'Depth', seconds: 's', curveAlt: 'Reference and recorded knee and hip angles over aligned movement progress',
    },
    zh: {
      select: '选择对比案例', score: '动作相似度', knee: '膝关节幅度', hip: '髋关节幅度', error: '加权角度误差',
      timeline: '逐次动作', findings: '系统发现', graph: '关节角度对比', zoom: '放大曲线',
      reference: '参考视频', user: '训练视频', empty: '此报告仅对比完整动作序列，未导出逐次记录。',
      safety: '相似度仅反映可见动作的接近程度，不能用于诊断或判断训练是否安全。',
      unavailable: '报告暂时无法加载，请重试。', missing: '暂无评级',
      same: '两段视频时长接近。', clear: '未检出动作幅度不足或膝关节轨迹偏差。',
      model: '相似度由孪生 LSTM 序列模型计算，对齐后的关节角度用于解释评分。',
      kneeMatch: '膝关节活动幅度接近参考视频。', shorter: '训练视频较短，可能是动作节奏较快或重复次数较少。',
      depth: '下蹲幅度', seconds: ' 秒', curveAlt: '按动作进度对齐的参考视频与训练视频膝关节、髋关节角度曲线',
    },
  };
  const ratings = new Map([
    ['Very close to the standard movement', '与标准动作非常接近'],
    ['Close to the standard movement', '与标准动作接近'],
    ['Some differences from the standard movement', '与标准动作有一定差异'],
    ['Different from the standard movement', '与标准动作差异较大'],
  ]);
  const methods = new Map([['angle DTW fallback', '角度 DTW 对齐'], ['Siamese LSTM', '孪生 LSTM']]);
  const noteKeys = new Map([
    ['The two videos have similar durations.', 'same'],
    ['The primary similarity score comes from the Siamese LSTM sequence model; angle alignment is retained for explanation.', 'model'],
    ['Error check: no range-of-motion or knee-path errors were flagged.', 'clear'],
    ['Your knee range of motion is close to the standard video.', 'kneeMatch'],
    ['Your video is shorter; the movement may be faster or contain a different number of repetitions.', 'shorter'],
  ]);

  function findings(report, lang) {
    const zh = lang === 'zh';
    const ed = report.error_detection;
    const notes = report.observations.map(line => noteKeys.get(line)).filter(Boolean);
    // Build each deviation from numeric event fields, never interpolate raw engine logs.
    const problems = [...(ed?.insufficient_range.events ?? []), ...(ed?.knee_valgus.events ?? [])]
      .sort((a,b) => a.time_sec - b.time_sec).map(event => {
        const {rep, time_sec: time, percent_of_reference: depth, leg} = event;
        const prefix = zh ? `第 ${rep} 次（约 ${time} 秒）` : `Rep ${rep} (about ${time} s)`;
        if (event.type === 'insufficient_range') {
          return zh ? `${prefix} 下蹲幅度仅为参考值的 ${depth}%。` : `${prefix} reached ${depth}% of the reference depth.`;
        }
        const pct = Math.round(Math.abs(event.extra_vs_reference_leg_lengths) * 100);
        return zh
          ? `${prefix} 在最低点，${leg === 'left' ? '左' : '右'}膝比参考动作多向内移动了腿长的 ${pct}%。`
          : `${prefix} · The ${leg} knee moved inward by an extra ${pct}% of leg length at the bottom.`;
      });
    return problems.map(s => `<li class="deviation">${esc(s)}</li>`).join('') +
      notes.map(key => `<li>${labels[lang][key]}</li>`).join('');
  }

  function timeline(report, lang) {
    const ed = report.error_detection;
    const dir = labels[lang];
    const range = ed?.insufficient_range;
    if (!range?.rep_times_sec?.length) return `<li>${dir.empty}</li>`;
    return range.rep_times_sec.map((time, i) => {
      const rep = i + 1;
      const depth = range.percent_of_reference_per_rep[i];
      const shallow = range.events.some(e => e.rep === rep);
      const valgus = ed.knee_valgus.events.some(e => e.rep === rep);
      const status = valgus ? (lang === 'zh' ? '膝内扣' : 'Knee drift') : dir.depth + ' ' + depth + '%';
      return `<li class="rep-row ${shallow || valgus ? 'flagged' : ''}">
        <b>${lang === 'zh' ? '第 ' + rep + ' 次' : 'Rep ' + rep}</b>
        <span>${time.toFixed(2)}${dir.seconds}</span>
        <strong>${status}${valgus ? ' · ' + depth + '%' : ''}</strong></li>`;
    }).join('');
  }

  // The original PNG includes English log lines and a fixed LSTM heading, even
  // for DTW reports. Keep both plotted regions pixel-for-pixel and typeset the
  // labels separately. Legend positions vary between the three engine exports.
  function drawPlot(canvas, source, id, lang) {
    const zh = lang === 'zh';
    const c = canvas.getContext('2d');
    canvas.width = 2240;
    canvas.height = 1160;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 2240, 1160);
    const label = (value, x, y, size = 30, align = 'left') => {
      c.textAlign = align;
      c.font = `500 ${size}px Inter, "Noto Sans SC", "Microsoft YaHei", sans-serif`;
      c.fillStyle = '#36423c';
      c.fillText(value, x, y);
    };
    const dir = labels[lang];
    for (const [index, title] of [dir.knee, dir.hip].entries()) {
      const y = index * 522;
      label(zh ? (index ? '髋关节角度' : '膝关节角度') + '（°）' : (index ? 'Hip angle' : 'Knee angle') + ' (°)', 102, y + 50, 34);
      const sy = index ? 803 : 343;
      c.drawImage(source, 102, sy, 2096, 398, 102, y + 80, 2096, 398);
      const top = (!index && id === 'glute_bridge') || (index && id === 'squat_match');
      // The legend is confined to empty corners, outside all recorded curves.
      c.fillStyle = '#fff';
      c.fillRect(166, y + (top ? 87 : 379), 260, 82);
    }
    for (const [i, text] of [dir.reference, dir.user].entries()) {
      const x = 1510 + 350 * i;
      c.fillStyle = i ? '#ff7f0e' : '#245eea';
      c.fillRect(x, 34, 66, 6);
      label(text, x + 88, 48);
    }
    for (let n = 0; n <= 100; n += 20) label(n, 250 + n * 18.5, 1044, 27, 'center');
    label(zh ? '对齐后的动作进度（%）' : 'Aligned movement progress (%)', 1120, 1120, 30, 'center');
  }

  function createReport({host, app = false, getLang, openImage, onLoaded}) {
    const path = app ? '../shared/' : './shared/';
    const prefix = app ? 'review' : 'dash';
    const id = (site, mobile) => app ? mobile : site;
    const cache = new Map();
    let request = 0;
    let active = cases[0];
    const el = selector => host.querySelector(selector);
    host.classList.add('motion-report');
    host.innerHTML = `
      <div class="case-tabs" id="${id('demo-tabs','review-case-switcher')}" role="group"></div>
      <div class="report-body" aria-live="polite">
        <p class="load-message" hidden></p>
        <div class="report-content" hidden>
          <div class="report-overview">
            <div class="report-score">
              ${ring(prefix + '-ring', null, 'score-arc')}
              <div class="score-value"><strong id="${prefix}-score"></strong><small>/ 100</small></div>
            </div>
            <div class="report-intro">
              <span class="score-label"></span>
              <h3 id="${prefix}-rating"></h3>
              <p id="${id('demo-case-subtitle','review-subtitle')}"></p>
            </div>
            <dl class="report-metrics three-up" id="${id('demo-kpis','review-kpis')}"></dl>
          </div>
          <div class="report-detail">
            <div><h4 class="rep-title"></h4><ol class="rep-timeline" id="${id('demo-events','review-events')}"></ol></div>
            <div><h4 class="finding-title"></h4><ul class="findings-list" id="${id('demo-observations','review-findings')}"></ul></div>
          </div>
          <figure class="report-graph">
            <button type="button" class="graph-zoom" id="${prefix}-zoom">
              <span class="graph-heading"><strong></strong><span class="zoom-label"></span></span>
              <img id="${id('demo-graph-img','review-graph')}" alt="" hidden>
              <canvas role="img"></canvas>
            </button>
            <figcaption id="${prefix}-graph-caption"></figcaption>
          </figure>
          <p class="report-safety"></p>
        </div>
      </div>`;
    const tabs = el('.case-tabs');
    const plot = el('canvas');
    const graph = el('img');
    const content = el('.report-content');
    const message = el('.load-message');
    tabs.onclick = e => {
      const button = e.target.closest('[data-case]');
      if (button) show(button.dataset.case);
    };
    el('.graph-zoom').onclick = () => openImage(plot, active.title[getLang()]);

    async function load(meta) {
      const base = path + meta.folder + '/comparison_';
      const image = new Image();
      image.src = base + 'graph.png';
      const [report] = await Promise.all([
        fetch(base + 'report.json').then(res => {
          if (!res.ok) throw new Error('Report unavailable');
          return res.json();
        }), image.decode(), document.fonts.ready,
      ]);
      return {report, image};
    }

    async function show(caseId = active.id) {
      const lang = getLang();
      const dir = labels[lang];
      const meta = cases.find(item => item.id === caseId) || cases[0];
      const version = ++request;
      active = meta;
      tabs.setAttribute('aria-label', dir.select);
      if (!tabs.childElementCount) {
        tabs.innerHTML = cases.map(item => `<button type="button" class="case-chip" data-case="${item.id}"></button>`).join('');
      }
      cases.forEach((item,i) => {
        const button = tabs.children[i];
        button.textContent = item.tab[lang];
        button.setAttribute('aria-pressed', item === meta);
      });
      content.hidden = true;
      message.hidden = false;
      message.textContent = '…';
      host.setAttribute('aria-busy','true');
      let result;
      try {
        if (!cache.has(meta.id)) cache.set(meta.id, load(meta));
        result = await cache.get(meta.id);
      } catch {
        cache.delete(meta.id);
        if (version === request) {
          message.textContent = dir.unavailable;
          host.setAttribute('aria-busy','false');
        }
        return;
      }
      if (version !== request) return;
      const { report, image } = result;
      const zh = lang === 'zh';
      const score = report.similarity_score;
      el('.score-value strong').textContent = score.toFixed(1);
      el('.score-label').textContent = dir.score;
      el('h3').textContent = zh ? (ratings.get(report.rating) || dir.missing) : report.rating;
      el('.report-intro p').textContent = meta.subtitle[lang];
      const metrics = [[dir.error, report.weighted_mean_angle_error_deg], [dir.knee, report.user_knee_range_deg], [dir.hip, report.user_hip_range_deg]];
      el('dl').innerHTML = metrics.map(([label,value]) => `<div><dt>${label}</dt><dd>${value.toFixed(2)}<small>°</small></dd></div>`).join('');
      el('.rep-title').textContent = dir.timeline;
      el('.finding-title').textContent = dir.findings;
      el('.rep-timeline').innerHTML = timeline(report, lang);
      el('.findings-list').innerHTML = findings(report, lang);
      el('.graph-heading strong').textContent = dir.graph;
      el('.zoom-label').innerHTML = dir.zoom + icon('zoom');
      graph.src = image.src;
      plot.setAttribute('aria-label', dir.curveAlt);
      drawPlot(plot, image, meta.id, lang);
      const method = zh ? methods.get(report.similarity_method) || '角度 DTW 对齐' : report.similarity_method || 'Angle DTW';
      el('figcaption').textContent = `${method}  ·  ${dir.reference} ${report.standard_duration_sec}${dir.seconds}  ·  ${dir.user} ${report.user_duration_sec}${dir.seconds}`;
      el('.report-safety').textContent = dir.safety;
      message.hidden = true;
      content.hidden = false;
      setRing(prefix + '-ring', score);
      host.setAttribute('aria-busy','false');
      onLoaded(meta, report);
    }
    return { show, getCase: () => active.id };
  }
  window.createMotionReport = createReport;
})();
