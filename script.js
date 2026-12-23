(() => {
  const home = document.getElementById('home-scene');
  const letter = document.getElementById('letter-scene');
  const next = document.getElementById('next-scene');
  const openButton = document.getElementById('open-letter');
  const returnButton = document.getElementById('return-home');
  const envelope = document.getElementById('envelope');
  const reveal = document.getElementById('paper-reveal');
  const continueButton = document.getElementById('continue-button');
  const backLetter = document.getElementById('back-letter');
  const audio = document.getElementById('love-song');
  const notice = document.getElementById('audio-notice');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pullThreshold = Math.max(130, Math.min(210, window.innerHeight * 0.22));
  const transitionDuration = reduceMotion ? 30 : 1380;
  let opening = false;
  let returning = false;
  let pulling = false;
  let audioStarted = false;
  let noticeTimer;
  let dragStartY = 0;
  let dragDistance = 0;
  let activePointerId = null;

  const memoryStyles = document.createElement('link');
  memoryStyles.rel = 'stylesheet';
  memoryStyles.href = 'memory-timeline.css';
  document.head.append(memoryStyles);

  function setScene(scene, hash, { push = true } = {}) {
    [home, letter, next].forEach((item) => {
      const active = item === scene;
      item.classList.toggle('is-current', active);
      item.setAttribute('aria-hidden', String(!active));
      item.inert = !active;
    });
    next.classList.remove('is-under', 'is-revealing', 'is-dragging', 'is-springing');
    letter.classList.remove('is-pulling', 'is-dragging', 'is-springing');
    letter.style.removeProperty('--drag-distance');
    next.style.removeProperty('--drag-distance');
    if (push && hash) history.pushState({ scene: hash }, '', `#${hash}`);
  }

  function showNotice(message) {
    notice.textContent = message;
    notice.classList.add('is-visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove('is-visible'), 7000);
  }

  function startSongFromClick() {
    if (audioStarted) return;
    audio.volume = 0;
    const playback = audio.play();
    if (!playback || typeof playback.then !== 'function') { audioStarted = true; return; }
    playback.then(() => {
      audioStarted = true;
      let volume = 0;
      const fade = setInterval(() => {
        volume = Math.min(1, volume + 0.035);
        audio.volume = volume;
        if (volume >= 1) clearInterval(fade);
      }, 140);
    }).catch(() => showNotice('Add your licensed Lovers Rock audio as “lovers-rock.mp3” in the repository root to hear it here.'));
  }

  function setRevealTarget(rect) {
    reveal.style.setProperty('--reveal-x', `${rect.left + rect.width / 2}px`);
    reveal.style.setProperty('--reveal-y', `${rect.top + rect.height / 2}px`);
    reveal.style.setProperty('--reveal-width', `${rect.width}px`);
    reveal.style.setProperty('--reveal-height', `${rect.height}px`);
  }

  function clearReveal() {
    reveal.classList.remove('is-growing', 'is-expanded', 'is-tucking');
    reveal.style.cssText = '';
  }

  function expandPaperFromEnvelope() {
    const rect = envelope.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const scaleX = (2 * Math.max(centerX, window.innerWidth - centerX)) / rect.width;
    const scaleY = (2 * Math.max(centerY, window.innerHeight - centerY)) / rect.height;
    setRevealTarget(rect);
    reveal.style.setProperty('--reveal-scale', String(Math.max(scaleX, scaleY) * 1.04));
    reveal.classList.remove('is-fading', 'is-expanded', 'is-growing', 'is-tucking');
    reveal.getBoundingClientRect();
    reveal.classList.add('is-growing');
    reveal.getBoundingClientRect();
    requestAnimationFrame(() => reveal.classList.add('is-expanded'));
    window.setTimeout(() => {
      setScene(letter, 'letter');
      reveal.classList.add('is-fading');
      window.setTimeout(() => {
        clearReveal();
        reveal.classList.remove('is-fading');
        opening = false;
        openButton.disabled = false;
      }, 500);
    }, reduceMotion ? 30 : 1150);
  }

  openButton.addEventListener('click', () => {
    if (opening || returning) return;
    opening = true;
    openButton.disabled = true;
    startSongFromClick();
    home.classList.add('is-opening');
    window.setTimeout(expandPaperFromEnvelope, reduceMotion ? 0 : 430);
  });

  function tuckLetterIntoEnvelope() {
    if (returning || opening || pulling) return;
    returning = true;
    returnButton.disabled = true;
    const rect = envelope.getBoundingClientRect();
    reveal.style.setProperty('--reveal-x', `${window.innerWidth / 2}px`);
    reveal.style.setProperty('--reveal-y', `${window.innerHeight / 2}px`);
    reveal.style.setProperty('--reveal-width', '100vw');
    reveal.style.setProperty('--reveal-height', '100vh');
    reveal.style.setProperty('--reveal-scale', '1');
    reveal.classList.remove('is-fading', 'is-expanded', 'is-tucking', 'is-growing');
    reveal.getBoundingClientRect();
    reveal.classList.add('is-growing');
    reveal.getBoundingClientRect();
    setScene(home, 'home');
    home.classList.remove('is-opening');
    requestAnimationFrame(() => {
      setRevealTarget(rect);
      reveal.classList.add('is-tucking');
    });
    window.setTimeout(() => {
      clearReveal();
      returnButton.disabled = false;
      returning = false;
    }, reduceMotion ? 30 : 1150);
  }
  returnButton.addEventListener('click', tuckLetterIntoEnvelope);

  function springBack() {
    letter.classList.remove('is-dragging');
    next.classList.remove('is-dragging');
    letter.classList.add('is-springing');
    next.classList.add('is-springing');
    letter.style.setProperty('--drag-distance', '0px');
    next.style.setProperty('--drag-distance', '0px');
    window.setTimeout(() => {
      letter.classList.remove('is-springing');
      next.classList.remove('is-springing', 'is-under', 'is-revealing');
      letter.style.removeProperty('--drag-distance');
      next.style.removeProperty('--drag-distance');
    }, reduceMotion ? 30 : 620);
  }

  function completePull() {
    if (pulling || returning) return;
    pulling = true;
    continueButton.disabled = true;
    letter.classList.remove('is-dragging', 'is-springing');
    next.classList.remove('is-dragging', 'is-springing');
    letter.style.removeProperty('--drag-distance');
    next.style.removeProperty('--drag-distance');
    next.classList.add('is-under');
    letter.classList.add('is-pulling');
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('is-revealing')));
    window.setTimeout(() => {
      setScene(next, 'next');
      continueButton.disabled = false;
      pulling = false;
    }, transitionDuration);
  }

  continueButton.addEventListener('pointerdown', (event) => {
    if (pulling || returning || opening || !event.isPrimary) return;
    event.preventDefault();
    activePointerId = event.pointerId;
    dragStartY = event.clientY;
    dragDistance = 0;
    continueButton.setPointerCapture(event.pointerId);
    letter.classList.add('is-dragging');
    next.classList.add('is-under', 'is-dragging');
  });
  continueButton.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointerId) return;
    dragDistance = Math.max(0, event.clientY - dragStartY);
    letter.style.setProperty('--drag-distance', `${dragDistance}px`);
    next.style.setProperty('--drag-distance', `${dragDistance}px`);
  });
  function finishPointerPull(event) {
    if (event.pointerId !== activePointerId) return;
    activePointerId = null;
    if (continueButton.hasPointerCapture(event.pointerId)) continueButton.releasePointerCapture(event.pointerId);
    if (dragDistance >= pullThreshold) completePull();
    else springBack();
  }
  continueButton.addEventListener('pointerup', finishPointerPull);
  continueButton.addEventListener('pointercancel', (event) => {
    if (event.pointerId !== activePointerId) return;
    activePointerId = null;
    springBack();
  });
  continueButton.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId !== activePointerId) return;
    activePointerId = null;
    springBack();
  });
  continueButton.addEventListener('click', (event) => {
    if (event.detail === 0 && !pulling) completePull();
  });

  function renderMemoryAlbum() {
    const card = next.querySelector('.next-card');
    if (!card || card.dataset.albumReady) return;
    card.dataset.albumReady = 'true';
    card.classList.add('memory-album');

    const snow = document.createElement('div');
    snow.className = 'memory-snow';
    snow.setAttribute('aria-hidden', 'true');
    const snowflakeCount = 72;
    for (let index = 0; index < snowflakeCount; index += 1) {
      const flake = document.createElement('i');
      const duration = 9 + Math.random() * 7;
      flake.className = 'memory-snowflake';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty('--snow-size', `${2 + (index % 4)}px`);
      flake.style.setProperty('--snow-opacity', `${0.2 + Math.random() * 0.32}`);
      flake.style.setProperty('--snow-blur', index % 7 === 0 ? '1px' : '0');
      flake.style.setProperty('--snow-duration', `${duration}s`);
      flake.style.setProperty('--snow-delay', `${-Math.random() * duration}s`);
      flake.style.setProperty('--snow-drift', `${-48 + Math.random() * 96}px`);
      snow.append(flake);
    }
    next.append(snow);

    const garland = document.createElement('div');
    garland.className = 'christmas-garland';
    garland.setAttribute('aria-hidden', 'true');
    const wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    wire.classList.add('garland-wire');
    wire.setAttribute('viewBox', '0 0 1000 58');
    wire.setAttribute('preserveAspectRatio', 'none');
    const wirePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const wirePoints = Array.from({ length: 201 }, (_, index) => {
      const x = index * 5;
      const y = 16 + 24 * (1 - Math.cos((2 * Math.PI * x) / 333.333)) / 2;
      return `${index ? 'L' : 'M'}${x} ${y.toFixed(2)}`;
    });
    wirePath.setAttribute('d', wirePoints.join(' '));
    wire.append(wirePath);
    garland.append(wire);

    const bulbColors = [
      '#ffd166', '#e76568', '#8dbc83', '#f3c66e',
      '#73b8c5', '#e98c70', '#9eb787'
    ];
    const bulbCount = 23;
    for (let index = 0; index < bulbCount; index += 1) {
      const position = 0.025 + index * 0.95 / (bulbCount - 1);
      const x = position * 1000;
      const wireY = 16 + 24 * (1 - Math.cos((2 * Math.PI * x) / 333.333)) / 2;
      const bulb = document.createElement('i');
      bulb.className = 'christmas-bulb';
      bulb.style.setProperty('--bulb-x', `${position * 100}%`);
      bulb.style.setProperty('--bulb-y', `${wireY + 5}px`);
      bulb.style.setProperty('--bulb-width', `${6 + Math.random() * 2}px`);
      bulb.style.setProperty('--bulb-height', `${9 + Math.random() * 3}px`);
      bulb.style.setProperty('--bulb-color', bulbColors[index % bulbColors.length]);
      bulb.style.setProperty('--fade-duration', `${5 + Math.random() * 4}s`);
      bulb.style.setProperty('--fade-delay', `${-Math.random() * 9}s`);
      garland.append(bulb);
    }
    next.append(garland);

    const eyebrow = card.querySelector('.eyebrow');
    const title = card.querySelector('#next-title');
    if (eyebrow) eyebrow.textContent = 'OUR STORY · THE LITTLE MOMENTS';
    if (title) title.textContent = 'A little album of us';
    const intro = document.createElement('p');
    intro.className = 'memory-intro';
    intro.textContent = 'A timeline of the moments, milestones, and ordinary days that became our favourite memories.';
    if (title) title.after(intro);

    const milestones = [
      ['The first hello', '3rd Feb 2025', 'The day our journey began, and you made it feel like we have already known each others for years. I never felt more comfortable with a stranger like I did with you.'],
      ['My Valentine', '14th Feb 2025', 'I never realised that buying flowers and carrying them around in public would have been so daunting, yet despite it all, I\'ve come to realise that "for you", it\'s worth it.'],
      ['A perfect fit', '15th Feb 2025', 'Lovely hands you have there, Chingaling. They melted into mine like the perfect fit.'],
      ['Aura loss!!', '19th Jul 2025', 'Look at those bruised knees, LOL. It was too funny when I caught it on camera. Can we go again sometime?'],
      ['The main herself 😍🤤', '3rd Aug 2025', 'Hey there, pretty, can I get your number? But in all seriousness, I need to take you to dinner more often. Damn, why was the water fifteen bucks?'],
      ['I was so green, I took you to the ball', '13th Mar 2026', 'I had so much fun just hanging in the mosh pit and taking pictures with you and the lads. WHY DOESN’T YOUR SCHOOL ALLOW INVITES? GRRRR!!'],
      ['Home sweet home', '25th Mar 2026', 'Your physical presence is so soothing. I love holding you in my arms. 🫶'],
      ['CLIPPED', '24th Apr 2026', 'Omg, I love clipping you when you’re sleeping. It’s so funny, especially when you start sleep-talking too. 😂'],
      ['The styled and the stylist', '20th Jun 2026', 'At this point, I’m your personal everything: chef, caretaker, tutor, trainer—the list goes on. But I love doing all of that for you. 😉😉'],
      ['Geeked out', '16th Jul 2026', 'I love how we can be ourselves and feel so comfortable with each other. You genuinely make me so happy whenever I’m with you.'],
      ['BEACH RUN', '16th Sep 2026', 'I LOVE THE BEACH AND GOING WITH YOU! Also, your brother is such a cutie patootie. He’s becoming more like me every day. He and I should become siblings for real—but that’s down to you and me. 😏'],
      ['Here’s to everything ahead', '7th Dec 2026', 'A milestone reached for both of us, and I can make our travel times shorter now by driving us around. I hope we accomplish more together, because you’re my other half, and I can’t do it without you.']
    ];
    const timeline = document.createElement('ol');
    timeline.className = 'memory-timeline';
    timeline.setAttribute('aria-label', 'Relationship memory timeline');
    milestones.forEach(([heading, date, description], index) => {
      const number = String(index + 1).padStart(2, '0');
      const item = document.createElement('li');
      item.className = 'memory-stop';
      const photo = document.createElement('div');
      photo.className = 'memory-photo';
      photo.setAttribute('role', 'img');
      photo.setAttribute('aria-label', `Photo placeholder ${number}`);
      const story = document.createElement('div');
      story.className = 'memory-story';
      const step = document.createElement('p');
      step.className = 'memory-step';
      step.textContent = date;
      const storyTitle = document.createElement('h3');
      storyTitle.textContent = heading;
      const storyText = document.createElement('p');
      storyText.textContent = description;
      story.append(step, storyTitle, storyText);
      const dot = document.createElement('span');
      dot.className = 'memory-dot';
      dot.setAttribute('aria-hidden', 'true');
      item.append(photo, story, dot);
      timeline.append(item);
    });
    const timelineWrap = document.createElement('div');
    timelineWrap.className = 'memory-timeline-wrap';
    timelineWrap.append(timeline);
    const back = card.querySelector('#back-letter');
    if (back) card.insertBefore(timelineWrap, back);
    else card.append(timelineWrap);
  }

  renderMemoryAlbum();
  backLetter.addEventListener('click', () => setScene(letter, 'letter'));
  window.addEventListener('popstate', () => {
    const hash = window.location.hash;
    if (hash === '#letter') setScene(letter, null, { push: false });
    else if (hash === '#next') setScene(next, null, { push: false });
    else setScene(home, null, { push: false });
  });
  if (window.location.hash === '#letter') setScene(letter, null, { push: false });
  if (window.location.hash === '#next') setScene(next, null, { push: false });

  const memoryExtension = document.createElement('script');
  memoryExtension.src = 'memory-page.js';
  document.body.append(memoryExtension);
})();
