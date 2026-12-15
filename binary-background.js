(() => {
  window.startBinaryBackground = (canvas, toggle, theme) => {
    const context = canvas?.getContext('2d');
    if (!context) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const forcedColors = matchMedia('(forced-colors: active)');
    const pauseIcon = toggle.querySelector('[data-binary-icon="pause"]');
    const playIcon = toggle.querySelector('[data-binary-icon="play"]');
    let paused = false;
    let frame;
    let lastFrame;
    let elapsed = 0;
    let lastScrollY = Math.max(0, window.scrollY);
    let scrollImpulse = 0;
    let playbackSpeed = 1;
    let width, height, rowHeight, primary, secondary;
    let streams = [];

    function paint() {
      context.clearRect(0, 0, width, height);
      for (const stream of streams) {
        const {x, offset, speed, length, parity, color} = stream;
        const span = height + length * rowHeight;
        const head = (offset + elapsed * speed) % span;
        context.fillStyle = color ? secondary : primary;
        for (let index = 0; index < length; index++) {
          const y = head - index * rowHeight;
          if (y < -rowHeight || y > height + rowHeight) continue;
          const strength = 1 - index / length;
          context.globalAlpha = 0.5 * strength * strength;
          context.fillText((index + parity) % 2 === 0 ? '1' : '0', x, y);
        }
      }
    }

    function animate(now) {
      if (lastFrame === undefined || now - lastFrame >= 30) {
        const seconds = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, 0.08);
        const speedRange = scrollImpulse >= 0 ? 1.8 : 0.75;
        const targetSpeed = 1 + scrollImpulse * speedRange;
        playbackSpeed += (targetSpeed - playbackSpeed) * (1 - Math.exp(-seconds * 12));
        scrollImpulse *= Math.exp(-seconds * 3);
        elapsed += seconds * playbackSpeed;
        lastFrame = now;
        paint();
      }
      frame = requestAnimationFrame(animate);
    }

    function updatePlayback() {
      cancelAnimationFrame(frame);
      lastFrame = undefined;
      lastScrollY = Math.max(0, window.scrollY);
      scrollImpulse = 0;
      playbackSpeed = 1;
      toggle.hidden = reducedMotion.matches || forcedColors.matches;
      if (forcedColors.matches || document.hidden) return;
      paint();
      if (!paused && !reducedMotion.matches) frame = requestAnimationFrame(animate);
    }

    function refreshColors() {
      const style = getComputedStyle(document.body);
      primary = style.getPropertyValue('--binary-primary').trim();
      secondary = style.getPropertyValue('--binary-secondary').trim();
      if (!forcedColors.matches && !document.hidden) paint();
    }

    function resize() {
      ({width, height} = canvas.getBoundingClientRect());
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const fontSize = width < 640 ? 12 : 15;
      rowHeight = fontSize * 1.65;
      context.font = `600 ${fontSize}px ui-monospace, Consolas, monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      const columns = Math.min(84, Math.max(1, Math.floor(width / (fontSize * 1.9))));
      streams = Array.from({length: columns}, (_, index) => {
        const length = 8 + Math.floor(Math.random() * 10);
        return {
          x: (index + 0.5) * width / columns,
          offset: Math.random() * (height + length * rowHeight),
          speed: 42 + Math.random() * 58,
          length,
          parity: index % 2,
          color: index % 3 === 0
        };
      });
      refreshColors();
      updatePlayback();
    }

    function respondToScroll() {
      const scrollY = Math.max(0, window.scrollY);
      const distance = scrollY - lastScrollY;
      lastScrollY = scrollY;
      if (!distance || paused || document.hidden || reducedMotion.matches || forcedColors.matches) return;

      const carry = Math.sign(distance) === Math.sign(scrollImpulse) ? scrollImpulse : 0;
      scrollImpulse = Math.max(-1, Math.min(1, carry + distance / 72));
    }

    toggle.addEventListener('click', () => {
      paused = !paused;
      const label = paused ? 'Play background animation' : 'Pause background animation';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      pauseIcon.hidden = paused;
      playIcon.hidden = !paused;
      updatePlayback();
    });
    theme.addEventListener('click', refreshColors);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', respondToScroll, {passive: true});
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
    forcedColors.addEventListener('change', resize);
    resize();
  };
})();
