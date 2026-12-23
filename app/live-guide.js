/**
 * Animated stick-figure movement coach, live dual-curve comparison chart,
 * and deterministic level scoring for the Rehab Motion Lab H5 App.
 */
(function (global) {
  'use strict';

  const WINDOW_SEC = 12;
  const BASE_CYCLE_SEC = 3.8;
  const MAX_HISTORY = 720;

  const COPY = {
    en: {
      phases: {
        squat_front: ['Lower steadily', 'Hold at bottom', 'Drive up smoothly', 'Pause upright'],
        sit_to_stand: ['Lean forward & rise', 'Stand tall', 'Lower with control', 'Seated reset'],
        glute_bridge: ['Lift hips smoothly', 'Hold bridge top', 'Lower slowly', 'Rest on mat'],
        wrist_extension: ['Extend wrist up', 'Hold peak stretch', 'Lower steadily', 'Neutral rest'],
      },
      target: (lo, hi) => `Target range ${lo}° – ${hi}°`,
      upperTitle: 'Joint angle · Reference vs. You (°)',
      lowerTitle: 'Angle difference · Δ = You − Ref (°)',
      refLabel: 'Reference',
      userLabel: 'You',
      waiting: 'Waiting for camera pose samples…',
      ratings: {
        excellent: 'Excellent control',
        good: 'Good alignment',
        practice: 'Needs more depth & pacing',
      },
      pause: 'Pause',
      play: 'Play',
    },
    zh: {
      phases: {
        squat_front: ['缓慢控制下蹲', '最低点保持', '稳步起身站直', '站姿缓冲'],
        sit_to_stand: ['重心前倾起身', '站直伸展', '缓慢坐回座椅', '坐姿准备'],
        glute_bridge: ['平稳抬起髋部', '顶峰保持伸髋', '缓慢放回垫面', '仰卧缓冲'],
        wrist_extension: ['稳步向上伸腕', '顶点维持伸展', '缓慢回落放松', '中立位准备'],
      },
      target: (lo, hi) => `目标角度区间 ${lo}° – ${hi}°`,
      upperTitle: '关节角度对比 · 参考动作 vs. 实时动作 (°)',
      lowerTitle: '动作差异曲线 · Δ = 你的角度 − 参考角度 (°)',
      refLabel: '参考',
      userLabel: '实时',
      waiting: '开启摄像头后将实时绘制你的动作曲线…',
      ratings: {
        excellent: '动作表现优秀',
        good: '动作控制良好',
        practice: '建议放慢节奏并加深幅度',
      },
      pause: '暂停',
      play: '播放',
    },
  };

  const DEFAULT_PROFILES = {
    squat_front: { lo: 135, hi: 162, yMin: 60, yMax: 185, rest: 'hi' },
    sit_to_stand: { lo: 118, hi: 160, yMin: 60, yMax: 185, rest: 'lo' },
    glute_bridge: { lo: 135, hi: 165, yMin: 80, yMax: 185, rest: 'lo' },
    wrist_extension: { lo: 115, hi: 155, yMin: 80, yMax: 180, rest: 'hi' },
  };

  const PROFILES = Object.fromEntries(
    Object.entries(DEFAULT_PROFILES).map(([id, fallback]) => {
      const ex = (global.REHAB_LAB_DATA?.exercises || []).find(item => item.id === id);
      return [
        id,
        {
          ...fallback,
          lo: Number.isFinite(ex?.downThresholdDeg) ? ex.downThresholdDeg : fallback.lo,
          hi: Number.isFinite(ex?.upThresholdDeg) ? ex.upThresholdDeg : fallback.hi,
        },
      ];
    })
  );

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Smooth periodic envelope u in [0, 1] where 0 = rest pose, 1 = peak flexion/extension.
  function cycleProgress(phase) {
    const p = ((phase % 1) + 1) % 1;
    if (p < 0.38) return easeInOut(p / 0.38);
    if (p < 0.50) return 1;
    if (p < 0.88) return 1 - easeInOut((p - 0.50) / 0.38);
    return 0;
  }

  function phaseSlot(phase) {
    const p = ((phase % 1) + 1) % 1;
    if (p < 0.38) return 0;
    if (p < 0.50) return 1;
    if (p < 0.88) return 2;
    return 3;
  }

  function setupHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.max(1, Math.round(logicalW * dpr));
    const targetH = Math.max(1, Math.round(logicalH * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: logicalW, h: logicalH };
  }

  function drawJointArc(ctx, vertex, p1, p2, angleDeg, radius = 22) {
    const a1 = Math.atan2(p1.y - vertex.y, p1.x - vertex.x);
    const a2 = Math.atan2(p2.y - vertex.y, p2.x - vertex.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(vertex.x, vertex.y, radius, a1, a1 + diff, diff < 0);
    ctx.strokeStyle = 'rgba(20, 108, 67, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(vertex.x, vertex.y);
    ctx.arc(vertex.x, vertex.y, radius, a1, a1 + diff, diff < 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20, 108, 67, 0.09)';
    ctx.fill();

    const mid = a1 + diff * 0.5;
    ctx.fillStyle = '#146C43';
    ctx.font = '600 11px Inter, "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(angleDeg)}°`, vertex.x + Math.cos(mid) * (radius + 14), vertex.y + Math.sin(mid) * (radius + 14));
    ctx.restore();
  }

  function drawLimbChain(ctx, pts, color = '#121715', width = 4) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawGuideFigure(canvas, exerciseId, u, angleDeg) {
    const rect = canvas.getBoundingClientRect();
    const lw = rect.width || 300;
    const lh = rect.height || 220;
    const { ctx, w, h } = setupHiDPI(canvas, lw, lh);

    ctx.fillStyle = '#F5F5F7';
    ctx.fillRect(0, 0, w, h);

    // Subtle clinical grid hairline
    ctx.strokeStyle = 'rgba(29, 29, 31, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.84);
    ctx.lineTo(w, h * 0.84);
    ctx.stroke();

    const cx = w * 0.5;
    const floorY = h * 0.84;
    const scale = Math.min(w / 280, h / 210);

    const drawJointDots = (pts, activeIdx) => {
      pts.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === activeIdx ? 5.2 * scale : 3.6 * scale, 0, Math.PI * 2);
        ctx.fillStyle = i === activeIdx ? '#146C43' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = i === activeIdx ? 2 : 1.6;
        ctx.strokeStyle = i === activeIdx ? '#146C43' : '#1D1D1F';
        ctx.stroke();
      });
    };

    const drawHead = (hx, hy) => {
      ctx.beginPath();
      ctx.arc(hx, hy, 11 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#F5F5F7';
      ctx.fill();
      ctx.lineWidth = 2.6 * scale;
      ctx.strokeStyle = '#1D1D1F';
      ctx.stroke();
    };

    if (exerciseId === 'squat_front') {
      // Side-angle silhouette makes depth & knee angle unmistakably legible
      const ankle = { x: cx - 10 * scale, y: floorY };
      const toe = { x: ankle.x + 18 * scale, y: floorY };
      const shinLen = 46 * scale;
      const thighLen = 48 * scale;
      const torsoLen = 54 * scale;
      const shinTilt = (-0.12 - 0.36 * u); // leans forward slightly as knees flex
      const knee = {
        x: ankle.x - Math.sin(shinTilt) * shinLen,
        y: ankle.y - Math.cos(shinTilt) * shinLen,
      };
      const thighTilt = (0.14 + 1.02 * u); // thigh goes nearly horizontal
      const hip = {
        x: knee.x - Math.sin(thighTilt) * thighLen,
        y: knee.y - Math.cos(thighTilt) * thighLen,
      };
      const torsoTilt = (0.06 + 0.42 * u);
      const shoulder = {
        x: hip.x + Math.sin(torsoTilt) * torsoLen,
        y: hip.y - Math.cos(torsoTilt) * torsoLen,
      };
      const hand = {
        x: shoulder.x + (14 + 34 * u) * scale,
        y: shoulder.y + (36 - 24 * u) * scale,
      };
      const elbow = {
        x: (shoulder.x + hand.x) * 0.52 - 3 * scale,
        y: (shoulder.y + hand.y) * 0.52 + 6 * scale,
      };

      drawLimbChain(ctx, [toe, ankle, knee, hip, shoulder], '#1D1D1F', 3.6 * scale);
      drawLimbChain(ctx, [shoulder, elbow, hand], '#6E6E73', 2.8 * scale);
      drawHead(shoulder.x + Math.sin(torsoTilt) * 14 * scale, shoulder.y - Math.cos(torsoTilt) * 16 * scale);
      drawJointArc(ctx, knee, hip, ankle, angleDeg, 20 * scale);
      drawJointDots([ankle, knee, hip, shoulder], 1);
      return;
    }

    if (exerciseId === 'sit_to_stand') {
      const chairX = cx - 44 * scale;
      const seatY = floorY - 40 * scale;
      // Minimalist chair guide
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 29, 31, 0.22)';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(chairX - 18 * scale, seatY - 36 * scale);
      ctx.lineTo(chairX - 18 * scale, floorY);
      ctx.moveTo(chairX - 18 * scale, seatY);
      ctx.lineTo(chairX + 22 * scale, seatY);
      ctx.lineTo(chairX + 22 * scale, floorY);
      ctx.stroke();
      ctx.restore();

      // u = 0 seated, u = 1 standing tall
      const ankle = { x: cx + 8 * scale, y: floorY };
      const toe = { x: ankle.x + 18 * scale, y: floorY };
      const shinLen = 44 * scale;
      const thighLen = 46 * scale;
      const torsoLen = 52 * scale;
      const shinTilt = -0.14 * (1 - u);
      const knee = {
        x: ankle.x - Math.sin(shinTilt) * shinLen,
        y: ankle.y - Math.cos(shinTilt) * shinLen,
      };
      const thighTilt = 1.48 * (1 - u) + 0.08 * u;
      const hip = {
        x: knee.x - Math.sin(thighTilt) * thighLen,
        y: knee.y - Math.cos(thighTilt) * thighLen,
      };
      // Slight forward trunk lean during mid-transition
      const midBoost = Math.sin(u * Math.PI) * 0.45;
      const torsoTilt = 0.08 + midBoost;
      const shoulder = {
        x: hip.x + Math.sin(torsoTilt) * torsoLen,
        y: hip.y - Math.cos(torsoTilt) * torsoLen,
      };
      const hand = {
        x: shoulder.x + (26 * (1 - u) + 10) * scale,
        y: shoulder.y + (26 + 10 * u) * scale,
      };
      drawLimbChain(ctx, [toe, ankle, knee, hip, shoulder], '#1D1D1F', 3.6 * scale);
      drawLimbChain(ctx, [shoulder, hand], '#6E6E73', 2.8 * scale);
      drawHead(shoulder.x + Math.sin(torsoTilt) * 13 * scale, shoulder.y - Math.cos(torsoTilt) * 16 * scale);
      drawJointArc(ctx, knee, hip, ankle, angleDeg, 20 * scale);
      drawJointDots([ankle, knee, hip, shoulder], 1);
      return;
    }

    if (exerciseId === 'glute_bridge') {
      // Exercise mat line
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 108, 67, 0.22)';
      ctx.lineWidth = 4 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 102 * scale, floorY);
      ctx.lineTo(cx + 102 * scale, floorY);
      ctx.stroke();
      ctx.restore();

      const shoulder = { x: cx - 54 * scale, y: floorY - 8 * scale };
      const ankle = { x: cx + 68 * scale, y: floorY - 2 * scale };
      const knee = { x: cx + 44 * scale, y: floorY - 46 * scale };
      const torsoLen = 56 * scale;
      // Lift hip from flat (~8px above mat) to bridge alignment (~44px above mat)
      const bridgeAngle = -0.05 + 0.62 * u;
      const hip = {
        x: shoulder.x + Math.cos(bridgeAngle) * torsoLen,
        y: shoulder.y - Math.sin(bridgeAngle) * torsoLen,
      };
      const hand = { x: hip.x + 12 * scale, y: floorY - 3 * scale };
      drawLimbChain(ctx, [shoulder, hip, knee, ankle], '#1D1D1F', 3.6 * scale);
      drawLimbChain(ctx, [shoulder, hand], '#6E6E73', 2.6 * scale);
      drawHead(shoulder.x - 18 * scale, shoulder.y - 4 * scale);
      drawJointArc(ctx, hip, shoulder, knee, angleDeg, 20 * scale);
      drawJointDots([shoulder, hip, knee, ankle], 1);
      return;
    }

    // wrist_extension: forearm supported on table edge, curling distal hand up
    const tableY = floorY - 22 * scale;
    ctx.save();
    ctx.strokeStyle = 'rgba(29, 29, 31, 0.18)';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 105 * scale, tableY);
    ctx.lineTo(cx + 42 * scale, tableY);
    ctx.moveTo(cx + 42 * scale, tableY);
    ctx.lineTo(cx + 42 * scale, floorY);
    ctx.stroke();
    ctx.restore();

    const shoulder = { x: cx - 82 * scale, y: tableY - 58 * scale };
    const elbow = { x: cx - 48 * scale, y: tableY - 6 * scale };
    const wrist = { x: cx + 38 * scale, y: tableY - 6 * scale };
    // Hand rises from relaxed slight drop (+0.28 rad) to active extension (-0.68 rad)
    const handTheta = 0.28 - 0.96 * u;
    const handLen = 42 * scale;
    const finger = {
      x: wrist.x + Math.cos(handTheta) * handLen,
      y: wrist.y + Math.sin(handTheta) * handLen,
    };
    drawLimbChain(ctx, [shoulder, elbow, wrist, finger], '#1D1D1F', 4 * scale);
    drawJointArc(ctx, wrist, elbow, finger, angleDeg, 22 * scale);
    drawJointDots([shoulder, elbow, wrist, finger], 2);
  }

  function renderDualCurveCanvas(canvas, samples, profile, lang, showWaitingMessage, fitFull = false) {
    const rect = canvas.getBoundingClientRect();
    const lw = rect.width || 560;
    const lh = rect.height || 260;
    const { ctx, w, h } = setupHiDPI(canvas, lw, lh);
    const copy = COPY[lang] || COPY.en;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const padL = 44;
    const padR = 14;
    const plotW = Math.max(40, w - padL - padR);
    const topTitleY = 16;
    const topY0 = 26;
    const topH = Math.round((h - 68) * 0.58);
    const gapY = 26;
    const botTitleY = topY0 + topH + 17;
    const botY0 = topY0 + topH + gapY;
    const botH = Math.max(48, h - botY0 - 16);

    const yMin = profile.yMin;
    const yMax = profile.yMax;
    const mapUpperY = deg => {
      const clamped = Math.max(yMin, Math.min(yMax, deg));
      return topY0 + topH - ((clamped - yMin) / (yMax - yMin)) * topH;
    };
    const dLim = 45;
    const mapLowerY = diff => {
      const clamped = Math.max(-dLim, Math.min(dLim, diff));
      return botY0 + botH * 0.5 - (clamped / dLim) * (botH * 0.46);
    };

    const ordered = samples.slice().sort((a, b) => a.t - b.t);
    const maxT = ordered.length ? ordered[ordered.length - 1].t : WINDOW_SEC;
    const minT = fitFull && ordered.length ? ordered[0].t : Math.max(0, maxT - WINDOW_SEC);
    const spanT = Math.max(1, maxT - minT);
    const mapX = t => padL + ((t - minT) / spanT) * plotW;

    // Titles
    ctx.font = '500 11px Inter, "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#6E6E73';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(copy.upperTitle, padL, topTitleY);
    ctx.fillText(copy.lowerTitle, padL, botTitleY);

    // Upper grid
    const upperTicks = [yMin, Math.round((yMin + yMax) / 2), yMax];
    ctx.font = '400 10px Inter, sans-serif';
    ctx.textAlign = 'right';
    upperTicks.forEach(deg => {
      const y = mapUpperY(deg);
      ctx.strokeStyle = 'rgba(29, 29, 31, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = '#86868B';
      ctx.fillText(`${deg}°`, padL - 6, y);
    });

    // Lower tolerance corridor (+-10 deg) & zero baseline
    const yPlus10 = mapLowerY(10);
    const yMinus10 = mapLowerY(-10);
    ctx.fillStyle = 'rgba(20, 108, 67, 0.06)';
    ctx.fillRect(padL, yPlus10, plotW, yMinus10 - yPlus10);

    const zeroY = mapLowerY(0);
    ctx.strokeStyle = 'rgba(29, 29, 31, 0.22)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, zeroY);
    ctx.lineTo(padL + plotW, zeroY);
    ctx.stroke();
    ctx.setLineDash([]);

    [30, 0, -30].forEach(d => {
      const y = mapLowerY(d);
      ctx.fillStyle = '#86868B';
      ctx.textAlign = 'right';
      ctx.fillText(d > 0 ? `+${d}°` : `${d}°`, padL - 6, y);
    });

    const visible = ordered.filter(s => s.t >= minT);
    if (visible.length >= 2) {
      // Shaded discrepancy area where user samples exist
      ctx.beginPath();
      let startedFill = false;
      const userPts = [];
      for (const s of visible) {
        if (s.user != null) userPts.push(s);
      }
      if (userPts.length >= 2) {
        ctx.beginPath();
        userPts.forEach((s, i) => {
          const x = mapX(s.t);
          const y = mapUpperY(s.user);
          if (!startedFill) {
            ctx.moveTo(x, y);
            startedFill = true;
          } else ctx.lineTo(x, y);
        });
        for (let i = userPts.length - 1; i >= 0; i--) {
          ctx.lineTo(mapX(userPts[i].t), mapUpperY(userPts[i].ref));
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(182, 90, 50, 0.12)';
        ctx.fill();
      }

      // Reference dashed curve
      ctx.save();
      ctx.strokeStyle = '#146C43';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      visible.forEach((s, i) => {
        const x = mapX(s.t);
        const y = mapUpperY(s.ref);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // User solid curve (breaks cleanly across null gaps)
      ctx.save();
      ctx.strokeStyle = '#C85A32';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      let open = false;
      ctx.beginPath();
      for (const s of visible) {
        if (s.user == null) {
          open = false;
          continue;
        }
        const x = mapX(s.t);
        const y = mapUpperY(s.user);
        if (!open) {
          ctx.moveTo(x, y);
          open = true;
        } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Lower difference curve (upper/lower relative to 0°)
      ctx.save();
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 1; i < visible.length; i++) {
        const prev = visible[i - 1];
        const curr = visible[i];
        if (prev.user == null || curr.user == null) continue;
        const d1 = prev.user - prev.ref;
        const d2 = curr.user - curr.ref;
        const out = Math.abs((d1 + d2) * 0.5) > 12;
        ctx.strokeStyle = out ? '#C85A32' : '#146C43';
        ctx.beginPath();
        ctx.moveTo(mapX(prev.t), mapLowerY(d1));
        ctx.lineTo(mapX(curr.t), mapLowerY(d2));
        ctx.stroke();
      }
      ctx.restore();
    }

    const hasUser = visible.some(s => s.user != null);
    if (showWaitingMessage && !hasUser) {
      ctx.fillStyle = 'rgba(110, 110, 115, 0.85)';
      ctx.font = '400 12px Inter, "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(copy.waiting, padL + plotW * 0.5, botY0 + botH * 0.5 + 1);
    }
  }

  function createLiveGuideAndCurve(options) {
    const {
      guideCanvas,
      curveCanvas,
      playBtn,
      paceBtn,
      phaseEl,
      targetEl,
      scoreEl,
      hudScoreEl,
      deltaEl,
      depthEl,
      getExercise,
      getLang,
    } = options;

    let playing = true;
    let pace = 1;
    let simTime = 0;
    let lastTs = null;
    let raf = null;
    let activeInTab = false;
    let currentRefAngle = 162;
    let lastCurveDraw = 0;

    // Rolling window samples + full session samples for post-session summary
    let rolling = [];
    let sessionSamples = [];
    let repRecords = [];
    let symSamples = [];
    let latestUserAngle = null;
    let latestSymDiff = null;

    function profile() {
      const ex = getExercise();
      return PROFILES[ex.id] || PROFILES.squat_front;
    }

    function computeRefAngle(exId, phase) {
      const p = PROFILES[exId] || PROFILES.squat_front;
      const u = cycleProgress(phase);
      return p.rest === 'lo' ? p.lo + (p.hi - p.lo) * u : p.hi - (p.hi - p.lo) * u;
    }

    function computeMetrics(samples, reps, syms, ex) {
      const valid = samples.filter(s => s.user != null);
      const lang = getLang();
      const copy = COPY[lang] || COPY.en;
      if (!valid.length && !reps.length) {
        return { score: null, meanErrorDeg: null, avgDepthPct: null, rating: null };
      }
      let mae = null;
      if (valid.length) {
        mae = valid.reduce((acc, s) => acc + Math.abs(s.user - s.ref), 0) / valid.length;
      }
      let avgDepthPct = null;
      if (reps.length) {
        avgDepthPct = reps.reduce((acc, r) => acc + r.depthPct, 0) / reps.length;
      } else if (valid.length) {
        const minU = Math.min(...valid.map(s => s.user));
        const maxU = Math.max(...valid.map(s => s.user));
        const expectedSpan = Math.max(15, ex.upThresholdDeg - ex.downThresholdDeg);
        avgDepthPct = Math.min(110, Math.round(((maxU - minU) / expectedSpan) * 100));
      }
      const meanSym = syms.length ? syms.reduce((a, b) => a + b, 0) / syms.length : 4;

      const accuracyPts = mae != null ? 50 * Math.max(0, 1 - mae / 45) : 35;
      const depthPts = avgDepthPct != null ? 35 * Math.min(1, Math.max(0, avgDepthPct) / 100) : 25;
      const symPts = 15 * Math.max(0, 1 - meanSym / 25);
      const score = Math.round(Math.max(0, Math.min(100, accuracyPts + depthPts + symPts)));

      const rating =
        score >= 85 ? copy.ratings.excellent : score >= 70 ? copy.ratings.good : copy.ratings.practice;

      return {
        score,
        meanErrorDeg: mae != null ? Number(mae.toFixed(1)) : null,
        avgDepthPct: avgDepthPct != null ? Math.round(avgDepthPct) : null,
        rating,
      };
    }

    function updateReadouts() {
      const ex = getExercise();
      const summary = computeMetrics(rolling, repRecords, symSamples, ex);
      if (scoreEl) scoreEl.textContent = summary.score != null ? `${summary.score}` : '—';
      if (hudScoreEl) hudScoreEl.textContent = summary.score != null ? `${summary.score}` : '—';
      if (deltaEl) deltaEl.textContent = summary.meanErrorDeg != null ? `${summary.meanErrorDeg}°` : '—';
      if (depthEl) depthEl.textContent = summary.avgDepthPct != null ? `${summary.avgDepthPct}%` : '—';
    }

    function updateText() {
      const ex = getExercise();
      const lang = getLang();
      const copy = COPY[lang] || COPY.en;
      const p = profile();
      const phase = (simTime * pace) / BASE_CYCLE_SEC;
      const slot = phaseSlot(phase);
      if (phaseEl) phaseEl.textContent = (copy.phases[ex.id] || copy.phases.squat_front)[slot];
      if (targetEl) targetEl.textContent = copy.target(p.lo, p.hi);
      if (playBtn) playBtn.textContent = playing ? copy.pause : copy.play;
      if (paceBtn) paceBtn.textContent = pace === 1 ? '1×' : '0.75×';
    }

    function renderFrame(ts) {
      if (!activeInTab) {
        raf = null;
        return;
      }
      if (lastTs == null) lastTs = ts;
      const dt = Math.min(0.08, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      if (playing) simTime += dt;

      const ex = getExercise();
      const phase = (simTime * pace) / BASE_CYCLE_SEC;
      const u = cycleProgress(phase);
      currentRefAngle = computeRefAngle(ex.id, phase);

      if (guideCanvas) drawGuideFigure(guideCanvas, ex.id, u, currentRefAngle);
      updateText();

      if (playing && ts - lastCurveDraw >= 80) {
        lastCurveDraw = ts;
        const tSec = simTime;
        const sample = { t: tSec, ref: currentRefAngle, user: latestUserAngle };
        rolling.push(sample);
        if (rolling.length > 260) rolling.shift();
        if (latestUserAngle != null) {
          sessionSamples.push(sample);
          if (sessionSamples.length > MAX_HISTORY) sessionSamples.shift();
        }
        if (curveCanvas) renderDualCurveCanvas(curveCanvas, rolling, profile(), getLang(), true);
        updateReadouts();
      }
      raf = requestAnimationFrame(renderFrame);
    }

    function start() {
      activeInTab = true;
      lastTs = null;
      if (!raf) raf = requestAnimationFrame(renderFrame);
    }

    function stop() {
      activeInTab = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = null;
      }
    }

    function reset() {
      simTime = 0;
      lastTs = null;
      rolling = [];
      sessionSamples = [];
      repRecords = [];
      symSamples = [];
      latestUserAngle = null;
      latestSymDiff = null;
      const ex = getExercise();
      currentRefAngle = computeRefAngle(ex.id, 0);
      if (guideCanvas) drawGuideFigure(guideCanvas, ex.id, 0, currentRefAngle);
      if (curveCanvas) renderDualCurveCanvas(curveCanvas, rolling, profile(), getLang(), true);
      updateText();
      updateReadouts();
    }

    function pushSample(userAngle, symDiff = null, customTimeSec = null) {
      latestUserAngle = userAngle == null ? null : Number(userAngle);
      if (symDiff != null && Number.isFinite(symDiff)) {
        latestSymDiff = Math.abs(symDiff);
        symSamples.push(latestSymDiff);
        if (symSamples.length > 300) symSamples.shift();
      }
      if (customTimeSec != null) {
        simTime = Math.max(simTime, customTimeSec);
        lastCurveDraw = performance.now();
        const phase = (customTimeSec * pace) / BASE_CYCLE_SEC;
        currentRefAngle = computeRefAngle(getExercise().id, phase);
        const s = { t: customTimeSec, ref: currentRefAngle, user: latestUserAngle };
        rolling.push(s);
        if (rolling.length > 260) rolling.shift();
        if (latestUserAngle != null) sessionSamples.push(s);
        if (curveCanvas) renderDualCurveCanvas(curveCanvas, rolling, profile(), getLang(), true, false);
        updateReadouts();
      }
    }

    function recordRep(repInfo) {
      if (!repInfo) return;
      repRecords.push(repInfo);
      updateReadouts();
    }

    function getSessionSummary() {
      const ex = getExercise();
      const base = computeMetrics(
        sessionSamples.length ? sessionSamples : rolling,
        repRecords,
        symSamples,
        ex
      );
      return {
        ...base,
        samples: (sessionSamples.length ? sessionSamples : rolling).slice(),
        profile: profile(),
      };
    }

    function drawSummaryChart(canvas, summary, lang) {
      if (!canvas || !summary?.samples?.length) return;
      renderDualCurveCanvas(canvas, summary.samples, summary.profile || profile(), lang, false, true);
    }

    playBtn?.addEventListener('click', () => {
      playing = !playing;
      updateText();
    });

    paceBtn?.addEventListener('click', () => {
      pace = pace === 1 ? 0.75 : 1;
      updateText();
    });

    reset();

    return {
      start,
      stop,
      reset,
      pushSample,
      recordRep,
      getReferenceAngle: () => Math.round(currentRefAngle),
      getSessionSummary,
      drawSummaryChart,
      refresh() {
        const ex = getExercise();
        const phase = (simTime * pace) / BASE_CYCLE_SEC;
        currentRefAngle = computeRefAngle(ex.id, phase);
        if (guideCanvas) drawGuideFigure(guideCanvas, ex.id, cycleProgress(phase), currentRefAngle);
        if (curveCanvas) renderDualCurveCanvas(curveCanvas, rolling, profile(), getLang(), true);
        updateText();
        updateReadouts();
      },
    };
  }

  global.createLiveGuideAndCurve = createLiveGuideAndCurve;
})(window);
