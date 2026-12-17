(() => {
  window.startBinaryBackground = (canvas, toggle, theme) => {
    const context = canvas?.getContext('2d');
    const strips = document.createElement('canvas');
    const stripContext = strips.getContext('2d');
    if (!context || !stripContext) return;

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
    const lengths = [8, 12, 17];
    let width, height, rowHeight, fontSize, stripWidth, stripSlotHeight;
    let streams = [];
    let pointer;
    let glitchColor;

    function drawGlitches(stream, head, cursor) {
      const radius = 46;
      const dx = stream.x - cursor.x;
      if (Math.abs(dx) >= radius) return;

      const length = lengths[stream.lengthIndex];
      for (let index = 0; index < length; index++) {
        const y = head - index * rowHeight;
        if (y < 0 || y > height) continue;
        const distance = Math.hypot(dx, y - cursor.y);
        if (distance >= radius) continue;

        const influence = 1 - distance / radius;
        const phase = Math.floor((lastFrame || 0) / 75) + index * 17 + stream.stripColumn * 11;
        const original = (index + stream.stripColumn) % 2 === 0 ? '1' : '0';
        const digit = phase % 5 === 0 ? original : original === '1' ? '0' : '1';
        const jitter = (phase % 5 - 2) * influence;
        context.clearRect(stream.x - stripWidth / 2, y - rowHeight / 2, stripWidth, rowHeight);
        context.save();
        context.fillStyle = glitchColor;
        context.shadowColor = glitchColor;
        context.shadowBlur = 8 * influence;
        context.globalAlpha = 0.28 + 0.72 * influence;
        context.fillText(digit, stream.x + jitter, y);
        context.globalAlpha = 0.24 * influence;
        context.fillText(original, stream.x - jitter * 1.5, y + 2);
        context.restore();
      }
    }

    function paint() {
      context.clearRect(0, 0, width, height);
      let cursor;
      if (pointer && !paused && !reducedMotion.matches) {
        const rect = canvas.getBoundingClientRect();
        cursor = {x: pointer.x - rect.left, y: pointer.y - rect.top};
      }
      for (const stream of streams) {
        const {x, offset, speed, lengthIndex, stripColumn, opacity} = stream;
        const stripHeight = lengths[lengthIndex] * rowHeight;
        const span = height + stripHeight;
        const head = (offset + elapsed * speed) % span;
        context.globalAlpha = opacity;
        context.drawImage(strips,
          stripColumn * stripWidth, (lengthIndex + 1) * stripSlotHeight - stripHeight, stripWidth, stripHeight,
          x - stripWidth / 2, head - stripHeight + rowHeight / 2, stripWidth, stripHeight);
        if (cursor) drawGlitches(stream, head, cursor);
      }
    }

    function animate(now) {
      if (lastFrame === undefined || now - lastFrame >= 15) {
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

    function prepareStrips() {
      const style = getComputedStyle(document.body);
      const palette = ['--binary-primary', '--binary-secondary'].map(name => style.getPropertyValue(name).trim());
      glitchColor = style.getPropertyValue('--binary-glitch').trim();
      stripContext.clearRect(0, 0, strips.width, strips.height);
      stripContext.font = `600 ${fontSize}px ${style.getPropertyValue('--heading-font').trim()}`;
      stripContext.textAlign = 'center';
      stripContext.textBaseline = 'middle';
      context.font = stripContext.font;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      lengths.forEach((length, row) => {
        for (let column = 0; column < 4; column++) {
          stripContext.fillStyle = palette[column < 2 ? 0 : 1];
          stripContext.shadowColor = stripContext.fillStyle;
          stripContext.shadowBlur = 3;
          for (let index = 0; index < length; index++) {
            const strength = 1 - index / length;
            stripContext.globalAlpha = 0.65 * strength * strength;
            stripContext.fillText((index + column) % 2 === 0 ? '1' : '0',
              (column + 0.5) * stripWidth, (row + 1) * stripSlotHeight - (index + 0.5) * rowHeight);
          }
        }
      });
    }

    function resize() {
      ({width, height} = canvas.getBoundingClientRect());
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1, Math.sqrt(1_100_000 / Math.max(1, width * height)));
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      fontSize = width < 640 ? 12 : 15;
      rowHeight = Math.round(fontSize * 1.65);
      stripWidth = Math.ceil(fontSize * 1.4);
      stripSlotHeight = rowHeight * lengths[lengths.length - 1];
      strips.width = stripWidth * 4;
      strips.height = stripSlotHeight * lengths.length;
      const columns = Math.min(84, Math.max(1, Math.floor(width / (fontSize * 1.9))));
      streams = Array.from({length: columns}, (_, index) => {
        const lengthIndex = Math.floor(Math.random() * lengths.length);
        const position = (index + 0.5) / columns;
        return {
          x: position * width,
          offset: Math.random() * (height + lengths[lengthIndex] * rowHeight),
          speed: 42 + Math.random() * 58,
          lengthIndex,
          stripColumn: index % 2 + (index % 3 === 0 ? 2 : 0),
          opacity: 0.32 + 0.68 * Math.abs(2 * position - 1) ** 1.35
        };
      });
      prepareStrips();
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
    function refreshStrips() {
      prepareStrips();
      if (!forcedColors.matches && !document.hidden) paint();
    }
    theme.addEventListener('click', refreshStrips);
    const section = canvas.parentElement;
    section.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      pointer = {x: event.clientX, y: event.clientY};
    }, {passive: true});
    const clearPointer = () => { pointer = undefined; };
    section.addEventListener('pointerleave', clearPointer);
    section.addEventListener('pointercancel', clearPointer);
    window.addEventListener('resize', resize);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(section);
    }
    window.addEventListener('scroll', respondToScroll, {passive: true});
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
    forcedColors.addEventListener('change', resize);
    resize();
    document.fonts?.load('16px "DGIT Pixel"', '01').then(refreshStrips, () => {});
  };
})();
