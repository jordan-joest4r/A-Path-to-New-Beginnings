// Extend the scrapbook with photos 10–12 and its fourth-page continuation.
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

  const addMemory = (number, heading, description) => {
    const item = document.createElement('li');
    item.className = 'memory-stop';
    const photo = document.createElement('div');
    photo.className = 'memory-photo';
    photo.setAttribute('role', 'group');
    photo.setAttribute('aria-label', `Photo placeholder ${number}`);
    const photoNumber = document.createElement('span');
    photoNumber.className = 'memory-photo-number';
    photoNumber.textContent = number;
    const photoLabel = document.createElement('span');
    photoLabel.className = 'memory-photo-label';
    photoLabel.textContent = `PHOTO ${number}`;
    const photoHint = document.createElement('span');
    photoHint.className = 'memory-photo-hint';
    photoHint.textContent = `memory-${number}.jpg`;
    photo.append(photoNumber, photoLabel, photoHint);

    const story = document.createElement('div');
    story.className = 'memory-story';
    const step = document.createElement('p');
    step.className = 'memory-step';
    step.textContent = `MOMENT ${number} · DATE TO ADD`;
    const title = document.createElement('h3');
    title.textContent = heading;
    const copy = document.createElement('p');
    copy.textContent = description;
    story.append(step, title, copy);
    item.append(photo, story);
    timeline.append(item);
  };

  [
    ['10', 'A little thing that meant a lot', 'A thoughtful moment or small kindness you still remember.'],
    ['11', 'One of our happiest days', 'A day full of warmth, laughter, and the kind of joy you want to keep.'],
    ['12', 'Here is to everything ahead', 'One more favourite memory, with plenty of blank pages still waiting.']
  ].forEach(([number, heading, description]) => addMemory(number, heading, description));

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

  continueButton.addEventListener('click', () => setMemoryScene(fourth, 'memories-next'));
  fourth.querySelector('.memory-return-button').addEventListener('click', () => setMemoryScene(next, 'next'));
  window.addEventListener('popstate', () => {
    if (window.location.hash === '#memories-next') setMemoryScene(fourth, null, false);
    else if (window.location.hash === '#next') setMemoryScene(next, null, false);
  });
  if (window.location.hash === '#memories-next') setMemoryScene(fourth, null, false);
})();
