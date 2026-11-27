'use strict';
/* ECONOQUEST – lohika ng laro. Ang mga tanong ay nasa questions.js */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LET = ['A', 'B', 'C', 'D'];
const ROLES = [
  { k: 'construction', t: 'Construction Worker', c: '#ff8a00' },
  { k: 'farmer', t: 'Farmer', c: '#00a88f' },
  { k: 'cook', t: 'Cook', c: '#e53950' },
  { k: 'businesswoman', t: 'Businesswoman', c: '#2f55d4' }
];
const CAT = { p: 'pink', u: 'purple', b: 'blue' };

/* ---------- DAAN NG BOARD (27 tiles + 8 special + START + FINISH) ---------- */
const PINK = [1, 5, 14, 17, 20, 24, 27], PURPLE = [2, 4, 6, 13, 16, 19, 21, 23];
const PATH = [];
(function () {
  let k = 0;
  const N = (c, r) => { k++; PATH.push({ c, r, n: k, t: PINK.includes(k) ? 'p' : PURPLE.includes(k) ? 'u' : 'b' }); };
  const G = (c, r) => PATH.push({ c, r, n: null, t: 'g' });
  const run = (arr, f) => arr.forEach((x, i) => (x === 'n' ? N : G)(...f(i)));
  PATH.push({ c: 1, r: 7, n: 0, t: 's' });
  run(['n', 'g', 'n', 'n', 'n', 'g', 'n', 'n', 'n', 'g', 'n'], i => [i + 2, 7]);       // sa ilalim: 1..8
  N(12, 6); N(12, 5); N(12, 4);                                                        // 9, 10, 11
  run(['g', 'n', 'n', 'n', 'g', 'n', 'n', 'n', 'g', 'n', 'n'], i => [11 - i, 4]);      // 12..19
  N(1, 3); N(1, 2); N(1, 1);                                                           // 20, 21, 22
  run(['g', 'n', 'n', 'n', 'g', 'n', 'n'], i => [2 + i, 1]);                           // 23..27
  PATH.push({ c: 9, r: 1, n: null, t: 'f' });
})();
const FINISH = PATH.length - 1;
console.assert(PATH.filter(x => x.n > 0).length === 27 && PATH.filter(x => x.t === 'g').length === 8, 'Mali ang board');

/* ---------- TUNOG (gawa sa WebAudio, walang external file) ---------- */
const SET = Object.assign({ sound: true, anim: !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) }, (() => { try { return JSON.parse(localStorage.getItem('eq_set')) || {}; } catch (e) { return {}; } })());
let AC = null;
function tone(f, t0, d, type = 'sine', v = .15) {
  if (!SET.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) { }
}
const SFX = {
  dice() { for (let i = 0; i < 8; i++) tone(300 + Math.random() * 400, i * .07, .05, 'square', .08); },
  step() { tone(520, 0, .08, 'triangle'); },
  ok() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .18)); },
  bad() { tone(180, 0, .3, 'sawtooth', .12); tone(140, .15, .35, 'sawtooth', .12); },
  bonus() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, i * .08, .2, 'triangle')); },
  minus() { [440, 330, 220].forEach((f, i) => tone(f, i * .12, .25, 'square', .1)); },
  win() { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .15, .25, 'triangle')); }
};
const sfx = n => SFX[n]();

/* ---------- ESTADO NG LARO ---------- */
let G = null, busy = false, discTimer = null;
const DEFAULT_NAMES = ['Pangkat 1', 'Pangkat 2', 'Pangkat 3', 'Pangkat 4'];
function newGame(names, minutes) {
  return { names, scores: [0, 0, 0, 0], pos: [0, 0, 0, 0], turn: 0, duration: minutes * 60, remaining: minutes * 60, started: false, tpaused: false, gpaused: false, queues: { pink: [], purple: [], blue: [] }, cards: [], pending: null, over: false, reason: '', tie: null };
}
function save() { try { localStorage.setItem('eq_state', JSON.stringify(G)); } catch (e) { } }
function saveSet() { try { localStorage.setItem('eq_set', JSON.stringify(SET)); } catch (e) { } }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
const waitRun = async () => { while (G && (G.gpaused || G.tpaused) && !G.over) await sleep(200); };
const wait = async ms => { await sleep(SET.anim ? ms : 0); await waitRun(); };
const mmss = s => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function posLabel(i) {
  const t = PATH[i];
  if (t.t === 's') return 'START';
  if (t.t === 'f') return 'FINISH';
  if (t.t === 'g') { let j = i; while (j > 0 && PATH[j].n === null) j--; return 'Special tile (pagkatapos ng ' + (PATH[j].n || 'START') + ')'; }
  return 'Tile ' + t.n;
}

/* ---------- MGA SCREEN AT OVERLAY ---------- */
function go(id) { $$('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
const openOv = id => $('#' + id).classList.add('show');
const closeOv = id => $('#' + id).classList.remove('show');
function confirmBox(text, yes) {
  $('#cText').textContent = text; openOv('cov');
  $('#cYes').onclick = () => { closeOv('cov'); yes(); };
  $('#cNo').onclick = () => closeOv('cov');
}
function confetti() {
  if (!SET.anim) return;
  const box = $('#confetti'), cols = ['#f06bb6', '#7a2fa0', '#ffd400', '#2f55d4', '#1f9d55'];
  box.innerHTML = '';
  for (let i = 0; i < 60; i++) { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s`; box.appendChild(e); }
  setTimeout(() => box.innerHTML = '', 5500);
}

/* ---------- BOARD ---------- */
const DECO = `
<div class="deco d1"><h2>ECONOQUEST:<br>BOARD GAME</h2>
<svg viewBox="0 0 100 110"><path d="M50 4C34 4 24 16 24 30c0 18 26 40 26 40s26-22 26-40C76 16 66 4 50 4z" fill="#fff3b0" stroke="#2b1736" stroke-width="4"/><circle cx="50" cy="30" r="9" fill="#fff" stroke="#2b1736" stroke-width="4"/><path d="M10 82l40-14 40 14-40 18z" fill="#f4c7a8" stroke="#2b1736" stroke-width="3"/><path d="M10 82v14l40 14V100zM90 82v14l-40 14V100z" fill="#d9a07f" stroke="#2b1736" stroke-width="3"/></svg></div>
<div class="deco d2"><div class="bigtxt">PESO</div>
<svg viewBox="0 0 160 90" style="width:80%"><rect x="8" y="50" width="28" height="36" fill="#f4b9a0" stroke="#2b1736" stroke-width="2"/><rect x="42" y="34" width="28" height="52" fill="#7fc9c4" stroke="#2b1736" stroke-width="2"/><rect x="76" y="40" width="28" height="46" fill="#f4b9a0" stroke="#2b1736" stroke-width="2"/><rect x="110" y="8" width="30" height="78" fill="#7fc9c4" stroke="#2b1736" stroke-width="2"/><polyline points="6,66 52,40 84,50 144,10" fill="none" stroke="#2f7d78" stroke-width="6" stroke-linecap="round"/><polygon points="150,4 124,8 146,26" fill="#2f7d78"/></svg>
<div class="bigtxt">GDP</div></div>
<div class="deco d3"><svg viewBox="0 0 120 80"><g fill="#a07898" stroke="#6b4a80"><rect x="6" y="30" width="22" height="50"/><rect x="30" y="14" width="26" height="66"/><rect x="58" y="34" width="22" height="46"/><rect x="82" y="22" width="26" height="58"/></g></svg>
<div class="bigtxt">GNP</div>
<svg viewBox="0 0 160 80"><ellipse cx="40" cy="40" rx="30" ry="26" fill="#9a8ae0" stroke="#2b1736" stroke-width="3"/><circle cx="40" cy="38" r="17" fill="#c7bdf5" stroke="#2b1736" stroke-width="3"/><text x="40" y="46" font-size="22" font-weight="900" text-anchor="middle" fill="#2b1736">$</text><rect x="80" y="14" width="14" height="52" fill="#9a8ae0" stroke="#2b1736" stroke-width="2"/><rect x="98" y="30" width="14" height="36" fill="#b7a7ee" stroke="#2b1736" stroke-width="2"/><rect x="116" y="8" width="14" height="58" fill="#9a8ae0" stroke="#2b1736" stroke-width="2"/><rect x="134" y="24" width="14" height="42" fill="#b7a7ee" stroke="#2b1736" stroke-width="2"/></svg>
<svg viewBox="0 0 110 80"><rect x="2" y="10" width="62" height="34" rx="4" fill="#8bd48b" stroke="#2b1736" stroke-width="3"/><text x="33" y="35" font-size="22" font-weight="900" text-anchor="middle" fill="#2b1736">$</text><circle cx="62" cy="52" r="24" fill="#f6a0d8" stroke="#2b1736" stroke-width="3"/><path d="M62 28v48M38 52h48" stroke="#2b1736" stroke-width="2"/><rect x="62" y="22" width="40" height="26" rx="5" fill="#a98ae6" stroke="#2b1736" stroke-width="3"/></svg></div>`;
function buildBoard() {
  const b = $('#board');
  let h = DECO;
  PATH.forEach((t, i) => {
    const lab = t.t === 's' ? '<span>START</span>' : t.t === 'f' ? '<span>FINISH</span>' : t.t === 'g' ? '<span class="up">▲</span><span class="dn">▼</span>' : t.n;
    h += `<div class="tile ${t.t}" data-i="${i}" style="grid-column:${t.c};grid-row:${t.r}">${lab}</div>`;
  });
  h += '<div class="tokens" id="tokens">' + ROLES.map((r, g) => `<div class="tok" id="tok${g}" style="--g:${r.c};--dx:${(g - 1.5) * 2.3}cqw"><img src="assets/${r.k}.png" alt="${r.t}"><i>${g + 1}</i></div>`).join('') + '</div>';
  b.innerHTML = h;
}
function placeTokens() {
  ROLES.forEach((r, g) => {
    const t = PATH[G.pos[g]], el = $('#tok' + g);
    el.style.left = ((t.c - .5) / 12 * 100) + '%'; el.style.top = ((t.r - .5) / 7 * 100 + 4) + '%';
    el.style.zIndex = g === G.turn ? 9 : g; el.classList.toggle('cur', g === G.turn && !G.over);
  });
}

/* ---------- PAGPAPAKITA ---------- */
function dieHTML(n) { const m = { 1: [4], 2: [0, 8], 3: [0, 4, 8] }[n] || []; let h = ''; for (let i = 0; i < 9; i++) h += m.includes(i) ? '<i></i>' : '<b></b>'; return h; }
function canRoll() { return G && !G.over && G.started && !G.tpaused && !G.gpaused && !G.pending && !busy; }
function renderTimer() {
  if (!G) return;
  $('#timerTxt').textContent = mmss(G.remaining);
  const s = !G.started ? 'Hindi pa nagsisimula' : G.gpaused ? 'Naka-pause ang laro' : G.tpaused ? 'Naka-pause ang oras' : G.over ? 'Tapos na' : 'Tumatakbo';
  $('#timerState').textContent = s;
  const t = $('#tTime'); if (t) t.textContent = mmss(G.remaining);
}
function renderAll() {
  if (!G) return;
  const t = G.turn, r = ROLES[t];
  $('#turnBox').innerHTML = `<img src="assets/${r.k}.png" alt=""><span>Turn: ${esc(G.names[t])}</span>`;
  $('#scoreboard').innerHTML = ROLES.map((r, g) => `<div class="gc${g === t && !G.over ? ' cur' : ''}" style="--g:${r.c}"><img src="assets/${r.k}.png" alt="${r.t}"><div><b>${g + 1}. ${esc(G.names[g])}</b><small>${r.t}</small><span>${posLabel(G.pos[g])}</span></div><strong>${G.scores[g]}</strong></div>`).join('');
  placeTokens(); renderTimer();
  $('#pauseBanner').hidden = !G.gpaused;
  $('#rollBtn').disabled = !canRoll();
  $('#startTimerBtn').hidden = G.started || G.over;
  $('#hint').textContent = G.over ? 'Tapos na ang laro.' : !G.started ? 'Hindi pa nagsisimula ang oras. Hinihintay ang guro.' : G.gpaused ? 'Naka-pause ang laro.' : G.tpaused ? 'Naka-pause ang oras.' : G.pending ? 'Tapusin muna ang tanong o card.' : busy ? '' : `${G.names[t]}, igulong ang dice!`;
  $('#tSound').classList.toggle('off', !SET.sound); $('#tAnim').classList.toggle('off', !SET.anim);
  document.body.classList.toggle('noanim', !SET.anim);
  if ($('#tov').classList.contains('show')) renderTeacher();
}

/* ---------- DICE AT GALAW ---------- */
const rnd = () => 1 + Math.floor(Math.random() * 3);
async function roll() {
  if (!canRoll()) return;
  busy = true; renderAll();
  const g = G.turn, a = rnd(), b = rnd(), d1 = $('#d1'), d2 = $('#d2');
  sfx('dice'); $('#total').textContent = 'Gumugulong…';
  if (SET.anim) { d1.classList.add('roll'); d2.classList.add('roll'); for (let i = 0; i < 10; i++) { d1.innerHTML = dieHTML(rnd()); d2.innerHTML = dieHTML(rnd()); await sleep(75); } d1.classList.remove('roll'); d2.classList.remove('roll'); }
  d1.innerHTML = dieHTML(a); d2.innerHTML = dieHTML(b);
  $('#total').textContent = `${a} + ${b} = ${a + b} hakbang`;
  await wait(500);
  for (let i = 0; i < a + b && !G.over; i++) {
    await waitRun(); if (G.over) break;
    if (G.pos[g] < FINISH) { G.pos[g]++; save(); sfx('step'); placeTokens(); renderAll(); await sleep(SET.anim ? 300 : 0); }
    if (G.pos[g] >= FINISH) break;
  }
  busy = false;
  if (G.over) { renderAll(); return; }
  await wait(250);
  if (G.over) return;
  const t = PATH[G.pos[g]].t;
  if (t === 'f') { endGame('finish'); return; }   // Tapos ang laro pagdating sa FINISH; walang tanong
  if (t === 'g') drawCard(); else drawQuestion(CAT[t]);
  renderAll();
}

/* ---------- TANONG ---------- */
function drawQuestion(cat) {
  if (!G.queues[cat].length) G.queues[cat] = shuffle([...BANK[cat].items.keys()]);   // walang uulit hangga't hindi pa naubos
  G.pending = { type: 'q', cat, idx: G.queues[cat].pop(), picked: null, res: null };
  save(); renderPending();
}
function renderPending() {
  const p = G.pending; if (!p) { closeOv('qov'); return; }
  p.type === 'q' ? renderQuestion() : renderCard();
}
function renderQuestion() {
  clearInterval(discTimer);
  const p = G.pending, B = BANK[p.cat], it = B.items[p.idx], g = G.turn, done = p.res !== null, box = $('#qbox');
  box.className = 'qcard ' + p.cat;
  box.innerHTML = `<div class="qhead"><span>${B.title} ${it.n}</span><span>+${B.pts} pts</span></div>
  <div class="who"><img src="assets/${ROLES[g].k}.png" alt=""><span>${esc(G.names[g])} ang sasagot</span></div>
  <p class="qtext">${esc(it.q)}</p>
  <div class="opts">${it.o.map((t, i) => `<button class="opt${done && i === it.a ? ' right' : ''}${done && p.picked === i && i !== it.a ? ' wrong' : ''}${!done && p.picked === i ? ' sel' : ''}" data-i="${i}" disabled>${B.letters ? `<b>${LET[i]}.</b>` : ''}<span>${esc(t)}</span></button>`).join('')}</div>
  <div class="disc" id="disc"></div><div class="qfoot" id="qfoot"></div>`;
  openOv('qov');
  const disc = $('#disc'), foot = $('#qfoot');
  if (done) {
    const ok = p.res === 'ok';
    disc.innerHTML = '';
    foot.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}">${ok ? '✔ Tama!' : '✘ Mali'}</div><div class="pts">${ok ? '+' + B.pts + ' puntos' : 'Walang puntos. Mananatili ang token sa tile.'}</div>${ok ? '' : `<div>Tamang sagot: ${B.letters ? LET[it.a] + '. ' : ''}${esc(it.o[it.a])}</div>`}<div class="pts">Kabuuang puntos: ${G.scores[g]}</div><div class="row"><button class="btn" id="qNext">Susunod na Pangkat</button></div>`;
    $('#qNext').onclick = () => nextTurn();
    return;
  }
  let left = 5;
  const upd = () => { disc.innerHTML = left > 0 ? `Pag-usapan ang sagot: <span style="font-size:1.6rem">${Math.ceil(left)}</span> segundo<div class="bar"><i style="width:${left / 5 * 100}%"></i></div>` : 'Tapos na ang talakayan. Pumili ng sagot at kumpirmahin.'; };
  upd();
  discTimer = setInterval(() => {
    if (G.over || G.pending !== p) { clearInterval(discTimer); return; }
    if (G.gpaused || G.tpaused) return;
    left -= .1; upd();
    if (left <= 0) { clearInterval(discTimer); left = 0; upd(); $$('.opt', box).forEach(b => b.disabled = false); }
  }, 100);
  $$('.opt', box).forEach(b => b.onclick = () => {
    if (left > 0 || p.res !== null || G.gpaused || G.tpaused) return;
    p.picked = +b.dataset.i; $$('.opt', box).forEach(x => x.classList.toggle('sel', x === b));
    foot.innerHTML = '<button class="btn big" id="qConfirm">Kumpirmahin ang Sagot</button>';
    $('#qConfirm').onclick = confirmAnswer;
  });
}
function confirmAnswer() {
  const p = G.pending; if (!p || p.type !== 'q' || p.res !== null || p.picked === null || G.gpaused || G.tpaused) return;
  const B = BANK[p.cat], ok = p.picked === B.items[p.idx].a;
  p.res = ok ? 'ok' : 'bad';                     // itinatakda muna para hindi madoble ang puntos
  if (ok) G.scores[G.turn] += B.pts;
  save(); sfx(ok ? 'ok' : 'bad'); renderQuestion(); renderAll();
}

/* ---------- BONUS / MINUS CARD ---------- */
function drawCard() {
  if (!G.cards.length) G.cards = shuffle([...CARDS.keys()]);
  G.pending = { type: 'c', idx: G.cards.pop(), applied: false };
  save(); renderCard();
}
function renderCard() {
  const p = G.pending, c = CARDS[p.idx], g = G.turn, bonus = c.t === 'bonus', box = $('#qbox');
  box.className = 'qcard green';
  box.innerHTML = `<div class="qhead"><span>Special Card</span><span>${esc(G.names[g])}</span></div>
  <div class="flip" id="flip"><div class="in"><div class="f">?</div><div class="b"><div><div class="badge ${c.t}">${bonus ? 'BONUS' : 'MINUS'} ${c.pts > 0 ? '+' : '−'}${Math.abs(c.pts)} pts</div><p>${esc(c.x)}</p></div></div></div></div>
  <div class="qfoot" id="qfoot"></div>`;
  openOv('qov');
  const reveal = () => {
    if (G.pending !== p) return;
    if (!p.applied) { p.applied = true; G.scores[g] += c.pts; save(); sfx(bonus ? 'bonus' : 'minus'); renderAll(); }   // isang beses lang
    $('#flip').classList.add('revealed');
    $('#qfoot').innerHTML = `<div class="pts">${bonus ? '+' : '−'}${Math.abs(c.pts)} puntos • Bagong puntos ng ${esc(G.names[g])}: ${G.scores[g]}</div><div class="row"><button class="btn" id="qNext">Susunod na Pangkat</button></div>`;
    $('#qNext').onclick = () => nextTurn();
  };
  if (p.applied || !SET.anim) reveal(); else setTimeout(reveal, 900);
}

/* ---------- TURN AT TIMER ---------- */
function nextTurn() {
  clearInterval(discTimer);
  if (G.over) return;
  G.pending = null; G.turn = (G.turn + 1) % 4; save(); closeOv('qov'); renderAll();
}
let lastT = Date.now();
setInterval(() => {
  const now = Date.now(), dt = (now - lastT) / 1000; lastT = now;
  if (!G || G.over || !G.started || G.tpaused || G.gpaused) return;
  G.remaining = Math.max(0, G.remaining - dt); renderTimer();
  if (G.remaining <= 0) endGame('time'); else if (Math.floor(G.remaining) % 5 === 0) save();
}, 250);
function startTimer() { if (!G || G.started || G.over) return; G.started = true; G.tpaused = false; lastT = Date.now(); save(); renderAll(); }

/* ---------- WAKAS NG LARO ---------- */
function endGame(reason) {
  if (!G || G.over) return;
  clearInterval(discTimer);
  G.over = true; G.reason = reason; G.pending = null; busy = false; save();   // kinakansela ang bukas na tanong, walang puntos
  closeOv('qov'); closeOv('tov'); closeOv('cov');
  renderResults(); go('results'); sfx('win'); confetti();
}
function ranking() {
  const idx = [0, 1, 2, 3].sort((a, b) => G.scores[b] - G.scores[a] || a - b);
  let rank = 0, prev = null;
  return idx.map((g, i) => { if (G.scores[g] !== prev) { rank = i + 1; prev = G.scores[g]; } return { g, rank }; });
}
function renderResults() {
  const R = ranking(), top = G.scores[R[0].g], leaders = R.filter(x => G.scores[x.g] === top).map(x => x.g);
  $('#resReason').textContent = G.reason === 'time' ? 'Naubos na ang oras.' : 'May token na nakarating sa FINISH. Ang pinakamataas na puntos pa rin ang panalo.';
  const win = G.tie !== null ? G.tie : leaders.length === 1 ? leaders[0] : null;
  $('#resWinner').innerHTML = win !== null ? `🏆 ${esc(G.names[win])} ang panalo!` : `🤝 TABLA: ${leaders.map(g => esc(G.names[g])).join(', ')}`;
  $('#resList').innerHTML = R.map(x => `<li class="${x.g === win ? 'win' : ''}" style="--g:${ROLES[x.g].c}"><span class="n">${x.rank}</span><img src="assets/${ROLES[x.g].k}.png" alt=""><span><b>${esc(G.names[x.g])}</b><br><small>${ROLES[x.g].t}</small></span><span class="p">${G.scores[x.g]}</span></li>`).join('');
  $('#resTie').innerHTML = win === null || (G.tie === null && leaders.length > 1) ? `<p class="note">Guro: pumili ng panalo kung gusto ninyong lutasin ang tabla.</p><div class="row">${leaders.map(g => `<button class="btn small alt" data-win="${g}">${esc(G.names[g])}</button>`).join('')}</div>` : '';
  $$('[data-win]').forEach(b => b.onclick = () => { G.tie = +b.dataset.win; save(); renderResults(); confetti(); });
}

/* ---------- KONTROL NG GURO ---------- */
function renderTeacher() {
  const box = $('#tbox');
  if (!G || G.over) { box.innerHTML = `<h2>Kontrol ng Guro</h2><p>Walang aktibong laro. Pumunta sa <b>Maglaro</b> para mag-setup ng mga pangkat.</p><div class="row"><button class="btn alt" id="tClose">Isara</button></div>`; $('#tClose').onclick = () => closeOv('tov'); return; }
  const st = G.started;
  box.innerHTML = `<h2>Kontrol ng Guro</h2>
  <div class="tTime" id="tTime">${mmss(G.remaining)}</div>
  ${st ? '' : `<div class="row"><label>Tagal (minuto): <input type="number" id="tMin" min="1" max="180" value="${Math.round(G.duration / 60)}"></label></div>`}
  <div class="row">
    <button class="btn small" id="tStart" ${st ? 'disabled' : ''}>Simulan ang Oras</button>
    <button class="btn small" id="tPause" ${!st || G.tpaused ? 'disabled' : ''}>I-pause ang Oras</button>
    <button class="btn small" id="tResume" ${!G.tpaused ? 'disabled' : ''}>Ituloy ang Oras</button>
    <button class="btn small alt" id="tReset">I-reset ang Oras</button></div>
  <h3>Laro</h3><div class="row">
    <button class="btn small" id="gPause" ${G.gpaused ? 'disabled' : ''}>I-pause ang Laro</button>
    <button class="btn small" id="gResume" ${!G.gpaused ? 'disabled' : ''}>Ituloy ang Laro</button>
    <button class="btn small alt" id="gNext" ${busy ? 'disabled' : ''}>Susunod na Turn</button>
    <button class="btn small alt" id="gEnd">Tapusin ang Laro</button>
    <button class="btn small alt" id="gRestart">I-restart ang Laro</button></div>
  <h3>Puntos at Posisyon</h3>
  <table class="tbl"><tr><th>Pangkat</th><th>Posisyon</th><th>Puntos</th></tr>${ROLES.map((r, g) => `<tr><td>${g === G.turn ? '▶ ' : ''}${esc(G.names[g])}</td><td>${posLabel(G.pos[g])}</td><td>${G.scores[g]}</td></tr>`).join('')}</table>
  <div class="row"><button class="btn alt" id="tClose">Isara</button></div>`;
  const $b = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  $b('tClose', () => closeOv('tov'));
  $b('tStart', () => { const m = $('#tMin'); if (m) { const v = Math.min(180, Math.max(1, +m.value || 1)); G.duration = G.remaining = v * 60; } startTimer(); });
  $b('tPause', () => { G.tpaused = true; save(); renderAll(); });
  $b('tResume', () => { G.tpaused = false; lastT = Date.now(); save(); renderAll(); });
  $b('tReset', () => confirmBox('I-reset ang oras? Babalik ito sa buong tagal at titigil hanggang simulan muli.', () => { G.remaining = G.duration; G.started = false; G.tpaused = false; save(); renderAll(); }));
  $b('gPause', () => { G.gpaused = true; save(); renderAll(); });
  $b('gResume', () => { G.gpaused = false; lastT = Date.now(); save(); renderAll(); });
  $b('gNext', () => {
    const go2 = () => { nextTurn(); };
    G.pending ? confirmBox('May bukas na tanong o card. Kanselahin ito at lumipat sa susunod na pangkat? (Walang puntos para sa hindi nasagot.)', go2) : go2();
  });
  $b('gEnd', () => confirmBox('Tapusin na ang laro at ipakita ang resulta?', () => endGame('time')));
  $b('gRestart', () => confirmBox('I-restart ang buong laro? Mabubura ang lahat ng puntos at posisyon.', () => startGame(G.names, G.duration / 60)));
}
function openTeacher() { renderTeacher(); openOv('tov'); }

/* ---------- SETUP AT SIMULA ---------- */
function startGame(names, minutes) {
  clearInterval(discTimer); busy = false;
  G = newGame(names, minutes); save();
  try { localStorage.setItem('eq_names', JSON.stringify(names)); } catch (e) { }
  closeOv('qov'); closeOv('tov'); closeOv('cov');
  $('#d1').innerHTML = dieHTML(0); $('#d2').innerHTML = dieHTML(0); $('#total').textContent = 'Igulong ang dice';
  go('game'); renderAll();
}
function buildSetup() {
  let saved = []; try { saved = JSON.parse(localStorage.getItem('eq_names')) || []; } catch (e) { }
  $('#setupGroups').innerHTML = ROLES.map((r, g) => `<div class="sg" style="--g:${r.c}"><img src="assets/${r.k}.png" alt="${r.t}"><small>Pangkat ${g + 1} – ${r.t}</small><input maxlength="24" value="${esc(saved[g] || DEFAULT_NAMES[g])}" aria-label="Pangalan ng Pangkat ${g + 1}"></div>`).join('');
}

function init() {
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  $('#mPlay').onclick = () => { buildSetup(); go('setup'); };
  $('#mInstr').onclick = () => go('instr');
  $('#mTeacher').onclick = openTeacher;
  $('#tTeacher').onclick = openTeacher;
  $('#setupStart').onclick = () => {
    const names = $$('#setupGroups input').map((i, g) => i.value.trim() || DEFAULT_NAMES[g]);
    startGame(names, Math.min(180, Math.max(1, +$('#setupMin').value || 20)));
  };
  $('#rollBtn').onclick = roll;
  $('#startTimerBtn').onclick = () => confirmBox('Simulan na ang oras ng laro?', startTimer);
  $('#tSound').onclick = () => { SET.sound = !SET.sound; saveSet(); renderAll(); };
  $('#tAnim').onclick = () => { SET.anim = !SET.anim; saveSet(); renderAll(); };
  $('#resAgain').onclick = () => startGame(G.names, G.duration / 60);
  $('#resMenu').onclick = () => go('menu');
  const qt = document.createElement('button'); qt.className = 'btn small alt'; qt.textContent = 'Kontrol ng Guro'; qt.style.cssText = 'position:fixed;top:10px;right:10px;z-index:60'; qt.onclick = openTeacher; $('#qov').appendChild(qt);
  buildBoard(); document.body.classList.toggle('noanim', !SET.anim);
  // Ipagpatuloy ang naka-save na laro?
  let s = null; try { s = JSON.parse(localStorage.getItem('eq_state')); } catch (e) { }
  if (s && s.names && !s.over) {
    $('#rText').textContent = `May hindi pa tapos na laro (${s.names.join(', ')}). Ipagpatuloy o magsimula ng bago?`;
    openOv('rov');
    $('#rYes').onclick = () => { G = s; G.gpaused = true; closeOv('rov'); go('game'); renderAll(); renderPending(); openTeacher(); };   // naka-pause pagbalik; ang guro ang magpapatuloy
    $('#rNew').onclick = () => { try { localStorage.removeItem('eq_state'); } catch (e) { } closeOv('rov'); };
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('service-worker.js').catch(() => { });
}
document.addEventListener('DOMContentLoaded', init);
