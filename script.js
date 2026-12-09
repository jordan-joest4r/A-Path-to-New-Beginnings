(() => {
  const home = document.getElementById('home-scene');
  const letter = document.getElementById('letter-scene');
  const next = document.getElementById('next-scene');
  const openButton = document.getElementById('open-letter');
  const backHome = document.getElementById('back-home');
  const continueButton = document.getElementById('continue-button');
  const backLetter = document.getElementById('back-letter');
  const audio = document.getElementById('love-song');
  const notice = document.getElementById('audio-notice');
  let opening = false;
  let audioStarted = false;
  let noticeTimer;

  function showScene(scene, hash) {
    [home, letter, next].forEach((item) => {
      const active = item === scene;
      item.classList.toggle('is-current', active);
      item.setAttribute('aria-hidden', String(!active));
      item.inert = !active;
    });
    if (hash) history.pushState({ scene: hash }, '', `#${hash}`);
  }

  function showNotice(message) {
    notice.textContent = message;
    notice.classList.add('is-visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove('is-visible'), 6500);
  }

  function startSongFromClick() {
    if (audioStarted) return;
    audio.volume = 0;
    const playback = audio.play();
    if (!playback || typeof playback.then !== 'function') {
      audioStarted = true;
      return;
    }
    playback.then(() => {
      audioStarted = true;
      let volume = 0;
      const fade = setInterval(() => {
        volume = Math.min(1, volume + 0.04);
        audio.volume = volume;
        if (volume >= 1) clearInterval(fade);
      }, 120);
    }).catch(() => {
      showNotice('Add your licensed Lovers Rock audio as “lovers-rock.mp3” in the repository root to hear the song here.');
    });
  }

  openButton.addEventListener('click', () => {
    if (opening) return;
    opening = true;
    startSongFromClick();
    home.classList.add('is-opening');
    openButton.disabled = true;
    window.setTimeout(() => {
      showScene(letter, 'letter');
      opening = false;
      openButton.disabled = false;
      home.classList.remove('is-opening');
    }, 850);
  });

  backHome.addEventListener('click', () => {
    showScene(home, 'home');
  });

  continueButton.addEventListener('click', () => {
    continueButton.classList.remove('is-pulled');
    void continueButton.offsetWidth;
    continueButton.classList.add('is-pulled');
    window.setTimeout(() => showScene(next, 'next'), 430);
  });

  backLetter.addEventListener('click', () => showScene(letter, 'letter'));

  window.addEventListener('popstate', () => {
    const route = window.location.hash;
    if (route === '#letter') showScene(letter);
    else if (route === '#next') showScene(next);
    else showScene(home);
  });

  if (window.location.hash === '#letter') showScene(letter);
  if (window.location.hash === '#next') showScene(next);
})();
