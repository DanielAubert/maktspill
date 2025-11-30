interface VoteBarProps {
  forVotes: number;
  againstVotes: number;
  absent: number;
}

export default function VoteBar({ forVotes, againstVotes, absent }: VoteBarProps) {
  const total = forVotes + againstVotes + absent;
  const forPercent = (forVotes / total) * 100;
  const againstPercent = (againstVotes / total) * 100;
  const passed = forVotes > againstVotes;

  return (
    <div className="space-y-3">
      <div className="h-8 rounded-full overflow-hidden flex bg-[#E8E6E2]">
        <div
          className="bg-[#2D8F5C] transition-all duration-500 flex items-center justify-end pr-2"
          style={{ width: `${forPercent}%` }}
        >
          {forPercent > 15 && (
            <span className="text-white text-sm font-semibold">{forVotes}</span>
          )}
        </div>
        <div
          className="bg-[#C23B3B] transition-all duration-500 flex items-center justify-start pl-2"
          style={{ width: `${againstPercent}%` }}
        >
          {againstPercent > 15 && (
            <span className="text-white text-sm font-semibold">{againstVotes}</span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#2D8F5C]"></span>
            <span className="font-mono">FOR: {forVotes}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#C23B3B]"></span>
            <span className="font-mono">MOT: {againstVotes}</span>
          </span>
          <span className="text-gray-500 font-mono">FRAVÆRENDE: {absent}</span>
        </div>

        <span className={`font-bold px-3 py-1 rounded ${passed ? 'bg-[#2D8F5C] text-white' : 'bg-[#C23B3B] text-white'}`}>
          {passed ? '✓ VEDTATT' : '✗ FORKASTET'}
        </span>
      </div>
    </div>
  );
}
