const ink = document.querySelector('#reading-ink');
const inkModes = [...document.querySelectorAll('[data-ink]')];
const inkStyles = {
  highlight: ['#eacc62', 20, .45],
};
const colorButtons = [...document.querySelectorAll('[data-color]')];
colorButtons.forEach(button => {
  button.style.setProperty('--swatch', button.dataset.color);
  button.addEventListener('click', () => {
    inkStyles.highlight[0] = button.dataset.color;
    colorButtons.forEach(swatch => swatch.setAttribute('aria-pressed', String(swatch === button)));
    setInkMode('highlight');
  });
});
document.querySelector('#ink-width').addEventListener('input', event => {
  inkStyles.highlight[1] = Number(event.target.value);
});
document.querySelectorAll('[data-close-tool]').forEach(button => {
  button.addEventListener('click', () => {
    const tool = button.closest('details');
    tool.open = false;
    tool.querySelector('summary').focus();
  });
});
let stroke;

function setInkMode(mode) {
  ink.dataset.mode = mode;
  stroke = null;
  inkModes.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.ink === mode));
  });
}

inkModes.forEach(button => button.addEventListener('click', () => setInkMode(button.dataset.ink)));
document.querySelector('#reading-tool').addEventListener('toggle', event => {
  if (!event.target.open) setInkMode('off');
});
document.querySelector('#clear-ink').addEventListener('click', () => ink.replaceChildren());

function inkPoint(event) {
  const bounds = ink.getBoundingClientRect();
  return [event.clientX - bounds.left, event.clientY - bounds.top];
}

function eraseAt(event) {
  const target = document.elementFromPoint(event.clientX, event.clientY);
  if (target?.parentNode === ink) target.remove();
}

ink.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  const mode = ink.dataset.mode;
  if (mode === 'erase') {
    ink.setPointerCapture(event.pointerId);
    eraseAt(event);
    return;
  }
  if (!(mode in inkStyles)) return;

  const [color, width, opacity] = inkStyles[mode];
  const [x, y] = inkPoint(event);
  const path = document.createElementNS(ink.namespaceURI, 'path');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', color);
  path.setAttribute('stroke-width', width);
  path.setAttribute('stroke-opacity', opacity);
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('d', `M ${x} ${y} l .01 0`);
  ink.append(path);
  stroke = { path, x, y, pointerId: event.pointerId };
  ink.setPointerCapture(event.pointerId);
});

ink.addEventListener('pointermove', event => {
  if (ink.dataset.mode === 'erase' && ink.hasPointerCapture(event.pointerId)) {
    eraseAt(event);
    return;
  }
  if (stroke?.pointerId !== event.pointerId) return;
  const [x, y] = inkPoint(event);
  stroke.path.setAttribute('d', `${stroke.path.getAttribute('d')} L ${x} ${y}`);
});

ink.addEventListener('lostpointercapture', () => { stroke = null; });

const timer = document.querySelector('#timer-tool');
const display = document.querySelector('#timer-display');
const minutes = document.querySelector('#timer-min');
const seconds = document.querySelector('#timer-sec');
const start = document.querySelector('#timer-start');
const timerStatus = document.querySelector('#timer-status');
let size = 300;
let remaining = 300000;
let deadline = 0;
let ticker;
let lastSecond;
let audio;
let soundEnabled = true;
document.querySelector('#timer-sound').addEventListener('click', event => {
  soundEnabled = !soundEnabled;
  event.currentTarget.setAttribute('aria-pressed', String(soundEnabled));
  event.currentTarget.textContent = soundEnabled ? '♪ 提示音開啟' : '♪ 提示音關閉';
});
document.querySelector('#timer-full').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement === timer) await document.exitFullscreen();
    else await timer.requestFullscreen();
  } catch {
    timerStatus.textContent = '此瀏覽器無法開啟全螢幕。';
  }
});

function beep(frequency, duration) {
  if (!soundEnabled || audio?.state !== 'running') return;
  const now = audio.currentTime;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(.13, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + duration);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function renderTimer(announce = false) {
  const total = Math.ceil(remaining / 1000);
  display.textContent = [Math.floor(total / 60), total % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
  document.querySelector('#timer-preview').textContent = deadline ? display.textContent : '計時';
  const urgent = total <= 10 && (deadline > 0 || timer.classList.contains('is-urgent'));
  timer.classList.toggle('is-urgent', urgent);
  if (announce && total !== lastSecond && urgent) {
    beep(total === 0 ? 880 : 620, total === 0 ? .45 : .13);
    if (total === 10) timerStatus.textContent = '剩下 10 秒';
  }
  lastSecond = total;
}

function stopTimer() {
  clearInterval(ticker);
  deadline = 0;
  minutes.disabled = false;
  seconds.disabled = false;
}

function updateTimer() {
  remaining = Math.max(0, deadline - Date.now());
  renderTimer(true);
  if (!remaining) {
    stopTimer();
    start.textContent = '開始';
    timerStatus.textContent = '時間到';
  }
}

function resetTimer() {
  stopTimer();
  const min = Math.min(99, Math.max(0, Math.trunc(Number(minutes.value) || 0)));
  const sec = Math.min(59, Math.max(0, Math.trunc(Number(seconds.value) || 0)));
  minutes.value = min;
  seconds.value = sec;
  remaining = (min * 60 + sec) * 1000;
  timer.classList.remove('is-urgent');
  timerStatus.textContent = '';
  start.textContent = '開始';
  renderTimer();
}

start.addEventListener('click', () => {
  if (deadline) {
    updateTimer();
    if (!remaining) return;
    stopTimer();
    start.textContent = '繼續';
    return;
  }
  if (start.textContent === '開始') resetTimer();
  if (!remaining) {
    timerStatus.textContent = '請設定大於 0 秒的時間。';
    return;
  }
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio) {
      audio ??= new Audio();
      audio.resume().catch(() => {});
    }
  } catch {
    // Keep the visual warning available if audio is unavailable.
  }
  deadline = Date.now() + remaining;
  lastSecond = undefined;
  minutes.disabled = true;
  seconds.disabled = true;
  start.textContent = '暫停';
  ticker = setInterval(updateTimer, 100);
  updateTimer();
});

document.querySelector('#timer-reset').addEventListener('click', resetTimer);
minutes.addEventListener('change', resetTimer);
seconds.addEventListener('change', resetTimer);
document.querySelector('#timer-color').addEventListener('input', event => {
  timer.style.setProperty('--timer-color', event.target.value);
});

function resizeTimer(change) {
  size = Math.min(460, Math.max(200, size + change));
  timer.style.setProperty('--timer-scale', String(size / 300));
}

document.querySelector('#timer-smaller').addEventListener('click', () => resizeTimer(-20));
document.querySelector('#timer-larger').addEventListener('click', () => resizeTimer(20));

document.querySelectorAll('.floating-tool .tool-heading').forEach(handle => {
  const tool = handle.closest('details');
  const panel = handle.closest('.tool-panel');
  let drag;

  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button') || document.fullscreenElement) return;
    const bounds = panel.getBoundingClientRect();
    drag = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener('pointermove', event => {
    if (!drag || !handle.hasPointerCapture(event.pointerId)) return;
    const bounds = panel.getBoundingClientRect();
    const left = Math.max(0, Math.min(innerWidth - bounds.width, event.clientX - drag.x));
    const top = Math.max(0, Math.min(innerHeight - bounds.height, event.clientY - drag.y));
    tool.style.setProperty('--panel-x', `${left}px`);
    tool.style.setProperty('--panel-y', `${top}px`);
    tool.classList.add('tool-moved');
  });

  handle.addEventListener('lostpointercapture', () => { drag = null; });
});
