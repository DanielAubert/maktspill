import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Link from 'next/link';
import hearingsData from '@/data/cache/hearings.json';

interface SakInfo {
  type: string;
  reference: string;
  topics: string[];
  proposers: Array<{ name: string; party: string; county: string }>;
  documentUrl?: string;
  stortingetUrl: string;
}

interface HearingArticle {
  articleTitle?: string;  // Kort, fengende overskrift
  summary: string;
  background: string;
  situationToday?: string;
  proposedChanges?: string;
  keyPoints?: string[];
  specificProposals?: Array<{
    title: string;
    description: string;
    estimatedCost?: string;
  }>;
  prosAndCons?: {
    pros: string[];
    cons: string[];
  };
  stakeholders: string[];
  aiAnalysis: {
    importance: string;
    whoAffected: string;
    politicalLandscape?: string;
    recommendation: string;
  };
  generatedAt: string;
}

interface Hearing {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  committee: string;
  committeeColor: string;
  status: 'åpen' | 'pågår' | 'avsluttet';
  startDate: string;
  deadline: string;
  applicationDeadline: string;
  isWritten: boolean;
  location: string;
  imageUrl: string;
  daysUntilDeadline: number;
  sakInfo?: SakInfo;
  article?: HearingArticle;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

function formatDate(dateString: string): string {
  if (!dateString || dateString.startsWith('0001')) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('nb-NO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(dateString: string): string {
  if (!dateString || dateString.startsWith('0001')) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default async function HearingPage({ params }: PageProps) {
  const { id } = await params;

  const hearing = (hearingsData.hearings as Hearing[]).find(h => h.id === id);

  if (!hearing) {
    notFound();
  }

  const isOpen = hearing.status !== 'avsluttet';
  const isUrgent = hearing.daysUntilDeadline >= 0 && hearing.daysUntilDeadline <= 3;

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Large Hero Image */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <img
          src={hearing.imageUrl}
          alt=""
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2B4C] via-[#1A2B4C]/50 to-transparent" />

        {/* Hearing badge */}
        <div className="absolute top-6 left-6 flex items-center gap-3">
          <span className="text-sm font-bold text-sky-900 bg-sky-400 px-4 py-2 rounded-full">
            ÅPEN HØRING
          </span>
          {isUrgent && (
            <span className="text-sm font-bold text-red-900 bg-red-400 px-4 py-2 rounded-full animate-pulse">
              FRIST SNART!
            </span>
          )}
        </div>

        {/* Category and date on image */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: hearing.committeeColor }}
              >
                {hearing.committee}
              </span>
              {hearing.sakInfo?.reference && (
                <span className="text-white/70 text-sm bg-white/20 px-3 py-1 rounded-full">
                  {hearing.sakInfo.reference}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight drop-shadow-lg">
              {hearing.article?.articleTitle || hearing.shortTitle}
            </h1>
            {hearing.article?.articleTitle && (
              <p className="text-white/80 text-lg md:text-xl max-w-2xl">
                {hearing.shortTitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">

        {/* Deadline banner */}
        {isOpen && (
          <div className={`flex items-center gap-3 p-5 rounded-xl mb-8 ${
            isUrgent ? 'bg-red-50 border-2 border-red-300' : 'bg-sky-50 border-2 border-sky-300'
          }`}>
            <svg className={`w-8 h-8 ${isUrgent ? 'text-red-500' : 'text-sky-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className={`font-semibold text-lg ${isUrgent ? 'text-red-700' : 'text-sky-700'}`}>
                {isUrgent ? 'Høringsfristen går snart ut!' : 'Åpen for innspill'}
              </p>
              <p className={`text-sm ${isUrgent ? 'text-red-600' : 'text-sky-600'}`}>
                Frist: {formatShortDate(hearing.deadline)}
                {hearing.daysUntilDeadline >= 0 && ` (${hearing.daysUntilDeadline} dager igjen)`}
              </p>
            </div>
            <a
              href={`https://www.stortinget.no/no/Hva-skjer-pa-Stortinget/Horing/?LedgerVoteId=${hearing.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-6 py-3 rounded-xl font-semibold text-white transition ${
                isUrgent ? 'bg-red-500 hover:bg-red-600' : 'bg-sky-500 hover:bg-sky-600'
              }`}
            >
              Send innspill
            </a>
          </div>
        )}

        {/* Lead/Ingress - only first 2 sentences */}
        {hearing.article && (
          <p className="text-xl md:text-2xl text-[#3D3D3D] leading-relaxed mb-10 font-medium">
            {hearing.article.summary.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')}
          </p>
        )}

        {/* Article Body */}
        {hearing.article && (
          <article className="prose prose-lg max-w-none mb-12">
            {/* Rest of summary as intro paragraph */}
            {hearing.article.summary.split(/(?<=[.!?])\s+/).length > 2 && (
              <p className="text-lg text-[#3D3D3D] leading-relaxed mb-10">
                {hearing.article.summary.split(/(?<=[.!?])\s+/).slice(2).join(' ')}
              </p>
            )}

            <section className="mb-10">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1A2B4C] mb-4">
                Bakgrunn
              </h2>
              <p className="text-lg text-[#3D3D3D] leading-relaxed">
                {hearing.article.background}
              </p>
            </section>

            {hearing.article.situationToday && (
              <section className="mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1A2B4C] mb-4">
                  Slik er situasjonen i dag
                </h2>
                <p className="text-lg text-[#3D3D3D] leading-relaxed">
                  {hearing.article.situationToday}
                </p>
              </section>
            )}

            {hearing.article.proposedChanges && (
              <section className="mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1A2B4C] mb-4">
                  Hva foreslås endret?
                </h2>
                <p className="text-lg text-[#3D3D3D] leading-relaxed">
                  {hearing.article.proposedChanges}
                </p>
              </section>
            )}
          </article>
        )}

        {/* Rest of article content */}
        {hearing.article && (
          <>

            {/* Specific Proposals - if available */}
            {hearing.article.specificProposals && hearing.article.specificProposals.length > 0 && (
              <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
                <h2 className="font-bold text-xl mb-6 text-[#1A2B4C]">De konkrete forslagene</h2>
                <div className="space-y-4">
                  {hearing.article.specificProposals.map((proposal, i) => (
                    <div key={i} className="border-l-4 border-sky-400 pl-4 py-2 bg-sky-50/50 rounded-r-lg">
                      <h3 className="font-semibold text-[#1A2B4C]">{proposal.title}</h3>
                      <p className="text-[#3D3D3D] mt-1">{proposal.description}</p>
                      {proposal.estimatedCost && (
                        <p className="text-sm text-sky-700 mt-2">
                          <strong>Kostnad:</strong> {proposal.estimatedCost}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Points - fallback if no specific proposals */}
            {!hearing.article.specificProposals && hearing.article.keyPoints && hearing.article.keyPoints.length > 0 && (
              <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
                <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Hovedpunkter</h2>
                <ul className="space-y-3">
                  {hearing.article.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-[#3D3D3D]">
                      <span className="text-sky-500 mt-1.5">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Pros and Cons - if available */}
            {hearing.article.prosAndCons && (
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* Pros */}
                <section className="bg-[#2D8F5C]/10 border border-[#2D8F5C]/30 rounded-xl p-6">
                  <h2 className="font-bold text-xl mb-4 text-[#2D8F5C] flex items-center gap-2">
                    <span className="text-2xl">+</span>
                    Argumenter for
                  </h2>
                  <ul className="space-y-3">
                    {hearing.article.prosAndCons.pros.map((pro, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-[#2D8F5C] font-bold">•</span>
                        <span className="text-[#3D3D3D]">{pro}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Cons */}
                <section className="bg-[#C23B3B]/10 border border-[#C23B3B]/30 rounded-xl p-6">
                  <h2 className="font-bold text-xl mb-4 text-[#C23B3B] flex items-center gap-2">
                    <span className="text-2xl">-</span>
                    Argumenter mot
                  </h2>
                  <ul className="space-y-3">
                    {hearing.article.prosAndCons.cons.map((con, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-[#C23B3B] font-bold">•</span>
                        <span className="text-[#3D3D3D]">{con}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {/* Stakeholders */}
            {hearing.article.stakeholders?.length > 0 && (
              <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
                <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Hvem berøres?</h2>
                <div className="flex flex-wrap gap-2">
                  {hearing.article.stakeholders.map((stakeholder, i) => (
                    <span key={i} className="px-4 py-2 bg-sky-50 border border-sky-200 rounded-full text-sky-700">
                      {stakeholder}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Proposers */}
        {hearing.sakInfo?.proposers && hearing.sakInfo.proposers.length > 0 && (
          <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-[#E8E6E2] mb-8">
            <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Forslagsstillere</h2>
            <div className="flex flex-wrap gap-3">
              {hearing.sakInfo.proposers.map((proposer, i) => (
                <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                  <div className="w-8 h-8 rounded-full bg-[#1A2B4C] flex items-center justify-center text-sm font-bold text-white">
                    {proposer.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-[#1A2B4C]">{proposer.name}</p>
                    <p className="text-xs text-gray-500">{proposer.party}{proposer.county ? `, ${proposer.county}` : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* AI Analysis */}
        {hearing.article && (
          <section className="bg-gradient-to-br from-[#1A2B4C] to-[#2D3E5F] rounded-xl p-6 md:p-8 text-white mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">AI</span>
              <h2 className="font-bold text-xl">Maktspill-analysen</h2>
            </div>

            <div className="space-y-4">
              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="font-semibold text-white/80 mb-1">Sakens viktighet</h3>
                <p className="text-white/90">{hearing.article.aiAnalysis.importance}</p>
              </div>

              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="font-semibold text-white/80 mb-1">Hvem påvirkes mest?</h3>
                <p className="text-white/90">{hearing.article.aiAnalysis.whoAffected}</p>
              </div>

              {hearing.article.aiAnalysis.politicalLandscape && (
                <div className="bg-white/10 rounded-lg p-4">
                  <h3 className="font-semibold text-white/80 mb-1">Politisk landskap</h3>
                  <p className="text-white/90">{hearing.article.aiAnalysis.politicalLandscape}</p>
                </div>
              )}

              <div className="bg-sky-500/30 rounded-lg p-4">
                <h3 className="font-semibold text-sky-200 mb-1">Bør du engasjere deg?</h3>
                <p className="text-white/90">{hearing.article.aiAnalysis.recommendation}</p>
              </div>
            </div>

            <p className="text-xs text-white/40 mt-4">
              AI-generert analyse basert på dokumenter fra Stortinget.
              {hearing.article.generatedAt && ` Generert: ${new Date(hearing.article.generatedAt).toLocaleDateString('nb-NO')}`}
            </p>
          </section>
        )}

        {/* Key Info Cards */}
        <div className="grid md:grid-cols-3 gap-4 mt-10">
          {/* Deadline */}
          <div className={`rounded-xl p-5 ${
            isOpen && isUrgent
              ? 'bg-red-50 border-2 border-red-200'
              : isOpen
              ? 'bg-amber-50 border-2 border-amber-200'
              : 'bg-gray-50 border border-gray-200'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <svg className={`w-5 h-5 ${isOpen && isUrgent ? 'text-red-500' : isOpen ? 'text-amber-600' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className={`text-sm font-semibold ${isOpen && isUrgent ? 'text-red-700' : isOpen ? 'text-amber-700' : 'text-gray-600'}`}>
                Frist for innspill
              </span>
            </div>
            <p className={`text-lg font-bold ${isOpen && isUrgent ? 'text-red-900' : isOpen ? 'text-amber-900' : 'text-gray-700'}`}>
              {formatShortDate(hearing.deadline) || 'Ikke oppgitt'}
            </p>
          </div>

          {/* Type */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-[#1A2B4C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {hearing.isWritten ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                )}
              </svg>
              <span className="text-sm font-semibold text-gray-600">Type høring</span>
            </div>
            <p className="text-lg font-bold text-[#1A2B4C]">
              {hearing.isWritten ? 'Skriftlig' : 'Muntlig'}
            </p>
          </div>

          {/* Location */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-[#1A2B4C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-semibold text-gray-600">Sted</span>
            </div>
            <p className="text-lg font-bold text-[#1A2B4C]">
              {hearing.isWritten ? 'Digitalt' : hearing.location || 'Stortinget'}
            </p>
          </div>
        </div>

        {/* Official Links */}
        <div className="mt-10 bg-[#1A2B4C] text-white rounded-xl p-6">
          <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            Les mer på Stortinget.no
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <a
              href={hearing.sakInfo?.stortingetUrl || `https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=${hearing.sakId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 rounded-lg p-4 transition"
            >
              <div>
                <p className="font-semibold">Saksdokumenter</p>
                <p className="text-sm text-white/60">Offisiell dokumentasjon</p>
              </div>
              <svg className="w-5 h-5 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>

            <a
              href={`https://www.stortinget.no/no/Hva-skjer-pa-Stortinget/Horing/?LedgerVoteId=${hearing.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 rounded-lg p-4 transition"
            >
              <div>
                <p className="font-semibold">Send høringsinnspill</p>
                <p className="text-sm text-white/60">Delta i høringen</p>
              </div>
              <svg className="w-5 h-5 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <Link
            href="/horinger"
            className="text-[#1A2B4C] hover:text-[#2D8F5C] font-semibold transition"
          >
            ← Tilbake til alle høringer
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1A2B4C] text-white/60 py-8 border-t border-white/10 mt-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white">MAKTSPILL</span>
              <span className="text-sm">.no</span>
            </div>
            <p className="text-sm">
              Data fra Stortingets åpne API. AI-analyser er generert automatisk.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
