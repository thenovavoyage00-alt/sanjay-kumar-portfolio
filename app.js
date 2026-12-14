'use strict';

const filters = document.querySelector('#filters');
const cards = Array.from(document.querySelectorAll('.project'));
filters.hidden = false;
filters.addEventListener('click', event => {
  const choice = event.target.closest('button[data-filter]');
  if (!choice) return;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === choice));
  }
  for (const card of cards) {
    card.hidden = choice.dataset.filter !== 'all' && card.dataset.category !== choice.dataset.filter;
  }
  const count = cards.filter(card => !card.hidden).length;
  document.querySelector('#result-count').textContent = count + (count === 1 ? ' project shown' : ' projects shown');
});

const brief = document.querySelector('#brief');
brief.hidden = false;
brief.addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(brief);
  const summary = String(form.get('scope')).trim();
  if (!summary) {
    brief.elements.scope.focus();
    return;
  }
  const subject = 'Project inquiry · ' + form.get('topic');
  const body = 'Hi Sanjay,\r\n\r\nI’d like to discuss a project.\r\n\r\n' + summary + '\r\n\r\nThanks!';
  window.location.href = 'mailto:thenovavoyage00@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});

const library = document.querySelector('.case-library');
const dialog = document.querySelector('#case-dialog');
const content = document.querySelector('#case-content');
if (typeof dialog.showModal === 'function') {
  library.hidden = true;
  let currentCase;
  let caseTrigger;
  for (const trigger of document.querySelectorAll('.case-link')) {
    trigger.addEventListener('click', event => {
      const article = library.querySelector(trigger.hash);
      if (!article) return;
      event.preventDefault();
      currentCase = article;
      caseTrigger = trigger;
      content.append(article);
      article.querySelector('h2').id = 'dialog-title';
      dialog.showModal();
    });
  }
  dialog.addEventListener('close', () => {
    resetArtwork();
    if (currentCase) {
      currentCase.querySelector('h2').removeAttribute('id');
      library.append(currentCase);
      currentCase = undefined;
    }
    caseTrigger?.focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    }
  });
}
const preview = document.querySelector('.preview-demo');
const upload = document.querySelector('#art-upload');
const remove = document.querySelector('#art-reset');
const sampleArt = document.querySelector('#sample-art');
const art = document.querySelector('#art-image');
const artStatus = document.querySelector('#art-status');
let artworkUrl;
preview.hidden = false;
function resetArtwork(message = '') {
  if (artworkUrl) URL.revokeObjectURL(artworkUrl);
  artworkUrl = undefined;
  art.removeAttribute('src');
  art.hidden = true;
  sampleArt.hidden = false;
  upload.value = '';
  remove.disabled = true;
  artStatus.textContent = message;
}
upload.addEventListener('change', () => {
  const file = upload.files?.[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    resetArtwork('Choose a PNG, JPEG, or WebP image under 5 MB.');
    return;
  }
  if (artworkUrl) URL.revokeObjectURL(artworkUrl);
  artworkUrl = URL.createObjectURL(file);
  art.src = artworkUrl;
  art.hidden = false;
  sampleArt.hidden = true;
  remove.disabled = false;
  artStatus.textContent = 'Artwork ready to preview.';
});
art.addEventListener('error', () => {
  if (artworkUrl) resetArtwork('This image could not be opened.');
});
remove.addEventListener('click', () => resetArtwork('Sample artwork restored.'));

const canvas = document.querySelector('#particles');
const ctx = canvas.getContext('2d');
if (ctx) startParticles(ctx);

function startParticles(context) {
  const field = document.querySelector('#signal');
  const motion = document.querySelector('#motion');
  const pulse = document.querySelector('#pulse');
  const hint = document.querySelector('#field-hint');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const pointCount = 460;
  const points = Array.from({ length: pointCount }, (_, index) => {
    const y = 1 - 2 * (index + 0.5) / pointCount;
    const radial = Math.sqrt(1 - y * y);
    const angle = index * goldenAngle;
    return { x: radial * Math.cos(angle), y, z: radial * Math.sin(angle), index };
  });
  const stars = Array.from({ length: 34 }, (_, index) => ({
    x: ((index * 137 + 51) % 881) / 881, y: ((index * 167 + 41) % 449) / 449,
  }));
  const pointer = { x: 0, y: 0, active: false };
  let width = 0;
  let height = 0;
  let inView = true;
  let paused = preference.matches;
  let frame = 0;
  let angle = 0.35;
  let last = 0;
  let pulseAt = -Infinity;

  function draw(time) {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width * .325, height * .36);
    const ripple = time - pulseAt;
    const running = !paused && inView && !document.hidden;
    if (running && last) angle += Math.min(time - last, 34) * .00015;
    last = running ? time : 0;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    context.clearRect(0, 0, width, height);
    for (const [index, star] of stars.entries()) {
      context.fillStyle = index % 5 === 0 ? '#c9a7f28a' : '#e0d3ff36';
      context.fillRect(star.x * width, star.y * height, 1.35, 1.35);
    }
    context.strokeStyle = '#bba5f74f';
    context.lineWidth = .85;
    context.beginPath();
    context.ellipse(centerX, centerY, radius * 1.39, radius * .41, -.36, 0, 2 * Math.PI);
    context.stroke();
    context.beginPath();
    context.strokeStyle = '#d2b8ff26';
    context.ellipse(centerX, centerY, radius * 1.49, radius * .46, .44, 0, 2 * Math.PI);
    context.stroke();
    for (const point of points) {
      const z = point.z * cos - point.x * sin;
      const x = point.x * cos + point.z * sin;
      const y = point.y * .97 + z * .22;
      const depth = (1 + z) / 2;
      const flash = running && ripple < 950 ? Math.max(0, 1 - Math.abs((y + 1) * 380 - ripple) / 180) : 0;
      const sphere = radius * (1 + .075 * flash);
      let screenX = centerX + x * sphere;
      let screenY = centerY + y * sphere;
      if (pointer.active && running) {
        const distance = Math.hypot(screenX - pointer.x, screenY - pointer.y);
        const influence = Math.max(0, 1 - distance / 116);
        screenX += (screenX - pointer.x) * influence * .48;
        screenY += (screenY - pointer.y) * influence * .48;
      }
      const size = .52 + depth * 1.17 + flash;
      context.fillStyle = point.index % 7 === 0
        ? 'rgba(249, 221, 191,' + (.28 + .67 * depth) + ')'
        : 'rgba(184, 160, 250,' + (.13 + .72 * depth) + ')';
      context.beginPath();
      context.arc(screenX, screenY, size, 0, Math.PI * 2);
      context.fill();
    }
  }

  function tick(time) {
    frame = 0;
    draw(time);
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (!width || !height) return;
    draw(performance.now());
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const size = field.getBoundingClientRect();
    width = size.width;
    height = size.height;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    refresh();
  }

  function syncMotion() {
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    motion.setAttribute('aria-pressed', String(paused));
    pulse.disabled = paused;
    hint.textContent = paused ? 'Motion paused' : 'Explore with your pointer';
    refresh();
  }

  motion.hidden = false;
  pulse.hidden = false;
  motion.addEventListener('click', () => {
    paused = !paused;
    syncMotion();
  });
  const sendPulse = () => { if (!paused) pulseAt = performance.now(); };
  pulse.addEventListener('click', sendPulse);
  canvas.addEventListener('pointerdown', sendPulse);
  canvas.addEventListener('pointermove', event => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;
  });
  canvas.addEventListener('pointerleave', () => { pointer.active = false; });
  canvas.addEventListener('pointercancel', () => { pointer.active = false; });
  preference.addEventListener('change', event => { paused = event.matches; syncMotion(); });
  document.addEventListener('visibilitychange', refresh);
  new ResizeObserver(resize).observe(field);
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    refresh();
  }).observe(field);
  syncMotion();
}
