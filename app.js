const FORMATS = [['all', 'All'], ['Movie', 'Movies'], ['TVSeries', 'Series'], ['Anime', 'Anime'], ['Novel', 'Novels'], ['Webtoon', 'Webtoons']];
const MOODS = [['emotion', '😭', 'Emotional'], ['adrenaline', '⚡', 'Action'], ['reflexion', '🧠', 'Mind-bending'], ['mystere', '🔍', 'Mystery'],
               ['detente', '🌿', 'Cozy'], ['evasion', '🌌', 'Escape'], ['amitie', '🤝', 'Friendship']];
const TYPE = { Movie: ['🎬', 'Movie'], TVSeries: ['📺', 'Series'], Anime: ['🎌', 'Anime'], Novel: ['📖', 'Novel'], Webtoon: ['📱', 'Webtoon'] };
//MOODS-START
const MAP = {
  'solo leveling': 'adrenaline evasion', 'spirited away': 'detente evasion emotion', 'omniscient reader': 'adrenaline evasion',
  'link click': 'mystere emotion', 'spirealm': 'mystere amitie evasion', "devil's plan": 'reflexion', 'frieren': 'detente emotion evasion',
  'apothecary': 'mystere detente', 're:zero': 'emotion reflexion evasion', 'jojo': 'adrenaline', 'fullmetal': 'emotion adrenaline evasion',
  'death note': 'reflexion mystere', 'breaking bad': 'reflexion adrenaline', 'stranger things': 'adrenaline amitie evasion',
  'severance': 'reflexion mystere', 'the company': 'amitie', 'blood river': 'amitie mystere', 'nanyang': 'mystere amitie',
  'cases between us': 'mystere amitie', 'weak hero': 'adrenaline amitie', 'study group': 'amitie adrenaline',
  'trauma code': 'amitie adrenaline', 'four hands': 'emotion detente amitie', 'attack on titan': 'adrenaline emotion'
};
function moodsOf(i) {
  const t = i.title.toLowerCase();
  const k = Object.keys(MAP).find(x => t.includes(x));
  if (k) return MAP[k].split(' ');
  const r = `${i.title} ${i.review}`.toLowerCase(), out = [];
  if (/friend|bromance|brother|partner/.test(r)) out.push('amitie');
  if (/mystery|detective|case|secret/.test(r)) out.push('mystere');
  if (/fight|action|war|battle|hunter/.test(r)) out.push('adrenaline');
  if (/emotion|touching|cry|sad|love/.test(r)) out.push('emotion');
  if (/magic|fantasy|world|spirit/.test(r)) out.push('evasion');
  return out;
}
//MOODS-END

// ===== CHOOSE YOUR COLOR FOR EACH TITLE HERE =====
// Format:  'part of the title in lowercase': '#hexcolor'
// Tip: in VS Code, click the small color square next to a hex code to pick a new color.
// You can also add  "color": "#hexcolor"  inside an entry's JSON file (it wins over this list).
const COLORS = {
  'solo leveling': '#7c5cff', 'spirited away': '#e8a0bf', 'omniscient reader': '#e63946',
  'link click': '#00b4d8', 'spirealm': '#8338ec', "devil's plan": '#ff6d00',
  'frieren': '#80ed99', 'apothecary': '#c9a227', 're:zero': '#4dabf7', 'jojo': '#ff2e93',
  'fullmetal': '#b5651d', 'death note': '#adb5bd', 'breaking bad': '#2d9a4a',
  'stranger things': '#d00000', 'severance': '#48cae4', 'the company': '#fb8500',
  'blood river': '#9e2a2b', 'nanyang': '#bc6c25', 'cases between us': '#e5989b',
  'weak hero': '#f4d35e', 'study group': '#70a1ff', 'trauma code': '#ff4d6d',
  'four hands': '#b8c0ff', 'attack on titan': '#6a994e'
};
const NO_COLOR = '#5b6b7b';   // used when a title has no color yet
// ===== END OF COLOR LIST =====
const HEX = /^#[0-9a-f]{6}$/i;
const keyOf = i => `${i.type}:${i.title}`;
let overrides = {};
try { overrides = JSON.parse(localStorage.getItem('wl-colors') || '{}'); } catch (e) {}
const saveOverrides = () => { try { localStorage.setItem('wl-colors', JSON.stringify(overrides)); } catch (e) {} };
function colorOf(i) {
  if (HEX.test(overrides[keyOf(i)] || '')) return overrides[keyOf(i)];
  if (HEX.test(i.color || '')) return i.color;
  const t = i.title.toLowerCase();
  const k = Object.keys(COLORS).find(x => t.includes(x));
  return k ? COLORS[k] : NO_COLOR;
}
function paint(node, hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  node.style.setProperty('--c', hex);
  node.style.setProperty('--on', lum > 150 ? '#0b0b0b' : '#ffffff');
}
const $ = id => document.getElementById(id);
const S = { mood: null, fmt: 'all' };
let items = [], cur = [], shown = null;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 360; };

function setBg(p, col) {
  p.style.background = `linear-gradient(160deg, ${col}, color-mix(in srgb, ${col} 22%, #0d0f12))`;
}
function recolor(i) {
  const col = colorOf(i), p = $('mBody').querySelector('.poster');
  paint($('modal'), col);
  if (p) { paint(p, col); setBg(p, col); }
  render();
}

function poster(i) {
  const e = (TYPE[i.type] || ['⭐'])[0];
  const p = el('div', 'poster');
  const col = colorOf(i);
  paint(p, col);
  setBg(p, col);
  if (i.poster && /^https?:\/\//.test(i.poster)) {
    const img = document.createElement('img');
    img.src = i.poster; img.alt = ''; img.loading = 'lazy';
    img.onerror = () => img.remove();
    p.appendChild(img);
  }
  p.append(el('span', 'em', e), el('span', 'tt', i.title));
  return p;
}
const rateText = i => i.rating === null ? 'Not rated yet' : `★ ${i.rating.toFixed(1)}`;

function filtered() {
  const list = items.filter(i => (S.fmt === 'all' || i.type === S.fmt) && (!S.mood || moodsOf(i).includes(S.mood)));
  return list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
}

function render() {
  cur = filtered();
  $('count').textContent = `${cur.length} title${cur.length === 1 ? '' : 's'}`;
  const g = $('grid'); g.innerHTML = '';
  if (!cur.length) { g.appendChild(el('p', 'empty', "Nothing matches this combination. Try another mood.")); return; }
  for (const i of cur) {
    const b = el('button', 'item');
    paint(b, colorOf(i));
    b.setAttribute('aria-label', `${i.title}, ${rateText(i)}`);
    b.append(poster(i), el('div', i.rating === null ? 'rate none' : 'rate', rateText(i)));
    b.onclick = () => openModal(i);
    g.appendChild(b);
  }
}

function buildNav() {
  const m = $('moods'); m.innerHTML = '';
  for (const [k, em, label] of MOODS) {
    const b = el('button', 'mood' + (S.mood === k ? ' on' : ''), `${em} ${label}`);
    b.setAttribute('aria-pressed', S.mood === k);
    b.onclick = () => { S.mood = S.mood === k ? null : k; buildNav(); render(); };
    m.appendChild(b);
  }
  const f = $('formats'); f.innerHTML = '';
  for (const [k, label] of FORMATS) {
    const b = el('button', 'fmt' + (S.fmt === k ? ' on' : ''), label);
    b.setAttribute('aria-pressed', S.fmt === k);
    b.onclick = () => { S.fmt = k; buildNav(); render(); };
    f.appendChild(b);
  }
}

function openModal(i) {
  shown = i;
  const body = $('mBody'); body.innerHTML = '';
  const d = el('div', 'detail'), info = el('div', 'info');
  paint($('modal'), colorOf(i));
  const t = TYPE[i.type] || ['', i.type];
  info.append(el('h2', '', i.title), el('div', 'meta', `${t[1]} · ${i.year} · ${i.region}`), el('div', 'score', rateText(i)), el('p', '', i.review));
  const tags = el('div', 'tags');
  moodsOf(i).forEach(k => { const m = MOODS.find(x => x[0] === k); tags.appendChild(el('span', 'tag', `${m[1]} ${m[2]}`)); });
  if (tags.children.length) info.appendChild(tags);
  info.appendChild(el('div', 'meta', `Recommended by ${i.recommendedBy}`));
  const acts = el('div', 'acts');
  if (i.link && /^https?:\/\//.test(i.link)) { const a = el('a', 'btn', 'Open link'); a.href = i.link; a.target = '_blank'; a.rel = 'noopener'; acts.appendChild(a); }
  const again = el('button', 'btn alt', '🎲 Another random one'); again.onclick = randomPick; acts.appendChild(again);
  const pick = el('label', 'pick', '🎨 Color');
  const inp = document.createElement('input');
  inp.type = 'color'; inp.value = colorOf(i);
  inp.oninput = () => { overrides[keyOf(i)] = inp.value; saveOverrides(); recolor(i); };
  pick.appendChild(inp);
  const reset = el('button', 'btn alt small', 'Reset color');
  reset.onclick = () => { delete overrides[keyOf(i)]; saveOverrides(); inp.value = colorOf(i); recolor(i); };
  const copy = el('button', 'btn alt small', 'Copy code');
  copy.onclick = () => {
    const line = `${JSON.stringify(i.title.toLowerCase())}: '${colorOf(i)}',`;
    const done = () => { copy.textContent = 'Copied!'; setTimeout(() => { copy.textContent = 'Copy code'; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(line).then(done, () => prompt('Copy this line:', line));
    else prompt('Copy this line:', line);
  };
  acts.append(pick, reset, copy);
  info.appendChild(acts);
  info.appendChild(el('div', 'meta', 'Your color is saved in this browser only. To make it permanent for everyone, press Copy code and paste the line into the COLORS list in app.js.'));
  d.append(poster(i), info); body.appendChild(d);
  if (!$('modal').open) $('modal').showModal();
}

function randomPick() {
  const pool = cur.filter(i => i !== shown);
  const list = pool.length ? pool : cur;
  if (list.length) openModal(list[Math.floor(Math.random() * list.length)]);
}

$('rand').onclick = randomPick;
$('mClose').onclick = () => $('modal').close();
$('modal').addEventListener('click', e => { if (e.target === $('modal')) $('modal').close(); });

fetch('entries/list.json', { cache: 'no-store' })
  .then(r => r.json())
  .then(files => Promise.all(files.map(f => fetch(`entries/${f}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null))))
  .then(data => { items = data.filter(Boolean); $('total').textContent = `${items.length} recommendations`; buildNav(); render(); })
  .catch(() => { $('count').textContent = 'Could not load the recommendations.'; });
