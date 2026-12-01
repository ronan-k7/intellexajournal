import Featured from './Featured';
import LatestVideo from './LatestVideo';
import LeadNews from './LeadNews';
import Newsletter from './Newsletter';
import QuoteBanner from '@/components/ui/QuoteBanner';
import TopicSection from './TopicSection';
import { selectHomepageStories } from '@/lib/homepage-stories';

export default function HomePage({ articles }) {
  const { hero, lead, video, featured, latest, categories, more } = selectHomepageStories(articles);
  const { us, politics, business, finance, world, health, technology, investigation } = categories;

  return (
    <main className="mx-auto w-[min(1120px,calc(100%-40px))] pt-3 sm:pt-4">
      <LeadNews hero={hero} articles={lead} />
      <LatestVideo articles={video} />
      <QuoteBanner />
      <TopicSection title="Latest" tone="black" articles={latest} />
      <Featured articles={featured} />
      <TopicSection title="U.S." slug="us" tone="red" articles={us} layout="split" />
      <TopicSection title="Politics" slug="politics" tone="red" articles={politics} />
      <TopicSection title="Business" slug="business" tone="blue" articles={business} layout="split" />
      <TopicSection title="Finance" slug="finance" tone="green" articles={finance} />
      <TopicSection title="World" slug="world" tone="blue" articles={world} layout="split" />
      <TopicSection title="Health" slug="health" tone="green" articles={health} layout="splitsecond" />
      <TopicSection title="Technology" slug="technology" tone="blue" articles={technology} />
      <TopicSection title="Investigation" slug="investigation" tone="black" articles={investigation} layout="split" />
      <Newsletter />
      <TopicSection title="More coverage" tone="black" articles={more} />
    </main>
  );
}
