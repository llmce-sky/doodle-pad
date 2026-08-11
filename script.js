const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const panel = document.getElementById('panel');
const toggleUIBtn = document.getElementById('toggleUI');
const showUIBtn = document.getElementById('showUI');
const symmetryInput = document.getElementById('symmetry');
const symmetryVal = document.getElementById('symmetryVal');
const brushInput = document.getElementById('brush');
const brushVal = document.getElementById('brushVal');
const fadeInput = document.getElementById('fade');
const fadeVal = document.getElementById('fadeVal');
const darkToggle = document.getElementById('darkToggle');
const clearBtn = document.getElementById('clear');
const saveBtn = document.getElementById('save');

let width, height, cx, cy;
let dark = true;
let hue = Math.random() * 360;

document.body.classList.add('dark');
darkToggle.textContent = '☀️ Light';

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  cx = width / 2;
  cy = height / 2;
  ctx.fillStyle = dark ? '#0f1015' : '#f4f2ee';
  ctx.fillRect(0, 0, width, height);
}
window.addEventListener('resize', resize);
resize();

let particles = [];
const MAX_PARTICLES = 4000;

let drawing = false;
let lastPoint = null;

function spawnParticles(x, y, speed) {
  const symmetry = parseInt(symmetryInput.value, 10);
  const brush = parseInt(brushInput.value, 10);
  const dx = x - cx;
  const dy = y - cy;
  const radius = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  hue += 0.6 + speed * 0.05;
  const spread = Math.min(speed * 0.4, 12);

  for (let i = 0; i < symmetry; i++) {
    const rot = (Math.PI * 2 * i) / symmetry;
    const a = angle + rot;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius;

    const mAngle = -angle + rot;
    const mx = cx + Math.cos(mAngle) * radius;
    const my = cy + Math.sin(mAngle) * radius;

    [[px, py], [mx, my]].forEach(([sx, sy]) => {
      particles.push({
        x: sx + (Math.random() - 0.5) * spread,
        y: sy + (Math.random() - 0.5) * spread,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        life: 1,
        decay: 0.008 + Math.random() * 0.015,
        size: brush * (0.6 + Math.random() * 0.8),
        hue: (hue + Math.random() * 20 - 10) % 360,
      });
    });
  }

  if (particles.length > MAX_PARTICLES) {
    particles.splice(0, particles.length - MAX_PARTICLES);
  }
}

function pointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function onDown(e) {
  drawing = true;
  const p = pointerPos(e);
  lastPoint = p;
  spawnParticles(p.x, p.y, 4);
}

function onMove(e) {
  if (!drawing) return;
  const p = pointerPos(e);
  const dx = p.x - (lastPoint ? lastPoint.x : p.x);
  const dy = p.y - (lastPoint ? lastPoint.y : p.y);
  const dist = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.max(1, Math.min(6, Math.floor(dist / 4)));

  for (let s = 0; s < steps; s++) {
    const t = (s + 1) / steps;
    const ix = (lastPoint ? lastPoint.x : p.x) + dx * t;
    const iy = (lastPoint ? lastPoint.y : p.y) + dy * t;
    spawnParticles(ix, iy, dist);
  }

  lastPoint = p;
}

function onUp() {
  drawing = false;
  lastPoint = null;
}

canvas.addEventListener('pointerdown', onDown);
canvas.addEventListener('pointermove', onMove);
window.addEventListener('pointerup', onUp);
canvas.addEventListener('pointerleave', () => { if (!drawing) lastPoint = null; });

function tick() {
  const fade = parseInt(fadeInput.value, 10) / 1000;
  ctx.fillStyle = dark ? `rgba(15,16,21,${fade})` : `rgba(244,242,238,${fade})`;
  ctx.fillRect(0, 0, width, height);

  ctx.globalCompositeOperation = 'lighter';
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    const r = Math.max(0.1, p.size * p.life);
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 85%, 60%, ${p.life})`;
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

symmetryInput.addEventListener('input', () => {
  symmetryVal.textContent = symmetryInput.value;
});
brushInput.addEventListener('input', () => {
  brushVal.textContent = brushInput.value;
});
fadeInput.addEventListener('input', () => {
  fadeVal.textContent = fadeInput.value;
});

darkToggle.addEventListener('click', () => {
  dark = !dark;
  document.body.classList.toggle('dark', dark);
  darkToggle.textContent = dark ? '☀️ Light' : '🌙 Dark';
});

clearBtn.addEventListener('click', () => {
  particles = [];
  ctx.fillStyle = dark ? '#0f1015' : '#f4f2ee';
  ctx.fillRect(0, 0, width, height);
});

saveBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = `doodle-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

toggleUIBtn.addEventListener('click', () => {
  panel.classList.add('hidden');
  showUIBtn.classList.add('visible');
});
showUIBtn.addEventListener('click', () => {
  panel.classList.remove('hidden');
  showUIBtn.classList.remove('visible');
});
