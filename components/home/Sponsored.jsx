import StoryCard from '@/components/ui/StoryCard';
import SectionHeading from '@/components/ui/SectionHeading';

export default function Sponsored({ articles }) {
  const sponsored = articles.filter((article) => article.isSponsored === true || article.sponsored === true);
  if (!sponsored.length) return null;
  return (
    <section id="sponsored-content" className="mt-6 mb-12" aria-label="Sponsored content">
      <SectionHeading title="Sponsored content" tone="black" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {sponsored.map((article) => <StoryCard key={article.slug} article={article} variant="compact" />)}
      </div>
    </section>
  );
}
