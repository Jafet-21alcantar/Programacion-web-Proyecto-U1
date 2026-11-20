const track = document.querySelector('.track');
const cards = [...document.querySelectorAll('.card')];
const glass = document.querySelector('.glass');
const gTitle = document.getElementById('g-title');
const gDesc = document.getElementById('g-desc');

const GAP = 40;                   // mismo gap que .track en el CSS
const REF = 380;                  // distancia de referencia para el efecto 3D
const DELAY = 200;                // ms que la foto debe estar quieta
const TOL = 45;                   // px de tolerancia para considerarla centrada

let pos = [];                     // centro de cada tarjeta dentro del track
let min = 0, max = 0;
let target = 0, current = 0, active = -1, settledSince = 0;

// Calcula la posición del centro de cada tarjeta según su ancho real
function medir() {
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
window.addEventListener('resize', medir);

window.addEventListener('wheel', e => {
  target = Math.min(max, Math.max(min, target + e.deltaY));
}, { passive: true });

// Clic en una foto: el carrusel se desliza hasta ella
cards.forEach((card, i) => {
  card.addEventListener('click', () => { target = pos[i]; });
});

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

  current += (target - current) * 0.08;

  track.style.transform = `translateX(${window.innerWidth / 2 - current}px)`;

  cards.forEach((card, i) => {
    const d = (pos[i] - current) / REF;
    const abs = Math.min(Math.abs(d), 2);
    card.style.transform =
      `rotateY(${d * -25}deg) translateZ(${-abs * 120}px) scale(${1 - abs * 0.08})`;
    card.style.filter = `grayscale(${Math.min(abs, 1)})`;
  });

  // Tarjeta glass: aparece cuando la foto está centrada y quieta
  const idx = masCercana();
  const centered = Math.abs(current - pos[idx]) < TOL;

  if (vel < 10 && centered) {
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