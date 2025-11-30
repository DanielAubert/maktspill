import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import upcomingData from '@/data/cache/upcoming.json';
import Link from 'next/link';

interface UpcomingVote {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  category: string;
  expectedDate: string;
  committee: string;
  imageUrl: string;
  prediction?: {
    expectedOutcome: 'vedtatt' | 'forkastet' | 'usikkert';
    confidence: number;
    predictedFor: number;
    predictedAgainst: number;
    reasoning: string;
  };
  partyPositions?: Array<{
    party: string;
    shortName: string;
    color: string;
    position: 'for' | 'mot' | 'usikker';
    seats: number;
    reasoning: string;
  }>;
  article?: {
    articleTitle?: string;
    summary: string;
    background?: string;
    situationToday?: string;
    proposedChanges?: string;
    specificProposals?: Array<{
      title: string;
      description: string;
      estimatedCost: string;
    }>;
    forSide?: {
      title: string;
      arguments: string[];
      parties: string[];
    };
    againstSide?: {
      title: string;
      arguments: string[];
      parties: string[];
    };
    partyPositions?: Array<{
      party: string;
      shortName: string;
      color: string;
      position: 'for' | 'mot' | 'usikker';
      seats: number;
      reasoning: string;
    }>;
    prediction?: {
      expectedOutcome: 'vedtatt' | 'forkastet' | 'usikkert';
      confidence: number;
      predictedFor: number;
      predictedAgainst: number;
      reasoning: string;
    };
    aiAnalysis?: {
      recommendation: string;
      reasoning: string;
      alternativeApproach?: string;
    };
    sourceUrl?: string;
    generatedAt: string;
  };
  sakInfo?: {
    stortingetUrl: string;
  };
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function UpcomingVotePage({ params }: PageProps) {
  const { id } = await params;

  // Find the upcoming vote
  const vote = upcomingData.votes.find(v => v.id === id) as UpcomingVote | undefined;

  if (!vote) {
    notFound();
  }

  // Handle both old format (partyPositions/prediction on vote) and new format (in article)
  const partyPositions = vote.partyPositions || vote.article?.partyPositions || [];
  const prediction = vote.prediction || vote.article?.prediction;
  const articleTitle = vote.article?.articleTitle || vote.title;
  const sourceUrl = vote.article?.sourceUrl || vote.sakInfo?.stortingetUrl || `https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=${vote.sakId}`;

  const forParties = partyPositions.filter(p => p.position === 'for');
  const againstParties = partyPositions.filter(p => p.position === 'mot');
  const unsureParties = partyPositions.filter(p => p.position === 'usikker');

  const forPercent = prediction
    ? (prediction.predictedFor / (prediction.predictedFor + prediction.predictedAgainst)) * 100
    : 50;

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Large Hero Image */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <img
          src={vote.imageUrl}
          alt=""
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2B4C] via-[#1A2B4C]/50 to-transparent" />

        {/* Upcoming badge */}
        <div className="absolute top-6 left-6 flex items-center gap-3">
          <span className="text-sm font-bold text-amber-900 bg-amber-400 px-4 py-2 rounded-full animate-pulse">
            KOMMENDE AVSTEMNING
          </span>
        </div>

        {/* Category and date on image */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-block bg-white/90 text-[#1A2B4C] px-4 py-1.5 rounded-full text-sm font-semibold">
                {vote.category}
              </span>
              <span className="text-white/80 text-sm">
                Forventet: {vote.expectedDate}
              </span>
            </div>
            <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight drop-shadow-lg">
              {articleTitle}
            </h1>
            <p className="text-white/80 text-lg md:text-xl max-w-2xl">
              Behandles av <strong className="text-white">{vote.committee}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">

        {/* Lead/Ingress - only first 2 sentences */}
        {vote.article && (
          <p className="text-xl md:text-2xl text-[#3D3D3D] leading-relaxed mb-10 font-medium">
            {vote.article.summary.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')}
          </p>
        )}

        {/* Article Body */}
        {vote.article && (
          <article className="prose prose-lg max-w-none mb-12">
            {/* Rest of summary as intro paragraph */}
            {vote.article.summary.split(/(?<=[.!?])\s+/).length > 2 && (
              <p className="text-lg text-[#3D3D3D] leading-relaxed mb-10">
                {vote.article.summary.split(/(?<=[.!?])\s+/).slice(2).join(' ')}
              </p>
            )}

            {vote.article.background && (
              <section className="mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1A2B4C] mb-4">
                  Bakgrunn
                </h2>
                <p className="text-lg text-[#3D3D3D] leading-relaxed">
                  {vote.article.background}
                </p>
              </section>
            )}

            {vote.article.situationToday && (
              <section className="mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1A2B4C] mb-4">
                  Situasjonen i dag
                </h2>
                <p className="text-lg text-[#3D3D3D] leading-relaxed">
                  {vote.article.situationToday}
                </p>
              </section>
            )}

            {vote.article.proposedChanges && (
              <section className="mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1A2B4C] mb-4">
                  Hva foreslås endret?
                </h2>
                <p className="text-lg text-[#3D3D3D] leading-relaxed">
                  {vote.article.proposedChanges}
                </p>
              </section>
            )}
          </article>
        )}

        {/* Specific Proposals */}
        {vote.article?.specificProposals && vote.article.specificProposals.length > 0 && (
          <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
            <h2 className="font-bold text-xl mb-6 text-[#1A2B4C]">Konkrete forslag</h2>
            <div className="space-y-4">
              {vote.article.specificProposals.map((proposal, index) => (
                <div key={index} className="border-l-4 border-amber-400 pl-4 py-2">
                  <h3 className="font-semibold text-[#1A2B4C]">{proposal.title}</h3>
                  <p className="text-[#3D3D3D] mt-1">{proposal.description}</p>
                  {proposal.estimatedCost && (
                    <p className="text-sm text-amber-700 mt-2">
                      <strong>Kostnad:</strong> {proposal.estimatedCost}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Party Positions */}
        <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-6 text-[#1A2B4C]">Partienes forventede standpunkter</h2>

          {/* For parties */}
          {forParties.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-[#2D8F5C] mb-3 flex items-center gap-2">
                <span className="w-3 h-3 bg-[#2D8F5C] rounded-full"></span>
                Forventes å stemme FOR ({forParties.reduce((sum, p) => sum + p.seats, 0)} seter)
              </h3>
              <div className="grid gap-3">
                {forParties.map((party) => (
                  <div key={party.shortName} className="flex items-center gap-3 bg-[#2D8F5C]/5 p-3 rounded-lg">
                    <span
                      className="text-white font-bold px-2 py-1 rounded text-sm min-w-[40px] text-center"
                      style={{ backgroundColor: party.color }}
                    >
                      {party.shortName}
                    </span>
                    <div className="flex-1">
                      <span className="font-medium">{party.party}</span>
                      <span className="text-gray-500 text-sm ml-2">({party.seats} seter)</span>
                      <p className="text-sm text-gray-600">{party.reasoning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Against parties */}
          {againstParties.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-[#C23B3B] mb-3 flex items-center gap-2">
                <span className="w-3 h-3 bg-[#C23B3B] rounded-full"></span>
                Forventes å stemme MOT ({againstParties.reduce((sum, p) => sum + p.seats, 0)} seter)
              </h3>
              <div className="grid gap-3">
                {againstParties.map((party) => (
                  <div key={party.shortName} className="flex items-center gap-3 bg-[#C23B3B]/5 p-3 rounded-lg">
                    <span
                      className="text-white font-bold px-2 py-1 rounded text-sm min-w-[40px] text-center"
                      style={{ backgroundColor: party.color }}
                    >
                      {party.shortName}
                    </span>
                    <div className="flex-1">
                      <span className="font-medium">{party.party}</span>
                      <span className="text-gray-500 text-sm ml-2">({party.seats} seter)</span>
                      <p className="text-sm text-gray-600">{party.reasoning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unsure parties */}
          {unsureParties.length > 0 && (
            <div>
              <h3 className="font-semibold text-amber-600 mb-3 flex items-center gap-2">
                <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
                Usikkert ({unsureParties.reduce((sum, p) => sum + p.seats, 0)} seter)
              </h3>
              <div className="grid gap-3">
                {unsureParties.map((party) => (
                  <div key={party.shortName} className="flex items-center gap-3 bg-amber-50 p-3 rounded-lg">
                    <span
                      className="text-white font-bold px-2 py-1 rounded text-sm min-w-[40px] text-center"
                      style={{ backgroundColor: party.color }}
                    >
                      {party.shortName}
                    </span>
                    <div className="flex-1">
                      <span className="font-medium">{party.party}</span>
                      <span className="text-gray-500 text-sm ml-2">({party.seats} seter)</span>
                      <p className="text-sm text-gray-600">{party.reasoning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Arguments FOR and AGAINST */}
        {(vote.article?.forSide || vote.article?.againstSide) && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* FOR */}
            {vote.article?.forSide && (
              <section className="bg-[#2D8F5C]/10 border border-[#2D8F5C]/30 rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 text-[#2D8F5C] flex items-center gap-2">
                  <span className="text-2xl">+</span>
                  {vote.article.forSide.title}
                </h2>
                <ul className="space-y-3">
                  {vote.article.forSide.arguments.map((arg, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="text-[#2D8F5C] font-bold">•</span>
                      <span className="text-[#3D3D3D]">{arg}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-4 border-t border-[#2D8F5C]/20">
                  <span className="text-sm text-[#2D8F5C] font-medium">Støttes av: </span>
                  <span className="text-sm text-gray-600">{vote.article.forSide.parties.join(', ')}</span>
                </div>
              </section>
            )}

            {/* AGAINST */}
            {vote.article?.againstSide && (
              <section className="bg-[#C23B3B]/10 border border-[#C23B3B]/30 rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 text-[#C23B3B] flex items-center gap-2">
                  <span className="text-2xl">-</span>
                  {vote.article.againstSide.title}
                </h2>
                <ul className="space-y-3">
                  {vote.article.againstSide.arguments.map((arg, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="text-[#C23B3B] font-bold">•</span>
                      <span className="text-[#3D3D3D]">{arg}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-4 border-t border-[#C23B3B]/20">
                  <span className="text-sm text-[#C23B3B] font-medium">Støttes av: </span>
                  <span className="text-sm text-gray-600">{vote.article.againstSide.parties.join(', ')}</span>
                </div>
              </section>
            )}
          </div>
        )}

        {/* AI Analysis */}
        {vote.article?.aiAnalysis && (
          <section className="bg-gradient-to-br from-[#1A2B4C] to-[#2D3E5F] rounded-xl p-6 md:p-8 text-white mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">AI</span>
              <h2 className="font-bold text-xl">Maktspill-analysen</h2>
            </div>

            <div className="bg-white/10 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-semibold text-white/60">Vår vurdering:</span>
                <span className="bg-amber-400 text-amber-900 px-3 py-1 rounded-full font-bold text-sm">
                  {vote.article.aiAnalysis.recommendation}
                </span>
              </div>
              <p className="text-white/90 leading-relaxed">{vote.article.aiAnalysis.reasoning}</p>
            </div>

            {vote.article.aiAnalysis.alternativeApproach && (
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="font-semibold text-white/80 mb-2">Alternativ tilnærming</h3>
                <p className="text-white/70">{vote.article.aiAnalysis.alternativeApproach}</p>
              </div>
            )}

            <p className="text-xs text-white/40 mt-4">
              AI-generert analyse basert på partienes programerklæringer og tidligere stemmegivning.
              {vote.article.generatedAt && ` Generert: ${new Date(vote.article.generatedAt).toLocaleDateString('nb-NO')}`}
            </p>
          </section>
        )}

        {/* Prediction Summary - at the bottom */}
        {prediction && (
          <section className="bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-400 rounded-xl p-6 md:p-8 mb-8">
            <div className="flex items-start gap-4">
              <div className="text-5xl">
                {prediction.expectedOutcome === 'vedtatt' ? '✓' :
                 prediction.expectedOutcome === 'forkastet' ? '✗' : '?'}
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-2xl md:text-3xl mb-3 text-amber-900">
                  {prediction.expectedOutcome === 'vedtatt' ? 'Forventes vedtatt' :
                   prediction.expectedOutcome === 'forkastet' ? 'Forventes forkastet' : 'Usikkert utfall'}
                </h2>
                <p className="text-amber-800 mb-4 text-lg">{prediction.reasoning}</p>

                {/* Predicted vote bar */}
                <div className="bg-white/70 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold text-[#2D8F5C]">For: ~{prediction.predictedFor}</span>
                    <span className="text-lg font-bold text-[#C23B3B]">Mot: ~{prediction.predictedAgainst}</span>
                  </div>
                  <div className="h-6 rounded-full overflow-hidden flex bg-gray-200 shadow-inner">
                    <div className="bg-gradient-to-r from-[#2D8F5C] to-[#3DAA6D] transition-all duration-500" style={{ width: `${forPercent}%` }} />
                    <div className="bg-gradient-to-r from-[#C23B3B] to-[#D45454] transition-all duration-500" style={{ width: `${100 - forPercent}%` }} />
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-gray-500">0</span>
                    <span className="text-xs text-amber-700 font-medium">
                      Basert på partienes standpunkter og setetall (169 totalt)
                    </span>
                    <span className="text-xs text-gray-500">169</span>
                  </div>
                </div>

                {/* Confidence */}
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm text-amber-700">Prediksjonssikkerhet:</span>
                  <div className="flex-1 h-2 bg-white/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${prediction.confidence}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-amber-900">{prediction.confidence}%</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Source Link */}
        <section className="bg-white rounded-xl p-6 shadow-sm border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-lg mb-3 text-[#1A2B4C]">Kilde</h2>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2D8F5C] hover:underline flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Se saken på Stortinget.no
          </a>
        </section>

        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8">
          <p className="text-sm text-amber-800">
            <strong>Merk:</strong> Dette er en prediksjon basert på partienes kjente standpunkter og historiske stemmegivning.
            Faktisk utfall kan avvike fra prediksjonen.
          </p>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <Link
            href="/"
            className="text-[#1A2B4C] hover:text-[#2D8F5C] font-semibold transition"
          >
            ← Tilbake til forsiden
          </Link>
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
              Data fra Stortingets åpne API. AI-prediksjoner er utgangspunkt for debatt, ikke fasit.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
