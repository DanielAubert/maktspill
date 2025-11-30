interface PartyVote {
  party: string;
  shortName: string;
  color: string;
  forVotes: number;
  againstVotes: number;
  absentVotes: number;
  rebels: string[];
}

interface PartyResultsProps {
  votes: PartyVote[];
}

export default function PartyResults({ votes }: PartyResultsProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-[#1A2B4C]">
            <th className="text-left py-3 px-2 font-semibold">Parti</th>
            <th className="text-center py-3 px-2 font-semibold text-[#2D8F5C]">For</th>
            <th className="text-center py-3 px-2 font-semibold text-[#C23B3B]">Mot</th>
            <th className="text-center py-3 px-2 font-semibold text-gray-500">Ikke stemt</th>
            <th className="text-left py-3 px-2 font-semibold">Avhoppere</th>
          </tr>
        </thead>
        <tbody>
          {votes.map((vote) => (
            <tr key={vote.shortName} className="border-b border-[#E8E6E2] hover:bg-[#E8E6E2]/50 transition">
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: vote.color }}
                  ></span>
                  <span className="font-medium">{vote.party}</span>
                  <span className="text-gray-500 text-sm">({vote.shortName})</span>
                </div>
              </td>
              <td className="text-center py-3 px-2 font-mono text-[#2D8F5C] font-semibold">
                {vote.forVotes > 0 ? vote.forVotes : '–'}
              </td>
              <td className="text-center py-3 px-2 font-mono text-[#C23B3B] font-semibold">
                {vote.againstVotes > 0 ? vote.againstVotes : '–'}
              </td>
              <td className="text-center py-3 px-2 font-mono text-gray-500">
                {vote.absentVotes > 0 ? vote.absentVotes : '–'}
              </td>
              <td className="py-3 px-2">
                {vote.rebels.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {vote.rebels.map((rebel) => (
                      <span
                        key={rebel}
                        className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-sm"
                      >
                        ⚡ {rebel}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-400">–</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
