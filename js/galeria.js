const galeria = document.querySelector('.galeria');
const visor = document.querySelector('.visor');
const marco = visor.querySelector('.visor-marco');
const visorImg = marco.querySelector('img');
const cerrar = visor.querySelector('.visor-cerrar');

const ZOOM_MAX = 5;
const ZOOM_CLIC = 2.5;

let escala = 1;
let x = 0;
let y = 0;
let movido = false;
let inicio = { x: 0, y: 0 };
let distanciaInicial = 0;
let escalaInicial = 1;
const punteros = new Map();

function aplicar() {
  visorImg.style.transform = `translate(${x}px, ${y}px) scale(${escala})`;
}

function limitar() {
  const ancho = marco.clientWidth;
  const alto = marco.clientHeight;
  x = Math.min(0, Math.max(ancho - ancho * escala, x));
  y = Math.min(0, Math.max(alto - alto * escala, y));
}

function reiniciar() {
  escala = 1;
  x = 0;
  y = 0;
  punteros.clear();
  aplicar();
}

function zoomEn(px, py, nuevaEscala) {
  nuevaEscala = Math.min(ZOOM_MAX, Math.max(1, nuevaEscala));
  const razon = nuevaEscala / escala;
  x = px - (px - x) * razon;
  y = py - (py - y) * razon;
  escala = nuevaEscala;
  limitar();
  aplicar();
}

function posicion(e) {
  const r = marco.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function soltar(e) {
  if (!punteros.has(e.pointerId)) return;
  const eraUnico = punteros.size === 1;
  punteros.delete(e.pointerId);
  if (eraUnico && !movido && e.type === 'pointerup') {
    const p = posicion(e);
    zoomEn(p.x, p.y, escala > 1 ? 1 : ZOOM_CLIC);
  }
}

galeria.addEventListener('click', (e) => {
  const img = e.target.closest('img');
  if (!img) return;
  visorImg.src = img.dataset.full || img.src;
  visorImg.alt = img.alt;
  reiniciar();
  visor.showModal();
});

marco.addEventListener('pointerdown', (e) => {
  marco.setPointerCapture(e.pointerId);
  punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (punteros.size === 1) {
    movido = false;
    inicio = { x: e.clientX, y: e.clientY };
  }
  if (punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    distanciaInicial = Math.hypot(a.x - b.x, a.y - b.y);
    escalaInicial = escala;
    movido = true;
  }
});

marco.addEventListener('pointermove', (e) => {
  const previo = punteros.get(e.pointerId);
  if (!previo) return;
  const actual = { x: e.clientX, y: e.clientY };
  punteros.set(e.pointerId, actual);

  if (punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    const distancia = Math.hypot(a.x - b.x, a.y - b.y);
    const r = marco.getBoundingClientRect();
    const cx = (a.x + b.x) / 2 - r.left;
    const cy = (a.y + b.y) / 2 - r.top;
    zoomEn(cx, cy, escalaInicial * (distancia / distanciaInicial));
    return;
  }

  if (Math.hypot(actual.x - inicio.x, actual.y - inicio.y) > 5) movido = true;
  if (escala > 1 && movido) {
    x += actual.x - previo.x;
    y += actual.y - previo.y;
    limitar();
    aplicar();
  }
});

marco.addEventListener('pointerup', soltar);
marco.addEventListener('pointercancel', soltar);

marco.addEventListener('wheel', (e) => {
  e.preventDefault();
  const p = posicion(e);
  zoomEn(p.x, p.y, escala * (e.deltaY < 0 ? 1.2 : 1 / 1.2));
}, { passive: false });

marco.addEventListener('dragstart', (e) => e.preventDefault());

cerrar.addEventListener('click', () => visor.close());

visor.addEventListener('click', (e) => {
  if (e.target === visor) visor.close();
});

visor.addEventListener('close', reiniciar);