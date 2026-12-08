/**
 * Pure-browser MediaPipe Pose Landmarker (WASM) controller for the Rehab Motion Lab H5 App.
 *
 * Real on-device inference is preserved end-to-end:
 *   camera → getUserMedia → PoseLandmarker.detectForVideo → 10 joint angles → rep counter
 *
 * The controller only owns the tracking loop and the skeleton overlay. All HUD chrome
 * (ROM gauge, gate LED, telemetry chips) is driven through the callbacks below.
 */
(function (global) {
  'use strict';

  const MEDIAPIPE_PKG = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
  const MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

  const JOINTS = [
    ['shoulder', [13, 11, 23], [14, 12, 24]],
    ['elbow', [11, 13, 15], [12, 14, 16]],
    ['hip', [11, 23, 25], [12, 24, 26]],
    ['knee', [23, 25, 27], [24, 26, 28]],
    ['ankle', [25, 27, 31], [26, 28, 32]],
  ];

  const GAUGE_LENGTH = 264; // length of the half-circle ROM arc path

  function createLivePoseController(options) {
    const {
      videoEl,
      canvasEl,
      cameraSelectEl,
      startBtn,
      stopBtn,
      placeholderEl,
      stageEl = null,
      statusEl,
      repEl,
      angleEl,
      gateEl,
      gateWrapEl = null,
      romFillEl = null,
      gaugeEl = null,
      getExercise,
      getLang,
      onRepCompleted,
      onTelemetry,
    } = options;

    const ctx = canvasEl.getContext('2d');
    let session = null;
    let cameras = [];
    let repCount = 0;
    let repPhase = 'up';

    function present(pt) {
      return pt && (pt.visibility ?? 1) >= 0.5;
    }

    function computeAngle(points, [i1, i2, i3]) {
      const [a, b, c] = [points[i1], points[i2], points[i3]];
      if (![a, b, c].every(present)) return null;
      const ux = (a.x - b.x) * canvasEl.width;
      const uy = (a.y - b.y) * canvasEl.height;
      const vx = (c.x - b.x) * canvasEl.width;
      const vy = (c.y - b.y) * canvasEl.height;
      if (!Math.hypot(ux, uy) || !Math.hypot(vx, vy)) return null;
      const rad = Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy);
      return Math.round((rad * 180) / Math.PI);
    }

    function avg(a, b) {
      if (a != null && b != null) return Math.round((a + b) / 2);
      return a != null ? a : b;
    }

    function setGate(ok, label) {
      if (gateEl) {
        gateEl.textContent = label;
        gateEl.classList.toggle('warn', !ok);
      }
      if (gateWrapEl) gateWrapEl.classList.toggle('warn', !ok);
    }

    function setRom(pct) {
      if (romFillEl) romFillEl.style.width = `${pct}%`;
      if (gaugeEl) gaugeEl.style.strokeDashoffset = String(GAUGE_LENGTH * (1 - pct / 100));
    }

    function pulseRep() {
      if (!repEl) return;
      repEl.classList.remove('pulse');
      void repEl.offsetWidth; // restart the animation
      repEl.classList.add('pulse');
    }

    function resetReps() {
      repCount = 0;
      repPhase = 'up';
      const ex = getExercise();
      if (repEl) repEl.textContent = `0 / ${ex.targetReps}`;
      setRom(0);
      if (angleEl) angleEl.textContent = '—';
    }

    function updateTelemetry(points) {
      const readings = {};
      for (const [name, leftIdx, rightIdx] of JOINTS) {
        const lDeg = computeAngle(points, leftIdx);
        const rDeg = computeAngle(points, rightIdx);
        readings[name] = { left: lDeg, right: rDeg };

        // Legacy telemetry table cells (kept for backward compatibility).
        const lCell = document.getElementById(`ang-l-${name}`);
        const rCell = document.getElementById(`ang-r-${name}`);
        if (lCell) lCell.textContent = lDeg != null ? `${lDeg}°` : '—';
        if (rCell) rCell.textContent = rDeg != null ? `${rDeg}°` : '—';
      }

      const ex = getExercise();
      const lang = getLang();
      let primary = null;
      if (ex.liveAngleKey === 'hipAvg') primary = avg(readings.hip.left, readings.hip.right);
      else if (ex.liveAngleKey === 'elbowAvg') primary = avg(readings.elbow.left, readings.elbow.right);
      else primary = avg(readings.knee.left, readings.knee.right);

      if (primary == null) {
        if (angleEl) angleEl.textContent = '—';
        setGate(false, lang === 'zh' ? '不可评估（请后退入镜）' : 'Not Assessable (Step Back)');
        setRom(0);
        if (onTelemetry) onTelemetry({ readings, primary: null, pct: 0, assessable: false });
        return;
      }

      if (angleEl) angleEl.textContent = `${primary}°`;
      setGate(true, lang === 'zh' ? '可评估 · 追踪正常' : 'Assessable');

      const span = Math.max(15, ex.upThresholdDeg - ex.downThresholdDeg);
      const pct = Math.max(0, Math.min(100, Math.round(((ex.upThresholdDeg - primary) / span) * 100)));
      setRom(pct);

      if (repPhase === 'up' && primary <= ex.downThresholdDeg) {
        repPhase = 'down';
      } else if (repPhase === 'down' && primary >= ex.upThresholdDeg) {
        repPhase = 'up';
        repCount += 1;
        if (repEl) repEl.textContent = `${repCount} / ${ex.targetReps}`;
        pulseRep();
        if (onRepCompleted) onRepCompleted(repCount, ex);
      }

      if (onTelemetry) onTelemetry({ readings, primary, pct, assessable: true });
    }

    function drawFrame(points, connections) {
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      updateTelemetry(points);
      if (!points.length) return;

      const w = canvasEl.width;
      const h = canvasEl.height;
      const lw = Math.max(3, w / 210);

      // Glowing gradient limbs.
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#a8f5c2');
      grad.addColorStop(0.55, '#8ff0b6');
      grad.addColorStop(1, '#6fe3a0');

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = lw;
      ctx.strokeStyle = grad;
      ctx.shadowColor = 'rgba(168, 245, 194, 0.85)';
      ctx.shadowBlur = lw * 4;

      ctx.beginPath();
      for (const { start, end } of connections) {
        const [a, b] = [points[start], points[end]];
        if (!present(a) || !present(b)) continue;
        ctx.moveTo(a.x * w, a.y * h);
        ctx.lineTo(b.x * w, b.y * h);
      }
      ctx.stroke();

      // Keypoints with a soft halo and a bright core.
      ctx.shadowBlur = lw * 5;
      for (const pt of points.filter(present)) {
        const x = pt.x * w;
        const y = pt.y * h;

        const halo = ctx.createRadialGradient(x, y, 0, x, y, lw * 3.4);
        halo.addColorStop(0, 'rgba(168, 245, 194, 0.55)');
        halo.addColorStop(1, 'rgba(168, 245, 194, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, lw * 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f2fff6';
        ctx.beginPath();
        ctx.arc(x, y, lw * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
    }

    async function refreshCameras() {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      try {
        const list = await navigator.mediaDevices.enumerateDevices();
        cameras = list.filter((d) => d.kind === 'videoinput' && d.deviceId);
        const currentVal = session?.activeDeviceId || cameraSelectEl.value;
        const lang = getLang();
        cameraSelectEl.replaceChildren(
          new Option(lang === 'zh' ? '系统默认摄像头' : 'System default camera', ''),
          ...cameras.map((c, idx) => new Option(c.label || `Camera ${idx + 1}`, c.deviceId))
        );
        cameraSelectEl.value = cameras.some((c) => c.deviceId === currentVal) ? currentVal : '';
      } catch {
        // Fallback to system default camera.
      }
    }

    function release(current) {
      cancelAnimationFrame(current.raf);
      current.stream?.getTracks().forEach((t) => t.stop());
      videoEl.srcObject = null;
      placeholderEl.hidden = false;
      stageEl?.classList.remove('is-live');
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    }

    function stop() {
      if (!session) return;
      const cur = session;
      session = null;
      release(cur);
      cur.detector?.close();
      stopBtn.hidden = true;
      startBtn.disabled = false;
      setGate(true, getLang() === 'zh' ? '待机' : 'Ready');
      statusEl.textContent = getLang() === 'zh' ? '摄像头已关闭。' : 'Camera is off.';
    }

    function loop(cur, now) {
      if (session !== cur) return;
      try {
        if (videoEl.readyState >= 2 && videoEl.currentTime !== cur.lastVideoTime && now - cur.lastTick >= 65) {
          cur.lastVideoTime = videoEl.currentTime;
          cur.lastTick = now;
          if (canvasEl.width !== videoEl.videoWidth || canvasEl.height !== videoEl.videoHeight) {
            canvasEl.width = videoEl.videoWidth;
            canvasEl.height = videoEl.videoHeight;
          }
          const result = cur.detector.detectForVideo(videoEl, now);
          const pts = result.landmarks?.[0] ?? [];
          drawFrame(pts, cur.connections);
          const visible = pts.length > 0;
          if (cur.visible !== visible) {
            cur.visible = visible;
            statusEl.textContent = visible
              ? getLang() === 'zh'
                ? '正在实时追踪关节动作…'
                : 'Tracking joints in real time…'
              : getLang() === 'zh'
                ? '未检测到完整人体，请后退保持全身入镜。'
                : 'Step back so your full body is visible.';
          }
        }
        cur.raf = requestAnimationFrame((t) => loop(cur, t));
      } catch {
        stop();
        statusEl.textContent =
          getLang() === 'zh' ? '追踪已停止，请重新开启摄像头。' : 'Tracking stopped. Restart camera to retry.';
      }
    }

    async function start(prev = null) {
      if (session && session !== prev) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        statusEl.textContent =
          getLang() === 'zh'
            ? '当前环境不支持摄像头权限，请在 HTTPS 或 localhost 下打开。'
            : 'Camera API unavailable. Open over HTTPS or localhost.';
        return;
      }

      const deviceId = cameraSelectEl.value;
      const cur = { lastTick: -Infinity, detector: prev?.detector, connections: prev?.connections };
      session = cur;
      if (prev) release(prev);

      startBtn.disabled = true;
      stopBtn.hidden = false;
      statusEl.textContent = getLang() === 'zh' ? '正在请求摄像头权限…' : 'Requesting camera permission…';

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, ...(deviceId ? { deviceId: { exact: deviceId } } : {}) },
          audio: false,
        });
        if (session !== cur) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        cur.stream = stream;
        cur.activeDeviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId || deviceId;
        refreshCameras();

        videoEl.srcObject = stream;
        placeholderEl.hidden = true;
        stageEl?.classList.add('is-live');
        await videoEl.play();
        if (session !== cur) return;

        if (!cur.detector) {
          statusEl.textContent =
            getLang() === 'zh' ? '正在加载浏览器端 MediaPipe 模型…' : 'Loading browser MediaPipe pose model…';
          const { FilesetResolver, PoseLandmarker } = await import(`${MEDIAPIPE_PKG}/+esm`);
          if (session !== cur) return;
          const vision = await FilesetResolver.forVisionTasks(`${MEDIAPIPE_PKG}/wasm`);
          if (session !== cur) return;
          const detector = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: MODEL_URL },
            runningMode: 'VIDEO',
            numPoses: 1,
          });
          if (session !== cur) {
            detector.close();
            return;
          }
          cur.detector = detector;
          cur.connections = PoseLandmarker.POSE_CONNECTIONS;
        }

        cur.raf = requestAnimationFrame((t) => loop(cur, t));
      } catch (err) {
        if (session !== cur) return;
        stop();
        statusEl.textContent =
          err && err.name === 'NotAllowedError'
            ? getLang() === 'zh'
              ? '摄像头权限被拒绝，请在浏览器地址栏允许访问后重试。'
              : 'Camera permission denied. Allow camera access and retry.'
            : getLang() === 'zh'
              ? '未能打开摄像头，请检查连接或设备占用情况。'
              : 'Could not open camera. Check device connection.';
      }
    }

    startBtn.addEventListener('click', () => start());
    stopBtn.addEventListener('click', stop);
    cameraSelectEl.addEventListener('change', () => {
      if (session) start(session);
    });
    window.addEventListener('pagehide', stop);
    refreshCameras();
    resetReps();

    return {
      stop,
      start,
      resetReps,
      refreshCameras,
      getReps: () => repCount,
      isRunning: () => Boolean(session),
    };
  }

  global.createLivePoseController = createLivePoseController;
})(window);
