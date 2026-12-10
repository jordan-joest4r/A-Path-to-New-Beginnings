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
    const eyebrow = card.querySelector('.eyebrow');
    const title = card.querySelector('#next-title');
    if (eyebrow) eyebrow.textContent = 'OUR STORY · THE LITTLE MOMENTS';
    if (title) title.textContent = 'A little album of us';
    const intro = document.createElement('p');
    intro.className = 'memory-intro';
    intro.textContent = 'A timeline of the moments, milestones, and ordinary days that became our favourite memories.';
    if (title) title.after(intro);

    const milestones = [
      ['The first hello', 'The beginning of our story. Add a date and a few words about how it felt.'],
      ['A day worth keeping', 'One of those lovely days we still look back on. Add the details later.'],
      ['A little adventure', 'Somewhere we went, something we tried, or a day that made us laugh.'],
      ['A moment that felt like us', 'A small, familiar moment that means more because we shared it.'],
      ['Growing closer', 'A memory that reminds us how far we have come together.'],
      ['A favourite ordinary day', 'A simple day together that turned into a favourite memory.'],
      ['A milestone to remember', 'One of the important steps we took together. Add the date and story later.'],
      ['A laugh we still remember', 'A funny, joyful moment that still makes us smile.'],
      ['More memories ahead', 'The next pages are still waiting for us to fill them.']
    ];
    const timeline = document.createElement('ol');
    timeline.className = 'memory-timeline';
    timeline.setAttribute('aria-label', 'Relationship memory timeline');
    milestones.forEach(([heading, description], index) => {
      const number = String(index + 1).padStart(2, '0');
      const item = document.createElement('li');
      item.className = 'memory-stop';
      const photo = document.createElement('div');
      photo.className = 'memory-photo';
      photo.setAttribute('role', 'img');
      photo.setAttribute('aria-label', `Photo placeholder ${number}`);
      const photoNumber = document.createElement('span');
      photoNumber.className = 'memory-photo-number';
      photoNumber.textContent = number;
      const photoLabel = document.createElement('span');
      photoLabel.className = 'memory-photo-label';
      photoLabel.textContent = `PHOTO ${number}`;
      const photoHint = document.createElement('span');
      photoHint.className = 'memory-photo-hint';
      photoHint.textContent = 'your picture goes here';
      photo.append(photoNumber, photoLabel, photoHint);
      const story = document.createElement('div');
      story.className = 'memory-story';
      const step = document.createElement('p');
      step.className = 'memory-step';
      step.textContent = `MOMENT ${number} · DATE TO ADD`;
      const storyTitle = document.createElement('h3');
      storyTitle.textContent = heading;
      const storyText = document.createElement('p');
      storyText.textContent = description;
      story.append(step, storyTitle, storyText);
      item.append(photo, story);
      timeline.append(item);
    });
    const back = card.querySelector('#back-letter');
    if (back) card.insertBefore(timeline, back);
    else card.append(timeline);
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
