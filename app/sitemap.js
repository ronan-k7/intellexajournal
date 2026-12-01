import { getArticles, categories, getCategoryArticles, getArticleModifiedDate, isoDate } from '@/lib/data';
import { STATIC_PATHS, LAST_UPDATED } from '@/lib/static-pages.mjs';
import { SITE_URL } from '@/lib/site';
import { AUTHOR_PATH } from '@/lib/author';
import { TOPICS, getTopicArticles } from '@/lib/topics';

export const dynamic = 'force-static';

export default function sitemap() {
  const allArticles = getArticles();
  const modifiedDates = allArticles.map((article) => isoDate(getArticleModifiedDate(article))).filter(Boolean).sort();
  const newest = modifiedDates.at(-1) || LAST_UPDATED;

  const home = {
    url: SITE_URL,
    lastModified: newest,
    changeFrequency: 'daily',
    priority: 1.0,
  };

  const categoryPages = categories.map((category) => {
    const list = getCategoryArticles(category);
    if (!list.length) return null;
    const categoryModified = list.map((article) => isoDate(getArticleModifiedDate(article))).filter(Boolean).sort().at(-1);
    return {
      url: `${SITE_URL}/${category}`,
      lastModified: categoryModified || isoDate(list[0].date),
      changeFrequency: 'daily',
      priority: 0.8,
    };
  }).filter(Boolean);

  const staticPages = STATIC_PATHS.map((path) => {
    const isPolicy = path.startsWith('/policies/');
    return {
      url: `${SITE_URL}${path}`,
      lastModified: LAST_UPDATED,
      changeFrequency: isPolicy ? 'yearly' : 'monthly',
      priority: isPolicy ? 0.3 : 0.5,
    };
  });

  const authorPage = {
    url: `${SITE_URL}${AUTHOR_PATH}`,
    lastModified: newest,
    changeFrequency: 'monthly',
    priority: 0.5,
  };

  const topicIndex = {
    url: `${SITE_URL}/topics`,
    lastModified: newest,
    changeFrequency: 'weekly',
    priority: 0.5,
  };

  const topicPages = TOPICS.map((topic) => {
    const related = getTopicArticles(topic);
    const topicModified = related.map((article) => isoDate(getArticleModifiedDate(article))).filter(Boolean).sort().at(-1);
    return {
      url: `${SITE_URL}/topics/${topic.slug}`,
      lastModified: topicModified || newest,
      changeFrequency: 'weekly',
      priority: 0.5,
    };
  });

  const articlePages = allArticles.map((article) => ({
    url: `${SITE_URL}/${article.category}/${article.slug}`,
    lastModified: isoDate(getArticleModifiedDate(article)),
    changeFrequency: 'weekly',
    priority: 0.7,
    ...(article.image ? { images: [article.image.startsWith('http') ? article.image : `${SITE_URL}${article.image}`] } : {}),
  }));

  return [home, ...categoryPages, ...staticPages, authorPage, topicIndex, ...topicPages, ...articlePages];
}
