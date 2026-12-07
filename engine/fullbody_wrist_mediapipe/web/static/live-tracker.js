(() => {
  const mediaPipe = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
  const model = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  const video = $('live-video');
  const preview = $('live-preview');
  const overlay = $('live-overlay');
  const context = overlay.getContext('2d');
  const cameraSelect = $('live-camera');
  const mediaDevices = navigator.mediaDevices;
  const startButton = $('live-start');
  const stopButton = $('live-stop');
  const joints = [
    ['shoulder', [13, 11, 23], [14, 12, 24]],
    ['elbow', [11, 13, 15], [12, 14, 16]],
    ['hip', [11, 23, 25], [12, 24, 26]],
    ['knee', [23, 25, 27], [24, 26, 28]],
    ['ankle', [25, 27, 31], [26, 28, 32]],
  ].flatMap(([joint, left, right]) => [
    { cell: $(`live-left-${joint}`), points: left },
    { cell: $(`live-right-${joint}`), points: right },
  ]);
  let session = null;
  let cameras = [];
  let cameraListRequest = 0;

  function renderCameraOptions() {
    const selected = session?.activeDeviceId || cameraSelect.value;
    const options = [new Option(translate('System default camera'), '')];
    cameras.forEach((camera, index) => {
      options.push(new Option(camera.label || translate('Camera {0}', index + 1), camera.deviceId));
    });
    cameraSelect.replaceChildren(...options);
    cameraSelect.value = cameras.some(camera => camera.deviceId === selected) ? selected : '';
    cameraSelect.disabled = cameras.length === 0;
  }

  async function refreshCameras() {
    if (!mediaDevices?.enumerateDevices) return;
    const request = ++cameraListRequest;
    try {
      const devices = await mediaDevices.enumerateDevices();
      if (request !== cameraListRequest) return;
      cameras = devices.filter(device => device.kind === 'videoinput' && device.deviceId);
      renderCameraOptions();
    } catch {
      // Camera tracking still works with the system default.
    }
  }

  function present(point) {
    return point && (point.visibility ?? 1) >= 0.5;
  }

  function angle(points, [first, center, last]) {
    const [a, b, c] = [points[first], points[center], points[last]];
    if (![a, b, c].every(present)) return '—';
    const ux = (a.x - b.x) * overlay.width;
    const uy = (a.y - b.y) * overlay.height;
    const vx = (c.x - b.x) * overlay.width;
    const vy = (c.y - b.y) * overlay.height;
    if (!Math.hypot(ux, uy) || !Math.hypot(vx, vy)) return '—';
    const radians = Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy);
    return `${Math.round(radians * 180 / Math.PI)}°`;
  }

  function draw(points, connections) {
    context.clearRect(0, 0, overlay.width, overlay.height);
    for (const { cell, points: triplet } of joints) {
      const reading = angle(points, triplet);
      if (cell.textContent !== reading) cell.textContent = reading;
    }
    context.lineWidth = Math.max(2, overlay.width / 280);
    context.lineCap = 'round';
    context.strokeStyle = '#d8ffc1';
    context.fillStyle = '#fff';
    context.beginPath();
    for (const { start, end } of connections) {
      const [a, b] = [points[start], points[end]];
      if (!present(a) || !present(b)) continue;
      context.moveTo(a.x * overlay.width, a.y * overlay.height);
      context.lineTo(b.x * overlay.width, b.y * overlay.height);
    }
    context.stroke();
    for (const point of points.filter(present)) {
      context.beginPath();
      context.arc(point.x * overlay.width, point.y * overlay.height, context.lineWidth, 0, Math.PI * 2);
      context.fill();
    }
  }

  function status(message) {
    setText('live-status', message);
  }

  function releaseCamera(current) {
    cancelAnimationFrame(current.frame);
    current.stream?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    preview.hidden = true;
    draw([], []);
  }

  function stop() {
    if (!session) return;
    const current = session;
    session = null;
    releaseCamera(current);
    current.detector?.close();
    stopButton.hidden = true;
    startButton.disabled = false;
    status('Camera is off.');
  }

  function track(current, now) {
    if (session !== current) return;
    try {
      if (video.readyState >= 2 && video.currentTime !== current.lastVideoTime &&
          now - current.lastUpdate >= 65) {
        current.lastVideoTime = video.currentTime;
        current.lastUpdate = now;
        if (overlay.width !== video.videoWidth || overlay.height !== video.videoHeight) {
          overlay.width = video.videoWidth;
          overlay.height = video.videoHeight;
        }
        const { landmarks } = current.detector.detectForVideo(video, now);
        const points = landmarks[0] ?? [];
        draw(points, current.connections);
        const tracking = points.length > 0;
        if (current.tracking !== tracking) {
          current.tracking = tracking;
          status(tracking ? 'Tracking your movement.' : 'Step back so your body is visible.');
        }
      }
      current.frame = requestAnimationFrame(time => track(current, time));
    } catch {
      stop();
      status('Tracking stopped. Restart the camera to try again.');
    }
  }

  async function start(previous = null) {
    if (session && session !== previous) return;
    if (!mediaDevices?.getUserMedia) {
      status('Camera access is unavailable here. Open the website on localhost or HTTPS in a browser that supports cameras.');
      return;
    }
    const deviceId = cameraSelect.value;
    const current = {
      lastUpdate: -Infinity,
      detector: previous?.detector,
      connections: previous?.connections,
    };
    session = current;
    if (previous) releaseCamera(previous);
    startButton.disabled = true;
    stopButton.hidden = false;
    status(previous ? 'Switching camera…' : 'Waiting for camera permission…');
    let cameraReady = false;
    try {
      const stream = await mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
        },
        audio: false,
      });
      if (session !== current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      current.stream = stream;
      cameraReady = true;
      current.activeDeviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId || deviceId;
      refreshCameras();
      stream.getVideoTracks().forEach(track => track.addEventListener('ended', () => {
        if (session !== current) return;
        stop();
        status('The camera disconnected. Select another camera or reconnect it.');
        refreshCameras();
      }));
      video.srcObject = stream;
      preview.hidden = false;
      await video.play();
      if (session !== current) return;
      if (!current.detector) {
        status('Loading the tracking model…');
        const { FilesetResolver, PoseLandmarker } = await import(`${mediaPipe}/+esm`);
        if (session !== current) return;
        const vision = await FilesetResolver.forVisionTasks(`${mediaPipe}/wasm`);
        if (session !== current) return;
        const detector = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: model },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
        if (session !== current) {
          detector.close();
          return;
        }
        current.detector = detector;
        current.connections = PoseLandmarker.POSE_CONNECTIONS;
      }
      current.frame = requestAnimationFrame(time => track(current, time));
    } catch (error) {
      if (session !== current) return;
      stop();
      if (cameraReady) {
        status('Could not start tracking. Check your internet connection and try again.');
      } else if (error.name === 'NotAllowedError') {
        status('Camera permission was denied. Allow camera access in your browser and try again.');
      } else {
        status('Could not open the camera. Check that it is connected and available.');
        refreshCameras();
      }
    }
  }

  startButton.addEventListener('click', () => start());
  cameraSelect.addEventListener('change', () => {
    if (session) start(session);
  });
  $('live-refresh-cameras').addEventListener('click', refreshCameras);
  document.addEventListener('rehab-language-change', renderCameraOptions);
  mediaDevices?.addEventListener?.('devicechange', refreshCameras);
  renderCameraOptions();
  refreshCameras();
  stopButton.addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
  window.addEventListener('hashchange', () => {
    if ($('home-content')?.hidden) stop();
  });
})();
