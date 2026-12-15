// Add image handling and the scrapbook's fourth-page continuation.
(() => {
  const next = document.getElementById('next-scene');
  const experience = document.querySelector('.experience');
  const timeline = next?.querySelector('.memory-timeline');
  if (!next || !experience || !timeline || timeline.dataset.extended === 'true') return;
  timeline.dataset.extended = 'true';

  const shapeStyles = document.createElement('link');
  shapeStyles.rel = 'stylesheet';
  shapeStyles.href = 'memory-shape.css';
  document.head.append(shapeStyles);

  // Load each numbered image and give its photo and story matching orientation classes.
  timeline.querySelectorAll('.memory-photo').forEach((frame, index) => {
    const number = String(index + 1).padStart(2, '0');
    const item = frame.closest('.memory-stop');
    frame.setAttribute('aria-label', `Memory photo ${number}`);
    const image = document.createElement('img');
    image.src = `memory-${number}.jpg`;
    image.alt = `Relationship memory ${number}`;
    image.loading = 'eager';
    image.decoding = 'async';
    const applyOrientation = () => {
      if (!image.naturalWidth || !image.naturalHeight) return;
      item.classList.toggle('is-portrait', image.naturalHeight > image.naturalWidth);
      item.classList.toggle('is-landscape', image.naturalWidth >= image.naturalHeight);
    };
    image.addEventListener('load', applyOrientation);
    image.addEventListener('error', () => frame.classList.add('is-missing'), { once: true });
    frame.prepend(image);
    if (image.complete) applyOrientation();
  });

  const continuation = document.createElement('li');
  continuation.className = 'memory-continue-stop';
  const continueButton = document.createElement('button');
  continueButton.className = 'memory-continue-button';
  continueButton.type = 'button';
  continueButton.setAttribute('aria-label', 'Continue to the next chapter');
  const buttonText = document.createElement('span');
  buttonText.textContent = 'Continue our story';
  const arrow = document.createElement('span');
  arrow.className = 'memory-continue-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';
  continueButton.append(buttonText, arrow);
  continuation.append(continueButton);
  timeline.append(continuation);

  const timelineWrap = timeline.closest('.memory-timeline-wrap');
  const updateTimelineFade = () => {
    if (!timelineWrap) return;
    const wrapRect = timelineWrap.getBoundingClientRect();
    const buttonRect = continueButton.getBoundingClientRect();
    let fadeEnd = wrapRect.width;

    if (buttonRect.right < wrapRect.left) {
      fadeEnd = 0;
    } else if (buttonRect.left <= wrapRect.right) {
      fadeEnd = Math.max(0, Math.min(wrapRect.width, buttonRect.left - wrapRect.left - 24));
    }

    const fadeStart = Math.max(0, fadeEnd - 58);
    timelineWrap.style.setProperty('--memory-line-solid-end', `${Math.max(0, fadeStart - 28)}px`);
    timelineWrap.style.setProperty('--memory-line-soft-end', `${Math.max(0, fadeStart - 12)}px`);
    timelineWrap.style.setProperty('--memory-line-dim-end', `${Math.max(0, fadeEnd - 16)}px`);
    timelineWrap.style.setProperty('--memory-line-fade-end', `${fadeEnd}px`);
  };
  timeline.addEventListener('scroll', updateTimelineFade, { passive: true });
  window.addEventListener('resize', updateTimelineFade);
  requestAnimationFrame(updateTimelineFade);

  const fourth = document.createElement('section');
  fourth.className = 'scene';
  fourth.id = 'memory-next-scene';
  fourth.setAttribute('aria-labelledby', 'memory-next-title');
  fourth.setAttribute('aria-hidden', 'true');
  fourth.inert = true;
  fourth.innerHTML = `
    <div class="memory-next-content">
      <p class="memory-next-eyebrow">A new page in our story</p>
      <h2 id="memory-next-title">And the story goes on…</h2>
      <p>Every memory brought us here. There are still so many little moments, adventures, and happy days ahead for us to make together.</p>
      <button class="memory-return-button" type="button">← Back to our memories</button>
    </div>`;

  const continuedSnow = next.querySelector('.memory-snow')?.cloneNode(true);
  if (continuedSnow) {
    continuedSnow.querySelectorAll('.memory-snowflake').forEach((flake) => {
      const duration = Number.parseFloat(flake.style.getPropertyValue('--snow-duration'));
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty('--snow-delay', `${-Math.random() * duration}s`);
      flake.style.setProperty('--snow-drift', `${-48 + Math.random() * 96}px`);
    });
    fourth.append(continuedSnow);
  }

  const continuedGarland = next.querySelector('.christmas-garland')?.cloneNode(true);
  if (continuedGarland) {
    const bulbs = [...continuedGarland.querySelectorAll('.christmas-bulb')];
    const spacing = .95 / (bulbs.length - 1);
    const colors = ['#ffd166', '#e76568', '#8dbc83', '#f3c66e', '#73b8c5', '#e98c70', '#9eb787'];
    bulbs.forEach((bulb, index) => {
      const position = .025 + (index + bulbs.length) * spacing - 1;
      const x = position * 1000;
      const wireY = 16 + 24 * (1 - Math.cos((2 * Math.PI * x) / 333.333)) / 2;
      const delay = Number.parseFloat(bulb.style.getPropertyValue('--fade-delay'));
      bulb.style.setProperty('--bulb-x', `${position * 100}%`);
      bulb.style.setProperty('--bulb-y', `${wireY + 5}px`);
      bulb.style.setProperty('--bulb-color', colors[(index + bulbs.length) % colors.length]);
      bulb.style.setProperty('--fade-delay', `${delay - index * .13}s`);
    });
    fourth.append(continuedGarland);
  }

  experience.append(fourth);

  const setMemoryScene = (scene, hash, push = true) => {
    [document.getElementById('home-scene'), document.getElementById('letter-scene'), next, fourth].forEach((item) => {
      const active = item === scene;
      item.classList.toggle('is-current', active);
      item.setAttribute('aria-hidden', String(!active));
      item.inert = !active;
    });
    next.classList.remove('is-under', 'is-revealing', 'is-dragging', 'is-springing');
    document.getElementById('letter-scene').classList.remove('is-pulling', 'is-dragging', 'is-springing');
    if (push) history.pushState({ scene: hash }, '', `#${hash}`);
  };

  let drivingToNext = false;
  const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

  const driveToNextScene = async () => {
    if (drivingToNext) return;
    drivingToNext = true;
    continueButton.disabled = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMemoryScene(fourth, 'memories-next');
      continueButton.disabled = false;
      drivingToNext = false;
      return;
    }

    const buttonRect = continueButton.getBoundingClientRect();
    const carWidth = 96;
    const carHeight = 54;
    const startX = buttonRect.left + buttonRect.width / 2 - carWidth / 2;
    const startY = buttonRect.top + buttonRect.height / 2 - carHeight / 2;
    const overlay = document.createElement('div');
    overlay.className = 'memory-drive-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    const car = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    car.classList.add('memory-drive-car', 'is-driving');
    car.setAttribute('viewBox', '0 0 120 64');
    car.innerHTML = `
      <path d="M15 39 L21 27 Q23 23 30 22 L41 12 Q44 9 50 9 L74 9 Q79 10 83 15 L94 27 L105 30 Q110 32 111 38 L110 46 L16 46 Z" fill="#9d443e" stroke="#f0c77b" stroke-width="2"/>
      <path d="M45 13 L53 13 L53 24 L33 24 L42 15 Q43 13 45 13 M58 13 L73 13 Q76 14 79 18 L84 24 L58 24 Z" fill="#b9d1cf" stroke="#49352b" stroke-width="1.5"/>
      <rect x="22" y="31" width="82" height="4" rx="2" fill="#e1ae62"/>
      <circle cx="92" cy="33" r="2" fill="#fff0b0"/>
      <circle cx="15" cy="38" r="3" fill="#ffe5a0"/>
      <circle class="car-wheel" cx="37" cy="46" r="9" fill="#211914" stroke="#d7c6a6" stroke-width="2"/>
      <circle class="car-wheel" cx="88" cy="46" r="9" fill="#211914" stroke="#d7c6a6" stroke-width="2"/>
      <circle cx="37" cy="46" r="3" fill="#b99b6d"/>
      <circle cx="88" cy="46" r="3" fill="#b99b6d"/>`;
    car.style.left = `${startX}px`;
    car.style.top = `${startY}px`;
    overlay.append(car);
    document.body.append(overlay);

    const targetX = Math.max(startX + 1, Math.min(
      window.innerWidth - carWidth - 24,
      window.innerWidth * .76 - carWidth / 2
    ));
    const travelX = targetX - startX;
    const width = window.innerWidth;
    const bounce = Math.min(48, window.innerHeight * .07);
    const driveAnimation = car.animate([
      { transform: 'translate(0, 0) scale(.5)', offset: 0 },
      { transform: `translate(${travelX * .4}px, ${-bounce}px) rotate(-4deg)`, offset: .2 },
      { transform: `translate(${travelX}px, 0) scale(1)`, offset: .3 },
      { transform: `translate(${width * .58 - startX}px, ${bounce}px) rotate(4deg)`, offset: .55 },
      { transform: `translate(${width * .35 - startX}px, ${-bounce}px) rotate(-4deg)`, offset: .8 },
      { transform: `translate(${width * .18 - startX}px, 0) scale(.9)`, offset: 1 }
    ], { duration: 3000, easing: 'linear', fill: 'forwards' });

    next.classList.add('is-drive-out');
    fourth.classList.add('is-drive-in');
    const firstPageAnimation = next.animate([
      { transform: 'translateX(0)', offset: 0 },
      { transform: 'translateX(0)', offset: .2 },
      { transform: `translateX(${-width * .25}px)`, offset: .3 },
      { transform: `translateX(${-width * .5}px)`, offset: .55 },
      { transform: `translateX(${-width * .75}px)`, offset: .8 },
      { transform: `translateX(${-width}px)`, offset: 1 }
    ], { duration: 3000, easing: 'linear', fill: 'forwards' });
    const nextPageAnimation = fourth.animate([
      { transform: `translateX(${width}px)`, offset: 0 },
      { transform: `translateX(${width}px)`, offset: .2 },
      { transform: `translateX(${width * .75}px)`, offset: .3 },
      { transform: `translateX(${width * .5}px)`, offset: .55 },
      { transform: `translateX(${width * .25}px)`, offset: .8 },
      { transform: 'translateX(0)', offset: 1 }
    ], { duration: 3000, easing: 'linear', fill: 'forwards' });

    await Promise.all([driveAnimation.finished, firstPageAnimation.finished, nextPageAnimation.finished]);

    setMemoryScene(fourth, 'memories-next');
    await wait(450);

    next.classList.remove('is-drive-out');
    fourth.classList.remove('is-drive-in', 'is-drive-arriving');
    firstPageAnimation.cancel();
    nextPageAnimation.cancel();
    car.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    await wait(300);
    overlay.remove();
    continueButton.disabled = false;
    drivingToNext = false;
  };

  continueButton.addEventListener('click', driveToNextScene);
  fourth.querySelector('.memory-return-button').addEventListener('click', () => {
    fourth.classList.remove('is-drive-in', 'is-drive-arriving');
    continueButton.disabled = false;
    setMemoryScene(next, 'next');
  });
  window.addEventListener('popstate', () => {
    if (window.location.hash === '#memories-next') setMemoryScene(fourth, null, false);
    else if (window.location.hash === '#next') setMemoryScene(next, null, false);
  });
  if (window.location.hash === '#memories-next') setMemoryScene(fourth, null, false);
})();
