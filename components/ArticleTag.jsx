import Link from 'next/link';
import { getTagTopic } from '@/lib/topics';

export default function ArticleTag({ tag, className = '', style }) {
  const topic = getTagTopic(tag);
  if (!topic) return <span className={className} style={style}>{tag}</span>;

  return (
    <Link
      href={`/topics/${topic.slug}`}
      className={`${className} transition-colors hover:border-[#a30d32] hover:text-[#a30d32] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a30d32]`}
      style={style}
    >
      {tag}
    </Link>
  );
}
