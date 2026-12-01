import { getArticles, isoDate } from '@/lib/data';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const escapeXml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

export function GET() {
  const now = Date.now();
  const cutoff = now - (48 * 60 * 60 * 1000);
  const recent = getArticles().filter((article) => {
    const published = isoDate(article.date);
    if (!published) return false;
    const publishedAt = new Date(`${published}T00:00:00.000Z`).getTime();
    return Number.isFinite(publishedAt) && publishedAt >= cutoff && publishedAt <= now;
  });

  const entries = recent.map((article) => {
    const url = `${SITE_URL}/${article.category}/${article.slug}`;
    const keywords = (article.keywords || []).slice(0, 10).join(', ');
    return `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <news:news>\n      <news:publication>\n        <news:name>${escapeXml(SITE_NAME)}</news:name>\n        <news:language>en</news:language>\n      </news:publication>\n      <news:publication_date>${escapeXml(isoDate(article.date))}</news:publication_date>\n      <news:title>${escapeXml(article.title)}</news:title>${keywords ? `\n      <news:keywords>${escapeXml(keywords)}</news:keywords>` : ''}\n    </news:news>\n  </url>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${entries}\n</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
