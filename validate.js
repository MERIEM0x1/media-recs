const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'entries');
const TYPES = ['Movie', 'TVSeries', 'Anime', 'Novel', 'Webtoon'];
const STATUS = ['Ongoing', 'Completed', 'Upcoming'];
const REGIONS = ['South Korea', 'China', 'United States', 'Thailand', 'Philippines', 'Japan', 'Hong Kong', 'Taiwan', 'Other'];
const LANGS = ['English', 'Khmer', 'Indonesian', 'Malay', 'Thai', 'Arabic', 'French', 'Other'];

const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'list.json' && f !== 'template.json');
console.log(`🔍 Validating ${files.length} entries...`);

const fail = (file, msg) => { console.error(`❌ ${file}: ${msg}`); process.exit(1); };
const seen = new Set();

for (const file of files) {
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); }
  catch (e) { fail(file, 'INVALID JSON FORMAT (check commas, quotes and brackets)'); }

  // An Upcoming title may have "rating": null because nobody can rate it yet.
  const unrated = d.status === 'Upcoming' && d.rating === null;
  for (const k of ['title', 'type', 'region', 'language', 'status', 'rating', 'year', 'review', 'recommendedBy']) {
    if (k === 'rating' && unrated) continue;
    if (d[k] === undefined || d[k] === null || d[k] === '') fail(file, `missing required field "${k}"`);
  }
  if (!TYPES.includes(d.type)) fail(file, `type must be one of: ${TYPES.join(', ')}`);
  if (!STATUS.includes(d.status)) fail(file, `status must be one of: ${STATUS.join(', ')}`);
  if (!REGIONS.includes(d.region)) fail(file, `region must be one of: ${REGIONS.join(', ')}`);
  if (!LANGS.includes(d.language)) fail(file, `language must be one of: ${LANGS.join(', ')}`);
  if (!unrated && (typeof d.rating !== 'number' || d.rating < 0 || d.rating > 10)) fail(file, 'rating must be a number between 0 and 10 (null is allowed only when status is Upcoming)');
  if (!Number.isInteger(d.year) || d.year < 1900 || d.year > 2100) fail(file, 'year must be a whole number like 2024');
  if (d.review.length > 2000) fail(file, `review is ${d.review.length} characters (max 2000)`);
  if (d.link && !/^https?:\/\//.test(d.link)) fail(file, 'link must start with http:// or https://');

  const key = `${d.type}:${d.title}`.toLowerCase();
  if (seen.has(key)) fail(file, `duplicate entry "${d.title}" (${d.type})`);
  seen.add(key);
}

fs.writeFileSync(path.join(dir, 'list.json'), JSON.stringify(files));
console.log('✅ Validation successful! list.json updated.');
