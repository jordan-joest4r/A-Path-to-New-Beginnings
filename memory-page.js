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

  const nightStyles = document.createElement('link');
  nightStyles.rel = 'stylesheet';
  nightStyles.href = 'night-drive.css';
  document.head.append(nightStyles);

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
    <div class="memory-night-horizon" aria-hidden="true"></div>
    <div class="memory-night-road" aria-hidden="true">
      <div class="memory-road-surface">
        <span class="memory-road-dashes"></span>
      </div>
    </div>
    <img class="memory-night-car" src="night-drive-car.svg" alt="" aria-hidden="true">
    <div class="memory-next-content">
      <h2 id="memory-next-title" class="memory-night-line" aria-live="polite" aria-atomic="true"></h2>
    </div>
    <button class="memory-night-skip" type="button">Next thought <span aria-hidden="true">→</span></button>
    <button class="memory-return-button" type="button"><span aria-hidden="true">←</span> Back to our memories</button>`;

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
      nightSkip.hidden = true;
      return;
    }

    currentThought = index;
    nightLine.classList.remove('is-visible', 'is-fading', 'is-destination');
    nightLine.textContent = nightDriveThoughts[index];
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
  let driveOverlay = null;
  let driveVersion = 0;
  const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

  const stopDrive = () => {
    driveVersion += 1;
    driveOverlay?.remove();
    driveOverlay = null;
    next.classList.remove('is-drive-out', 'is-drive-moving');
    fourth.classList.remove('is-drive-in', 'is-drive-arriving', 'is-drive-moving');
    continueButton.disabled = false;
    drivingToNext = false;
  };

  const startCruise = () => {
    const car = fourth.querySelector('.memory-night-car');
    const carWidth = car.getBoundingClientRect().width;
    const fraction = (window.innerWidth * .4 + carWidth) / (window.innerWidth + carWidth);
    car.style.setProperty('--cruise-delay', `${-12 * fraction}s`);
    car.classList.remove('is-cruising');
    void car.offsetWidth;
    car.classList.add('is-cruising');
  };

  const driveToNextScene = async () => {
    if (drivingToNext) return;
    drivingToNext = true;
    continueButton.disabled = true;
    const version = ++driveVersion;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMemoryScene(fourth, 'memories-next');
      revealNightEnding();
      continueButton.disabled = false;
      drivingToNext = false;
      return;
    }

    driveOverlay = document.createElement('div');
    driveOverlay.className = 'memory-drive-overlay';
    driveOverlay.setAttribute('aria-hidden', 'true');
    const car = document.createElement('img');
    car.className = 'memory-drive-car';
    car.src = 'night-drive-car.svg';
    car.alt = '';
    driveOverlay.append(car);
    document.body.append(driveOverlay);

    next.classList.add('is-drive-out');
    fourth.classList.add('is-drive-in');
    // Commit the starting positions before starting the horizontal slide.
    void car.offsetWidth;
    void next.offsetWidth;
    void fourth.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (version !== driveVersion) return;
      next.classList.add('is-drive-moving');
      fourth.classList.add('is-drive-moving');
      driveOverlay?.classList.add('is-drive-moving');
    }));

    await wait(3100);
    if (version !== driveVersion) return;
    setMemoryScene(fourth, 'memories-next');
    startCruise();
    revealNightEnding();
    stopDrive();
  };

  continueButton.addEventListener('click', driveToNextScene);
  fourth.querySelector('.memory-return-button').addEventListener('click', () => {
    stopDrive();
    revealSequence += 1;
    window.clearTimeout(revealTimer);
    fourth.classList.remove('is-drive-in', 'is-drive-arriving', 'is-drive-moving');
    continueButton.disabled = false;
    setMemoryScene(next, 'next');
  });
  window.addEventListener('popstate', () => {
    stopDrive();
    revealSequence += 1;
    window.clearTimeout(revealTimer);
    if (window.location.hash === '#memories-next') {
      setMemoryScene(fourth, null, false);
      startCruise();
      revealNightEnding();
    }
    else if (window.location.hash === '#next') setMemoryScene(next, null, false);
    else if (window.location.hash === '#letter') setMemoryScene(document.getElementById('letter-scene'), null, false);
    else setMemoryScene(document.getElementById('home-scene'), null, false);
  });
  if (window.location.hash === '#memories-next') {
    setMemoryScene(fourth, null, false);
    startCruise();
    revealNightEnding();
  }
})();
