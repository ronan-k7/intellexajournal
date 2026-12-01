import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectHomepageStories, PINNED_HOME_ARTICLES } from '../lib/homepage-stories.js';

const data = JSON.parse(readFileSync(new URL('../public/data/articles.json', import.meta.url), 'utf8'));
const dateKey = (str) => str.split('/').reverse().join('');
const articles = Object.entries(data).flatMap(([category, entries]) => entries
  .filter((a) => a.isPublished !== false && a.isPublished !== 'false')
  .map((a) => ({ ...a, category })))
  .sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)));
const key = (a) => `${a.category}/${a.slug}`;
const pins = Object.entries(PINNED_HOME_ARTICLES).flatMap(([category, slugs]) => slugs.map((slug) => `${category}/${slug}`));
assert.equal(pins.length, 5);
for (const pin of pins) assert(articles.some((a) => key(a) === pin), `Missing published client article: ${pin}`);

function check(result, source) {
  const top = [result.hero, ...result.lead].filter(Boolean);
  assert.deepEqual(top.map(key), source.slice(0, 11).map(key), 'Top stories must follow incoming chronological order');
  const upper = new Set([...top, ...result.latest].map(key));
  const displayed = [result.hero, ...result.lead, ...result.video, ...result.featured, ...result.latest, ...Object.values(result.categories).flat(), ...result.more].filter(Boolean);
  assert.equal(new Set(displayed.map(key)).size, displayed.length, 'No duplicate article cards in homepage main sections');
  for (const [category, slugs] of Object.entries(PINNED_HOME_ARTICLES)) {
    const expected = slugs.filter((slug) => source.some((a) => key(a) === `${category}/${slug}`) && !upper.has(`${category}/${slug}`));
    assert.deepEqual(result.categories[category].slice(0, expected.length).map((a) => a.slug), expected, `Fixed priority for ${category}`);
    for (const slug of slugs) {
      if (source.some((a) => key(a) === `${category}/${slug}`)) {
        assert(displayed.some((a) => key(a) === `${category}/${slug}`), 'Client story must remain visible');
      }
    }
  }
  assert(result.latest.length <= 6);
  assert(Object.values(result.categories).every((items) => items.length <= 6));
}

const current = selectHomepageStories(articles);
check(current, articles);
const newArticles = Array.from({ length: 40 }, (_, index) => ({
  category: ['us', 'politics', 'investigation', 'world'][index % 4],
  slug: `test-new-story-${index}`, date: '01/12/2026',
}));
// Simulate publication batches without altering any real article data.
for (const count of [1, 5, 10, 17, 25, 40]) {
  const future = [...newArticles.slice(0, count), ...articles];
  check(selectHomepageStories(future), future);
}
// Also test an unpublished/missing pin, a short list, and an empty list.
const missing = articles.filter((a) => key(a) !== pins[0]);
check(selectHomepageStories(missing), missing);
check(selectHomepageStories(articles.slice(0, 3)), articles.slice(0, 3));
check(selectHomepageStories([]), []);
const future = selectHomepageStories([...newArticles, ...articles]);
for (const [category, slugs] of Object.entries(PINNED_HOME_ARTICLES)) {
  assert.deepEqual(future.categories[category].slice(0, slugs.length).map((a) => a.slug), slugs);
  console.log(`${category}: ${future.categories[category].slice(0, slugs.length).map((a) => a.slug).join(' | ')}`);
}
console.log('PASS: current dataset, six future publishing scenarios, missing pin, short and empty feeds.');