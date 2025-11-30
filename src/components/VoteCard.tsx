import Link from 'next/link';

interface VoteCardProps {
  id: string;
  title: string;
  category: string;
  date: string;
  forVotes: number;
  againstVotes: number;
  passed: boolean;
  imageUrl?: string;
}

export default function VoteCard({
  id,
  title,
  category,
  date,
  forVotes,
  againstVotes,
  passed,
  imageUrl
}: VoteCardProps) {
  const total = forVotes + againstVotes;
  const forPercent = (forVotes / total) * 100;

  return (
    <Link href={`/sak/${id}`} className="group block">
      <article className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-[#E8E6E2]">
        {imageUrl && (
          <div className="relative h-48 overflow-hidden">
            <img
              src={imageUrl}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 grayscale"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <span className={`absolute bottom-3 right-3 px-2 py-1 rounded text-xs font-bold text-white ${passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'}`}>
              {passed ? 'VEDTATT' : 'FORKASTET'}
            </span>
          </div>
        )}

        <div className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-[#1A2B4C] bg-[#E8E6E2] px-2 py-1 rounded">
              {category}
            </span>
            <span className="text-xs text-gray-500">{date}</span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#1A2B4C] mb-3 group-hover:text-[#2D8F5C] transition line-clamp-2">
            {title}
          </h3>

          <div className="space-y-2">
            <div className="h-2 rounded-full overflow-hidden flex bg-[#E8E6E2]">
              <div
                className="bg-[#2D8F5C] transition-all"
                style={{ width: `${forPercent}%` }}
              />
              <div
                className="bg-[#C23B3B] transition-all"
                style={{ width: `${100 - forPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#2D8F5C]">For: {forVotes}</span>
              <span className="text-[#C23B3B]">Mot: {againstVotes}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
