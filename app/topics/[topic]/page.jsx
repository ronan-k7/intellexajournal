import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import Breadcrumbs from '@/components/Breadcrumbs';
import StoryCard from '@/components/ui/StoryCard';
import SectionHeading from '@/components/ui/SectionHeading';
import { TOPICS, getTopicArticles } from '@/lib/topics';
import { buildMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((topic) => ({ topic: topic.slug }));
}

export async function generateMetadata({ params }) {
  const { topic: slug } = await params;
  const topic = TOPICS.find((item) => item.slug === slug);
  if (!topic) return {};
  return buildMetadata({
    title: `${topic.name}: News, Reporting & Analysis`,
    description: topic.description,
    path: `/topics/${topic.slug}`,
  });
}

export default async function TopicPage({ params }) {
  const { topic: slug } = await params;
  const topic = TOPICS.find((item) => item.slug === slug);
  if (!topic) notFound();
  const items = getTopicArticles(topic);
  if (items.length < 2) notFound();
  const url = absoluteUrl(`/topics/${topic.slug}`);

  return (
    <main className="mx-auto w-[min(1120px,calc(100%-40px))] pb-16 pt-6">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        url,
        name: `${topic.name}: News, Reporting & Analysis`,
        description: topic.description,
        isPartOf: { '@id': `${absoluteUrl('/')}#website` },
        about: { '@type': 'Thing', name: topic.name },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: items.map((article, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: absoluteUrl(`/${article.category}/${article.slug}`),
            name: article.title,
          })),
        },
      }} />
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Topics', path: '/topics' }, { name: topic.name, path: `/topics/${topic.slug}` }]} className="mb-4 text-[10px] uppercase tracking-[0.06em] text-gray-600" />
      <header className="border-t-[3px] border-[#111] pt-5">
        <p className="m-0 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#a30d32]">Topic archive</p>
        <h1 className="mb-0 mt-2 font-serif text-[38px] font-black leading-tight text-[#111] sm:text-[52px]">{topic.name}</h1>
        <p className="mt-3 max-w-[760px] font-serif text-[16px] leading-[1.55] text-[#555]">{topic.description}</p>
      </header>
      <section className="mt-8" aria-label={`Articles about ${topic.name}`}>
        <SectionHeading title={`Latest coverage · ${items.length} articles`} tone="black" />
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((article) => <StoryCard key={`${article.category}/${article.slug}`} article={article} variant="tile" />)}
        </div>
      </section>
      <p className="mt-8 border-t border-[#e5e5e5] pt-4 font-serif text-[12px] leading-[1.5] text-[#666]">This archive groups published Intellexa Journal articles by subject. Individual stories retain their own headlines, URLs and publication dates.</p>
    </main>
  );
}
