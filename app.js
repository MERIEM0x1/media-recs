const GROUPS = {
  type:     ['All', 'TVSeries', 'Movie', 'Anime', 'Novel', 'Webtoon'],
  language: ['All', 'English', 'Khmer', 'Indonesian', 'Malay', 'Thai', 'Arabic', 'French'],
  region:   ['All', 'South Korea', 'China', 'United States', 'Thailand', 'Philippines', 'Japan', 'Hong Kong', 'Taiwan'],
  status:   ['All', 'Ongoing', 'Completed', 'Upcoming'],
  sort:     ['Top rated', 'Newest release', 'A to Z']
};
const state = { type: 'All', language: 'All', region: 'All', status: 'All', sort: 'Top rated' };
let items = [];

const filtersEl = document.getElementById('filters');
const gridEl = document.getElementById('grid');
const countEl = document.getElementById('count');

function buildFilters() {
  filtersEl.innerHTML = '';
  for (const [group, options] of Object.entries(GROUPS)) {
    const row = document.createElement('div');
    row.className = 'row';
    for (const opt of options) {
      const b = document.createElement('button');
      b.className = 'chip' + (state[group] === opt ? ' on' : '');
      b.textContent = opt;
      b.setAttribute('aria-pressed', state[group] === opt);
      b.onclick = () => { state[group] = opt; buildFilters(); render(); };
      row.appendChild(b);
    }
    filtersEl.appendChild(row);
  }
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function render() {
  let list = items.filter(i =>
    ['type', 'language', 'region', 'status'].every(k => state[k] === 'All' || i[k] === state[k]));
  if (state.sort === 'Top rated') list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  if (state.sort === 'Newest release') list.sort((a, b) => b.year - a.year);
  if (state.sort === 'A to Z') list.sort((a, b) => a.title.localeCompare(b.title));

  countEl.textContent = `${list.length} of ${items.length} recommendations`;
  gridEl.innerHTML = '';
  if (!list.length) { gridEl.appendChild(el('p', 'empty', 'Nothing matches these filters. Try choosing All.')); return; }

  for (const i of list) {
    const card = el('article', 'card');
    card.appendChild(el('h2', '', i.title));
    const r = el('div', 'rating', i.rating === null ? 'Not rated yet' : `★ ${i.rating.toFixed(1)} `);
    if (i.rating !== null) r.appendChild(el('small', '', '/ 10'));
    card.appendChild(r);
    const tags = el('div', 'tags');
    [i.type, i.region, i.language, i.status, i.year].forEach(t => tags.appendChild(el('span', 'tag', String(t))));
    card.appendChild(tags);
    card.appendChild(el('p', '', i.review));
    card.appendChild(el('span', 'by', `Recommended by ${i.recommendedBy}`));
    if (i.link && /^https?:\/\//.test(i.link)) {
      const a = el('a', '', 'Open link');
      a.href = i.link; a.target = '_blank'; a.rel = 'noopener';
      card.appendChild(a);
    }
    gridEl.appendChild(card);
  }
}

fetch('entries/list.json', { cache: 'no-store' })
  .then(r => r.json())
  .then(files => Promise.all(files.map(f => fetch(`entries/${f}`).then(r => r.json()).catch(() => null))))
  .then(data => { items = data.filter(Boolean); buildFilters(); render(); })
  .catch(() => { countEl.textContent = 'Could not load recommendations.'; });
