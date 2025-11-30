interface AIProposalProps {
  title: string;
  content: string;
}

export default function AIProposal({ title, content }: AIProposalProps) {
  return (
    <div className="bg-gradient-to-br from-[#2D8F5C]/10 to-[#2D8F5C]/5 border-2 border-[#2D8F5C] rounded-xl p-6 md:p-8">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">💡</span>
        <h3 className="text-xl font-bold font-display text-[#1A2B4C]">
          {title}
        </h3>
      </div>

      <div className="prose prose-lg max-w-none text-[#3D3D3D] space-y-4">
        {content.split('\n\n').map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-[#2D8F5C]/30 flex flex-wrap gap-3">
        <button className="flex items-center gap-2 px-4 py-2 bg-[#1A2B4C] text-white rounded-lg hover:bg-[#1A2B4C]/90 transition">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          Del forslaget
        </button>
        <button className="flex items-center gap-2 px-4 py-2 border border-[#1A2B4C] text-[#1A2B4C] rounded-lg hover:bg-[#1A2B4C]/5 transition">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          Kopier tekst
        </button>
      </div>

      <p className="mt-4 text-xs text-gray-500">
        🤖 Generert av AI basert på sakens dokumenter og politiske kontekst.
        Forslaget er ment som utgangspunkt for debatt, ikke som fasit.
      </p>
    </div>
  );
}
