(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const easeOut = value => value * (2 - value);
  const assemblyDuration = 880;
  const travelDuration = 455;
  const weaveDuration = 315;

  // Each route enters the metal from a screen corner and follows its curved surface.
  const ribbonRoutes = [
    {corner: [-1, -1], path: [
      [[0.11, 0.41], [0.20, 0.29], [0.32, 0.32], [0.42, 0.44]],
      [[0.42, 0.44], [0.50, 0.51], [0.55, 0.60], [0.62, 0.65]]
    ]},
    {corner: [1, 1], path: [
      [[0.92, 0.56], [0.88, 0.70], [0.80, 0.78], [0.71, 0.79]],
      [[0.71, 0.79], [0.63, 0.83], [0.56, 0.80], [0.50, 0.75]]
    ]},
    {corner: [1, -1], path: [
      [[0.90, 0.24], [0.85, 0.10], [0.74, 0.10], [0.65, 0.16]],
      [[0.65, 0.16], [0.55, 0.23], [0.52, 0.34], [0.48, 0.43]]
    ]},
    {corner: [-1, 1], path: [
      [[0.07, 0.71], [0.07, 0.83], [0.13, 0.91], [0.24, 0.89]],
      [[0.24, 0.89], [0.35, 0.86], [0.40, 0.70], [0.45, 0.58]]
    ]}
  ];

  function pointOnCurve([start, bend, approach, end], t) {
    const u = 1 - t;
    const startWeight = u ** 3;
    const bendWeight = 3 * u ** 2 * t;
    const approachWeight = 3 * u * t ** 2;
    const endWeight = t ** 3;
    return {
      x: startWeight * start.x + bendWeight * bend.x + approachWeight * approach.x + endWeight * end.x,
      y: startWeight * start.y + bendWeight * bend.y + approachWeight * approach.y + endWeight * end.y
    };
  }

  function paintRibbon(context, curve, progress, width) {
    const head = clamp(progress);
    const tail = clamp(progress - 0.48);
    if (head <= tail) return;

    const left = [];
    const right = [];
    const [start, bend, approach, end] = curve;
    for (let index = 0; index <= 32; index++) {
      const fraction = index / 32;
      const t = tail + (head - tail) * fraction;
      const u = 1 - t;
      const {x, y} = pointOnCurve(curve, t);
      const dx = u ** 2 * (bend.x - start.x) + 2 * u * t * (approach.x - bend.x) + t ** 2 * (end.x - approach.x);
      const dy = u ** 2 * (bend.y - start.y) + 2 * u * t * (approach.y - bend.y) + t ** 2 * (end.y - approach.y);
      const halfWidth = width * Math.sin(Math.PI * fraction) * (0.45 + 0.55 * fraction) * clamp((head - tail) / 0.2);
      const normal = halfWidth / (Math.hypot(dx, dy) || 1);
      left.push([x - dy * normal, y + dx * normal]);
      right.push([x + dy * normal, y - dx * normal]);
    }

    const points = left.concat(right.reverse());
    const highlight = context.createLinearGradient(...left[0], ...left[left.length - 1]);
    highlight.addColorStop(0, 'rgba(107, 48, 218, 0)');
    highlight.addColorStop(0.5, 'rgba(123, 54, 237, 0.56)');
    highlight.addColorStop(0.82, 'rgba(203, 145, 255, 0.95)');
    highlight.addColorStop(1, 'rgba(241, 217, 255, 0.45)');
    context.fillStyle = highlight;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fill();
  }

  function pointOnRibbon(path, progress) {
    const position = progress * path.length;
    const segment = Math.min(Math.floor(position), path.length - 1);
    return pointOnCurve(path[segment], position - segment);
  }

  function paintWovenLogo(context, image, brush, ribbons, width, height, elapsed) {
    const brushSize = width * 0.24;
    context.globalCompositeOperation = 'source-over';
    context.clearRect(0, 0, width, height);

    for (const {path, age} of ribbons) {
      if (age <= travelDuration) continue;
      const progress = easeOut(clamp((age - travelDuration) / weaveDuration));
      const steps = Math.ceil(progress * 22);
      for (let index = 0; index <= steps; index++) {
        const position = Math.min(index / 22, progress);
        const {x, y} = pointOnRibbon(path, position);
        context.globalAlpha = ease(clamp((progress - position) * 8 + progress));
        context.drawImage(brush, x - brushSize / 2, y - brushSize / 2, brushSize, brushSize);
      }
    }

    // Fill in the last soft edges in the common mask, then texture it with one image.
    context.globalAlpha = ease(clamp((elapsed - 655) / (assemblyDuration - 655)));
    context.fillStyle = '#000';
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-in';
    context.drawImage(image, 0, 0, width, height);

    context.globalCompositeOperation = 'source-atop';
    for (const {path, age} of ribbons) {
      const progress = clamp((age - travelDuration) / weaveDuration);
      if (progress <= 0 || progress >= 1) continue;
      const {x, y} = pointOnRibbon(path, easeOut(progress));
      const radius = width * 0.085;
      const glow = context.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, 'rgba(238, 216, 255, 0.65)');
      glow.addColorStop(0.48, 'rgba(183, 116, 255, 0.25)');
      glow.addColorStop(1, 'rgba(183, 116, 255, 0)');
      context.globalAlpha = Math.sin(Math.PI * progress);
      context.fillStyle = glow;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    context.globalAlpha = 1;
  }

  window.playSiteIntro = async destination => {
    const root = document.documentElement;
    const intro = document.querySelector('.site-intro');
    if (!root.classList.contains('has-site-intro')) {
      intro.remove();
      return;
    }

    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const controller = new AbortController();
    const {signal} = controller;
    const image = intro.querySelector('img');
    const backdrop = intro.querySelector('.site-intro-backdrop');
    const canvas = intro.querySelector('canvas');
    let frame;
    const timeout = setTimeout(finish, 2000);

    function finish() {
      controller.abort();
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      root.classList.remove('has-site-intro');
      intro.remove();
    }

    for (const type of ['pointerdown', 'keydown', 'scroll', 'resize', 'pagehide']) {
      window.addEventListener(type, finish, {once: true, passive: true, signal});
    }
    motion.addEventListener('change', finish, {once: true, signal});

    try {
      await image.decode();
    } catch {
      finish();
      return;
    }
    if (signal.aborted) return;

    const context = canvas.getContext('2d');
    if (!context || !motion.matches || window.scrollY || document.hidden) {
      finish();
      return;
    }

    const {width, height} = intro.getBoundingClientRect();
    const {width: largeLogoWidth, height: largeLogoHeight} = image.getBoundingClientRect();
    const target = destination.getBoundingClientRect();
    const centerX = width / 2;
    const centerY = height / 2;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.scale(pixelRatio, pixelRatio);

    const wovenLogo = document.createElement('canvas');
    wovenLogo.width = Math.ceil(largeLogoWidth * pixelRatio);
    wovenLogo.height = Math.ceil(largeLogoHeight * pixelRatio);
    const weave = wovenLogo.getContext('2d');
    const brush = document.createElement('canvas');
    brush.width = brush.height = 128;
    const brushContext = brush.getContext('2d');
    if (!weave || !brushContext) {
      finish();
      return;
    }

    weave.scale(wovenLogo.width / largeLogoWidth, wovenLogo.height / largeLogoHeight);
    const edge = brushContext.createRadialGradient(64, 64, 0, 64, 64, 64);
    edge.addColorStop(0, '#000');
    edge.addColorStop(0.28, 'rgba(0, 0, 0, 0.9)');
    edge.addColorStop(0.68, 'rgba(0, 0, 0, 0.24)');
    edge.addColorStop(1, 'rgba(0, 0, 0, 0)');
    brushContext.fillStyle = edge;
    brushContext.fillRect(0, 0, 128, 128);

    const logoLeft = centerX - largeLogoWidth / 2;
    const logoTop = centerY - largeLogoHeight / 2;
    const routes = ribbonRoutes.map(({corner: [x, y], path}) => {
      const scaledPath = path.map(segment => segment.map(([u, v]) => ({x: u * largeLogoWidth, y: v * largeLogoHeight})));
      const [entry, tangent] = scaledPath[0];
      const end = {x: logoLeft + entry.x, y: logoTop + entry.y};
      return {
        path: scaledPath,
        curve: [
          {x: centerX + x * (centerX + 16), y: centerY + y * (centerY + 16)},
          {x: centerX + x * width * 0.17, y: centerY + y * height * 0.46},
          {x: end.x - (tangent.x - entry.x) * 1.6, y: end.y - (tangent.y - entry.y) * 1.6},
          end
        ]
      };
    });

    let startedAt;
    function draw(now) {
      startedAt ??= now;
      const elapsed = now - startedAt;
      const dock = ease(clamp((elapsed - assemblyDuration) / 580));
      if (dock >= 1) {
        finish();
        return;
      }

      context.clearRect(0, 0, width, height);
      const assembled = elapsed >= assemblyDuration;
      if (!assembled) {
        const ribbons = routes.map((route, index) => ({...route, age: elapsed - index * 26}));
        for (const {curve, age} of ribbons) {
          const travel = clamp(age / travelDuration);
          const flow = travel * travel * (2 - travel);
          const spill = clamp((age - travelDuration) / 240);
          context.globalAlpha = 1 - ease(spill);
          paintRibbon(context, curve, flow + spill * 0.48, largeLogoWidth * 0.044);
        }
        paintWovenLogo(weave, image, brush, ribbons, largeLogoWidth, largeLogoHeight, elapsed);
        context.globalAlpha = 1;
        context.drawImage(wovenLogo, logoLeft, logoTop, largeLogoWidth, largeLogoHeight);
      }

      backdrop.style.opacity = String(1 - ease(clamp((elapsed - assemblyDuration) / 410)));
      image.style.opacity = assembled ? '1' : '0';
      const scale = 1 + (target.width / largeLogoWidth - 1) * dock;
      const x = (target.left + target.width / 2 - centerX) * dock;
      const y = (target.top + target.height / 2 - centerY) * dock;
      image.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${scale})`;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  };
})();
