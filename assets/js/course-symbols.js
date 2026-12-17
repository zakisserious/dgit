(() => {
  const width = 208;
  const height = 106;
  const turn = Math.PI * 2;
  const perLane = 32;
  const particleCount = perLane * 3;
  const scatterDuration = 5.45;
  const cellSize = 7;
  const columns = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  const cellHeads = new Int16Array(columns * rows);
  const cellLinks = new Int16Array(particleCount);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const formations = [
    (t, lane) => [(t - 0.5) * 59, Math.sin(t * turn * 1.25) * 7 + (lane - 1) * 5],
    (t, lane) => {
      const angle = t * turn + lane * 0.14;
      const radius = 10 + lane * 8;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.72];
    },
    (t, lane, index) => {
      const tile = Math.floor(index / 24);
      const cell = index % 24;
      return [(tile % 2 ? 15 : -15) + (cell % 6 - 2.5) * 3.1,
        (tile < 2 ? -9 : 9) + (Math.floor(cell / 6) - 1.5) * 3.1];
    },
    (t, lane) => {
      const angle = t * turn + lane * 0.09;
      return [Math.sin(angle) * (24 + lane * 4), Math.sin(angle * 2) * (8 + lane * 2) + (lane - 1) * 2];
    },
    (t, lane) => {
      const vertices = [[-26, 16], [0, -24], [26, 16]];
      const segment = Math.min(2, Math.floor(t * 3));
      const fraction = t * 3 - segment;
      const [x, y] = vertices[segment];
      const [nextX, nextY] = vertices[(segment + 1) % vertices.length];
      const size = 0.44 + lane * 0.28;
      return [(x + (nextX - x) * fraction) * size, (y + (nextY - y) * fraction) * size];
    },
    (t, lane) => [(t - 0.5) * 51, Math.abs(t - 0.5) * 43 - 12 + (lane - 1) * 4.7]
  ].map(formation => Array.from({length: particleCount}, (_, index) =>
    formation((index % perLane) / (perLane - 1), Math.floor(index / perLane), index)));

  function chooseFormation(symbol, symbols) {
    const reserved = new Set();
    for (const current of symbols) {
      reserved.add(current.formation);
      if (current.time < current.formationRelease) reserved.add(current.previousFormation);
    }
    const available = formations.map((_, index) => index).filter(index => !reserved.has(index));
    if (!available.length) {
      symbol.nextFormation = symbol.time + 0.25;
      return;
    }
    symbol.previousFormation = symbol.formation;
    symbol.formationRelease = symbol.time + 0.85;
    symbol.formation = available[Math.floor(Math.random() * available.length)];
    symbol.nextFormation = symbol.time + 4.4 + Math.random() * 2;
  }

  function arrange(symbol, seconds, still, symbols) {
    if (!still && symbol.time >= symbol.nextFormation) chooseFormation(symbol, symbols);
    const pattern = formations[symbol.formation];
    const sway = still ? 0 : Math.sin(symbol.time * 1.05 + symbol.index) * 0.19;
    const breath = still ? 1 : 1 + Math.cos(symbol.time * 1.6 + symbol.index) * 0.065;
    const blend = still ? 1 : 1 - Math.exp(-seconds * 5);
    const cos = Math.cos(sway) * breath;
    const sin = Math.sin(sway) * breath;
    for (const [index, dot] of symbol.dots.entries()) {
      const [x, y] = pattern[index];
      dot.x += (x * cos - y * sin - dot.x) * blend;
      dot.y += (x * sin + y * cos - dot.y) * blend;
    }
  }

  function hitsCluster(symbol, start, dx, dy) {
    const distanceSquared = dx * dx + dy * dy;
    return symbol.dots.some(dot => {
      const along = clamp(((dot.x - start.x) * dx + (dot.y - start.y) * dy) / distanceSquared, 0, 1);
      const x = start.x + along * dx - dot.x;
      const y = start.y + along * dy - dot.y;
      return x * x + y * y <= 6.5 * 6.5;
    });
  }

  function scatter(symbol, dx, dy) {
    const travel = Math.hypot(dx, dy);
    const push = 46 + Math.min(62, travel * 2);
    const direction = Math.atan2(dy, dx);
    for (const dot of symbol.dots) {
      const spread = direction + (Math.random() - 0.5) * turn;
      const kick = 21 + Math.random() * 97;
      dot.vx = dx / travel * push + Math.cos(spread) * kick;
      dot.vy = dy / travel * push + Math.sin(spread) * kick;
    }
    symbol.phase = 'scatter';
    symbol.age = 0;
    symbol.direction = dx >= 0 ? 1 : -1;
    symbol.center = {
      x: clamp(symbol.pointer.x, -56, 56),
      y: clamp(symbol.pointer.y, -15, 15)
    };
  }

  function advanceScatter(symbol, seconds) {
    symbol.age += seconds;
    const drag = Math.exp(-seconds * 2.65);
    const drift = clamp((symbol.age - 1) / 1.4, 0, 1) * seconds;
    for (const dot of symbol.dots) {
      const maxX = width / 2 - dot.radius - 3;
      const maxY = height / 2 - dot.radius - 3;
      const x = dot.x + dot.vx * seconds + Math.cos(symbol.age * 1.6 + dot.driftPhase) * 8 * drift;
      const y = dot.y + dot.vy * seconds + Math.sin(symbol.age * 1.45 + dot.driftPhase) * 6 * drift;
      dot.vx *= Math.abs(x) > maxX ? -0.18 : drag;
      dot.vy *= Math.abs(y) > maxY ? -0.18 : drag;
      dot.x = clamp(x, -maxX, maxX);
      dot.y = clamp(y, -maxY, maxY);
    }
    if (symbol.age < scatterDuration) return;

    symbol.phase = 'orbit';
    const {x, y} = symbol.center;
    const ordered = [...symbol.dots].sort((a, b) => (
      Math.atan2(a.y - y, a.x - x) - Math.atan2(b.y - y, b.x - x)
    ));
    ordered.forEach((dot, index) => {
      dot.angle = index / ordered.length * turn + (index % 3) * 0.12;
      dot.orbitRadius = 19 + (index % 3) * 8;
    });
  }

  function advanceOrbit(symbol, seconds) {
    const follow = 1 - Math.exp(-seconds * 6);
    const spread = 1 - Math.exp(-seconds * 2.9);
    symbol.center.x += (clamp(symbol.pointer.x, -57, 57) - symbol.center.x) * follow;
    symbol.center.y += (clamp(symbol.pointer.y, -17, 17) - symbol.center.y) * follow;
    for (const dot of symbol.dots) {
      dot.angle += seconds * symbol.direction * (0.62 + (38 - dot.orbitRadius) * 0.018);
      const x = symbol.center.x + Math.cos(dot.angle) * dot.orbitRadius;
      const y = symbol.center.y + Math.sin(dot.angle) * dot.orbitRadius * 0.82;
      dot.x += (x - dot.x) * spread;
      dot.y += (y - dot.y) * spread;
    }
  }

  function separateParticles(dots, seconds, scattering) {
    // Only check the same cell and its neighbors. Each pair is processed once.
    cellHeads.fill(-1);
    dots.forEach((dot, index) => {
      dot.cellX = clamp(Math.floor((dot.x + width / 2) / cellSize), 0, columns - 1);
      dot.cellY = clamp(Math.floor((dot.y + height / 2) / cellSize), 0, rows - 1);
      const cell = dot.cellY * columns + dot.cellX;
      cellLinks[index] = cellHeads[cell];
      cellHeads[cell] = index;
    });

    const strength = Math.min(0.48, seconds * 23);
    dots.forEach((dot, index) => {
      for (let row = Math.max(0, dot.cellY - 1); row <= Math.min(rows - 1, dot.cellY + 1); row++) {
        for (let column = Math.max(0, dot.cellX - 1); column <= Math.min(columns - 1, dot.cellX + 1); column++) {
          for (let other = cellHeads[row * columns + column]; other > index; other = cellLinks[other]) {
            const neighbor = dots[other];
            const dx = neighbor.x - dot.x;
            const dy = neighbor.y - dot.y;
            const spacing = dot.radius + neighbor.radius + 0.6;
            const squared = dx * dx + dy * dy;
            if (squared >= spacing * spacing) continue;

            const distance = Math.sqrt(squared);
            const normalX = distance > 0 ? dx / distance : (index % 2 ? -1 : 1);
            const normalY = distance > 0 ? dy / distance : 0;
            const push = (spacing - distance) * strength;
            dot.x -= normalX * push;
            dot.y -= normalY * push;
            neighbor.x += normalX * push;
            neighbor.y += normalY * push;

            if (scattering) {
              const approach = (dot.vx - neighbor.vx) * normalX + (dot.vy - neighbor.vy) * normalY;
              const bounce = Math.max(0, approach) * 0.44;
              dot.vx -= normalX * bounce;
              dot.vy -= normalY * bounce;
              neighbor.vx += normalX * bounce;
              neighbor.vy += normalY * bounce;
            }
          }
        }
      }
    });
  }

  function reactNearPointer(symbol, seconds) {
    const {pointer, dots, phase} = symbol;
    if (!pointer || seconds <= 0) return;
    if (phase === 'idle' && (Math.abs(pointer.x) > 68 || Math.abs(pointer.y) > 47)) return;

    const scattering = phase === 'scatter';
    const reach = phase === 'orbit' ? 22 : 31;
    for (const dot of dots) {
      const dx = dot.x - pointer.x;
      const dy = dot.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= reach) continue;
      const pressure = (1 - distance / reach) ** 2;
      const normalX = distance > 0 ? dx / distance : 1;
      const normalY = distance > 0 ? dy / distance : 0;
      const push = pressure * seconds * (scattering ? 110 : 76);
      dot.x += normalX * push;
      dot.y += normalY * push;
      if (scattering) {
        dot.vx += normalX * push * 5;
        dot.vy += normalY * push * 5;
      }
    }
    separateParticles(dots, seconds, scattering);
  }

  function draw(symbol, color, accent) {
    const {context, dots, phase} = symbol;
    context.clearRect(-width / 2, -height / 2, width, height);
    context.fillStyle = color;
    context.beginPath();
    for (const dot of dots) {
      if (phase !== 'idle' && dot.accent) continue;
      context.moveTo(dot.x + dot.radius, dot.y);
      context.arc(dot.x, dot.y, dot.radius, 0, turn);
    }
    context.fill();

    if (phase !== 'idle') {
      context.fillStyle = accent;
      context.beginPath();
      for (const dot of dots) {
        if (!dot.accent) continue;
        context.moveTo(dot.x + dot.radius, dot.y);
        context.arc(dot.x, dot.y, dot.radius, 0, turn);
      }
      context.fill();
    }
  }

  window.animateCourseSymbols = (links, theme) => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const symbols = Array.from(links, (link, index) => {
      const canvas = link.querySelector('canvas');
      const context = canvas.getContext('2d');
      if (!context) return null;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, canvas.width / 2, canvas.height / 2);
      const symbol = {
        link, canvas, context, index, time: 0, formation: index % formations.length,
        nextFormation: 4.6 + index * 0.6, formationRelease: 0, phase: 'idle', pointer: null,
        dots: Array.from({length: particleCount}, (_, dot) => ({
          x: 0, y: 0, radius: 1.08 + Math.random() ** 1.35 * 1.03, accent: dot % 7 === 0,
          driftPhase: dot * 2.4
        }))
      };
      arrange(symbol, 0, true);
      return symbol;
    }).filter(Boolean);
    if (!symbols.length) return;

    const byLink = new Map(symbols.map(symbol => [symbol.link, symbol]));
    const section = symbols[0].link.closest('.stage-courses');
    let previousPointer;
    for (const symbol of symbols) {
      const regroup = () => {
        symbol.pointer = null;
        if (symbol.phase === 'idle') return;
        symbol.phase = 'idle';
        chooseFormation(symbol, symbols);
      };
      symbol.link.addEventListener('pointerleave', regroup);
      symbol.link.addEventListener('pointercancel', regroup);
    }

    section.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      const previous = previousPointer;
      previousPointer = {x: event.clientX, y: event.clientY, time: event.timeStamp};
      const symbol = byLink.get(event.target.closest('[data-symbol]'));
      if (!symbol) return;
      const rect = symbol.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const position = (x, y) => ({
        x: (x - rect.left) / rect.width * width - width / 2,
        y: (y - rect.top) / rect.height * height - height / 2
      });
      symbol.pointer = position(event.clientX, event.clientY);
      if (symbol.phase !== 'idle') return;
      const start = previous && event.timeStamp - previous.time < 160
        ? position(previous.x, previous.y)
        : position(event.clientX - (event.movementX || 0), event.clientY - (event.movementY || 0));
      const dx = symbol.pointer.x - start.x;
      const dy = symbol.pointer.y - start.y;
      if (Math.hypot(dx, dy) >= 1 && hitsCluster(symbol, start, dx, dy)) scatter(symbol, dx, dy);
    }, {passive: true});
    section.addEventListener('pointerleave', () => { previousPointer = undefined; });

    let frame;
    let lastFrame;
    let visible = true;
    let color, accent;
    function readColors() {
      const style = getComputedStyle(symbols[0].link);
      color = style.color;
      accent = style.getPropertyValue('--course-particle-accent').trim() || color;
    }
    function paint(now) {
      const still = motion.matches;
      const seconds = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, 0.045);
      lastFrame = now;
      for (const symbol of symbols) {
        if (still) {
          symbol.phase = 'idle';
          symbol.pointer = null;
        } else {
          symbol.time += seconds;
        }
        if (symbol.phase === 'scatter') advanceScatter(symbol, seconds);
        else if (symbol.phase === 'orbit') advanceOrbit(symbol, seconds);
        else arrange(symbol, seconds, still, symbols);
        if (!still) reactNearPointer(symbol, seconds);
        draw(symbol, color, accent);
      }
      if (!still) frame = requestAnimationFrame(paint);
    }
    function restart() {
      cancelAnimationFrame(frame);
      lastFrame = undefined;
      previousPointer = undefined;
      if (visible && !document.hidden) paint(performance.now());
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        restart();
      });
      observer.observe(section);
    }
    theme.addEventListener('click', () => { readColors(); restart(); });
    document.addEventListener('visibilitychange', restart);
    motion.addEventListener('change', restart);
    readColors();
    restart();
  };
})();
