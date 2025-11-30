import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import VoteBar from '@/components/VoteBar';
import PartyResults from '@/components/PartyResults';
import VoteArticle from '@/components/VoteArticle';
import cachedData from '@/data/cache/votes.json';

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
  generatedAt: string;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function VotePage({ params }: PageProps) {
  const { id } = await params;

  // Find the vote in cached data
  const vote = cachedData.votes.find(v => v.id === id) as {
    id: string;
    sakId: string;
    title: string;
    category: string;
    date: string;
    forVotes: number;
    againstVotes: number;
    absent: number;
    passed: boolean;
    imageUrl: string;
    partyResults: Array<{
      party: string;
      shortName: string;
      color: string;
      forVotes: number;
      againstVotes: number;
      absentVotes: number;
      rebels: string[];
    }>;
    article?: Article;
  } | undefined;

  if (!vote) {
    notFound();
  }

  // Find rebels across all parties
  const allRebels: Array<{ navn: string; parti: string }> = [];
  for (const party of vote.partyResults) {
    for (const rebel of party.rebels) {
      allRebels.push({ navn: rebel, parti: party.shortName });
    }
  }


  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Image */}
      <div className="relative h-64 md:h-96 overflow-hidden">
        <img
          src={vote.imageUrl}
          alt=""
          className="w-full h-full object-cover grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2B4C] via-[#1A2B4C]/60 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            <span className="inline-block bg-[#E8E6E2] text-[#1A2B4C] px-3 py-1 rounded text-sm font-semibold mb-3">
              {vote.category}
            </span>
            <span className="inline-block ml-2 text-white/70 text-sm">
              {vote.date}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        {/* Title */}
        <h1 className="font-display text-3xl md:text-5xl font-bold text-[#1A2B4C] mb-6 leading-tight">
          {vote.title}
        </h1>

        {/* Summary - moved up */}
        {vote.article && (
          <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
            <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Hva handler dette om?</h2>
            <p className="text-lg text-[#3D3D3D] leading-relaxed">{vote.article.summary}</p>
          </section>
        )}

        {/* Quick Stats */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className={`px-4 py-2 rounded-lg font-semibold ${vote.passed ? 'bg-[#2D8F5C] text-white' : 'bg-[#C23B3B] text-white'}`}>
            {vote.passed ? '✓ Vedtatt' : '✗ Forkastet'}
          </div>
          <div className="px-4 py-2 rounded-lg bg-[#E8E6E2] text-[#1A2B4C] font-mono">
            {vote.forVotes} for / {vote.againstVotes} mot
          </div>
          {allRebels.length > 0 && (
            <div className="px-4 py-2 rounded-lg bg-amber-100 text-amber-800 font-semibold">
              ⚡ {allRebels.length} avhoppere
            </div>
          )}
        </div>

        {/* Vote Result */}
        <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Resultat</h2>
          <VoteBar
            forVotes={vote.forVotes}
            againstVotes={vote.againstVotes}
            absent={vote.absent}
          />
        </section>

        {/* AI Article - FOR/MOT and Analysis */}
        {vote.article ? (
          <section className="mb-8">
            <VoteArticle
              article={{
                ...vote.article,
                sourceUrl: `https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=${vote.sakId}`
              }}
              passed={vote.passed}
            />
          </section>
        ) : (
          <section className="mb-8 bg-gradient-to-br from-[#2D8F5C]/10 to-[#2D8F5C]/5 border-2 border-[#2D8F5C] rounded-xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">💡</span>
              <h3 className="text-xl font-bold font-display text-[#1A2B4C]">
                Maktspill-analysen kommer snart
              </h3>
            </div>
            <p className="text-[#3D3D3D]">
              AI-generert analyse av denne saken er under utvikling.
              Snart vil du se argumenter fra begge sider og vår vurdering.
            </p>
          </section>
        )}

        {/* Party Breakdown - moved to bottom */}
        <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Hvem stemte hva</h2>
          <PartyResults votes={vote.partyResults} />

          {/* Rebels Summary */}
          {allRebels.length > 0 && (
            <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <h3 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
                <span>⚡</span> Avhoppere i denne saken
              </h3>
              <ul className="space-y-1">
                {allRebels.map((rebel, index) => (
                  <li key={index} className="text-amber-900">
                    <strong>{rebel.navn}</strong> ({rebel.parti}) – stemte mot eget partis flertall
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Share Section */}
        <section className="bg-[#1A2B4C] rounded-xl p-6 md:p-8 text-white">
          <h2 className="font-bold text-xl mb-4">Del denne saken</h2>
          <p className="text-white/70 mb-4">
            Spre kunnskap om hvordan Stortinget faktisk stemmer.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              Del på X
            </button>
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              Del på Facebook
            </button>
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
              Kopier lenke
            </button>
          </div>
        </section>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <a
            href="/"
            className="text-[#1A2B4C] hover:text-[#2D8F5C] font-semibold transition"
          >
            ← Tilbake til alle avstemninger
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1A2B4C] text-white/60 py-8 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white">MAKTSPILL</span>
              <span className="text-sm">.no</span>
            </div>
            <p className="text-sm">
              Data fra Stortingets åpne API. AI-forslag er utgangspunkt for debatt, ikke fasit.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
