const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const celu = () => innerWidth < 900;
const pesos = n => n == null ? '' : '$' + Math.round(n).toLocaleString('es-AR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let kit = null, productos = [];
const prod = id => productos.find(p => p.id === id);

/* ---------- toast ---------- */
let tt; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('ver'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('ver'), 2800); }

/* ---------- arrastrar filas con el mouse ---------- */
function arrastre(fila) {
  let x0 = 0, s0 = 0, abajo = false, movio = false;
  fila.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; abajo = true; movio = false; x0 = e.clientX; s0 = fila.scrollLeft; });
  addEventListener('pointermove', e => {
    if (!abajo) return; const dx = e.clientX - x0;
    if (!movio && Math.abs(dx) > 6) { movio = true; fila.classList.add('arrastrando'); }
    if (movio) fila.scrollLeft = s0 - dx;
  });
  addEventListener('pointerup', () => { if (!abajo) return; abajo = false; setTimeout(() => fila.classList.remove('arrastrando'), 0); });
  fila.addEventListener('click', e => { if (movio) { e.preventDefault(); e.stopPropagation(); movio = false; } }, true);
  fila.addEventListener('dragstart', e => e.preventDefault());
}

/* ---------- HERO: la pared de listones ---------- */
const F = (id, ancho) => `img/f/${id}${ancho === 's' ? '-s' : ''}.webp`;
const imgF = (id, alt, lazy) => `<img src="${F(id, 's')}" srcset="${F(id, 's')} 560w, ${F(id)} 1080w" sizes="(min-width:900px) 22vw, 100vw" alt="${esc(alt)}" width="1080" height="1350" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
const SERIES = [
  [['001', 'Avocado toast con huevo mollet'], ['122', 'Café con leche y pan de masa madre'], ['003', 'Latte art servido en la barra'], ['213', 'Cookies New York apiladas']],
  [['038', 'Medialunas recién horneadas'], ['065', 'Tostado RITA con papines'], ['197', 'Key lime pie con chantilly'], ['150', 'Revuelto con frutas y tostadas']],
  [['224', 'Tienda RITA con mesas en la vereda'], ['126', 'Tarta de chocolate y pistacho'], ['180', 'Flat white'], ['116', 'Gran Pastrón']],
  [['062', 'Medialunas en la barra'], ['202', 'Carrot cake'], ['243', 'Cheesecake con frutos rojos'], ['108', 'Alfajor de pistacho']],
];
const CELU = [['001', 'Avocado toast con huevo mollet'], ['038', 'Medialunas recién horneadas'], ['122', 'Café con leche y pan de masa madre'], ['065', 'Tostado RITA con papines'], ['224', 'Tienda RITA'], ['243', 'Cheesecake con frutos rojos']];
function armarParedD() {
  $$('.liston[data-set]').forEach((el, i) => {
    el.style.setProperty('--i', i < 2 ? i : i + 1);
    const s = SERIES[+el.dataset.set];
    el.innerHTML = `<div class="cara">${imgF(...s[0])}</div><div class="cara cara--atras">${imgF(...s[1], true)}</div>`;
    el._k = 1; el._frente = true;
  });
}
function pintarM(frente, k) {
  const n = 4, [id, alt] = CELU[k % CELU.length];
  $$('#paredM .lv').forEach((lv, i) => {
    lv.querySelector(frente ? '[data-f]' : '[data-b]').innerHTML = `<img src="${F(id, 's')}" alt="${i ? '' : esc(alt)}" width="560" height="700" decoding="async" style="position:absolute;top:0;left:calc(${-i} * (100% + 6px));width:calc(${n * 100}% + ${(n - 1) * 6}px);max-width:none;height:100%;object-fit:cover;object-position:50% 45%">`;
  });
}
function armarParedM() {
  const box = $('#paredM');
  box.innerHTML = Array.from({ length: 4 }, (_, i) => `<div class="lv" style="--i:${i}"><div class="cara" data-f></div><div class="cara cara--atras" data-b></div></div>`).join('');
  box._k = 0; box._frente = true; pintarM(true, 0); pintarM(false, 1);
}
let enHero = true;
function loopPared() {
  setInterval(() => {
    if (document.hidden || !enHero) return;
    if (celu()) {
      const box = $('#paredM'); box._k++; const frente = box._frente;
      pintarM(!frente, box._k);
      $$('#paredM .lv').forEach(lv => lv.classList.toggle('gira', frente));
      box._frente = !frente;
    } else {
      $$('.liston[data-set]').forEach(el => {
        const s = SERIES[+el.dataset.set]; el._k = (el._k + 1) % s.length;
        const oculta = el.querySelector(el._frente ? '.cara--atras' : '.cara:not(.cara--atras)');
        oculta.innerHTML = imgF(...s[el._k]);
        el.classList.toggle('gira', el._frente); el._frente = !el._frente;
      });
    }
  }, 3400);
}

/* ---------- entradas ---------- */
function observar() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: .18 });
  $$('main section:not(.hero) .rv, main section:not(.hero) .sec-head').forEach(el => io.observe(el));
  const ioHero = new IntersectionObserver(([e]) => { enHero = e.intersectionRatio > .35; html.classList.toggle('en-hero', enHero); }, { threshold: [0, .35, .6] });
  ioHero.observe($('.hero'));
  const ioWow = new IntersectionObserver(([e]) => html.classList.toggle('en-wow', e.isIntersecting && celu()), { threshold: .3 });
  ioWow.observe($('#molinoEsc')); ioWow.observe($('#bc'));
  const links = $$('.indice a');
  const ioSec = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => ioSec.observe(s));
}
function entradaHero() {
  const h = $('.hero');
  $$('.ln', h).forEach((l, i) => { l.style.setProperty('--d', i); l.classList.add('vis'); });
  $$('.rv', h).forEach((r, i) => { r.style.setProperty('--d', i + 2); r.classList.add('vis'); });
}

/* ---------- intro: el cartel se prende y los listones giran ---------- */
function intro() {
  const li = $('#introListones'); const n = celu() ? 6 : 14;
  li.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--i:${Math.abs(i - (n - 1) / 2) | 0}"></i>`).join('');
  if (!html.classList.contains('con-intro')) { entradaHero(); $('#intro')?.remove(); return; }
  scrollTo(0, 0);
  const foto = new Image(); foto.src = F('001', 's');
  const listo = Promise.race([Promise.all([document.fonts.ready, foto.decode().catch(() => { })]), new Promise(r => setTimeout(r, celu() ? 1300 : 2000))]);
  const minimo = new Promise(r => setTimeout(r, celu() ? 650 : 1250));
  Promise.all([listo, minimo]).then(() => {
    const caja = $('.intro__caja');
    const destino = $(celu() ? '#cajaCelu' : '#cajaPared');
    const a = caja.getBoundingClientRect(), d = destino.getBoundingClientRect();
    destino.style.opacity = 0;
    caja.style.transform = `translate(${d.left + d.width / 2 - (a.left + a.width / 2)}px, ${d.top + d.height / 2 - (a.top + a.height / 2)}px) scale(${d.width / a.width})`;
    setTimeout(() => { destino.style.transition = 'opacity .2s'; destino.style.opacity = ''; }, 720);
    $('#intro').classList.add('abre');
    setTimeout(entradaHero, 260);
    setTimeout(() => { html.classList.remove('con-intro'); $('#intro')?.remove(); }, celu() ? 900 : 1150);
  });
}

/* ---------- menú ---------- */
function menu() {
  const m = $('#menu'), b = $('#btnMenu');
  $$('.menu__in > a').forEach((a, i) => a.style.setProperty('--i', i));
  const abrir = () => { m.hidden = false; html.classList.add('menu-abierto'); b.setAttribute('aria-expanded', 'true'); $('#btnMenuX').focus(); };
  const cerrar = () => { m.hidden = true; html.classList.remove('menu-abierto'); b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', abrir);
  $('#btnMenuX').addEventListener('click', () => { cerrar(); b.focus(); });
  $$('[data-cierra]', m).forEach(a => a.addEventListener('click', cerrar));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { cerrar(); b.focus(); } });
}

/* ---------- 02 · EN TOLVA ---------- */
const ORIGENES = [
  { id: 'pitalito', pais: 'Colombia', nom: 'Pitalito, Huila', notas: ['Mora', 'Durazno', 'Caramelo'], alt: '1650 m', proc: 'lavado', ideal: 'Filtrados', varietal: 'Bourbon rosado', precio: 45500, c: '#7A2E4E' },
  { id: 'san-antonio', pais: 'Colombia', nom: 'San Antonio', notas: ['Caramelo', 'Chocolate', 'Cáscara de naranja'], alt: '1800 m', proc: 'lavado', ideal: 'Espresso y con leche', varietal: 'Caturra', precio: 35900, c: '#5E3A22' },
  { id: 'pariamarca', pais: 'Perú', nom: 'Pariamarca', notas: ['Avellana', 'Nibs de cacao', 'Té negro', 'Limón dulce'], alt: '2115 m', proc: 'lavado', ideal: 'Espresso y con leche', varietal: 'Bourbon', precio: 37000, c: '#7C5A2E', nuevo: true },
  { id: 'cantarranas', pais: 'Honduras', nom: 'Cantarranas', notas: ['Miel', 'Lima', 'Cremoso'], alt: '1400 m', proc: 'lavado', ideal: 'Espresso y moka', varietal: 'Lempira · IHCAFE 90', precio: 35900, c: '#66621A' },
  { id: 'bruselas', pais: 'Colombia', nom: 'Bruselas, Huila', notas: ['Frutilla', 'Vino rosado', 'Crema'], alt: '1700-1900 m', proc: 'natural', ideal: 'Espresso y filtrados', varietal: 'Cenicafé · Caturra · Castillo', precio: 37000, c: '#A63A4E', nuevo: true },
  { id: 'kirinyaga', pais: 'Kenia', nom: 'Kirinyaga', notas: ['Cítricos', 'Miel', 'Té negro'], alt: '1630 m', proc: 'lavado', ideal: 'Filtrados', varietal: 'SL28 · SL34 · Batian', precio: 45000, c: '#A55A18' },
];
const precioOrigen = o => { const p = prod(o.id); return p?.precio ?? o.precio; };
const bolsaHTML = o => `<button class="bolsa" type="button" data-id="${o.id}" style="--c:${o.c}" aria-label="${o.pais} ${o.nom}: poner en tolva">
  <span class="bolsa__cuerpo"><span class="wm bolsa__wm"></span><span class="bolsa__banda">${o.pais}</span></span>
  <span class="bolsa__nom">${o.nom}<small>${o.nuevo ? 'nuevo · ' : ''}250 g</small></span></button>`;
let actual = null;
function armarBolsas() {
  $('#bolsasIzq').innerHTML = ORIGENES.slice(0, 3).map(bolsaHTML).join('');
  $('#bolsasDer').innerHTML = ORIGENES.slice(3).map(bolsaHTML).join('');
  $('#bolsasCelu').innerHTML = ORIGENES.map(bolsaHTML).join('');
  $$('.bolsa').forEach(arrastrable);
  invitar();
}
const invitar = () => $$('.bolsa').forEach(b => b.classList.toggle('invita', b.dataset.id === 'bruselas' && !actual));
function cargar(o) {
  actual = o.id; invitar();
  $$('.bolsa').forEach(b => b.classList.toggle('activa', b.dataset.id === o.id));
  $('#molino').style.setProperty('--c', o.c);
  const fill = $('#tolvaFill'); fill.setAttribute('y', 250); fill.setAttribute('height', 0);
  lluvia(o.c);
  requestAnimationFrame(() => requestAnimationFrame(() => { fill.setAttribute('y', 120); fill.setAttribute('height', 130); }));
  $('#fichaVacia').hidden = true; const f = $('#fichaLlena'); f.hidden = false;
  f.style.animation = 'none'; f.offsetHeight; f.style.animation = '';
  f.style.setProperty('--c', o.c);
  $('#fPais').textContent = o.pais + (o.nuevo ? ' · nuevo' : '');
  $('#fNom').textContent = o.nom;
  $('#fNotas').innerHTML = o.notas.map(n => `<li>${esc(n)}</li>`).join('');
  $('#fAlt').textContent = o.alt; $('#fProc').textContent = o.proc; $('#fIdeal').textContent = o.ideal; $('#fVar').textContent = o.varietal;
  $('#fMol').value = /filtr/i.test(o.ideal) && !/espresso/i.test(o.ideal) ? 'filtro' : 'grano';
  $('#fPrecio').textContent = pesos(precioOrigen(o));
}
function lluvia(color) {
  const g = $('#tolvaGranos'); g.innerHTML = '';
  const ns = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 26; i++) {
    const e = document.createElementNS(ns, 'ellipse');
    const x = 150 + Math.random() * 120, y = 132 + Math.random() * 110;
    e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('rx', 7); e.setAttribute('ry', 4.6);
    e.setAttribute('class', 'grano'); e.style.fill = tono(color, -.35 + Math.random() * .25);
    g.append(e);
    e.animate([{ transform: `translate(${(Math.random() - .5) * 60}px, ${-y - 30}px) rotate(${Math.random() * 180}deg)` }, { transform: 'none' }],
      { duration: 520 + Math.random() * 380, delay: i * 22, easing: 'cubic-bezier(.45,0,.75,1)', fill: 'backwards' });
  }
}
function tono(hex, p) {
  const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function sobreTolva(e) { const r = $('#molino').getBoundingClientRect(); return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 30 && e.clientY < r.top + r.height * .5; }
function arrastrable(b) {
  let fant = null, x0 = 0, y0 = 0, mov = false, activo = false;
  const o = () => ORIGENES.find(x => x.id === b.dataset.id);
  b.addEventListener('pointerdown', e => { activo = true; x0 = e.clientX; y0 = e.clientY; mov = false; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => {
    if (!activo) return;
    if (!mov && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) { mov = true; fant = b.querySelector('.bolsa__cuerpo').cloneNode(true); fant.classList.add('fantasma'); document.body.append(fant); }
    if (mov) { fant.style.left = e.clientX + 'px'; fant.style.top = e.clientY + 'px'; $('#molino').classList.toggle('apunta', sobreTolva(e)); }
  });
  b.addEventListener('pointerup', e => {
    if (!activo) return; activo = false;
    if (mov) { if (sobreTolva(e)) cargar(o()); fant?.remove(); fant = null; $('#molino').classList.remove('apunta'); } else cargar(o());
    mov = false;
  });
  b.addEventListener('pointercancel', () => { activo = false; fant?.remove(); fant = null; mov = false; $('#molino').classList.remove('apunta'); });
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cargar(o()); } });
}
$('#fSumar').addEventListener('click', () => {
  const o = ORIGENES.find(x => x.id === actual); if (!o) return;
  const mol = $('#fMol');
  if (kit?.carrito) { kit.carrito.agregar(o.id, 1, { opc: { molienda: mol.value } }); toast(`Sumaste ${o.pais} ${o.nom} · ${mol.selectedOptions[0].text.toLowerCase()}`); }
  else toast('Un segundo, estamos preparando tu RITA…');
});

/* ---------- 03 · LA CARTA: vidriera por momento ---------- */
const MOMENTOS = [
  { id: 'desayuno', n: 'Desayuno', items: [['avocado-toast', 'avocado-toast'], ['revuelto-palta', 'revuelto-palta'], ['puro-choco', 'puro-choco'], ['combo-xl', 'combo-xl']] },
  { id: 'almuerzo', n: 'Almuerzo', items: [['tostado-rita', 'tostado-rita'], ['tostadito-azul', 'tostadito-azul'], ['gran-pastron', 'gran-pastron'], ['brunch-club', 'brunch-club']] },
  { id: 'pasteleria', n: 'Pastelería', items: [['alfajor-pistacho', 'alfajor-pistacho'], ['cheesecake', 'cheesecake'], ['cinnamon-roll', 'cinnamon-roll'], ['key-lime', 'key-lime']] },
  { id: 'cafe', n: 'Café', items: [['flat-white', 'flat-white'], ['latte', 'latte'], ['cappuccino', 'cappuccino'], ['batch', 'batch']] },
];
const FALLBACK = {
  'avocado-toast': ['Avocado toast', 'Tostada de masa madre o brioche con palta pisada, mix de semillas y cherrys.', 19500, true],
  'revuelto-palta': ['Revuelto & palta', 'Huevos de campo revueltos, palta, dip de queso crema y tostadas de masa madre.', 25000, true],
  'puro-choco': ['Puro Choco', 'Croissant relleno con muuucha nutella, banana y frutilla fresca.', 17000],
  'combo-xl': ['Combo XL', '1 plato + 1 café + jugo de naranja o limonada.', 28500],
  'tostado-rita': ['Tostado RITA', 'Jamón natural, queso tybo, tomate y pesto. Con papines.', 16500, true],
  'tostadito-azul': ['Tostadito Azul', 'Brioche, rúcula, peras caramelizadas y queso azul.', 24200],
  'gran-pastron': ['Gran Pastrón', 'Pastrón, pickles caseros de pepino y mostaza con miel en brioche.', 32000],
  'brunch-club': ['Brunch Club', 'Plato + bebida + café + dulce.', 38500],
  'alfajor-pistacho': ['Alfajor de pistacho', 'Con mucho pistacho y chocolate blanco Callebaut.', 14000],
  'cheesecake': ['Cheesecake casero', 'Con base de chocolate y coulis de frutos rojos.', 16000],
  'cinnamon-roll': ['Cinnamon roll', 'Rol de canela casero con topping de almendras.', 9500],
  'key-lime': ['Key lime pie', 'Tarta de lima con base de vainilla y chantilly.', 15000],
  'flat-white': ['Flat white', 'Doble espresso y leche texturizada fina.', 7600, true],
  'latte': ['Latte', 'Espresso con mucha leche texturizada.', 7400],
  'cappuccino': ['Cappuccino', 'Espresso, leche texturizada y espuma.', 7200, true],
  'batch': ['Batch del día', 'Filtrado de Pitalito, Colombia: durazno, moras y caramelo.', 7600],
};
let momento = 'desayuno';
function precioPlato(id) {
  const p = prod(id);
  if (!p) { const f = FALLBACK[id]; return { v: f[2], desde: !!f[3] }; }
  const vs = (p.variantes || []).filter(v => v?.precio != null);
  if (vs.length) return { v: Math.min(...vs.map(v => v.precio)), desde: true };
  return { v: p.precio, desde: false };
}
function pintarMomentos() {
  $('#momentos').innerHTML = MOMENTOS.map(m => `<button class="momento" type="button" role="tab" id="tab-${m.id}" aria-controls="vidriera" aria-selected="${m.id === momento}" data-m="${m.id}">${m.n}</button>`).join('');
  $$('.momento').forEach(b => b.addEventListener('click', () => { momento = b.dataset.m; $$('.momento').forEach(x => x.setAttribute('aria-selected', x === b)); pintarVidriera(); }));
}
function pintarVidriera() {
  const m = MOMENTOS.find(x => x.id === momento);
  const v = $('#vidriera');
  v.setAttribute('aria-labelledby', 'tab-' + m.id);
  v.innerHTML = `<div class="vidriera__fila" role="tabpanel">${m.items.map(([id, foto], i) => {
    const p = prod(id), fb = FALLBACK[id];
    const { v: pr, desde } = precioPlato(id);
    return `<article class="plato" style="--i:${i}">
      <figure class="plato__foto"><img src="img/carta/${foto}.webp" alt="${esc(p?.nombre || fb[0])}" width="600" height="750" loading="lazy" decoding="async"></figure>
      <div class="plato__txt"><h3>${esc(p?.nombre || fb[0])}</h3><p>${esc(p?.descripcion || fb[1])}</p></div>
      <div class="plato__pie"><span class="plato__p">${desde ? '<small>desde</small>' : ''}${pesos(pr)}</span><div data-kit-qty="${id}"></div></div>
    </article>`;
  }).join('')}</div>`;
  arrastre($('.vidriera__fila', v));
  if (kit?.carrito) kit.carrito.sync(v);
}

/* ---------- 04 · ARMÁ TU BRUNCH CLUB ---------- */
const ICO = {
  plato: '<path d="M6 30h36M10 30c0-8 6-14 14-14s14 6 14 14"/><path d="M24 12v4"/>',
  bebida: '<path d="M15 10h18l-2 30H17L15 10Z"/><path d="M16 20h16"/>',
  cafe: '<path d="M10 18h24v8a12 12 0 0 1-24 0v-8Z"/><path d="M34 21h3a5 5 0 0 1 0 10h-4"/><path d="M8 42h30"/>',
  dulce: '<circle cx="24" cy="24" r="14"/><path d="M14 24h20M24 14v20"/>',
};
const FOTO_BC = { 'plato:pastron': '116', 'plato:azul': '017', 'cafe:caliente': '145', 'cafe:frio': '125', 'dulce:carrot': '202' };
const FOTO_BC_CAT = { plato: '029', bebida: '252', cafe: '145', dulce: '261' };
const PASOS = [
  { id: 'plato', k: 'Plato', preg: 'Elegí tu plato' },
  { id: 'bebida', k: 'Bebida', preg: '¿Qué tomás?' },
  { id: 'cafe', k: 'Café', preg: '¿Tu café, frío o caliente?' },
  { id: 'dulce', k: 'Dulce', preg: 'Y algo dulce' },
];
const BC_FB = {
  plato: [['salmon', 'Santo Salmón'], ['pastron', 'Gran Pastrón'], ['pollito', 'Pollito de la casa'], ['bondiola', 'Bondiola RITA'], ['azul', 'Tostado Azul'], ['bowl', 'Bowl RITA']],
  bebida: [['pomelada', 'Pomelada Tonic'], ['peach', 'Peach Candy Cream'], ['strawberry', 'Iced Strawberry'], ['frutos', 'Limonada de frutos rojos'], ['limonada', 'Limonada RITA'], ['corona', 'Cerveza Corona'], ['tinti', 'Tinti (vino de verano)'], ['coca', 'Coca / Coca Zero']],
  cafe: [['caliente', 'Caliente'], ['frio', 'Frío']],
  dulce: [['mdq', 'Alfajor MDQ'], ['calentito', 'Calentito de manzana'], ['carrot', 'Carrot cake']],
};
const bc = { paso: 0, sel: {} };
const opcionesBC = id => { const g = prod('brunch-club')?.opciones?.find(o => o.id === id); return g ? g.valores.map(v => [v.id, v.nombre]) : BC_FB[id]; };
function pintarBC() {
  $('#bcPasos').innerHTML = PASOS.map((p, i) => `<li><button class="bc__paso ${i === bc.paso ? 'on' : ''} ${bc.sel[p.id] ? 'ok' : ''}" type="button" data-i="${i}" aria-label="Paso ${i + 1}: ${p.k}${bc.sel[p.id] ? ' (elegido)' : ''}" ${i === bc.paso ? 'aria-current="step"' : ''}>${i + 1}</button></li>`).join('');
  $$('.bc__paso').forEach(b => b.addEventListener('click', () => { bc.paso = +b.dataset.i; pintarBC(); }));
  $('#bcTablero').innerHTML = PASOS.map(p => {
    const v = bc.sel[p.id]; const nombre = v ? (opcionesBC(p.id).find(o => o[0] === v) || [])[1] : '';
    const foto = v ? (FOTO_BC[p.id + ':' + v] || FOTO_BC_CAT[p.id]) : null;
    return `<div class="slot ${v ? 'lleno' : ''} ${foto ? 'con-foto' : ''}" data-slot="${p.id}">${foto ? `<img class="slot__img" src="${F(foto, 's')}" alt="${esc(p.k + ': ' + nombre)}" width="560" height="700" loading="lazy">` : ''}
      <svg class="slot__ico" viewBox="0 0 48 48" aria-hidden="true">${ICO[p.id]}</svg>
      <span class="slot__k">${p.k}</span><span class="slot__v">${v ? esc(nombre) : '—'}</span></div>`;
  }).join('');
  const P = PASOS[bc.paso];
  $('#bcPreg').textContent = P.preg;
  $('#bcFichas').innerHTML = opcionesBC(P.id).map(([id, n], i) => `<button class="fichab" type="button" style="--i:${i}" data-v="${id}" aria-pressed="${bc.sel[P.id] === id}">${esc(n)}</button>`).join('');
  $$('.fichab').forEach(b => b.addEventListener('click', () => elegirBC(P.id, b.dataset.v)));
  const listo = PASOS.every(p => bc.sel[p.id]);
  const s = $('#bcSumar'); s.disabled = !listo; s.classList.toggle('late', listo);
}
function elegirBC(paso, v) {
  bc.sel[paso] = v;
  pintarBC();
  const sl = $(`[data-slot="${paso}"]`); sl.classList.remove('cae'); sl.offsetWidth; sl.classList.add('cae');
  const sig = PASOS.findIndex(p => !bc.sel[p.id]);
  if (sig !== -1) setTimeout(() => { bc.paso = sig; pintarBC(); }, 600);
}
$('#bcSumar').addEventListener('click', () => {
  if (!kit?.carrito) { toast('Un segundo, estamos preparando tu RITA…'); return; }
  kit.carrito.agregar('brunch-club', 1, { opc: { ...bc.sel } });
  kit.carrito.abrir();
  bc.sel = {}; bc.paso = 0; pintarBC();
});

/* ---------- 05 · SE VUELVE (persiana + visor) ---------- */
const GALERIA = [['047', 'Dos amigas brindando en una mesa de RITA'], ['004', 'Café y compu en la barra'], ['066', 'Brunch entre amigas'], ['019', 'Dos amigas charlando en la vereda'], ['057', 'El salón lleno al mediodía'],
  ['084', 'Papá e hijo compartiendo un café'], ['154', 'Mesa de amigas al sol'], ['182', 'Risas en la barra'], ['256', 'Café con perro en la vereda'], ['124', 'Trabajando con un café']];
function persiana() {
  const p = $('#persiana');
  p.innerHTML = GALERIA.map(([id, alt], i) => `<button class="tablilla" type="button" data-i="${i}" aria-label="Ver foto: ${esc(alt)}"><img src="${F(id, 's')}" alt="${esc(alt)}" width="560" height="996" loading="lazy" decoding="async"></button>`).join('');
  arrastre(p);
  $$('.tablilla', p).forEach(t => t.addEventListener('click', () => visor(+t.dataset.i)));
}
function visor(i) {
  const v = document.createElement('div'); v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Fotos de RITA');
  const pintar = () => { const [id, alt] = GALERIA[i]; v.querySelector('.visor__img').replaceWith(Object.assign(document.createElement('img'), { className: 'visor__img', src: F(id), alt })); v.querySelector('.visor__n').textContent = `${i + 1} / ${GALERIA.length}`; };
  v.innerHTML = `<img class="visor__img" alt=""><div class="visor__nav"><button type="button" data-d="-1" aria-label="Anterior">←</button><span class="visor__n"></span><button type="button" data-d="1" aria-label="Siguiente">→</button></div><button class="visor__x" type="button" aria-label="Cerrar">×</button>`;
  document.body.append(v); html.classList.add('pop-abierto'); document.body.style.overflow = 'hidden';
  const mover = d => { i = (i + d + GALERIA.length) % GALERIA.length; pintar(); };
  const cerrar = () => { v.remove(); html.classList.remove('pop-abierto'); document.body.style.overflow = ''; removeEventListener('keydown', tecla); };
  const tecla = e => { if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); };
  $$('[data-d]', v).forEach(b => b.addEventListener('click', () => mover(+b.dataset.d)));
  $('.visor__x', v).addEventListener('click', cerrar);
  v.addEventListener('click', e => { if (e.target === v) cerrar(); });
  let x0 = null; v.addEventListener('pointerdown', e => { x0 = e.clientX; }); v.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) mover(e.clientX < x0 ? 1 : -1); x0 = null; });
  addEventListener('keydown', tecla); pintar(); $('.visor__x', v).focus();
}

/* ---------- 06 · LAS 8 TIENDAS ---------- */
const TIENDAS = [
  { id: 'armenia', n: 'Armenia', d: 'Armenia 1595', b: 'Palermo Soho', lat: -34.5901672, lng: -58.4282715 },
  { id: 'soler', n: 'Soler', d: 'Soler 6093', b: 'Palermo Hollywood', lat: -34.5767741, lng: -58.4375524 },
  { id: 'sinclair', n: 'Sinclair', d: 'Sinclair 3095', b: 'Palermo Chico', lat: -34.5740441, lng: -58.4231516 },
  { id: 'canitas', n: 'Las Cañitas', d: 'Gorostiaga 1776', b: 'Las Cañitas', lat: -34.5667949, lng: -58.4374498 },
  { id: 'matienzo', n: 'Matienzo', d: 'Matienzo 2489', b: 'Colegiales', lat: -34.5734719, lng: -58.4405831 },
  { id: 'obligado', n: 'Vuelta de Obligado', d: 'Vuelta de Obligado 1183', b: 'Belgrano', lat: -34.5677365, lng: -58.4473538 },
  { id: 'amenabar', n: 'Amenábar', d: 'Amenábar 3361', b: 'Núñez', lat: -34.5521996, lng: -58.4682823 },
  { id: 'septiembre', n: '11 de Septiembre', d: '11 de Septiembre de 1888 4050', b: 'Núñez', lat: -34.5422092, lng: -58.4640382 },
];
function abiertoAhora() {
  const a = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const m = a.getHours() * 60 + a.getMinutes(); return m >= 480 && m < 1230;
}
function tiendas() {
  const ab = abiertoAhora();
  $('#puntoHoy').classList.toggle('abierto', ab);
  $('#estadoHoy').innerHTML = ab ? 'Abiertas ahora · todos los días <span class="nw">de 8:00 a 20:30 hs</span>' : 'Cerradas ahora · <span class="nw">abren a las 8:00 hs</span> <span class="nw">(todos los días hasta las 20:30 hs)</span>';
  $('#listaTiendas').innerHTML = TIENDAS.map((t, i) => `<li><button class="tienda ${i ? '' : 'on'}" type="button" data-t="${t.id}"><b>${t.n}</b><span>${t.d} · ${t.b}</span><i>${ab ? 'abierta' : 'cerrada'}</i></button></li>`).join('');
  $$('.tienda').forEach(b => b.addEventListener('click', () => {
    const t = TIENDAS.find(x => x.id === b.dataset.t);
    $$('.tienda').forEach(x => x.classList.toggle('on', x === b));
    const api = $('#mapa').__kitMapa;
    if (api) api.irA({ lat: t.lat, lng: t.lng, nombre: 'RITA® ' + t.n, direccion: `${t.d}, ${t.b}`, destino: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('RITA Specialty Coffee ' + t.d)}` });
    if (celu()) $('#mapa').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  $('#pieTiendas').innerHTML = TIENDAS.map(t => `<li><b>${t.n}</b>${t.d}</li>`).join('');
}

/* ---------- 07 · JOIN US ---------- */
$('#btnJoin').addEventListener('click', async () => {
  const { popup } = await import('../kit/core/ui.js');
  const f = document.createElement('form'); f.className = 'join-form'; f.noValidate = true;
  f.innerHTML = `<label>Tu nombre<input name="nombre" autocomplete="name" required></label>
    <label>Tu email o teléfono<input name="contacto" autocomplete="email" required></label>
    <label>¿Para qué puesto?<select name="puesto"><option>Barista</option><option>Cocina</option><option>Salón</option><option>Pastelería</option></select></label>
    <label>¿En qué tienda?<select name="tienda"><option>La que me quede cerca</option>${TIENDAS.map(t => `<option>${t.n}</option>`).join('')}</select></label>
    <label>Contanos algo de vos<textarea name="msg" maxlength="500"></textarea></label>
    <button class="btn" type="submit"><span>Enviar</span></button>`;
  const pop = popup({ titulo: 'Join us', contenido: f });
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.nombre.value.trim() || !f.contacto.value.trim()) { toast('Completá tu nombre y cómo te contactamos'); return; }
    (pop.cerrar || pop.close || (() => { }))?.call(pop); toast('¡Gracias! El equipo de RITA te va a escribir.');
  });
});

/* ---------- arranque ---------- */
armarParedD(); armarParedM(); loopPared();
armarBolsas(); pintarMomentos(); pintarVidriera(); pintarBC(); persiana(); tiendas();
menu(); observar(); intro();

const ETQ = {
  sintacc: { label: 'Sin TACC', icono: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 18 18 6" stroke="currentColor" stroke-width="2"/></svg>' },
  vegan: { label: 'Vegano', icono: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 6-13 14-14-1 8-6 14-14 14Z" fill="currentColor"/></svg>' },
};
const plantilla = (p, ctx) => {
  const vs = (p.variantes || []).filter(v => v && v.precio != null);
  const pedible = ctx.carrito && ctx.pedible(p);
  const pr = vs.length ? 'desde ' + pesos(Math.min(...vs.map(v => v.precio))) : p.precio != null ? pesos(p.precio) : 'consultar';
  return `<div class="it__txt"><h3 class="it__n">${esc(p.nombre)} ${(p.etiquetas || []).map(ctx.etiquetaHTML).join('')}</h3>${p.descripcion ? `<p class="it__d">${esc(p.descripcion)}</p>` : ''}</div><div class="it__pie"><span class="it__p">${pr}</span>${pedible ? `<div data-kit-qty="${esc(p.id)}"></div>` : ''}</div>`;
};
const arrancarKit = () => import('../kit/kit.js?v=1').then(({ initKit }) => initKit({
  config: 'cliente.json',
  carta: { template: plantilla, itemClass: 'it', etiquetas: ETQ },
  imagenes: { lqip: 'img/lqip.json', selector: 'img:not(.cara img):not(.visor__img)' },
  carrito: { label: 'Tu RITA', icono: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>' },
  badge: false,
}).then(async k => {
  kit = k;
  productos = await kit.store.getProductos();
  pintarVidriera(); pintarBC();
  if (actual) $('#fPrecio').textContent = pesos(precioOrigen(ORIGENES.find(o => o.id === actual)));
  kit.store.onChange?.(async () => { productos = await kit.store.getProductos(); pintarVidriera(); });
})).catch(err => console.error('[rita] kit', err));
if (document.readyState === 'complete') setTimeout(arrancarKit, 300); else addEventListener('load', () => setTimeout(arrancarKit, 300), { once: true });
