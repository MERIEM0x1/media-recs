const GROUPS = {
  type:     ['All', 'TVSeries', 'Movie', 'Anime', 'Novel', 'Webtoon'],
  language: ['All', 'English', 'Khmer', 'Indonesian', 'Malay', 'Thai', 'Arabic', 'French'],
  region:   ['All', 'South Korea', 'China', 'United States', 'Thailand', 'Philippines', 'Japan', 'Hong Kong', 'Taiwan'],
  status:   ['All', 'Ongoing', 'Completed', 'Upcoming']
};
const SORTS = ['Top rated', 'Newest release', 'A to Z'];
const S = { q: '', type: 'All', language: 'All', region: 'All', status: 'All', min: 0, fav: false, sort: 'Top rated', view: 'grid' };
const $ = id => document.getElementById(id);
const key = i => `${i.type}:${i.title}`;
let items = [], cur = [], shown = null;

let favs = new Set();
try { favs = new Set(JSON.parse(localStorage.getItem('wl-favs') || '[]')); } catch (e) {}
const saveFavs = () => { try { localStorage.setItem('wl-favs', JSON.stringify([...favs])); } catch (e) {} };

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function match(i, skip) {
  if (S.q && !`${i.title} ${i.review} ${i.recommendedBy}`.toLowerCase().includes(S.q.toLowerCase())) return false;
  for (const g of Object.keys(GROUPS)) if (g !== skip && S[g] !== 'All' && i[g] !== S[g]) return false;
  if (S.min > 0 && (i.rating ?? -1) < S.min) return false;
  if (S.fav && !favs.has(key(i))) return false;
  return true;
}

function buildChips() {
  const box = $('filters');
  box.innerHTML = '';
  for (const [g, opts] of Object.entries({ ...GROUPS, sort: SORTS })) {
    const row = el('div', 'row');
    for (const o of opts) {
      const on = S[g] === o;
      const b = el('button', 'chip' + (on ? ' on' : ''), o);
      b.setAttribute('aria-pressed', on);
      if (g !== 'sort') {
        const n = items.filter(i => match(i, g) && (o === 'All' || i[g] === o)).length;
        b.appendChild(el('span', 'n', n));
        if (!n && !on) b.classList.add('dim');
      }
      b.onclick = () => { S[g] = o; update(); };
      row.appendChild(b);
    }
    box.appendChild(row);
  }
}

function scoreBlock(i) {
  const s = el('div', 'score');
  if (i.rating === null) { s.textContent = 'Not rated yet'; return s; }
  s.appendChild(el('span', '', `★ ${i.rating.toFixed(1)}`));
  const bar = el('div', 'bar'), fill = document.createElement('i');
  fill.style.width = `${i.rating * 10}%`;
  bar.appendChild(fill); s.appendChild(bar);
  s.appendChild(el('small', '', '/ 10'));
  return s;
}

function heart(i) {
  const on = favs.has(key(i));
  const h = el('button', 'heart' + (on ? ' on' : ''), on ? '♥' : '♡');
  h.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${i.title} ${on ? 'from' : 'to'} favorites`);
  h.onclick = e => { e.stopPropagation(); toggleFav(i); };
  return h;
}

function tagsOf(i) {
  const t = el('div', 'tags');
  [i.type, i.region, i.language, i.status, i.year].forEach(v => t.appendChild(el('span', 'tag', String(v))));
  return t;
}

function toggleFav(i) {
  favs.has(key(i)) ? favs.delete(key(i)) : favs.add(key(i));
  saveFavs(); render();
  if ($('modal').open) fillModal(i);
}

function render() {
  cur = items.filter(i => match(i));
  if (S.sort === 'Top rated') cur.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  if (S.sort === 'Newest release') cur.sort((a, b) => b.year - a.year);
  if (S.sort === 'A to Z') cur.sort((a, b) => a.title.localeCompare(b.title));

  const rated = cur.filter(i => i.rating !== null);
  const avg = rated.length ? (rated.reduce((s, i) => s + i.rating, 0) / rated.length).toFixed(1) : '-';
  $('stats').textContent = `${items.length} recommendations from our class. Average rating of what you see: ${avg}`;
  $('count').textContent = `Showing ${cur.length} of ${items.length}`;
  $('favN').textContent = favs.size;

  const grid = $('grid');
  grid.innerHTML = '';
  grid.className = S.view === 'list' ? 'list' : '';
  if (!cur.length) { grid.appendChild(el('p', 'empty', 'Nothing matches. Try the Reset button.')); return; }

  for (const i of cur) {
    const c = el('article', 'card');
    const top = el('div', 'top');
    const t = el('button', 'title', i.title);
    t.onclick = e => { e.stopPropagation(); openModal(i); };
    top.append(t, heart(i));
    c.append(top, scoreBlock(i), tagsOf(i), el('p', '', i.review), el('span', 'by', `Recommended by ${i.recommendedBy}`));
    c.onclick = () => openModal(i);
    grid.appendChild(c);
  }
}

function fillModal(i) {
  shown = i;
  const body = $('mBody');
  body.innerHTML = '';
  const top = el('div', 'top');
  top.append(el('h2', '', i.title), heart(i));
  body.append(top, scoreBlock(i), tagsOf(i), el('p', '', i.review), el('span', 'by', `Recommended by ${i.recommendedBy}`));
  if (i.link && /^https?:\/\//.test(i.link)) {
    const a = el('a', '', 'Open link');
    a.href = i.link; a.target = '_blank'; a.rel = 'noopener';
    body.append(el('p', '', ''), a);
  }
  const idx = cur.indexOf(i);
  $('mPos').textContent = idx >= 0 ? `${idx + 1} / ${cur.length}` : '';
  $('mPrev').disabled = idx <= 0;
  $('mNext').disabled = idx < 0 || idx >= cur.length - 1;
}
function openModal(i) { fillModal(i); if (!$('modal').open) $('modal').showModal(); }
function step(d) { const idx = cur.indexOf(shown) + d; if (cur[idx]) fillModal(cur[idx]); }

function syncTools() {
  const active = S.q || S.min > 0 || S.fav || ['type', 'language', 'region', 'status'].some(g => S[g] !== 'All');
  $('resetBtn').hidden = !active;
  $('favBtn').setAttribute('aria-pressed', S.fav);
  $('minOut').textContent = S.min > 0 ? `${S.min}+` : 'Any';
  for (const [id, v] of [['vGrid', 'grid'], ['vList', 'list']]) {
    $(id).setAttribute('aria-pressed', S.view === v);
    $(id).classList.toggle('on', S.view === v);
  }
}
function update() { buildChips(); render(); syncTools(); }

$('q').oninput = e => { S.q = e.target.value.trim(); update(); };
$('min').oninput = e => { S.min = Number(e.target.value); update(); };
$('favBtn').onclick = () => { S.fav = !S.fav; update(); };
$('randBtn').onclick = () => { if (cur.length) openModal(cur[Math.floor(Math.random() * cur.length)]); };
$('resetBtn').onclick = () => {
  Object.assign(S, { q: '', type: 'All', language: 'All', region: 'All', status: 'All', min: 0, fav: false });
  $('q').value = ''; $('min').value = 0; update();
};
$('vGrid').onclick = () => { S.view = 'grid'; render(); syncTools(); };
$('vList').onclick = () => { S.view = 'list'; render(); syncTools(); };
$('mPrev').onclick = () => step(-1);
$('mNext').onclick = () => step(1);
$('mClose').onclick = () => $('modal').close();
$('modal').addEventListener('click', e => { if (e.target === $('modal')) $('modal').close(); });
document.addEventListener('keydown', e => {
  if ($('modal').open) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); return; }
  if (e.key === '/' && document.activeElement !== $('q')) { e.preventDefault(); $('q').focus(); }
});

fetch('entries/list.json', { cache: 'no-store' })
  .then(r => r.json())
  .then(files => Promise.all(files.map(f => fetch(`entries/${f}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null))))
  .then(data => { items = data.filter(Boolean); update(); })
  .catch(() => { $('stats').textContent = 'Could not load recommendations.'; });
