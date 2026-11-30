const FORMATS = [['all', 'Tout'], ['Movie', 'Films'], ['TVSeries', 'Séries'], ['Anime', 'Animés'], ['Novel', 'Romans'], ['Webtoon', 'Webtoons']];
const MOODS = [['emotion', '😭', 'Émotion'], ['adrenaline', '⚡', 'Adrénaline'], ['reflexion', '🧠', 'Réflexion'], ['mystere', '🔍', 'Mystère'],
               ['detente', '🌿', 'Détente'], ['evasion', '🌌', 'Évasion'], ['amitie', '🤝', 'Amitié']];
const TYPE = { Movie: ['#ff8000', '🎬', 'Film'], TVSeries: ['#40bcf4', '📺', 'Série'], Anime: ['#e63e8a', '🎌', 'Animé'], Novel: ['#00b050', '📖', 'Roman'], Webtoon: ['#8e6bff', '📱', 'Webtoon'] };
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
const $ = id => document.getElementById(id);
const S = { mood: null, fmt: 'all' };
let items = [], cur = [], shown = null;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 360; };

function poster(i) {
  const [c, e] = TYPE[i.type] || ['#555', '⭐'];
  const p = el('div', 'poster');
  p.style.background = `linear-gradient(160deg, ${c}, hsl(${hue(i.title)} 45% 18%))`;
  if (i.poster && /^https?:\/\//.test(i.poster)) {
    const img = document.createElement('img');
    img.src = i.poster; img.alt = ''; img.loading = 'lazy';
    img.onerror = () => img.remove();
    p.appendChild(img);
  }
  p.append(el('span', 'em', e), el('span', 'tt', i.title));
  return p;
}
const rateText = i => i.rating === null ? 'Pas encore noté' : `★ ${i.rating.toFixed(1)}`;

function filtered() {
  const list = items.filter(i => (S.fmt === 'all' || i.type === S.fmt) && (!S.mood || moodsOf(i).includes(S.mood)));
  return list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
}

function render() {
  cur = filtered();
  $('count').textContent = `${cur.length} titre${cur.length > 1 ? 's' : ''}`;
  const g = $('grid'); g.innerHTML = '';
  if (!cur.length) { g.appendChild(el('p', 'empty', "Rien pour cette combinaison. Essaie une autre humeur.")); return; }
  for (const i of cur) {
    const b = el('button', 'item');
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
  const t = TYPE[i.type] || ['', '', i.type];
  info.append(el('h2', '', i.title), el('div', 'meta', `${t[2]} · ${i.year} · ${i.region}`), el('div', 'score', rateText(i)), el('p', '', i.review));
  const tags = el('div', 'tags');
  moodsOf(i).forEach(k => { const m = MOODS.find(x => x[0] === k); tags.appendChild(el('span', 'tag', `${m[1]} ${m[2]}`)); });
  if (tags.children.length) info.appendChild(tags);
  info.appendChild(el('div', 'meta', `Recommandé par ${i.recommendedBy}`));
  const acts = el('div', 'acts');
  if (i.link && /^https?:\/\//.test(i.link)) { const a = el('a', 'btn', 'Voir la fiche'); a.href = i.link; a.target = '_blank'; a.rel = 'noopener'; acts.appendChild(a); }
  const again = el('button', 'btn alt', '🎲 Un autre au hasard'); again.onclick = randomPick; acts.appendChild(again);
  info.appendChild(acts);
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
  .then(data => { items = data.filter(Boolean); $('total').textContent = `${items.length} recommandations`; buildNav(); render(); })
  .catch(() => { $('count').textContent = 'Impossible de charger les recommandations.'; });
