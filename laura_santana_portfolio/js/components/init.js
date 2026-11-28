import { renderNavbar } from './navbar.js';
import { renderFooter } from './footer.js';
import { observeReveals } from '../utils.js';

function initStickerDelight() {
  const icons = ['✦', '✳', '★', '✸'];
  document.addEventListener('click', (e) => {
    const sticker = e.target.closest('.mm-sticker');
    if (!sticker) return;

    sticker.classList.remove('is-popped');
    void sticker.offsetWidth;
    sticker.classList.add('is-popped');

    const { clientX, clientY } = e;
    for (let i = 0; i < 6; i++) {
      const spark = document.createElement('span');
      spark.className = 'mm-burst';
      spark.textContent = icons[i % icons.length];
      spark.style.left = `${clientX}px`;
      spark.style.top = `${clientY}px`;
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const dist = 36 + Math.random() * 32;
      spark.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--by', `${Math.sin(angle) * dist}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 760);
    }
  });
}

function initCrayonStarCursor() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia('(pointer: coarse)').matches;
  if (prefersReduced || isTouchOnly) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'crayon-cursor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '9999'
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const palette = ['#D14712', '#F1642E', '#E8A838', '#6B62B5', '#7D993A', '#E072A4'];
  let colorIndex = 0;
  let distAcc = 0;

  const crayonMarks = [];
  const tinyStars = [];

  let lastX = null;
  let lastY = null;
  let cursorX = null;
  let cursorY = null;
  let isPointerInside = false;

  function pickColor() {
    return palette[Math.floor(colorIndex) % palette.length];
  }

  function addCrayonSegment(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;

    colorIndex += dist * 0.004;
    const color = pickColor();
    const steps = Math.max(1, Math.ceil(dist / 3.5));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + dx * t;
      const py = y1 + dy * t;

      // Grano ceroso tipo crayón
      for (let g = 0; g < 3; g++) {
        const spread = 3.2;
        crayonMarks.push({
          x: px + (Math.random() - 0.5) * spread * 2,
          y: py + (Math.random() - 0.5) * spread * 2,
          r: 0.9 + Math.random() * 1.9,
          color,
          alpha: 0.35 + Math.random() * 0.45,
          life: 1,
          decay: 0.02 + Math.random() * 0.015
        });
      }
    }

    // Liberar estrellas muy pequeñas conforme avanza el crayón
    distAcc += dist;
    if (distAcc >= 14) {
      distAcc = 0;
      const count = Math.random() > 0.45 ? 2 : 1;
      for (let s = 0; s < count; s++) {
        spawnTinyStar(
          x2 + (Math.random() - 0.5) * 10,
          y2 + (Math.random() - 0.5) * 10,
          color
        );
      }
    }
  }

  function spawnTinyStar(x, y, color) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.25 + Math.random() * 0.75;
    tinyStars.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed + 0.15,
      size: 2.1 + Math.random() * 2.4,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.08,
      color: Math.random() > 0.3 ? color : '#FAD582',
      life: 1,
      decay: 0.018 + Math.random() * 0.016,
      points: Math.random() > 0.45 ? 4 : 5
    });
  }

  function drawStar(x, y, outerR, points, rot, color, alpha) {
    const innerR = outerR * (points === 4 ? 0.32 : 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points;
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCrayonTip(x, y, color) {
    ctx.save();
    ctx.translate(x + 2, y + 2);
    ctx.rotate(-Math.PI / 5);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7, -3.5);
    ctx.lineTo(7, 3.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#221F3B';
    ctx.fillRect(7, -3.5, 4, 7);
    ctx.fillStyle = color;
    ctx.fillRect(11, -3.5, 7, 7);
    ctx.restore();
  }

  window.addEventListener('pointermove', (e) => {
    isPointerInside = true;
    cursorX = e.clientX;
    cursorY = e.clientY;
    if (lastX !== null && lastY !== null) {
      addCrayonSegment(lastX, lastY, cursorX, cursorY);
    }
    lastX = cursorX;
    lastY = cursorY;
  });

  window.addEventListener('pointerdown', (e) => {
    const color = pickColor();
    for (let i = 0; i < 6; i++) {
      spawnTinyStar(e.clientX, e.clientY, color);
    }
  });

  document.addEventListener('pointerleave', () => {
    isPointerInside = false;
    lastX = null;
    lastY = null;
  });

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = crayonMarks.length - 1; i >= 0; i--) {
      const m = crayonMarks[i];
      m.life -= m.decay;
      if (m.life <= 0) {
        crayonMarks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = m.alpha * m.life;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = tinyStars.length - 1; i >= 0; i--) {
      const s = tinyStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.015;
      s.rot += s.vRot;
      s.life -= s.decay;
      if (s.life <= 0) {
        tinyStars.splice(i, 1);
        continue;
      }
      const twinkle = 0.75 + 0.25 * Math.sin(s.life * 18);
      drawStar(s.x, s.y, s.size * (0.65 + 0.35 * s.life), s.points, s.rot, s.color, s.life * twinkle);
    }

    ctx.globalAlpha = 1;
    if (isPointerInside && cursorX !== null && cursorY !== null) {
      drawCrayonTip(cursorX, cursorY, pickColor());
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

export async function initLayout() {
  await renderNavbar();
  renderFooter();
  observeReveals();
  initStickerDelight();
  initCrayonStarCursor();
}
