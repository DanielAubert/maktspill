interface Article {
  summary: string;
  forSide: {
    title: string;
    arguments: string[];
    parties: string[];
  };
  againstSide: {
    title: string;
    arguments: string[];
    parties: string[];
  };
  aiAnalysis: {
    recommendation: string;
    reasoning: string;
    alternativeApproach?: string;
  };
  sourceUrl?: string;
  generatedAt: string;
}

interface VoteArticleProps {
  article: Article;
  passed: boolean;
}

export default function VoteArticle({ article, passed }: VoteArticleProps) {
  return (
    <div className="space-y-6">
      {/* For vs Against */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* FOR side */}
        <section className="bg-gradient-to-br from-[#2D8F5C]/10 to-[#2D8F5C]/5 rounded-xl p-6 border-2 border-[#2D8F5C]">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 bg-[#2D8F5C] rounded-full flex items-center justify-center text-white font-bold">
              ✓
            </span>
            <div>
              <span className="text-sm font-semibold text-[#2D8F5C]">FOR</span>
              <h3 className="font-bold text-lg text-[#1A2B4C]">{article.forSide.title}</h3>
            </div>
          </div>

          <ul className="space-y-3 mb-4">
            {article.forSide.arguments.map((arg, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-[#2D8F5C] font-bold">→</span>
                <span className="text-[#3D3D3D]">{arg}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#2D8F5C]/30">
            <p className="text-sm text-[#2D8F5C]">
              <strong>Partier:</strong> {article.forSide.parties.join(', ')}
            </p>
          </div>
        </section>

        {/* AGAINST side */}
        <section className="bg-gradient-to-br from-[#C23B3B]/10 to-[#C23B3B]/5 rounded-xl p-6 border-2 border-[#C23B3B]">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 bg-[#C23B3B] rounded-full flex items-center justify-center text-white font-bold">
              ✗
            </span>
            <div>
              <span className="text-sm font-semibold text-[#C23B3B]">MOT</span>
              <h3 className="font-bold text-lg text-[#1A2B4C]">{article.againstSide.title}</h3>
            </div>
          </div>

          <ul className="space-y-3 mb-4">
            {article.againstSide.arguments.map((arg, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-[#C23B3B] font-bold">→</span>
                <span className="text-[#3D3D3D]">{arg}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#C23B3B]/30">
            <p className="text-sm text-[#C23B3B]">
              <strong>Partier:</strong> {article.againstSide.parties.join(', ')}
            </p>
          </div>
        </section>
      </div>

      {/* AI Analysis */}
      <section className="bg-gradient-to-br from-[#1A2B4C]/5 to-[#1A2B4C]/10 rounded-xl p-6 md:p-8 border-2 border-[#1A2B4C]">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">💡</span>
          <div>
            <span className="text-sm font-semibold text-[#1A2B4C]/70">Maktspill-analysen</span>
            <h3 className="font-bold text-xl text-[#1A2B4C]">
              Vår vurdering: {article.aiAnalysis.recommendation}
            </h3>
          </div>
        </div>

        <p className="text-lg text-[#3D3D3D] leading-relaxed mb-4">
          {article.aiAnalysis.reasoning}
        </p>

        {article.aiAnalysis.alternativeApproach && (
          <div className="bg-white/50 rounded-lg p-4 border border-[#1A2B4C]/20">
            <p className="text-sm font-semibold text-[#1A2B4C] mb-1">
              🔄 Alternativ tilnærming
            </p>
            <p className="text-[#3D3D3D]">{article.aiAnalysis.alternativeApproach}</p>
          </div>
        )}

        <p className="mt-4 text-xs text-gray-500">
          🤖 Generert av AI basert på sakens kontekst. Ment som utgangspunkt for debatt, ikke fasit.
        </p>

        {article.sourceUrl && (
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#1A2B4C] hover:text-[#2D8F5C] font-medium transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Les mer på Stortinget.no
          </a>
        )}
      </section>
    </div>
  );
}
