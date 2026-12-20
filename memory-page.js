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
    <div class="memory-night-sky" aria-hidden="true"></div>
    <div class="memory-aurora memory-aurora-one" aria-hidden="true"></div>
    <div class="memory-aurora memory-aurora-two" aria-hidden="true"></div>
    <div class="memory-night-horizon" aria-hidden="true"></div>
    <div class="memory-night-road" aria-hidden="true">
      <div class="memory-road-surface">
        <span class="memory-road-dashes"></span>
        <span class="memory-road-edge memory-road-edge-left"></span>
        <span class="memory-road-edge memory-road-edge-right"></span>
      </div>
    </div>
    <div class="memory-next-content">
      <p class="memory-next-eyebrow">THE ROAD AHEAD · WITH YOU</p>
      <h2 id="memory-next-title" class="memory-night-line" aria-live="polite" aria-atomic="true"></h2>
      <p class="memory-night-counter" aria-hidden="true"></p>
      <div class="memory-night-progress" role="progressbar" aria-label="Message journey" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span></span>
      </div>
      <button class="memory-night-skip" type="button">Next thought <span aria-hidden="true">→</span></button>
      <button class="memory-return-button" type="button">← Back to our memories</button>
    </div>
    <svg class="memory-night-car" viewBox="0 0 280 150" role="img" aria-label="A car continuing down the road">
      <defs>
        <linearGradient id="night-car-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#65787a"/>
          <stop offset=".42" stop-color="#33484c"/>
          <stop offset="1" stop-color="#17272c"/>
        </linearGradient>
        <linearGradient id="night-car-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#d8e6e2" stop-opacity=".82"/>
          <stop offset=".48" stop-color="#78979a" stop-opacity=".78"/>
          <stop offset="1" stop-color="#2a424b" stop-opacity=".92"/>
        </linearGradient>
        <radialGradient id="night-car-lamp">
          <stop offset="0" stop-color="#fff5ce" stop-opacity=".92"/>
          <stop offset="1" stop-color="#ffda91" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="145" cy="127" rx="119" ry="12" fill="#030609" opacity=".7"/>
      <path d="M24 105 L28 91 Q31 79 48 74 L76 68 L104 39 Q113 30 130 29 L185 31 Q204 32 218 51 L238 74 L257 80 Q268 84 271 96 L270 111 L24 116 Z" fill="url(#night-car-body)" stroke="#d3bd8e" stroke-opacity=".72" stroke-width="2"/>
      <path d="M84 67 L110 42 Q117 35 131 35 L151 36 L151 67 Z M160 36 L183 37 Q198 38 209 54 L219 68 L160 67 Z" fill="url(#night-car-glass)" stroke="#a9c1bc" stroke-opacity=".7" stroke-width="2"/>
      <path d="M29 91 Q80 78 126 78 L232 81" fill="none" stroke="#d6e0d1" stroke-opacity=".38" stroke-width="2"/>
      <path d="M35 104 Q144 111 264 100" fill="none" stroke="#c49e6b" stroke-opacity=".85" stroke-width="3"/>
      <path d="M68 76 L77 69 M154 36 L154 77" fill="none" stroke="#d5c49e" stroke-opacity=".56" stroke-width="2"/>
      <path d="M242 83 Q260 84 265 94 L246 94 Z" fill="#f3d9a1" opacity=".9"/>
      <path d="M30 90 Q39 82 54 80 L50 95 L29 98 Z" fill="#b84e4e" opacity=".88"/>
      <ellipse cx="265" cy="93" rx="37" ry="24" fill="url(#night-car-lamp)" opacity=".7"/>
      <g transform="translate(78 108)">
       <g class="night-car-wheel">
        <circle r="23" fill="#10171a" stroke="#c8b68e" stroke-width="3"/>
        <circle r="14" fill="#526064" stroke="#d5c69f" stroke-width="2"/>
        <path d="M0 -11 V11 M-11 0 H11 M-8 -8 L8 8 M8 -8 L-8 8" stroke="#d8c99f" stroke-width="2"/>
        <circle r="4" fill="#ede0bd"/>
       </g>
      </g>
      <g transform="translate(215 108)">
       <g class="night-car-wheel">
        <circle r="23" fill="#10171a" stroke="#c8b68e" stroke-width="3"/>
        <circle r="14" fill="#526064" stroke="#d5c69f" stroke-width="2"/>
        <path d="M0 -11 V11 M-11 0 H11 M-8 -8 L8 8 M8 -8 L-8 8" stroke="#d8c99f" stroke-width="2"/>
        <circle r="4" fill="#ede0bd"/>
       </g>
      </g>
    </svg>`;

  const nightDriveThoughts = [
    'I do not need us to know every turn yet; I just want to keep finding the way beside you.',
    'I want the long roads and new places, and the little detours that become stories we tell later.',
    'I want your hand finding mine at a red light, your laugh over the music, and the quiet between songs.',
    'I want ordinary evenings too: shared food, familiar routines, tired voices, and ending another day together.',
    'Some seasons will be harder than others, and we will not always get every moment right.',
    'When that happens, I want us to slow down, listen fully, own our part, and meet each other with patience.',
    'I want us to stay curious about who we are becoming, and keep making room for each other’s dreams.',
    'I want to celebrate your bright days and sit beside you on the ones that feel heavy.',
    'Let us make little rituals that belong to us: favourite stops, comfort meals, songs we never skip, and jokes nobody else understands.',
    'Let us collect firsts and familiar things: places we have never been, and corners of life that slowly start to feel like home.',
    'I hope we keep choosing honesty that is gentle, apologies that mean something, and forgiveness that gives us room to grow.',
    'We do not have to be perfect to feel safe with each other; we just have to keep showing up with care.',
    'There is no finish line I need to rush toward; I want the whole unfolding road, through every changing season.',
    'Thank you for being beside me in this part of our story, and for all the miles still waiting for us.'
  ];
  const nightLine = fourth.querySelector('.memory-night-line');
  const nightCounter = fourth.querySelector('.memory-night-counter');
  const nightProgress = fourth.querySelector('.memory-night-progress');
  const nightProgressBar = nightProgress.querySelector('span');
  const nightSkip = fourth.querySelector('.memory-night-skip');
  let revealSequence = 0;
  let revealTimer = 0;
  let currentThought = 0;

  const nightDriveDelay = (duration) => new Promise((resolve) => {
    revealTimer = window.setTimeout(resolve, duration);
  });

  const showNightThought = (index, sequence) => {
    if (sequence !== revealSequence || !fourth.classList.contains('is-current')) return;

    if (index >= nightDriveThoughts.length) {
      nightLine.textContent = 'Home is wherever we’re going together.';
      nightLine.classList.remove('is-fading');
      nightLine.classList.add('is-visible', 'is-destination');
      nightCounter.textContent = 'And still, the road goes on.';
      nightProgress.setAttribute('aria-valuenow', '100');
      nightProgressBar.style.transform = 'scaleX(1)';
      nightSkip.hidden = true;
      return;
    }

    currentThought = index;
    nightLine.classList.remove('is-visible', 'is-fading', 'is-destination');
    nightLine.textContent = nightDriveThoughts[index];
    nightCounter.textContent = `${String(index + 1).padStart(2, '0')}  /  ${nightDriveThoughts.length}`;
    nightProgress.setAttribute('aria-valuenow', String(Math.round(index / nightDriveThoughts.length * 100)));
    nightProgressBar.style.transform = `scaleX(${index / nightDriveThoughts.length})`;
    nightSkip.hidden = false;
    requestAnimationFrame(() => nightLine.classList.add('is-visible'));

    const readingTime = Math.max(2500, Math.min(4700, nightDriveThoughts[index].split(/\s+/).length * 175));
    nightDriveDelay(readingTime + 700).then(() => {
      if (sequence !== revealSequence) return;
      nightLine.classList.remove('is-visible');
      nightLine.classList.add('is-fading');
      nightDriveDelay(750).then(() => showNightThought(index + 1, sequence));
    });
  };

  const revealNightEnding = () => {
    window.clearTimeout(revealTimer);
    const sequence = ++revealSequence;
    showNightThought(0, sequence);
  };

  nightSkip.addEventListener('click', () => {
    window.clearTimeout(revealTimer);
    nightLine.classList.remove('is-visible', 'is-fading');
    showNightThought(currentThought + 1, revealSequence);
  });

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
      revealNightEnding();
      continueButton.disabled = false;
      drivingToNext = false;
      return;
    }

    const buttonRect = continueButton.getBoundingClientRect();
    const overlay = document.createElement('div');
    overlay.className = 'memory-drive-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    const car = fourth.querySelector('.memory-night-car').cloneNode(true);
    car.classList.remove('memory-night-car');
    car.classList.add('memory-drive-car', 'is-driving');
    car.removeAttribute('role');
    car.setAttribute('aria-hidden', 'true');
    const nightRoad = fourth.querySelector('.memory-night-road');
    const nightCar = fourth.querySelector('.memory-night-car');
    nightRoad.append(nightCar);
    const destinationRect = nightCar.getBoundingClientRect();
    const carWidth = destinationRect.width;
    const carHeight = destinationRect.height;
    const startX = buttonRect.left + buttonRect.width / 2 - carWidth / 2;
    const startY = buttonRect.top + buttonRect.height / 2 - carHeight / 2;
    car.style.width = `${carWidth}px`;
    car.style.height = `${carHeight}px`;
    const carIds = new Map([...car.querySelectorAll('[id]')].map((element) => {
      const previousId = element.id;
      const nextId = `drive-car-${Math.random().toString(36).slice(2, 9)}-${previousId}`;
      element.id = nextId;
      return [previousId, nextId];
    }));
    car.querySelectorAll('*').forEach((element) => {
      [...element.attributes].forEach((attribute) => {
        const updatedValue = attribute.value.replace(/url\(#([^)]+)\)/g, (match, id) => (
          carIds.has(id) ? `url(#${carIds.get(id)})` : match
        ));
        if (updatedValue !== attribute.value) element.setAttribute(attribute.name, updatedValue);
      });
    });
    car.style.left = `${startX}px`;
    car.style.top = `${startY}px`;
    overlay.append(car);
    document.body.append(overlay);

    const targetX = destinationRect.left - fourth.getBoundingClientRect().left;
    const targetY = destinationRect.top;
    const travelX = targetX - startX;
    const width = window.innerWidth;
    const travelY = targetY - startY;
    const bounce = Math.min(12, window.innerHeight * .016);
    const driveAnimation = car.animate([
      { transform: 'translate(0, 0) scale(.38)', offset: 0 },
      { transform: `translate(${travelX * .2}px, ${travelY * .2 - bounce}px) scale(.64)`, offset: .2 },
      { transform: `translate(${travelX * .4}px, ${travelY * .4 + bounce}px) scale(.82)`, offset: .4 },
      { transform: `translate(${travelX * .6}px, ${travelY * .6 - bounce}px) scale(.9)`, offset: .6 },
      { transform: `translate(${travelX * .8}px, ${travelY * .8 + bounce}px) scale(.96)`, offset: .8 },
      { transform: `translate(${travelX}px, ${travelY}px) scale(1)`, offset: 1 }
    ], { duration: 3000, easing: 'linear', fill: 'forwards' });

    next.classList.add('is-drive-out');
    fourth.classList.add('is-drive-in');
    const firstPageAnimation = next.animate([
      { transform: 'translateX(0)' },
      { transform: `translateX(${-width}px)` }
    ], { duration: 3000, easing: 'linear', fill: 'forwards' });
    const nextPageAnimation = fourth.animate([
      { transform: `translateX(${width}px)` },
      { transform: 'translateX(0)' }
    ], { duration: 3000, easing: 'linear', fill: 'forwards' });

    await Promise.all([driveAnimation.finished, firstPageAnimation.finished, nextPageAnimation.finished]);

    setMemoryScene(fourth, 'memories-next');
    await wait(450);

    next.classList.remove('is-drive-out');
    fourth.classList.remove('is-drive-in', 'is-drive-arriving');
    firstPageAnimation.cancel();
    nextPageAnimation.cancel();
    driveAnimation.cancel();
    car.classList.remove('memory-drive-car', 'is-driving');
    car.classList.add('memory-night-car', 'is-cruising');
    car.style.removeProperty('left');
    car.style.removeProperty('top');
    car.style.removeProperty('transform');
    nightCar.replaceWith(car);
    overlay.remove();
    revealNightEnding();
    continueButton.disabled = false;
    drivingToNext = false;
  };

  continueButton.addEventListener('click', driveToNextScene);
  fourth.querySelector('.memory-return-button').addEventListener('click', () => {
    revealSequence += 1;
    window.clearTimeout(revealTimer);
    fourth.classList.remove('is-drive-in', 'is-drive-arriving');
    continueButton.disabled = false;
    setMemoryScene(next, 'next');
  });
  window.addEventListener('popstate', () => {
    if (window.location.hash === '#memories-next') {
      setMemoryScene(fourth, null, false);
      revealNightEnding();
    }
    else if (window.location.hash === '#next') {
      revealSequence += 1;
      window.clearTimeout(revealTimer);
      setMemoryScene(next, null, false);
    }
  });
  if (window.location.hash === '#memories-next') {
    setMemoryScene(fourth, null, false);
    revealNightEnding();
  }
})();
