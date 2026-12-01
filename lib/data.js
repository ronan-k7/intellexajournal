import articlesData from '@/public/data/articles.json';
import { AUTHOR_PATH } from '@/lib/author';

// ── Date helpers ─────────────────────────────────────────────────────────────
// Articles store `date` as "DD/MM/YYYY".

export function parseDate(str) {
  if (str instanceof Date) return str;
  const match = String(str || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return new Date(0);
  const [, day, month, year] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
}

// "DD/MM/YYYY" -> "YYYY-MM-DD" (timezone-safe, for sitemap + JSON-LD)
export function isoDate(str) {
  if (typeof str !== 'string') return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const match = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return '';
  const [, day, month, year] = match;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

// Use an explicit editorial modification date only when one has been supplied.
// Never replace historic publication dates with the build date.
export function getArticleModifiedDate(article) {
  return article?.modifiedDate || article?.dateModified || article?.date;
}

export function formatDate(str) {
  return parseDate(str).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// ── Byline ───────────────────────────────────────────────────────────────────
// Every article is published under the newsroom byline (no individual authors).

export const STAFF = {
  name: 'Intellexa Journal Staff',
  initials: 'IJ',
  bio: 'Our editorial team reports on the stories that shape American life, with a focus on accountability and the institutions behind them.',
  href: AUTHOR_PATH,
};

export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── Articles ─────────────────────────────────────────────────────────────────
// Articles are stored keyed by category in public/data/articles.json.

function withAuthor(article, category) {
  const newsroomByline = article.byline
    ? { ...article.byline, href: AUTHOR_PATH }
    : STAFF;
  return { ...article, category, author: STAFF, byline: newsroomByline };
}

export function getArticles() {
  const all = [];
  for (const [category, list] of Object.entries(articlesData)) {
    if (!Array.isArray(list)) continue;
    for (const article of list) {
      if (article.isPublished === false || article.isPublished === 'false') continue;
      all.push(withAuthor(article, category));
    }
  }
  return all.sort((a, b) => parseDate(b.date) - parseDate(a.date));
}

export function getArticle(category, slug) {
  const list = articlesData[category] || [];
  const article = list.find((a) => a.slug === slug);
  if (!article || article.isPublished === false || article.isPublished === 'false') return null;
  return withAuthor(article, category);
}

export function getCategoryArticles(category) {
  const list = articlesData[category] || [];
  return list
    .filter((a) => a.isPublished !== false && a.isPublished !== 'false')
    .map((a) => withAuthor(a, category))
    .sort((a, b) => parseDate(b.date) - parseDate(a.date));
}

// Return editorially related stories. Explicit editor-selected slugs are kept first;
// otherwise keyword overlap is weighted by rarity so a shared, broad term does not
// dominate the recommendations. Same-desk stories are a final fallback only.
const normalizeTerm = (value) => String(value || '').normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function getRelatedArticles(article, limit = 4) {
  if (!article) return [];
  const all = getArticles();
  const key = (item) => `${item.category}/${item.slug}`;
  const currentKey = key(article);
  const candidates = all.filter((item) => key(item) !== currentKey);
  const bySlug = new Map(candidates.map((item) => [item.slug, item]));
  const selected = [];
  const selectedKeys = new Set();

  for (const slug of article.relatedSlugs || []) {
    const item = bySlug.get(slug);
    if (item && !selectedKeys.has(key(item))) {
      selected.push(item);
      selectedKeys.add(key(item));
    }
    if (selected.length >= limit) return selected;
  }

  const keywordFrequency = new Map();
  for (const item of all) {
    const terms = new Set((item.keywords || []).map(normalizeTerm).filter(Boolean));
    for (const term of terms) keywordFrequency.set(term, (keywordFrequency.get(term) || 0) + 1);
  }
  const articleTerms = new Set((article.keywords || []).map(normalizeTerm).filter(Boolean));
  const articlePeople = new Set((article.people || []).map((person) => normalizeTerm(person.name)).filter(Boolean));

  const ranked = candidates.map((item) => {
    const terms = new Set((item.keywords || []).map(normalizeTerm).filter(Boolean));
    let score = 0;
    for (const term of articleTerms) {
      if (terms.has(term)) {
        const frequency = keywordFrequency.get(term) || 1;
        score += 1 + Math.log((all.length + 1) / (frequency + 1));
      }
    }
    const people = new Set((item.people || []).map((person) => normalizeTerm(person.name)).filter(Boolean));
    for (const person of articlePeople) if (people.has(person)) score += 4;
    if (item.category === article.category) score += 0.35;
    return { item, score };
  }).sort((a, b) => b.score - a.score || parseDate(b.item.date) - parseDate(a.item.date));

  for (const { item, score } of ranked) {
    if (score <= 0 || selected.length >= limit) break;
    if (!selectedKeys.has(key(item))) {
      selected.push(item);
      selectedKeys.add(key(item));
    }
  }

  if (selected.length < limit) {
    const sameDesk = candidates.filter((item) => item.category === article.category)
      .sort((a, b) => parseDate(b.date) - parseDate(a.date));
    for (const item of sameDesk) {
      if (selected.length >= limit) break;
      if (!selectedKeys.has(key(item))) {
        selected.push(item);
        selectedKeys.add(key(item));
      }
    }
  }

  return selected.slice(0, limit);
}

export const articles = getArticles();

export const categories = Object.keys(articlesData);

// ── Category nav ─────────────────────────────────────────────────────────────
// Builds a display label for each category straight from the article data
// (falls back to a title-cased version of the slug if none is found).

export function getCategoryLabel(category) {
  const list = articlesData[category];
  if (list && list[0] && list[0].categoryLabel) return list[0].categoryLabel;
  return category
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const categoryList = categories.map((category) => ({
  slug: category,
  label: getCategoryLabel(category),
}));