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
  let opening = false;
  let returning = false;
  let pulling = false;
  let audioStarted = false;
  let noticeTimer;

  function setScene(scene, hash, { push = true } = {}) {
    [home, letter, next].forEach((item) => {
      const active = item === scene;
      item.classList.toggle('is-current', active);
      item.setAttribute('aria-hidden', String(!active));
      item.inert = !active;
    });
    next.classList.remove('is-under', 'is-revealing');
    letter.classList.remove('is-pulling');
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
    if (returning || opening) return;
    returning = true;
    returnButton.disabled = true;
    const rect = envelope.getBoundingClientRect();
    const center = { left: `${window.innerWidth / 2}px`, top: `${window.innerHeight / 2}px` };

    reveal.style.setProperty('--reveal-x', center.left);
    reveal.style.setProperty('--reveal-y', center.top);
    reveal.style.setProperty('--reveal-width', '100vw');
    reveal.style.setProperty('--reveal-height', '100vh');
    reveal.style.setProperty('--reveal-scale', '1');
    reveal.classList.remove('is-fading', 'is-expanded', 'is-tucking', 'is-growing');
    reveal.getBoundingClientRect();
    reveal.classList.add('is-growing');
    reveal.getBoundingClientRect();

    // The full-screen parchment sits over the letter, then contracts to the envelope.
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

  function pullBookmark() {
    if (pulling || returning) return;
    pulling = true;
    continueButton.disabled = true;
    next.classList.add('is-under');
    letter.classList.add('is-pulling');
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('is-revealing')));
    window.setTimeout(() => {
      setScene(next, 'next');
      continueButton.disabled = false;
      pulling = false;
    }, reduceMotion ? 30 : 1180);
  }

  continueButton.addEventListener('click', pullBookmark);
  backLetter.addEventListener('click', () => setScene(letter, 'letter'));

  window.addEventListener('popstate', () => {
    const hash = window.location.hash;
    if (hash === '#letter') setScene(letter, null, { push: false });
    else if (hash === '#next') setScene(next, null, { push: false });
    else setScene(home, null, { push: false });
  });

  if (window.location.hash === '#letter') setScene(letter, null, { push: false });
  if (window.location.hash === '#next') setScene(next, null, { push: false });
})();
