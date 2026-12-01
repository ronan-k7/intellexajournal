import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import Breadcrumbs from '@/components/Breadcrumbs';
import { TOPICS, getTopicArticles } from '@/lib/topics';
import { SITE_NAME, absoluteUrl } from '@/lib/site';
import { buildMetadata } from '@/lib/seo';

const TITLE = `Topics | ${SITE_NAME}`;
const DESCRIPTION = 'Browse Intellexa Journal topic archives for selected public figures and ongoing legal and political coverage.';

export const metadata = buildMetadata({ title: TITLE, absoluteTitle: true, description: DESCRIPTION, path: '/topics' });

export default function TopicsIndexPage() {
  const items = TOPICS.map((topic) => ({ ...topic, articles: getTopicArticles(topic) }));
  return (
    <main className="mx-auto w-[min(1120px,calc(100%-40px))] pb-16 pt-6">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: TITLE,
        description: DESCRIPTION,
        url: absoluteUrl('/topics'),
        isPartOf: { '@id': `${absoluteUrl('/')}#website` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: items.map((topic, index) => ({
            '@type': 'ListItem', position: index + 1, name: topic.name, url: absoluteUrl(`/topics/${topic.slug}`),
          })),
        },
      }} />
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Topics', path: '/topics' }]} className="mb-4 text-[10px] uppercase tracking-[0.06em] text-gray-600" />
      <header className="border-t-[3px] border-[#111] pt-5">
        <p className="m-0 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#a30d32]">Research & reporting</p>
        <h1 className="mb-0 mt-2 font-serif text-[38px] font-black leading-tight text-[#111] sm:text-[52px]">Topics</h1>
        <p className="mt-3 max-w-[720px] font-serif text-[16px] leading-[1.55] text-[#555]">Explore related Intellexa Journal reporting grouped by subject. Each archive links to the original article and preserves its publication date.</p>
      </header>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {items.map((topic) => (
          <article key={topic.slug} className="flex flex-col border border-[#e2e2df] bg-white p-5">
            <p className="m-0 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#a30d32]">Topic archive</p>
            <h2 className="mt-2 font-serif text-[24px] font-bold leading-tight text-[#111]">{topic.name}</h2>
            <p className="mt-2 flex-1 font-serif text-[14px] leading-[1.5] text-[#555]">{topic.description}</p>
            <p className="mt-4 text-[11px] font-semibold text-[#777]">{topic.articles.length} related articles</p>
            <Link href={`/topics/${topic.slug}`} className="mt-3 inline-flex w-fit border-b border-[#a30d32] pb-1 text-[12px] font-bold text-[#a30d32] hover:text-[#70051e]">View coverage →</Link>
          </article>
        ))}
      </div>
    </main>
  );
}
