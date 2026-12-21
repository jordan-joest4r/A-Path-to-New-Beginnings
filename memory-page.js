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
    <div class="memory-aurora-sky" aria-hidden="true">
      <svg class="memory-aurora-ribbons" viewBox="0 0 1200 440" preserveAspectRatio="none">
        <defs>
          <linearGradient id="aurora-colors">
            <stop stop-color="#4ec9a5" stop-opacity="0"/>
            <stop offset=".18" stop-color="#50c99d" stop-opacity=".65"/>
            <stop offset=".42" stop-color="#6cbcb1" stop-opacity=".45"/>
            <stop offset=".66" stop-color="#a073d9" stop-opacity=".65"/>
            <stop offset=".87" stop-color="#895fcd" stop-opacity=".5"/>
            <stop offset="1" stop-color="#895fcd" stop-opacity="0"/>
          </linearGradient>
          <filter id="aurora-soften" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="15"/>
          </filter>
        </defs>
        <g filter="url(#aurora-soften)" fill="url(#aurora-colors)">
          <path d="M-80 271 Q130 132 330 196 T690 154 T1030 111 T1300 139 L1300 199 Q1100 139 1010 169 T690 214 T330 246 T-80 332Z"/>
          <path class="memory-aurora-thread" d="M-80 255 Q130 129 330 187 T690 145 T1030 104 T1300 132 L1300 150 Q1110 120 1030 124 T690 169 T330 211 T-80 280Z"/>
        </g>
      </svg>
      <div class="memory-aurora-patches"></div>
    </div>
    <div class="memory-night-horizon" aria-hidden="true"></div>
    <div class="memory-alpine-mountains" aria-hidden="true"></div>
    <div class="memory-alpine-forest" aria-hidden="true"><div></div></div>
    <div class="memory-cabin-yard" aria-hidden="true">
      <div class="memory-yard-fence"></div>
      <div class="memory-yard-driveway"></div>
      <div class="memory-yard-fence-end"></div>
    </div>
    <img class="memory-cabin" src="night-drive-cabin.svg" alt="" aria-hidden="true">
    <div class="memory-night-road" aria-hidden="true">
      <div class="memory-road-surface">
        <span class="memory-road-dashes"></span>
      </div>
    </div>
    <img class="memory-night-car" src="night-drive-car.svg" alt="" aria-hidden="true">
    <div class="memory-next-content">
      <div class="memory-quote-ornament" aria-hidden="true">
        <span></span>
        <svg viewBox="0 0 28 16" focusable="false">
          <path d="M14 2 19 8 14 14 9 8Z M4 8h3 M21 8h3" fill="none" stroke="currentColor" stroke-width="1.2"/>
          <circle cx="14" cy="8" r="1.4" fill="currentColor"/>
        </svg>
        <span></span>
      </div>
      <h2 id="memory-next-title" class="memory-night-line" aria-live="polite" aria-atomic="true"></h2>
    </div>
    <button class="memory-enter-cabin" type="button" hidden>Enter the cabin <span aria-hidden="true">→</span></button>
    <button class="memory-return-button" type="button"><span aria-hidden="true">←</span> Back to our memories</button>`;

  // Each glow fades away and reappears at a new point along the aurora.
  const auroraPatches = fourth.querySelector('.memory-aurora-patches');
  const auroraLine = [0.48, 0.34, 0.38, 0.29, 0.22, 0.26];
  function placeAuroraGlow(patch, initial = false) {
    const x = 0.04 + Math.random() * 0.92;
    const sample = x * (auroraLine.length - 1);
    const left = Math.floor(sample);
    const y = auroraLine[left] + (auroraLine[Math.min(left + 1, auroraLine.length - 1)] - auroraLine[left]) * (sample - left);
    const duration = 3 + Math.random() * 4;
    patch.style.setProperty('--patch-x', `${x * 100}%`);
    patch.style.setProperty('--patch-y', `${y * 82 + (Math.random() - .5) * 8}%`);
    patch.style.setProperty('--patch-color', Math.random() < .55 ? '64, 255, 174' : '171, 105, 255');
    patch.style.setProperty('--patch-duration', `${duration}s`);
    patch.style.setProperty('--patch-delay', initial ? `${-Math.random() * duration}s` : '0s');
    patch.style.setProperty('--patch-width', `${16 + Math.random() * 18}%`);
  }
  for (let index = 0; index < 7; index += 1) {
    const patch = document.createElement('span');
    patch.className = 'memory-aurora-patch';
    placeAuroraGlow(patch, true);
    patch.addEventListener('animationend', () => {
      patch.style.animation = 'none';
      placeAuroraGlow(patch);
      void patch.offsetWidth;
      patch.style.animation = '';
    });
    auroraPatches.append(patch);
  }

  const nightDriveThoughts = [
    'I’m grateful for the little moments we’ve shared and how at home I’ve felt beside you.',
    'I know we haven’t always gotten everything right. I’ve been thinking about how much listening and patience matter.',
    'What stays with me most is the warmth of being together, even on the most ordinary days.',
    'I want more quiet evenings, new places, and little detours with you.',
    'I want you to know that, beyond anything you can achieve, it’s how you make me feel complete that matters most to me.',
    'I want to keep showing up with care and finding our way forward, one day at a time.'
  ];
  const nightLine = fourth.querySelector('.memory-night-line');
  const enterCabinButton = fourth.querySelector('.memory-enter-cabin');
  const nightCar = fourth.querySelector('.memory-night-car');
  const parkedCarImage = new Image();
  parkedCarImage.src = 'night-drive-car-parked.svg';
  let revealSequence = 0;
  let revealTimer = 0;

  const nightDriveDelay = (duration) => new Promise((resolve) => {
    revealTimer = window.setTimeout(resolve, duration);
  });

  const showParkedCabin = () => {
    fourth.classList.add('is-at-cabin', 'is-parked');
    nightCar.classList.remove('is-cruising');
    nightCar.src = 'night-drive-car-parked.svg';
    nightLine.textContent = '';
    nightLine.classList.remove('is-visible', 'is-fading', 'is-destination');
    enterCabinButton.hidden = false;
  };

  const showNightThought = (index, sequence) => {
    if (sequence !== revealSequence || !fourth.classList.contains('is-current')) return;

    if (index >= nightDriveThoughts.length) {
      nightLine.classList.remove('is-visible');
      nightLine.classList.add('is-fading');
      const carPosition = getComputedStyle(nightCar).transform;
      nightCar.style.setProperty('--arrival-start', carPosition === 'none' ? 'translateX(0)' : carPosition);
      nightCar.classList.remove('is-cruising');
      fourth.classList.add('is-at-cabin');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      nightDriveDelay(reducedMotion ? 0 : 4300).then(() => {
        if (sequence !== revealSequence || !fourth.classList.contains('is-current')) return;
        showParkedCabin();
      });
      return;
    }

    nightLine.classList.remove('is-visible', 'is-fading', 'is-destination');
    nightLine.textContent = nightDriveThoughts[index];
    requestAnimationFrame(() => nightLine.classList.add('is-visible'));

    const readingTime = Math.max(4000, Math.min(7000, nightDriveThoughts[index].split(/\s+/).length * 250));
    nightDriveDelay(readingTime + 700).then(() => {
      if (sequence !== revealSequence) return;
      nightLine.classList.remove('is-visible');
      nightLine.classList.add('is-fading');
      nightDriveDelay(850).then(() => showNightThought(index + 1, sequence));
    });
  };

  const revealNightEnding = () => {
    window.clearTimeout(revealTimer);
    fourth.classList.remove('is-at-cabin', 'is-parked');
    nightCar.src = 'night-drive-car.svg';
    enterCabinButton.hidden = true;
    nightCar.style.removeProperty('--arrival-start');
    const sequence = ++revealSequence;
    showNightThought(0, sequence);
  };

  const cabin = document.createElement('section');
  cabin.className = 'scene memory-interior-scene';
  cabin.id = 'memory-cabin-interior';
  cabin.setAttribute('aria-label', 'Cabin interior');
  cabin.setAttribute('aria-hidden', 'true');
  cabin.inert = true;
  cabin.innerHTML = `
    <div class="memory-interior-backdrop" aria-hidden="true"></div>
    <div class="memory-interior-copy" aria-live="polite" aria-atomic="true">
      <div class="memory-quote-ornament" aria-hidden="true">
        <span></span><svg viewBox="0 0 28 16" focusable="false"><path d="M14 2 19 8 14 14 9 8Z M4 8h3 M21 8h3" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="14" cy="8" r="1.4" fill="currentColor"/></svg><span></span>
      </div>
      <p class="memory-cabin-lead" tabindex="-1"></p>
      <div class="memory-cabin-question" hidden>
        <div class="memory-invitation-title">
        <!-- Snoopy artwork from the Snoopy partner listing on Tenor. -->
        <img class="memory-snoopy-heart" src="snoopy-heart.png" alt="Snoopy holding a heart">
        <h2 id="memory-interior-title" tabindex="-1">I want you.</h2>
        </div>
        <div class="memory-invitation-frame" aria-hidden="true" hidden>
          <p class="memory-invitation-bridge" hidden>I’d love to make more little memories with you.</p>
          <p class="memory-invitation-line" hidden>If you feel the same, would you like to go out with me again?</p>
        </div>
      </div>
    </div>
    <button class="memory-back-outside" type="button"><span aria-hidden="true">←</span> Back outside</button>`;
  const cabinLead = cabin.querySelector('.memory-cabin-lead');
  const cabinQuestion = cabin.querySelector('.memory-cabin-question');
  const invitationLine = cabin.querySelector('.memory-invitation-line');
  const invitationBridge = cabin.querySelector('.memory-invitation-bridge');
  const invitationFrame = cabin.querySelector('.memory-invitation-frame');
  const invitationTitle = cabin.querySelector('.memory-invitation-title');
  const cabinLines = [
    'Somewhere between our regular food runs and late-night FaceTime calls, you started to feel like home.',
    'When I think about what matters most, I keep coming back to the warmth of being with you.',
    'And if you’re wondering what I’m hoping for…'
  ];
  let cabinTimer = 0;
  const stopCabinNote = () => window.clearTimeout(cabinTimer);
  const startCabinNote = () => {
    stopCabinNote();
    cabinQuestion.hidden = true;
    cabinQuestion.classList.remove('is-visible');
    invitationFrame.classList.remove('is-visible');
    invitationFrame.hidden = true;
    invitationTitle.hidden = false;
    invitationTitle.classList.remove('is-fading');
    invitationFrame.setAttribute('aria-hidden', 'true');
    [invitationBridge, invitationLine].forEach((item) => {
      item.hidden = true;
      item.classList.remove('is-visible');
    });
    cabinLead.hidden = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showLine = (index) => {
      if (index === cabinLines.length) {
        cabinLead.hidden = true;
        cabinQuestion.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => cabinQuestion.classList.add('is-visible')));
        const reveal = (item) => {
          item.hidden = false;
          requestAnimationFrame(() => requestAnimationFrame(() => item.classList.add('is-visible')));
        };
        // Hold the title, then clear it before introducing the frame.
        cabinTimer = window.setTimeout(() => {
          invitationTitle.classList.add('is-fading');
          cabinTimer = window.setTimeout(() => {
            invitationTitle.hidden = true;
            invitationFrame.hidden = false;
            invitationFrame.setAttribute('aria-hidden', 'false');
            requestAnimationFrame(() => requestAnimationFrame(() => invitationFrame.classList.add('is-visible')));
            reveal(invitationBridge);
            cabinTimer = window.setTimeout(() => {
              invitationBridge.classList.remove('is-visible');
              cabinTimer = window.setTimeout(() => {
                invitationBridge.hidden = true;
                reveal(invitationLine);
              }, reducedMotion ? 0 : 1850);
            }, 4800);
          }, reducedMotion ? 0 : 1050);
        }, reducedMotion ? 3000 : 4000);
        return;
      }
      cabinLead.textContent = cabinLines[index];
      cabinLead.classList.add('is-visible');
      const readingTime = Math.max(4000, cabinLines[index].split(/\s+/).length * 260);
      cabinTimer = window.setTimeout(() => {
        cabinLead.classList.remove('is-visible');
        cabinTimer = window.setTimeout(() => showLine(index + 1), reducedMotion ? 0 : 800);
      }, readingTime);
    };
    showLine(0);
  };
  experience.append(fourth, cabin);

  const setMemoryScene = (scene, hash, push = true) => {
    [document.getElementById('home-scene'), document.getElementById('letter-scene'), next, fourth, cabin].forEach((item) => {
      const active = item === scene;
      item.classList.toggle('is-current', active);
      item.setAttribute('aria-hidden', String(!active));
      item.inert = !active;
    });
    next.classList.remove('is-under', 'is-revealing', 'is-dragging', 'is-springing');
    document.getElementById('letter-scene').classList.remove('is-pulling', 'is-dragging', 'is-springing');
    if (scene === cabin) startCabinNote();
    else stopCabinNote();
    if (push) history.pushState({ scene: hash }, '', `#${hash}`);
  };

  let drivingToNext = false;
  let driveOverlay = null;
  let driveAnimation = null;
  let driveVersion = 0;
  const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

  const stopDrive = () => {
    driveVersion += 1;
    driveAnimation?.cancel();
    driveAnimation = null;
    driveOverlay?.remove();
    driveOverlay = null;
    next.classList.remove('is-drive-out', 'is-drive-moving');
    fourth.classList.remove('is-drive-in', 'is-drive-arriving', 'is-drive-moving');
    continueButton.disabled = false;
    drivingToNext = false;
  };

  const startCruise = () => {
    const car = fourth.querySelector('.memory-night-car');
    car.classList.remove('is-cruising');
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

    // The car stays on the road while the two scenes dissolve beneath it.
    driveOverlay = document.createElement('div');
    driveOverlay.className = 'memory-drive-overlay';
    driveOverlay.setAttribute('aria-hidden', 'true');
    const movingCar = document.createElement('img');
    movingCar.className = 'memory-drive-car';
    movingCar.src = 'night-drive-car.svg';
    movingCar.alt = '';
    driveOverlay.append(movingCar);
    document.body.append(driveOverlay);

    next.classList.add('is-drive-out');
    fourth.classList.add('is-drive-in');
    void next.offsetWidth;
    void fourth.offsetWidth;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (version !== driveVersion) return;
    next.classList.add('is-drive-moving');
    fourth.classList.add('is-drive-moving');
    driveAnimation = movingCar.animate([
      { transform: 'translateX(calc(-100% - 12px))', opacity: 0 },
      { transform: 'translateX(calc(-100% + 6vw))', opacity: 1, offset: .18 },
      { transform: 'translateX(40vw)', opacity: 1 }
    ], { duration: 2700, easing: 'cubic-bezier(.25, .55, .35, 1)', fill: 'forwards' });
    try {
      await driveAnimation.finished;
    } catch {
      return;
    }
    if (version !== driveVersion) return;
    setMemoryScene(fourth, 'memories-next');
    startCruise();
    revealNightEnding();
    stopDrive();
  };

  continueButton.addEventListener('click', driveToNextScene);
  enterCabinButton.addEventListener('click', () => {
    setMemoryScene(cabin, 'cabin');
    cabinLead.focus({ preventScroll: true });
  });
  cabin.querySelector('.memory-back-outside').addEventListener('click', () => {
    showParkedCabin();
    setMemoryScene(fourth, 'memories-next');
    enterCabinButton.focus({ preventScroll: true });
  });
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
    if (window.location.hash === '#cabin') setMemoryScene(cabin, null, false);
    else if (window.location.hash === '#memories-next') {
      setMemoryScene(fourth, null, false);
      if (!fourth.classList.contains('is-parked')) {
        startCruise();
        revealNightEnding();
      }
    }
    else if (window.location.hash === '#next') setMemoryScene(next, null, false);
    else if (window.location.hash === '#letter') setMemoryScene(document.getElementById('letter-scene'), null, false);
    else setMemoryScene(document.getElementById('home-scene'), null, false);
  });
  if (window.location.hash === '#cabin') {
    showParkedCabin();
    setMemoryScene(cabin, null, false);
  } else if (window.location.hash === '#memories-next') {
    setMemoryScene(fourth, null, false);
    startCruise();
    revealNightEnding();
  }
})();
