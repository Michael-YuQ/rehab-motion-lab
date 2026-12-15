/**
 * Pure-browser MediaPipe Pose Landmarker (WASM) controller for the Rehab Motion Lab H5 App.
 *
 * Real on-device inference is preserved end-to-end:
 *   camera → getUserMedia → PoseLandmarker.detectForVideo → 10 joint angles → rep counter
 *
 * The controller only owns the tracking loop and the skeleton overlay. All HUD chrome
 * (ROM meter, visibility indicator, joint table) is driven through the callbacks below.
 */
(function (global) {
  'use strict';

  // Resolve the pinned JS, WASM and model relative to this script, including on Pages.
  const files = new URL('./vendor/mediapipe/', document.currentScript.src);
  const MODEL_URL = new URL('pose_landmarker_lite.task', files).href;

  const JOINTS = [
    ['shoulder', [13, 11, 23], [14, 12, 24]],
    ['elbow', [11, 13, 15], [12, 14, 16]],
    ['hip', [11, 23, 25], [12, 24, 26]],
    ['knee', [23, 25, 27], [24, 26, 28]],
    ['ankle', [25, 27, 31], [26, 28, 32]],
  ];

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
      getExercise,
      getLang,
      onRepCompleted,
      onTelemetry,
      onRunningChange,
    } = options;

    const ctx = canvasEl.getContext('2d');
    let session = null;
    let cameras = [];
    let repCount = 0;
    let repPhase = 'up';
    let repMinAngle = Infinity;
    let repMaxAngle = -Infinity;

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
    }

    function resetReps() {
      repCount = 0;
      repPhase = 'up';
      repMinAngle = Infinity;
      repMaxAngle = -Infinity;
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

      }

      const ex = getExercise();
      const lang = getLang();
      let primary = null;
      let symDiff = null;
      if (ex.liveAngleKey === 'hipAvg') {
        primary = avg(readings.hip.left, readings.hip.right);
        if (readings.hip.left != null && readings.hip.right != null) symDiff = Math.abs(readings.hip.left - readings.hip.right);
      } else if (ex.liveAngleKey === 'elbowAvg') {
        primary = avg(readings.elbow.left, readings.elbow.right);
        if (readings.elbow.left != null && readings.elbow.right != null) symDiff = Math.abs(readings.elbow.left - readings.elbow.right);
      } else {
        primary = avg(readings.knee.left, readings.knee.right);
        if (readings.knee.left != null && readings.knee.right != null) symDiff = Math.abs(readings.knee.left - readings.knee.right);
      }

      if (primary == null) {
        if (angleEl) angleEl.textContent = '—';
        setGate(false, lang === 'zh' ? '请调整机位' : 'Adjust position');
        setRom(0);
        if (onTelemetry) onTelemetry({ readings, primary: null, pct: 0, assessable: false, symDiff: null });
        return;
      }

      if (angleEl) angleEl.textContent = `${primary}°`;
      setGate(true, lang === 'zh' ? '追踪中' : 'Tracking');

      const span = Math.max(15, ex.upThresholdDeg - ex.downThresholdDeg);
      const pct = Math.max(0, Math.min(100, Math.round(((ex.upThresholdDeg - primary) / span) * 100)));
      setRom(pct);

      repMinAngle = Math.min(repMinAngle, primary);
      repMaxAngle = Math.max(repMaxAngle, primary);

      if (repPhase === 'up' && primary <= ex.downThresholdDeg) {
        repPhase = 'down';
      } else if (repPhase === 'down' && primary >= ex.upThresholdDeg) {
        repPhase = 'up';
        repCount += 1;
        const depthPct = Math.min(115, Math.max(0, Math.round(((ex.upThresholdDeg - repMinAngle) / span) * 100)));
        const repInfo = { rep: repCount, minAngle: repMinAngle, maxAngle: repMaxAngle, depthPct };
        repMinAngle = primary;
        repMaxAngle = primary;
        if (repEl) repEl.textContent = `${repCount} / ${ex.targetReps}`;
        if (onRepCompleted) onRepCompleted(repCount, ex, repInfo);
      }

      if (onTelemetry) onTelemetry({ readings, primary, pct, assessable: true, symDiff });
    }

    function drawFrame(points, connections) {
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      updateTelemetry(points);
      if (!points.length) return;

      const w = canvasEl.width;
      const h = canvasEl.height;
      const lw = Math.max(3, w / 210);

      // Dual strokes stay legible against light and dark clothing.
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = lw + 2;
      ctx.strokeStyle = 'rgba(18,23,21,.68)';
      ctx.beginPath();
      for (const { start, end } of connections) {
        const [a, b] = [points[start], points[end]];
        if (!present(a) || !present(b)) continue;
        ctx.moveTo(a.x * w, a.y * h);
        ctx.lineTo(b.x * w, b.y * h);
      }
      ctx.stroke();

      ctx.lineWidth = lw;
      ctx.strokeStyle = 'rgba(255,255,255,.92)';
      ctx.stroke();
      ctx.lineWidth = Math.max(1.5, lw * .45);
      ctx.strokeStyle = '#163B2F';
      ctx.fillStyle = '#fff';
      for (const pt of points.filter(present)) {
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, lw * 1.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    async function refreshCameras() {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      try {
        const list = await navigator.mediaDevices.enumerateDevices();
        cameras = list.filter((d) => d.kind === 'videoinput' && d.deviceId);
        const currentVal = session?.activeDeviceId || cameraSelectEl.value;
        const lang = getLang();
        cameraSelectEl.replaceChildren(
          new Option(lang === 'zh' ? '默认摄像头' : 'Default camera', ''),
          ...cameras.map((c, idx) => new Option(c.label || (lang === 'zh' ? '摄像头 ' : 'Camera ') + (idx + 1), c.deviceId))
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
      repPhase = 'up';
      angleEl.textContent = '—';
      setRom(0);
      onTelemetry?.({ readings: {}, primary: null, pct: 0, assessable: false });
      onRunningChange?.(false);
      stopBtn.hidden = true;
      startBtn.hidden = false;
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
          if (cur.visible !== visible || cur.language !== getLang()) {
            cur.visible = visible;
            cur.language = getLang();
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

      startBtn.hidden = true;
      startBtn.disabled = true;
      onRunningChange?.(true);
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
          cur.loading = true;
          statusEl.textContent =
            getLang() === 'zh' ? '正在加载浏览器端 MediaPipe 模型…' : 'Loading browser MediaPipe pose model…';
          const { FilesetResolver, PoseLandmarker } = await import(new URL('vision_bundle.mjs', files).href);
          if (session !== cur) return;
          const vision = await FilesetResolver.forVisionTasks(new URL('wasm', files).href);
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
          cur.loading = false;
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
            : cur.loading
              ? getLang() === 'zh' ? '无法加载姿态模型，请重试。' : 'Could not load the pose model. Please retry.'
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
