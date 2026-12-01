import { getArticles } from '@/lib/data';

export const TOPICS = [
  {
    slug: 'alina-habba',
    name: 'Alina Habba',
    description: 'Intellexa Journal coverage concerning Alina Habba, her public legal and political role, and reported business and contract developments.',
    aliases: ['alina habba', 'alina habba mildon'],
  },
  {
    slug: 'mark-rossini',
    name: 'Mark Rossini',
    description: 'Intellexa Journal reporting on Mark Rossini, the Puerto Rico proceedings covered by the newsroom, and related public clemency records.',
    aliases: ['mark rossini'],
  },
  {
    slug: 'wanda-vazquez-garced',
    name: 'Wanda Vázquez Garced',
    description: 'Intellexa Journal coverage of Wanda Vázquez Garced, the Puerto Rico case timeline, defense arguments and related clemency records.',
    aliases: ['wanda vazquez garced', 'wanda vázquez garced', 'wanda vazquez', 'wanda vázquez'],
  },
];

const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

function articleSearchText(article) {
  return normalize([
    article.title,
    article.excerpt,
    ...(article.keywords || []),
    ...(article.people || []).map((person) => person.name),
  ].join(' '));
}

export function getTopicArticles(topic) {
  const definition = typeof topic === 'string'
    ? TOPICS.find((item) => item.slug === topic)
    : topic;
  if (!definition) return [];
  const terms = definition.aliases.map(normalize);
  return getArticles().filter((article) => {
    const text = articleSearchText(article);
    return terms.some((term) => term && text.includes(term));
  });
}

export function getArticleTopics(article) {
  const text = articleSearchText(article);
  return TOPICS.filter((topic) => topic.aliases.some((term) => text.includes(normalize(term))));
}

// Resolve person tags (including name variants and longer subject labels) to
// the existing topic archives. Leave unrelated or ambiguous tags as text.
export function getTagTopic(tag) {
  const words = ` ${normalize(tag).replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const matches = TOPICS.filter((topic) => topic.aliases.some((alias) =>
    words.includes(` ${normalize(alias).replace(/[^a-z0-9]+/g, ' ').trim()} `)
  ));
  return matches.length === 1 ? matches[0] : null;
}

// Keep all existing visible tags and retain a topic link in that same tag row
// if an archive match comes from the article title/excerpt or a later keyword.
export function getArticleTags(article, limit = Infinity) {
  const keywords = Array.isArray(article.keywords) ? article.keywords : [];
  const tags = [...new Set(keywords.slice(0, limit).filter(Boolean))];
  const linked = new Set(tags.map((tag) => getTagTopic(tag)?.slug).filter(Boolean));
  for (const topic of getArticleTopics(article)) {
    if (linked.has(topic.slug)) continue;
    const existingTag = keywords.find((tag) => getTagTopic(tag)?.slug === topic.slug);
    tags.push(existingTag || topic.name);
    linked.add(topic.slug);
  }
  return tags;
}
