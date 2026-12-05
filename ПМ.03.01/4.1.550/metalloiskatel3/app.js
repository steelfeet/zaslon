document.documentElement.classList.replace('no-js', 'js');

/* ===================== УТИЛИТЫ ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const setTxt = (el, t) => { if (el.textContent !== t) el.textContent = t; };
const fmtCm = v => String(v).replace('.', ',') + ' см';

/* Палитра «печатного листа» */
const INK = '#2b2118', RED = '#b0161a', PAPER = '#f6ecd0', WALL = '#d7bd7c', SOFT = '#6a5a3e', SOIL = '#e6d49c';

/* Единый цикл анимации */
const loops = new Map();
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min((ts - lastTs) / 1000, .05);
  lastTs = ts;
  loops.forEach(fn => fn(dt));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
const addLoop = (name, fn) => loops.set(name, fn);

/* Холст с учётом плотности пикселей */
function setupCanvas(canvas) {
  const c = { canvas, ctx: canvas.getContext('2d'), w: 0, h: 0 };
  c.resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.w = r.width; c.h = r.height;
  };
  c.resize();
  if ('ResizeObserver' in window) new ResizeObserver(c.resize).observe(canvas);
  else window.addEventListener('resize', c.resize);
  return c;
}
function say(ctx, s, x, y, color, sz = 10, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700 ' : ''}${sz}px "PT Serif", Georgia, serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/* Аудио: один контекст на страницу, создаётся только после действия пользователя */
let AC = null;
function getAC() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
}

/* Материалы: k — доля сигнала относительно стали (ферромагнетик); col — цвет на поле */
const METALS = {
  steel:  { k: 1,   col: '#4b4a46' },
  alu:    { k: .55, col: '#9fb0b5' },
  copper: { k: .7,  col: '#b06a3a' },
  brass:  { k: .6,  col: '#b8963a' },
  gold:   { k: .6,  col: '#c9a227' }
};


/* ===================== НАВИГАЦИЯ И ПОЯВЛЕНИЕ ===================== */
const progressEl = $('#progress');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressEl.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const revealIO = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
}), { threshold: .08 });
$$('.reveal').forEach(el => revealIO.observe(el));

/* ===================== ЖУРНАЛ СРАБАТЫВАНИЙ ===================== */
const jList = $('#jList');
const jPlace = $('#jPlace');

function jEmpty() {
  jList.innerHTML = '<li class="jempty">Записей пока нет.</li>';
}
function jLog(place, status) {
  const empty = $('.jempty', jList);
  if (empty) empty.remove();
  const t = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const li = document.createElement('li');
  li.innerHTML = `<span class="jt">${t}</span><span class="jp">${esc(place || 'место не указано')}</span><span class="js">${esc(status)}</span>`;
  jList.appendChild(li);
  jList.scrollTop = jList.scrollHeight;   // прокручиваем только сам список, не страницу
}
function jAdd() {
  jLog(jPlace.value.trim(), 'запись вручную');
  jPlace.value = '';
}
$('#jAdd').addEventListener('click', jAdd);
$('#jClear').addEventListener('click', jEmpty);
jPlace.addEventListener('keydown', e => { if (e.key === 'Enter') jAdd(); });

/* ===================== РАЗДЕЛ IV. ТРЕНАЖЁР: ПОИСК КЛАДА ===================== */
/*
  Органы управления и режимы — по руководству Garrett ACE 300:
    PWR        — удержание 1 с: включить/выключить
    MODE       — режим: ZERO-DISC, JEWELRY, CUSTOM, RELICS, COINS
    SENS −/+   — чувствительность, 8 уровней
    DISCRIM −/+ — курсор Target ID по 12 сегментам шкалы отбора
    ACC/REJ(/X) — принять или отбросить сегмент под курсором (отброшенное не звучит)
    PINPOINT   — удержание: точный поиск, на экране PP
  Target ID 0–99: железо < 33, средние 33–75, высокие > 75 (по руководству).
  Поле: 200 × 120 см, изометрия. Высота 0–5 см (колесо мыши), выводится в 4 раза крупнее.
*/
const FIELD_W = 200, FIELD_H = 120;  // поле, см
const RD = 7;                        // базовая дальность, см
const COIL_R = 6;                    // радиус катушки, см
const TIME_LIMIT = 240;              // длительность поиска, с
const IDLE_MS = 150;                 // без движения дольше этого скорость падает
const CELL = 2;                      // ячейка покрытия, см
const SPD_MAX = 12;                  // шкала скорости, см/с
const ID_NUM = { steel: 15, alu: 40, copper: 70, brass: 55, gold: 85 };
const MODES = [
  { name: 'ZERO-DISC', desc: 'все металлы, все 12 сегментов включены', rej: [] },
  { name: 'JEWELRY',   desc: 'кольца и украшения, мелкое железо отброшено', rej: [0, 1, 2, 3] },
  { name: 'CUSTOM',    desc: 'ваши сегменты: настройте ACC/REJ вручную', rej: null },
  { name: 'RELICS',    desc: 'мелкое железо отброшено, цветные металлы слышны', rej: [0, 1, 2] },
  { name: 'COINS',     desc: 'монеты: железо, фольга и крышки отброшены', rej: [0, 1, 2, 3, 4] }
];
const pixOf = id => Math.min(11, Math.floor(id / 8.25));   // Target ID → сегмент шкалы 0–11
const presetAcc = rej => Array.from({ length: 12 }, (_, i) => !(rej || []).includes(i));

/* Объекты: координаты базового поля 160 × 100 пересчитаны на 200 × 120 */
const OBJS = [
  { id: 'chest', label: 'сундук с монетами', kind: 'treasure', value: 20, mat: 'steel',  size: 1.3, depth: 6, shape: 'box', x: 124, y: 30, w: 12, h: 7 },
  { id: 'g1',    label: 'золотая монета',    kind: 'treasure', value: 10, mat: 'gold',   size: 1,   depth: 3, shape: 'dot', x: 30,  y: 18 },
  { id: 'g2',    label: 'золотая монета',    kind: 'treasure', value: 10, mat: 'gold',   size: 1,   depth: 4, shape: 'dot', x: 78,  y: 70 },
  { id: 'g3',    label: 'золотая монета',    kind: 'treasure', value: 10, mat: 'gold',   size: 1,   depth: 3, shape: 'dot', x: 146, y: 84 },
  { id: 'c1',    label: 'медная монета',     kind: 'treasure', value: 5,  mat: 'copper', size: 1,   depth: 4, shape: 'dot', x: 56,  y: 46 },
  { id: 'c2',    label: 'медная монета',     kind: 'treasure', value: 5,  mat: 'copper', size: 1,   depth: 4, shape: 'dot', x: 100, y: 12 },
  { id: 'brass', label: 'латунное кольцо',   kind: 'treasure', value: 8,  mat: 'brass',  size: .8,  depth: 3, shape: 'dot', x: 20,  y: 88 },
  { id: 'n1',    label: 'гвоздь (мусор)',    kind: 'trash',    value: -5, mat: 'steel',  size: .5,  depth: 2, shape: 'dot', x: 12,  y: 40 },
  { id: 'n2',    label: 'гвоздь (мусор)',    kind: 'trash',    value: -5, mat: 'steel',  size: .5,  depth: 2, shape: 'dot', x: 92,  y: 58 },
  { id: 'can1',  label: 'банка (мусор)',     kind: 'trash',    value: -5, mat: 'alu',    size: .8,  depth: 3, shape: 'box', x: 108, y: 44, w: 5, h: 5 },
  { id: 'can2',  label: 'банка (мусор)',     kind: 'trash',    value: -5, mat: 'alu',    size: .8,  depth: 3, shape: 'box', x: 50,  y: 86, w: 5, h: 5 },
  { id: 'pipe',  label: 'труба (мусор)',     kind: 'trash',    value: -5, mat: 'steel',  size: 1,   depth: 6, shape: 'seg', x1: 20, y1: 62, x2: 112, y2: 62 },
  { id: 'wire',  label: 'проволока (мусор)', kind: 'trash',    value: -5, mat: 'alu',    size: .6,  depth: 3, shape: 'seg', x1: 136, y1: 56, x2: 150, y2: 66 },
  { id: 'cap',   label: 'крышка (мусор)',    kind: 'trash',    value: -5, mat: 'steel',  size: .4,  depth: 1, shape: 'dot', x: 140, y: 30 }
];
for (const o of OBJS) {                       // пересчёт координат на новое поле
  if (o.shape === 'seg') { o.x1 *= 1.25; o.x2 *= 1.25; o.y1 *= 1.2; o.y2 *= 1.2; }
  else { o.x *= 1.25; o.y *= 1.2; if (o.w) { o.w *= 1.25; o.h *= 1.2; } }
}
OBJS.push(
  { id: 'g4',  label: 'золотая монета', kind: 'treasure', value: 10, mat: 'gold',   size: 1,  depth: 3, shape: 'dot', x: 176, y: 102 },
  { id: 'c3',  label: 'медная монета',  kind: 'treasure', value: 5,  mat: 'copper', size: 1,  depth: 4, shape: 'dot', x: 186, y: 44 },
  { id: 'n3',  label: 'гвоздь (мусор)', kind: 'trash',    value: -5, mat: 'steel',  size: .5, depth: 2, shape: 'dot', x: 96,  y: 16 },
  { id: 'can3', label: 'банка (мусор)', kind: 'trash',    value: -5, mat: 'alu',    size: .8, depth: 3, shape: 'box', x: 150, y: 76, w: 6, h: 6 }
);
const TREASURE_TOTAL = OBJS.filter(o => o.kind === 'treasure').length;

const kH = h => 1 / (1 + (h / 3) ** 2);
const kV = v => v <= 6 ? 1 : Math.max(.5, 1 - (v - 6) * .1);
const thresh = () => .42 - .03 * G.sens;
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
function objDist(o, X, Y) {
  if (o.shape === 'seg') return segDist(X, Y, o.x1, o.y1, o.x2, o.y2);
  return Math.hypot(X - o.x, Y - o.y);
}
/* сырой сигнал без учёта отбора сегментов */
function objSignal(o, X, Y, h, v) {
  const k = METALS[o.mat].k;
  const rd = RD * (G.pin ? .55 : 1);
  const dist = Math.hypot(objDist(o, X, Y), h + o.depth);
  return k * o.size * kH(h) * kV(v) / (1 + (dist / rd) ** 2);
}
/* сигнал, который прибор озвучивает: только принятый сегмент шкалы */
const accepted = o => G.acc[pixOf(ID_NUM[o.mat])];
const zoneOf = v => v < 1 ? 'slow' : v <= 6 ? 'ok' : v <= 10 ? 'fast' : 'bad';
const ZONE_TXT = { slow: 'медленно', ok: 'оптимально', fast: 'быстро', bad: 'слишком быстро' };
const ZONE_COL = { slow: '#8a7c5c', ok: '#2f7a34', fast: '#b8860b', bad: RED };

/* Проекция поля: изометрия. (X,Y) — грунт в см, Z — высота в см (увеличена для наглядности) */
const fieldC = setupCanvas($('#cvGame'));
const cvGame = fieldC.canvas;
const panelC = setupCanvas($('#cvPanel'));
const cvPanel = panelC.canvas;
const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
const P = { a: 1, b: .5, kz: 3, ox: 0, oy: 0 };
function computeProjection(w, h) {
  const s = Math.min(w / 300, h / 195);
  P.a = s * .866; P.b = s * .5; P.kz = s * 3;
  P.ox = w / 2 - ((FIELD_W - FIELD_H) / 2) * P.a;
  P.oy = h / 2 - ((FIELD_W + FIELD_H) * P.b - 5 * P.kz) / 2;
}
function proj(X, Y, Z = 0) { return [P.ox + (X - Y) * P.a, P.oy + (X + Y) * P.b - Z * P.kz]; }
function fieldTransform(ctx) {
  const d = DPR();
  ctx.setTransform(d * P.a, d * P.b, -d * P.a, d * P.b, d * P.ox, d * P.oy);
}
function screenTransform(ctx) {
  const d = DPR();
  ctx.setTransform(d, 0, 0, d, 0, 0);
}

const G = {
  state: 'idle',                         // idle | play | end
  left: TIME_LIMIT, score: 0, found: 0,
  X: 100, Y: 60, h: 1,
  v: 0, vT: 0,
  lastX: null, lastY: null, lastT: 0, lastMove: 0,
  inside: false, show: false, snd: false,
  sig: 0, above: false, bestO: null, bestEff: null,
  power: true, sens: 5, mode: 0, cursor: 0,
  acc: presetAcc(MODES[0].rej), custom: presetAcc(MODES[4].rej),
  pin: false, pinHeld: false,
  pwrDown: 0, pwrFired: false,
  press: {}, lastPress: -1e9,
  wAcc: 0, marks: [], msg: 'Наведите курсор на поле, чтобы начать поиск.',
  cov: new Uint8Array((FIELD_W / CELL) * (FIELD_H / CELL)), covN: 0, covPct: 0,
  covCv: document.createElement('canvas'), ph: 0,
  tone: null
};
G.covCv.width = FIELD_W; G.covCv.height = FIELD_H;

/* Фон грунта: точки постоянные (генератор с фиксированным зерном) */
const DOTS = (() => {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 640 }, () => [rnd() * FIELD_W, rnd() * FIELD_H]);
})();

function setH(x) { G.h = clamp(Math.round(x * 2) / 2, 0, 5); }
function startGame() {
  G.state = 'play';
  G.msg = 'Поиск начат. Ведите катушку медленно и перекрывайте проходы.';
}
function newGame() {
  G.state = 'idle';
  G.left = TIME_LIMIT; G.score = 0; G.found = 0;
  OBJS.forEach(o => { o.found = false; });
  G.marks = []; G.cov.fill(0); G.covN = 0; G.covPct = 0;
  G.covCv.getContext('2d').clearRect(0, 0, FIELD_W, FIELD_H);
  G.msg = 'Новая игра. Наведите курсор на поле, чтобы начать.';
  G.above = false; G.sig = 0;
}
function endGame() {
  if (G.state === 'end') return;
  G.state = 'end';
  G.msg = G.found === TREASURE_TOTAL
    ? `Клад найден полностью: ${G.found} из ${TREASURE_TOTAL} ценностей. Очки: ${G.score}.`
    : `Время вышло. Найдено ${G.found} из ${TREASURE_TOTAL} ценностей. Очки: ${G.score}.`;
  jLog('игра «поиск клада» завершена', G.msg);
}

/* Метка: открываем предмет под катушкой и сообщаем, что там было */
function mark() {
  if (G.state === 'idle') startGame();
  if (G.state === 'end') return;
  if (!G.power) { G.msg = 'Прибор выключен: удерживайте PWR 1 секунду.'; return; }
  const X = G.X, Y = G.Y, TH = thresh();
  let best = null, bestS = 0, known = null, knownS = 0;
  for (const o of OBJS) {
    if (!accepted(o)) continue;
    const s = objSignal(o, X, Y, G.h, G.v);
    if (s >= TH && !o.found && s > bestS) { best = o; bestS = s; }
    if (s >= TH && s > knownS) { known = o; knownS = s; }
  }
  let result, sig;
  if (best) {
    best.found = true;
    if (best.kind === 'treasure') G.found++;
    G.score += best.value;
    result = best.kind === 'treasure'
      ? `Найдено: ${best.label}, +${best.value}.`
      : `Открыто: ${best.label}, ${best.value}. Это не клад.`;
    sig = bestS;
  } else if (known) {
    result = `Уже известно: ${known.label}. Очки не меняются.`;
    sig = knownS;
  } else {
    G.score -= 2;
    result = 'Сигнала нет, метка ложная, −2.';
    sig = 0;
  }
  G.marks.push({ X, Y });
  G.msg = result;
  jLog(`поиск, ${X.toFixed(0)} × ${Y.toFixed(0)} см, высота ${fmtCm(G.h)}`, `${result} Сигнал ${sig.toFixed(2)}.`);
  if (G.found >= TREASURE_TOTAL) endGame();
}

/* Ввод на поле: обратная проекция — экран → грунт (X, Y) */
const cmAt = e => {
  const r = cvGame.getBoundingClientRect();
  const sx = e.clientX - r.left, sy = e.clientY - r.top;
  const u = (sx - P.ox) / P.a, v = (sy - P.oy) / P.b;
  return [clamp((u + v) / 2, 0, FIELD_W), clamp((v - u) / 2, 0, FIELD_H)];
};
cvGame.addEventListener('pointermove', e => {
  const [X, Y] = cmAt(e);
  const now = performance.now();
  if (G.lastX !== null && G.lastT) {
    const dt = Math.max((now - G.lastT) / 1000, .016);
    const inst = Math.min(40, Math.hypot(X - G.lastX, Y - G.lastY) / dt);
    G.vT = G.vT * .7 + inst * .3;
  }
  G.lastX = X; G.lastY = Y; G.lastT = now; G.lastMove = now;
  G.X = X; G.Y = Y; G.inside = true;
  if (G.state === 'idle') startGame();
});
cvGame.addEventListener('pointerleave', () => {
  G.inside = false; G.lastX = null; G.lastT = 0; G.vT = 0;
});
cvGame.addEventListener('wheel', e => {
  e.preventDefault();
  G.wAcc += e.deltaY;
  if (Math.abs(G.wAcc) >= 60) { setH(G.h + (G.wAcc < 0 ? .5 : -.5)); G.wAcc = 0; }
}, { passive: false });
cvGame.addEventListener('click', e => {
  const [X, Y] = cmAt(e);
  G.X = X; G.Y = Y; G.inside = true;
  mark();
});
cvGame.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp') { e.preventDefault(); setH(G.h + .5); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); setH(G.h - .5); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(); }
});

/* Покрытие: ячейки, которые прошла катушка; каждая закрашивается один раз */
function markCoverage() {
  const cols = FIELD_W / CELL, rows = FIELD_H / CELL;
  const c = G.covCv.getContext('2d');
  c.fillStyle = 'rgba(43,33,24,.2)';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = i * CELL + CELL / 2, cy = j * CELL + CELL / 2;
    if (Math.hypot(cx - G.X, cy - G.Y) <= COIL_R) {
      const k = j * cols + i;
      if (!G.cov[k]) { G.cov[k] = 1; G.covN++; c.fillRect(i * CELL, j * CELL, CELL, CELL); }
    }
  }
  G.covPct = Math.round(G.covN / G.cov.length * 100);
}

/* Звук: один и тот же для всех металлов. Тон порога растёт с силой сигнала; писк при входе в зону металла. */
function ensureTone() {
  if (G.tone) return G.tone;
  try {
    const ac = getAC();
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = 'triangle'; osc.frequency.value = 200;
    gain.gain.value = 0;
    osc.connect(gain); gain.connect(ac.destination);
    osc.start();
    G.tone = { osc, gain };
  } catch (e) { G.tone = null; }
  return G.tone;
}
function blip(freq = 1250, len = .09, vol = .12) {
  try {
    const ac = getAC(), t0 = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    o.connect(g); g.connect(ac.destination);
    o.start(t0); o.stop(t0 + len + .02);
  } catch (e) { /* звук недоступен */ }
}
function updateSound() {
  const t = G.tone;
  if (!t) return;
  const now = AC ? AC.currentTime : 0;
  const on = G.snd && G.inside && G.power && G.state !== 'end';
  t.osc.frequency.setTargetAtTime(180 + 900 * G.sig, now, .05);
  t.gain.gain.setTargetAtTime(on ? .01 + .1 * G.sig : 0, now, .05);
}

/* Поле в изометрии */
function drawTop(dt) {
  const { ctx, w, h } = fieldC;
  if (!w) return;
  computeProjection(w, h);
  G.ph += dt;
  screenTransform(ctx);
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);

  fieldTransform(ctx);
  ctx.fillStyle = SOIL; ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  ctx.fillStyle = 'rgba(106,90,62,.35)';
  for (const [dx, dy] of DOTS) ctx.fillRect(dx, dy, 1.2, 1.2);
  ctx.strokeStyle = 'rgba(43,33,24,.16)'; ctx.lineWidth = .3;
  ctx.beginPath();
  for (let x = 10; x < FIELD_W; x += 10) { ctx.moveTo(x, 0); ctx.lineTo(x, FIELD_H); }
  for (let y = 10; y < FIELD_H; y += 10) { ctx.moveTo(0, y); ctx.lineTo(FIELD_W, y); }
  ctx.stroke();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(G.covCv, 0, 0, FIELD_W, FIELD_H);
  ctx.imageSmoothingEnabled = true;
  ctx.strokeStyle = INK; ctx.lineWidth = .8;
  ctx.strokeRect(0, 0, FIELD_W, FIELD_H);

  for (const o of OBJS) {
    if (!(o.found || G.show)) continue;
    const col = METALS[o.mat].col;
    ctx.globalAlpha = o.found ? 1 : .45;
    ctx.fillStyle = col; ctx.strokeStyle = col;
    if (o.shape === 'seg') {
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke();
      ctx.lineCap = 'butt';
    } else if (o.shape === 'box') {
      ctx.fillRect(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h);
    } else {
      ctx.beginPath(); ctx.arc(o.x, o.y, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.strokeStyle = RED; ctx.lineWidth = 1;
  for (const m of G.marks) {
    ctx.beginPath();
    ctx.moveTo(m.X - 2.5, m.Y - 2.5); ctx.lineTo(m.X + 2.5, m.Y + 2.5);
    ctx.moveTo(m.X + 2.5, m.Y - 2.5); ctx.lineTo(m.X - 2.5, m.Y + 2.5);
    ctx.stroke();
  }

  if (G.inside) {
    ctx.fillStyle = `rgba(43,33,24,${(.12 + .1 * G.h).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(G.X, G.Y, COIL_R, 0, Math.PI * 2); ctx.fill();
  }

  screenTransform(ctx);
  ctx.lineWidth = 1;
  for (const o of OBJS) {
    if (!o.found) continue;
    const [sx, sy] = proj(o.shape === 'seg' ? o.x2 : o.x, o.shape === 'seg' ? o.y2 : o.y, 0);
    const txt = o.label;
    ctx.font = '700 11px "PT Serif", Georgia, serif';
    const tw = ctx.measureText(txt).width;
    const lx = sx + 8 + tw > w ? sx - tw - 16 : sx + 8;
    const ly = clamp(sy - 12, 12, h - 12);
    ctx.fillStyle = 'rgba(246,236,208,.9)';
    ctx.fillRect(lx - 3, ly - 9, tw + 6, 18);
    say(ctx, txt, lx, ly, o.kind === 'treasure' ? RED : SOFT, 11, 'left', true);
  }

  if (G.inside) {
    const ring = (r, z) => {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40 * Math.PI * 2;
        const [px, py] = proj(G.X + r * Math.cos(t), G.Y + r * Math.sin(t), z);
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
    };
    const [gx, gy] = proj(G.X, G.Y, 0), [cx, cy] = proj(G.X, G.Y, G.h);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.setLineDash([]);
    ring(COIL_R, G.h);
    ctx.fillStyle = `rgba(176,22,26,${(.08 + .4 * G.sig).toFixed(2)})`; ctx.fill();
    if (G.above) {
      for (let i = 0; i < 2; i++) {
        const k = (G.ph * 1.2 + i / 2) % 1;
        ctx.strokeStyle = `rgba(176,22,26,${(1 - k).toFixed(2)})`; ctx.lineWidth = 1.5;
        ring(COIL_R * (1 + k * .9), G.h); ctx.stroke();
      }
    }
    ctx.strokeStyle = ZONE_COL[zoneOf(G.v)]; ctx.lineWidth = 3.5;
    ring(COIL_R, G.h); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    say(ctx, `высота ${fmtCm(G.h)}`, cx + 14, cy - 12, INK, 12, 'left', true);
  } else {
    fieldTransform(ctx);
    ctx.setLineDash([.8, .8]); ctx.strokeStyle = 'rgba(43,33,24,.45)'; ctx.lineWidth = .6;
    ctx.beginPath(); ctx.arc(G.X, G.Y, COIL_R, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    screenTransform(ctx);
  }

  /* шкала высоты: полоска слева вверху */
  const sx0 = 14, sy0 = 14, sw = Math.min(180, w * .4), sh = 10;
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.strokeRect(sx0, sy0, sw, sh);
  ctx.fillStyle = RED; ctx.fillRect(sx0, sy0, sw * G.h / 5, sh);
  say(ctx, `ВЫСОТА ${fmtCm(G.h)} · шкала 0–5 см`, sx0, sy0 + sh + 12, INK, 11, 'left', true);

  /* подписи осей */
  const [ax, ay] = proj(0, 0), [bx2, by2] = proj(FIELD_W, 0), [cx2, cy2] = proj(0, FIELD_H);
  say(ctx, '0', ax, ay - 12, INK, 11, 'center', true);
  say(ctx, `${FIELD_W} см`, bx2, by2 + 14, INK, 11, 'center');
  say(ctx, `${FIELD_H} см`, cx2, cy2 + 14, INK, 11, 'center');

  if (G.state === 'idle') {
    ctx.fillStyle = 'rgba(246,236,208,.9)';
    ctx.fillRect(w * .2, h * .42, w * .6, h * .16);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(w * .2, h * .42, w * .6, h * .16);
    say(ctx, 'Наведите курсор на поле: игра начнётся', w / 2, h * .5, INK, Math.max(12, w / 50), 'center', true);
  }
  ctx.lineWidth = 1;
}

/* ===== Приборная модель ACE 300 (логические координаты 520 × 340) ===== */
const BTN = [
  { id: 'pwr',  x: 60,  y: 226, w: 66,  h: 40, label: 'PWR' },
  { id: 'mode', x: 134, y: 226, w: 92,  h: 40, label: 'MODE' },
  { id: 'sdn',  x: 234, y: 226, w: 56,  h: 40, label: 'SENS −' },
  { id: 'sup',  x: 298, y: 226, w: 56,  h: 40, label: 'SENS +' },
  { id: 'ddn',  x: 362, y: 226, w: 60,  h: 40, label: 'DISC −' },
  { id: 'dup',  x: 430, y: 226, w: 58,  h: 40, label: 'DISC +' },
  { id: 'pin',  x: 60,  y: 274, w: 170, h: 34, label: 'PINPOINT', hold: true },
  { id: 'elim', x: 240, y: 274, w: 170, h: 34, label: 'ACC/REJ  /X', toggle: true }
];
const BTN_HELP = {
  pwr: 'PWR: удерживайте 1 секунду, чтобы включить или выключить прибор.',
  mode: 'MODE: переключает режим поиска ZERO-DISC, JEWELRY, CUSTOM, RELICS, COINS.',
  sdn: 'SENS −: уменьшает чувствительность (8 уровней). Меньше ложных срабатываний, меньше глубина.',
  sup: 'SENS +: увеличивает чувствительность (8 уровней). Глубже поиск, больше ложных срабатываний.',
  ddn: 'DISCRIM −: двигает курсор Target ID влево по 12 сегментам шкалы отбора.',
  dup: 'DISCRIM +: двигает курсор Target ID вправо по 12 сегментам шкалы отбора.',
  pin: 'PINPOINT: удерживайте, чтобы точно найти цель. На экране появится PP, дальность меньше.',
  elim: 'ACC/REJ (/X): принять или отбросить сегмент под курсором. Отброшенные цели не звучат.'
};
const MODE_DESC_TXT = () => `${MODES[G.mode].name}: ${MODES[G.mode].desc}.`;

function setMode(i) {
  if (G.mode === 2) G.custom = G.acc.slice();   // запоминаем свой набор при уходе из CUSTOM
  G.mode = i;
  G.acc = MODES[i].rej === null ? G.custom.slice() : presetAcc(MODES[i].rej);
}
function toggleAcc() {
  G.acc[G.cursor] = !G.acc[G.cursor];
  if (G.mode === 2) G.custom[G.cursor] = G.acc[G.cursor];
}
function helpFor(id) {
  let t = BTN_HELP[id] || '';
  if (id === 'mode') t = `MODE: выбран ${MODES[G.mode].name} — ${MODES[G.mode].desc}.`;
  if (id === 'ddn' || id === 'dup') t = `DISCRIM: курсор на сегменте ${G.cursor + 1} из 12, ${G.acc[G.cursor] ? 'принят' : 'отброшен'}.`;
  if (id === 'elim') t = `ACC/REJ (/X): сегмент ${G.cursor + 1} ${G.acc[G.cursor] ? 'принят' : 'отброшен'}. Отброшенные цели не звучат.`;
  if (id === 'sdn' || id === 'sup') t = `SENS: уровень ${G.sens} из 8.`;
  return t;
}
function pressBtn(id) {
  const now = performance.now();
  G.press[id] = now; G.lastPress = now;
  switch (id) {
    case 'pwr':  G.pwrDown = now; G.pwrFired = false; break;
    case 'mode': setMode((G.mode + 1) % MODES.length); break;
    case 'sdn':  G.sens = Math.max(1, G.sens - 1); break;
    case 'sup':  G.sens = Math.min(8, G.sens + 1); break;
    case 'ddn':  G.cursor = Math.max(0, G.cursor - 1); break;
    case 'dup':  G.cursor = Math.min(11, G.cursor + 1); break;
    case 'pin':  G.pin = true; G.pinHeld = true; break;
    case 'elim': toggleAcc(); break;
  }
  if (id !== 'pwr' && id !== 'pin') { /* отдельная подсказка ниже */ }
  if (id !== 'pwr') {
    try { const ac = getAC(), t0 = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.value = 900;
      g.gain.setValueAtTime(.05, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .02);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + .03);
    } catch (e) { /* звук недоступен */ }
  }
  G.help = helpFor(id);
}
function releasePanel() {
  if (G.pinHeld) { G.pin = false; G.pinHeld = false; }
  if (G.pwrDown && !G.pwrFired) G.help = 'PWR: удерживайте 1 секунду, чтобы включить или выключить прибор.';
  G.pwrDown = 0;
}
window.addEventListener('pointerup', releasePanel);
window.addEventListener('pointercancel', releasePanel);

const panelPoint = e => {
  const r = cvPanel.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * 520, (e.clientY - r.top) / r.height * 340];
};
const hitBtn = (lx, ly) => BTN.find(b => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h);
cvPanel.addEventListener('pointerdown', e => {
  const [lx, ly] = panelPoint(e);
  const b = hitBtn(lx, ly);
  if (b) pressBtn(b.id);
});
cvPanel.addEventListener('pointermove', e => {
  const [lx, ly] = panelPoint(e);
  const b = hitBtn(lx, ly);
  cvPanel.style.cursor = b ? 'pointer' : 'default';
  if (b && G.help !== helpFor(b.id)) { /* подсказка обновляется при нажатии */ }
});

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawPanel() {
  const { ctx, w, h } = panelC;
  if (!w) return;
  const k = w / 520, d = DPR();
  ctx.setTransform(d * k, 0, 0, d * k, 0, 0);
  const now = performance.now();
  const ink = '#1f2a16', lcdBg = '#b9c89b';

  /* удержание PWR: включение через 1 секунду */
  if (G.pwrDown && !G.pwrFired && now - G.pwrDown >= 1000) {
    G.pwrFired = true;
    G.power = !G.power;
    G.msg = G.power ? 'Прибор включён.' : 'Прибор выключен.';
    G.above = false;
  }
  ctx.clearRect(0, 0, 520, 340);

  /* корпус */
  rr(ctx, 14, 14, 492, 312, 36);
  ctx.fillStyle = '#f4b82a'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  say(ctx, 'GARRETT · ACE 300', 260, 218, INK, 12, 'center', true);

  /* экран */
  rr(ctx, 48, 28, 424, 176, 10);
  ctx.fillStyle = G.power ? lcdBg : '#2b3024'; ctx.fill();
  ctx.strokeStyle = '#2b3a22'; ctx.lineWidth = 3; ctx.stroke();
  const mono = (sz, bold) => `${bold ? 'bold ' : ''}${sz}px monospace`;
  const txt = (s, x, y, sz, align = 'left', bold = false, color = ink) => {
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.font = mono(sz, bold); ctx.fillText(s, x, y);
  };
  if (!G.power) {
    txt('ВЫКЛ', 260, 116, 30, 'center', true, '#8c9a78');
    txt('удерживайте PWR 1 секунду', 260, 150, 11, 'center', false, '#8c9a78');
  } else {
    /* строка 1: режим, чувствительность, PP, батарея */
    txt(MODES[G.mode].name, 62, 44, 12, 'left', true);
    txt('SENS', 210, 44, 9);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i < G.sens ? ink : 'rgba(31,42,22,.2)';
      ctx.fillRect(248 + i * 11, 39, 8, 10);
    }
    if (G.pin) txt('PP', 362, 44, 12, 'left', true);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.strokeRect(422, 38, 36, 12);
    ctx.fillStyle = ink; ctx.fillRect(458, 41, 3, 6);
    for (let i = 0; i < 4; i++) ctx.fillRect(425 + i * 8, 40, 6, 8);

    /* Target ID и глубина */
    txt('TARGET ID', 62, 70, 9);
    const idObj = G.inside && G.bestO;
    txt(idObj && G.above ? String(ID_NUM[G.bestO.mat]) : (idObj ? String(ID_NUM[G.bestO.mat]) : '--'), 62, 110, 44, 'left', true);
    if (G.above && G.bestO) txt(`глубина ~${G.bestO.depth} см`, 132, 110, 10);

    /* высота и скорость */
    txt('ВЫСОТА', 250, 70, 9);
    txt(`${G.h.toFixed(1).replace('.', ',')} см`, 250, 104, 22, 'left', true);
    txt('СКОРОСТЬ', 380, 70, 9);
    txt(`${G.v.toFixed(1).replace('.', ',')} см/с`, 380, 96, 13, 'left', true);
    txt(ZONE_TXT[zoneOf(G.v)], 380, 112, 9);
    const zb = [[0, 1, '#8a7c5c'], [1, 6, '#2f7a34'], [6, 10, '#b8860b'], [10, SPD_MAX, RED]];
    for (const [a, b2, c] of zb) { ctx.fillStyle = c; ctx.globalAlpha = .6; ctx.fillRect(380 + a / SPD_MAX * 70, 120, (b2 - a) / SPD_MAX * 70, 7); }
    ctx.globalAlpha = 1; ctx.fillStyle = ink;
    ctx.fillRect(380 + clamp(G.v / SPD_MAX, 0, 1) * 70 - 1.5, 117, 3, 13);

    /* верхняя шкала: сила сигнала, 12 сегментов */
    txt('СИГНАЛ', 62, 145, 9);
    const lit = Math.round(G.sig * 12);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i < lit ? ink : 'rgba(31,42,22,.18)';
      ctx.fillRect(130 + i * 24, 140, 20, 10);
    }
    txt(G.inside ? G.sig.toFixed(2).replace('.', ',') : '—', 430, 145, 9);

    /* нижняя шкала: отбор, курсор Target ID */
    txt('ОТБОР', 62, 165, 9);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = G.acc[i] ? ink : 'rgba(31,42,22,.18)';
      ctx.fillRect(130 + i * 24, 160, 20, 10);
    }
    const cx = 130 + G.cursor * 24 + 10;
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(cx - 5, 151); ctx.lineTo(cx + 5, 151); ctx.lineTo(cx, 157); ctx.fill();

    /* нижняя строка: время, очки, клад, покрытие */
    const sec = Math.ceil(G.left);
    txt(`ВРЕМЯ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}  ОЧКИ ${G.score}  КЛАД ${G.found}/${TREASURE_TOTAL}  ПОКРЫТИЕ ${G.covPct}%`, 62, 190, 9);
  }

  /* светодиод сигнала */
  ctx.beginPath(); ctx.arc(36, 218, 5, 0, Math.PI * 2);
  ctx.fillStyle = G.power && G.above ? '#e0201e' : '#7a4a10'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();

  /* кнопки */
  for (const b of BTN) {
    const pressed = (now - (G.press[b.id] || -1e9) < 140) || (b.id === 'pin' && G.pinHeld) || (b.id === 'pwr' && G.pwrDown);
    const off = pressed ? 3 : 0;
    rr(ctx, b.x, b.y + off, b.w, b.h, 8);
    ctx.fillStyle = pressed ? '#c96f0b' : '#e8891c'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    let lit2 = null;
    if (b.id === 'elim') lit2 = !G.acc[G.cursor];      // красный — отброшен
    if (b.id === 'pin') lit2 = G.pin;
    if (b.id === 'pwr') lit2 = G.power;
    if (lit2 !== null) {
      ctx.beginPath(); ctx.arc(b.x + 10, b.y + 9 + off, 4, 0, Math.PI * 2);
      ctx.fillStyle = lit2 ? (b.id === 'pwr' ? '#3c9a3c' : '#e0201e') : '#7a4a10'; ctx.fill();
    }
    if (b.id === 'pwr' && G.pwrDown && !G.pwrFired) {
      const p = clamp((now - G.pwrDown) / 1000, 0, 1);
      ctx.fillStyle = 'rgba(31,42,22,.35)'; ctx.fillRect(b.x + 4, b.y + b.h - 7 + off, (b.w - 8) * p, 3);
    }
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(b.label, b.x + b.w / 2 + (lit2 !== null && b.w > 100 ? 6 : 0), b.y + b.h / 2 + off - 1);
  }
  ctx.lineWidth = 1;
}

function updateReadouts() {
  let read;
  if (G.state === 'end') read = 'Игра окончена. Нажмите «Новая игра», чтобы начать заново.';
  else if (!G.power) read = 'Прибор выключен. Удерживайте PWR 1 секунду.';
  else if (!G.inside) read = 'Курсор за пределами поля: катушка не работает.';
  else if (G.above) read = 'Сигнал выше порога: остановите катушку и щёлкните, чтобы отметить место.';
  else read = 'Сигнал ниже порога. Ведите катушку дальше, перекрывая проходы.';
  if (G.power && G.inside && G.h > 3) read += ' Высота больше 3 см: слабые предметы почти не видны.';
  setTxt($('#gmRead'), read);
  setTxt($('#gmLast'), G.msg);
  setTxt($('#btnHelp'), G.help || 'Нажмите кнопку на модели прибора: здесь появится её назначение.');
  const f = $('#gmFlag');
  f.classList.toggle('on', G.above);
  setTxt(f, G.above ? 'СРАБАТЫВАНИЕ' : 'сигнала нет');
}

/* Главный цикл: сглаживание, порог с гистерезисом, отбор сегментов */
function tick(dt) {
  if (performance.now() - G.lastMove > IDLE_MS) G.vT *= Math.exp(-dt * 9);
  G.v += (G.vT - G.v) * Math.min(1, dt * 8);
  if (G.state === 'play') {
    G.left -= dt;
    if (G.left <= 0) { G.left = 0; endGame(); }
  }
  if (G.inside && G.power && G.state !== 'end' && G.v > .5) markCoverage();

  let rawBest = 0, rawO = null, effBest = 0, effO = null;
  if (G.inside && G.power) for (const o of OBJS) {
    const raw = objSignal(o, G.X, G.Y, G.h, G.v);
    if (raw > rawBest) { rawBest = raw; rawO = o; }
    if (accepted(o) && raw > effBest) { effBest = raw; effO = o; }
  }
  G.bestO = rawO;
  G.sig += (effBest - G.sig) * Math.min(1, dt * 10);
  const TH = thresh(), was = G.above;
  G.above = G.inside && G.power && (was ? G.sig >= TH - .08 : G.sig >= TH);
  if (G.above && !was) blip();
  updateSound();
}
function drawAll(dt) {
  tick(dt);
  drawTop(dt);
  drawPanel();
  updateReadouts();
}

/* управление */
$('#gmUp').addEventListener('click', () => setH(G.h + .5));
$('#gmDown').addEventListener('click', () => setH(G.h - .5));
$('#gmNew').addEventListener('click', newGame);
$('#gmShow').addEventListener('change', e => { G.show = e.target.checked; });
$('#snd').addEventListener('change', e => {
  G.snd = e.target.checked;
  if (G.snd) ensureTone();
  if (G.tone) updateSound();
});

newGame();
addLoop('game', drawAll);

/* ===================== ПОКАЗ ПО ШАГАМ ===================== */
const GUIDE = [
  { t: 'Включите прибор: удерживайте PWR 1 секунду. Поставьте катушку на высоту 1 см колесом мыши над полем.', hl: '#cvPanel', act: () => setH(1) },
  { t: 'Ведите курсор медленно: скорость должна гореть зелёным, «оптимально». Катушка на поле поднимается и опускается колесом мыши.', hl: '#cvGame' },
  { t: 'Выберите режим MODE. ZERO-DISC слышит всё, COINS отбрасывает железо и фольгу. Сегменты шкалы «ОТБОР» видны на экране.', hl: '#cvPanel' },
  { t: 'Кнопки DISCRIM двигают курсор по сегментам, ACC/REJ принимает или отбрасывает сегмент под курсором. Отброшенные металлы не звучат.', hl: '#cvPanel' },
  { t: 'Включите звуковой сигнал: тон растёт над металлом, а короткий писк сообщает о входе в зону.', hl: '#snd', act: () => setChk('#snd', true) },
  { t: 'Когда сигнал выше порога, удерживайте PINPOINT: на экране появится PP. Щёлкните по полю, чтобы отметить цель.', hl: '#cvGame' }
];
let gi = 0;
function setChk(sel, v) { const el = $(sel); el.checked = v; el.dispatchEvent(new Event('change')); }
function showStep(apply) {
  const st = GUIDE[gi];
  if (apply && st.act) st.act();
  $('#gN').textContent = `Шаг ${gi + 1} из ${GUIDE.length}`;
  $('#gT').textContent = st.t;
  $('#gPrev').disabled = gi === 0;
  $('#gNext').disabled = gi === GUIDE.length - 1;
  $$('.hl').forEach(e => e.classList.remove('hl'));
  $(st.hl).classList.add('hl');
}
$('#gPrev').addEventListener('click', () => { gi--; showStep(true); });
$('#gNext').addEventListener('click', () => { gi++; showStep(true); });
$('#gRestart').addEventListener('click', () => { gi = 0; showStep(true); });
showStep(false);
