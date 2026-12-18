(() => {
  const phraseText = 'Dont Get It Twisted';
  const typingStart = 120;
  const typingInterval = 115;
  const gatherStart = typingStart + (phraseText.length - 1) * typingInterval + 170;
  const gatherDuration = 520;
  const dockStart = gatherStart + gatherDuration;
  const duration = dockStart + 1050;
  const handoffDuration = 200;
  const letterInkWidths = [0.79, 0.79, 0.47, 0.79];

  window.playSiteIntro = (destination, brandLetters, { ready } = {}) => {
    const root = document.documentElement;
    const intro = document.querySelector('.site-intro');
    const certificate = Boolean(ready);
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const controller = new AbortController();
    const {signal} = controller;
    const timers = [];
    const animations = [];

    function finish() {
      if (signal.aborted) return;
      controller.abort();
      timers.forEach(timer => clearTimeout(timer));
      animations.forEach(animation => animation.cancel());
      destination?.classList.remove('intro-landed');
      root.classList.remove('has-site-intro', 'has-certificate-intro', 'certificate-layout-ready', 'certificate-logo-docking');
      intro?.remove();
    }

    const introClass = certificate ? 'has-certificate-intro' : 'has-site-intro';
    if (!root.classList.contains(introClass) || !intro) {
      finish();
      return;
    }
    if (certificate) {
      const minimumDisplay = new Promise(resolve => timers.push(setTimeout(resolve, 4000)));
      Promise.all([ready, minimumDisplay]).then(() => {
        if (signal.aborted) return;
        if (!motion.matches || !intro.animate || document.hidden) { finish(); return; }
        const logo = intro.querySelector('.certificate-intro-logo');
        const headerLogo = document.querySelector('#header .brand-wordmark');
        const backdrop = intro.querySelector('.site-intro-backdrop');
        if (!logo || !headerLogo || !backdrop || !root.classList.contains('has-dgit-wordmark')) {
          const fade = intro.animate([{opacity: 1}, {opacity: 0}], {duration: 300, fill: 'both'});
          animations.push(fade);
          fade.finished.then(finish, finish);
          return;
        }
        const from = logo.getBoundingClientRect();
        const to = headerLogo.getBoundingClientRect();
        if (!from.width || !to.width) { finish(); return; }
        const offsetX = to.left + to.width / 2 - from.left - from.width / 2;
        const offsetY = to.top + to.height / 2 - from.top - from.height / 2;
        const scale = to.width / from.width;
        const timing = {duration: 1050, fill: 'both', easing: 'cubic-bezier(.3,.68,.15,1)'};
        root.classList.add('certificate-logo-docking');
        const movement = logo.animate([
          {transform: 'translate(-50%, -50%) scale(1)'},
          {transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) scale(${scale})`}
        ], timing);
        const fade = backdrop.animate([{opacity: 1}, {opacity: 0}], timing);
        animations.push(movement, fade);
        window.addEventListener('resize', finish, {once: true, signal});
        movement.finished.then(finish, finish);
      }, finish);
      return;
    }
    if (!motion.matches || matchMedia('(forced-colors: active)').matches ||
        !brandLetters?.length || window.scrollY || document.hidden) {
      finish();
      return;
    }

    const phrase = intro.querySelector('.site-intro-phrase');
    const caret = phrase.querySelector('.site-intro-caret');
    const backdrop = intro.querySelector('.site-intro-backdrop');
    const target = destination.getBoundingClientRect();
    const viewport = intro.getBoundingClientRect();
    if (!target.width || !target.height || !phrase.animate) {
      finish();
      return;
    }

    const startWidth = Math.min(430, viewport.width * 0.48, target.width * 0.56);
    const startHeight = target.height * startWidth / target.width;

    const letters = Array.from(phraseText, (letter, index) => {
      const element = document.createElement('span');
      element.className = 'intro-phrase-letter';
      element.textContent = letter;
      if (letter === ' ') element.classList.add('intro-phrase-space');
      if (letter !== ' ' && (index === 0 || phraseText[index - 1] === ' ')) {
        element.classList.add('intro-phrase-initial');
      }
      phrase.append(element);
      return element;
    });
    const period = document.createElement('span');
    period.className = 'intro-phrase-period';
    const periodInk = document.createElement('span');
    periodInk.className = 'intro-period-ink';
    period.append(periodInk);
    phrase.append(period);
    const phraseRect = phrase.getBoundingClientRect();
    const periodRect = period.getBoundingClientRect();
    const centerX = viewport.left + viewport.width / 2;
    const centerY = viewport.top + viewport.height / 2;
    const dotSize = startWidth * 0.031;
    const dotX = centerX + startWidth * (0.5 + 0.015) + dotSize / 2;
    const dotY = centerY + startHeight / 2 - dotSize / 2;
    const dotScale = dotSize / periodRect.width;
    timers.push(setTimeout(() => {
      period.classList.add('typed');
      caret.style.visibility = 'hidden';
    }, gatherStart - 90));
    animations.push(period.animate([
      {transform: 'translate3d(0, 0, 0) scale(1)'},
      {transform: `translate3d(${dotX - periodRect.left - periodRect.width / 2}px, ${dotY - periodRect.top - periodRect.height / 2}px, 0) scale(${dotScale})`}
    ], {delay: gatherStart, duration: gatherDuration, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'}));
    let initials = 0;
    letters.forEach((letter, index) => {
      const rect = letter.getBoundingClientRect();
      const cursorX = rect.right - phraseRect.left;
      timers.push(setTimeout(() => {
        letter.classList.add('typed');
        caret.style.left = `${cursorX}px`;
      }, typingStart + index * typingInterval));

      if (letter.classList.contains('intro-phrase-initial')) {
        const {left, width} = brandLetters[initials];
        const ink = letterInkWidths[initials++];
        const targetX = centerX + (left + width / 2 - 0.5) * startWidth;
        const x = targetX - (rect.left + rect.width / 2);
        const y = centerY - (rect.top + rect.height / 2);
        const scaleX = startWidth * width / (rect.width * ink);
        const scaleY = startHeight / (rect.height * 0.7);
        // Crop a letter from the same mask used by the homepage, keeping its exact proportions.
        letter.style.setProperty('--letter-ink-width', `${ink * 100}%`);
        letter.style.setProperty('--letter-mask-width', `${100 / width}%`);
        letter.style.setProperty('--letter-mask-x', `${100 * left / (1 - width)}%`);
        animations.push(letter.animate([
          {transform: 'translate3d(0, 0, 0) scale(1, 1)'},
          {transform: `translate3d(${x}px, ${y}px, 0) scale(${scaleX}, ${scaleY})`}
        ], {delay: gatherStart, duration: gatherDuration, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'}));
      }
    });

    timers.push(setTimeout(() => phrase.classList.add('gathering'), gatherStart));
    for (const event of ['pointerdown', 'keydown', 'scroll', 'resize', 'pagehide']) {
      window.addEventListener(event, finish, {once: true, passive: true, signal});
    }
    motion.addEventListener('change', finish, {once: true, signal});

    const dockOffset = dockStart / duration;
    const glide = 'cubic-bezier(.3,.68,.15,1)';
    function dockingFrames(box) {
      const offsetX = box.left + box.width / 2 - centerX;
      const offsetY = box.top + box.height / 2 - centerY;
      const scaleX = box.width / startWidth;
      const scaleY = box.height / startHeight;
      return [
        {transform: 'translate3d(-50%, -50%, 0) scale(1, 1)', offset: 0},
        {transform: 'translate3d(-50%, -50%, 0) scale(1, 1)', offset: dockOffset, easing: glide},
        {transform: `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), 0) scale(${scaleX}, ${scaleY})`, offset: 1}
      ];
    }
    const movement = phrase.animate(dockingFrames(target), {duration, fill: 'both'});
    timers.push(setTimeout(() => {
      const latest = destination.getBoundingClientRect();
      if (latest.width && latest.height && ['left', 'top', 'width', 'height'].some(key => latest[key] !== target[key])) {
        movement.effect?.setKeyframes(dockingFrames(latest));
      }
    }, dockStart - 90));
    const reveal = backdrop.animate([
      {opacity: 1, offset: 0},
      {opacity: 1, offset: (dockStart + 100) / duration, easing: 'ease-out'},
      {opacity: 0, offset: 0.94},
      {opacity: 0, offset: 1}
    ], {duration, fill: 'both'});
    animations.push(movement, reveal);
    timers.push(setTimeout(finish, duration + handoffDuration + 300));
    movement.finished.then(() => {
      if (signal.aborted) return;
      // Keep the four letters in their final positions while the identical page mask takes over.
      destination.classList.add('intro-landed');
      const heading = destination.animate([{opacity: 0}, {opacity: 1}], {
        duration: 65, easing: 'ease-out', fill: 'both'
      });
      const fade = phrase.animate([{opacity: 1}, {opacity: 1, offset: 0.33}, {opacity: 0}], {
        duration: handoffDuration, easing: 'ease-out', fill: 'both'
      });
      animations.push(heading, fade);
      fade.finished.then(finish, () => {});
    }, () => {});
  };
})();
