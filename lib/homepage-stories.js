import {
  CLIENT_ARTICLE_SLUG,
  VANITY_ARTICLE_SLUG,
  ROSSINI_ARTICLE_SLUG,
  CEMENT_ARTICLE_SLUG,
  WANDA_ARTICLE_SLUG,
  VAZQUEZ_ARTICLE_SLUG,
} from './client-article.js';

// Fixed editorial order, limited to the homepage category sections. A client
// story first participates in the normal chronological Top Stories and Latest
// pools. Once it leaves both pools, it remains at the front of its own section.
export const PINNED_HOME_ARTICLES = {
  us: [CLIENT_ARTICLE_SLUG, VAZQUEZ_ARTICLE_SLUG],
  politics: [VANITY_ARTICLE_SLUG, ROSSINI_ARTICLE_SLUG],
  investigation: [CEMENT_ARTICLE_SLUG, WANDA_ARTICLE_SLUG],
};

const CATEGORY_ORDER = ['us', 'politics', 'business', 'finance', 'world', 'health', 'technology', 'investigation'];
const articleKey = (article) => `${article.category}/${article.slug}`;
const pinnedKeys = new Set(Object.entries(PINNED_HOME_ARTICLES).flatMap(
  ([category, slugs]) => slugs.map((slug) => `${category}/${slug}`),
));

// Expects published articles in newest-first order, as returned by getArticles.
// Every article appears at most once in the homepage's main content sections.
export function selectHomepageStories(articles) {
  const used = new Set();
  const take = (pool, count) => {
    const picked = [];
    for (const article of pool) {
      if (picked.length >= count) break;
      const key = articleKey(article);
      if (used.has(key)) continue;
      used.add(key);
      picked.push(article);
    }
    return picked;
  };

  const hero = articles[0] || null;
  if (hero) used.add(articleKey(hero));
  const lead = take(articles, 10);

  // Do not trap an old client article in a permanent Featured or Video slot.
  // After Top Stories, its next normal opportunity is Latest; then its category.
  const nonClient = (article) => !pinnedKeys.has(articleKey(article));
  const video = take(articles.filter((article) => article.video && nonClient(article)), 4);
  const featured = take(articles.filter((article) => article.featured && nonClient(article)), 4);
  const latest = take(articles, 6);

  const categories = {};
  for (const category of CATEGORY_ORDER) {
    const pool = articles.filter((article) => article.category === category);
    const pinned = (PINNED_HOME_ARTICLES[category] || [])
      .map((slug) => pool.find((article) => article.slug === slug))
      .filter(Boolean);
    // take() excludes any client story already shown above and fills the other
    // positions with the newest remaining articles of this category.
    categories[category] = take([...pinned, ...pool], 6);
  }
  const more = take(articles, 6);
  return { hero, lead, video, featured, latest, categories, more };
}
