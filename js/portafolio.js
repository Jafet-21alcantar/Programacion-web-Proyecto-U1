const track = document.querySelector('.track');
const carousel = document.querySelector('.carousel');
const cards = [...document.querySelectorAll('.card')];
const glass = document.querySelector('.glass');
const gTitle = document.getElementById('g-title');
const gDesc = document.getElementById('g-desc');

let GAP = 40;                     // se lee del CSS en medir()
let REF = 380;                    // se ajusta al tamaño de las fotos en medir()
const DELAY = 200;                // ms que la foto debe estar quieta
const TOL = 45;                   // px de tolerancia para considerarla centrada
const TACTIL = matchMedia('(hover: none)').matches;   // celular o tablet

let pos = [];                     // centro de cada tarjeta dentro del track
let min = 0, max = 0;
let target = 0, current = 0, lastDrawn = null, active = -1, settledSince = 0;

const limitar = v => Math.min(max, Math.max(min, v));

// Calcula la posición del centro de cada tarjeta según su ancho real
function medir() {
  GAP = parseFloat(getComputedStyle(track).columnGap) || 40;
  REF = Math.min(...cards.map(c => c.offsetWidth)) + GAP;

  pos = [];
  let x = 0;
  cards.forEach(card => {
    const w = card.offsetWidth;
    pos.push(x + w / 2);
    x += w + GAP;
  });
  min = pos[0];
  max = pos[pos.length - 1];
}
medir();
target = current = min;

// Al cambiar el tamaño o girar el celular, se queda en la misma foto
window.addEventListener('resize', () => {
  const i = masCercana();
  medir();
  target = current = pos[i];
  lastDrawn = null;
});

// Rueda del mouse y trackpad (vertical u horizontal)
window.addEventListener('wheel', e => {
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  target = limitar(target + delta);
}, { passive: true });

// Arrastrar con el dedo o con el mouse
let dragging = false;
let startX = 0, startTarget = 0, lastX = 0, lastT = 0, vx = 0;

carousel.addEventListener('pointerdown', e => {
  dragging = true;
  startX = lastX = e.clientX;
  startTarget = target;
  lastT = performance.now();
  vx = 0;
  carousel.setPointerCapture(e.pointerId);
});

carousel.addEventListener('pointermove', e => {
  if (!dragging) return;
  const now = performance.now();
  const dt = now - lastT;
  if (dt > 0) vx = 0.8 * vx + 0.2 * ((e.clientX - lastX) / dt);   // velocidad del dedo (px/ms)
  lastX = e.clientX;
  lastT = now;
  target = limitar(startTarget - (e.clientX - startX));
});

// Al soltar: calcula hasta dónde llegaría por la velocidad y se pega a la foto más cercana
function soltar(e) {
  if (!dragging) return;
  dragging = false;

  // Fue un toque o clic (casi no se movió): abre el link o centra la foto
  if (e.type === 'pointerup' && Math.abs(e.clientX - startX) < 8) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const card = el && el.closest('.card');
    if (card) {
      const i = cards.indexOf(card);
      const centrada = Math.abs(current - pos[i]) < TOL;
      if (centrada && card.dataset.href) {
        location.href = card.dataset.href;
        return;
      }
      target = pos[i];
      return;
    }
  }

  // Fue un arrastre: impulso y encaje en la foto más cercana
  if (performance.now() - lastT > 80) vx = 0;
  const proyectado = limitar(target - vx * 300);
  target = pos.reduce((a, p) =>
    Math.abs(p - proyectado) < Math.abs(a - proyectado) ? p : a
  );
}
carousel.addEventListener('pointerup', soltar);
carousel.addEventListener('pointercancel', soltar);

// Índice de la tarjeta más cercana al centro
function masCercana() {
  let best = 0, dist = Infinity;
  pos.forEach((p, i) => {
    const d = Math.abs(p - current);
    if (d < dist) { dist = d; best = i; }
  });
  return best;
}

function render() {
  const vel = Math.abs(target - current);

  // Mientras el dedo arrastra, la fila lo sigue de cerca; después se suaviza
  const ease = dragging ? 0.35 : 0.08;
  current += (target - current) * ease;
  if (Math.abs(target - current) < 0.05) current = target;

  // Solo se redibuja si algo se movió
  if (current !== lastDrawn) {
    lastDrawn = current;

    track.style.transform = `translate3d(${window.innerWidth / 2 - current}px, 0, 0)`;

    cards.forEach((card, i) => {
      const d = (pos[i] - current) / REF;
      const abs = Math.min(Math.abs(d), 2);
      card.style.transform =
        `rotateY(${d * -25}deg) translateZ(${-abs * 120}px) scale(${1 - abs * 0.08})`;

      // En celular se atenúa con opacidad (mucho más ligero que el filtro de gris)
      if (TACTIL) card.style.opacity = 1 - Math.min(abs, 1) * 0.5;
      else card.style.filter = `grayscale(${Math.min(abs, 1)})`;
    });
  }

  // Tarjeta glass: aparece cuando la foto está centrada y quieta
  const idx = masCercana();
  const centered = Math.abs(current - pos[idx]) < TOL;

  if (vel < 10 && centered && !dragging) {
    if (!settledSince) settledSince = performance.now();

    if (idx !== active && performance.now() - settledSince > DELAY) {
      active = idx;
      gTitle.textContent = cards[idx].dataset.title;
      gDesc.textContent = cards[idx].dataset.desc;
      glass.classList.add('visible');
    }
  } else {
    settledSince = 0;
    active = -1;
    glass.classList.remove('visible');
  }

  requestAnimationFrame(render);
}
render();