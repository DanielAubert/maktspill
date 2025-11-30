'use client';

import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Link from 'next/link';
import upcomingData from '@/data/cache/upcoming.json';

interface UpcomingVote {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  category: string;
  expectedDate: string;
  committee: string;
  imageUrl: string;
  isUpcoming: boolean;
  sakInfo: {
    id: string;
    title: string;
    shortTitle: string;
    type: string;
    reference: string;
    status: string;
    committee: string;
    topics: string[];
    stortingetUrl: string;
    documentUrl: string;
  };
  article?: {
    articleTitle: string;
    summary: string;
  };
}

// Category colors
const CATEGORY_COLORS: Record<string, string> = {
  'ARBEID': '#0066CC',
  'HELSE': '#C23B3B',
  'UTDANNING': '#2D8F5C',
  'MILJØ': '#00843D',
  'ØKONOMI': '#1A2B4C',
  'FORSVAR': '#4A5568',
  'JUSTIS': '#6B46C1',
  'TRANSPORT': '#DD6B20',
  'KOMMUNAL': '#38A169',
  'UTENRIKS': '#3182CE',
  'KULTUR': '#D53F8C',
  'NÆRING': '#2B6CB0',
  'FAMILIE': '#ED64A6',
  'ENERGI': '#F6AD55',
};

function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] || '#718096';
}

function UpcomingCard({ vote }: { vote: UpcomingVote }) {
  const categoryColor = getCategoryColor(vote.category);
  const hasArticle = vote.article && vote.article.articleTitle;

  return (
    <Link href={`/kommende/${vote.sakId}`} className="group block">
      <article className="bg-white rounded-xl border border-[#E8E6E2] overflow-hidden hover:shadow-lg transition">
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="relative w-full md:w-48 h-40 md:h-auto flex-shrink-0">
            <img
              src={vote.imageUrl}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-3 left-3 bg-amber-500 text-white px-2 py-1 rounded text-xs font-bold">
              Kommende
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-5">
            {/* Category and committee badges */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded text-white"
                style={{ backgroundColor: categoryColor }}
              >
                {vote.category}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                {vote.committee}
              </span>
              {vote.expectedDate && (
                <span className="text-xs text-gray-500">
                  Forventet: {vote.expectedDate}
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className="font-display text-lg font-bold text-[#1A2B4C] group-hover:text-[#2D8F5C] transition line-clamp-2 mb-2">
              {hasArticle ? vote.article!.articleTitle : vote.shortTitle}
            </h3>

            {/* Summary */}
            {hasArticle && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                {vote.article!.summary}
              </p>
            )}

            {/* Topics */}
            {vote.sakInfo.topics && vote.sakInfo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {vote.sakInfo.topics.slice(0, 3).map((topic, i) => (
                  <span key={i} className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded">
                    {topic}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center px-4 text-gray-300 group-hover:text-[#2D8F5C] transition">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </article>
    </Link>
  );
}

export default function KommendePage() {
  const [categoryFilter, setCategoryFilter] = useState<string>('alle');
  const [committeeFilter, setCommitteeFilter] = useState<string>('alle');
  const [searchQuery, setSearchQuery] = useState('');

  const votes = upcomingData.votes as UpcomingVote[];
  const lastUpdated = new Date(upcomingData.lastUpdated).toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Get unique categories and committees for filters
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(votes.map(v => v.category).filter(Boolean))];
    return uniqueCategories.sort();
  }, [votes]);

  const committees = useMemo(() => {
    const uniqueCommittees = [...new Set(votes.map(v => v.committee).filter(Boolean))];
    return uniqueCommittees.sort();
  }, [votes]);

  // Filter votes
  const filteredVotes = useMemo(() => {
    return votes.filter(vote => {
      // Category filter
      if (categoryFilter !== 'alle' && vote.category !== categoryFilter) return false;

      // Committee filter
      if (committeeFilter !== 'alle' && vote.committee !== committeeFilter) return false;

      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const articleTitle = vote.article?.articleTitle?.toLowerCase() || '';
        const summary = vote.article?.summary?.toLowerCase() || '';
        return (
          vote.title.toLowerCase().includes(query) ||
          vote.shortTitle.toLowerCase().includes(query) ||
          vote.committee.toLowerCase().includes(query) ||
          articleTitle.includes(query) ||
          summary.includes(query)
        );
      }

      return true;
    });
  }, [votes, categoryFilter, committeeFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Section */}
      <div className="bg-[#1A2B4C] text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-amber-500 text-amber-900 text-sm font-bold px-3 py-1 rounded-full">
              {votes.length} saker
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Kommende avstemninger
          </h1>
          <p className="text-xl text-white/80 max-w-2xl">
            Saker som er til behandling på Stortinget og forventes å komme til votering.
            Følg med på hva som kommer til å bli debattert og stemt over.
          </p>
        </div>
      </div>

      {/* Info Box */}
      <div className="max-w-5xl mx-auto px-4 -mt-6">
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
          <h2 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Fremtidsorientert
          </h2>
          <p className="text-amber-800 text-sm">
            Disse sakene er under behandling i Stortingets komiteer og vil komme til votering i plenum.
            AI-genererte analyser gir deg innsikt i hva sakene handler om og hva de ulike partiene
            forventes å mene. Endelig votering kan avvike fra prediksjoner.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl border border-[#E8E6E2] p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Søk i kommende saker..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D8F5C] focus:border-transparent"
                />
              </div>
            </div>

            {/* Category filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D8F5C]"
            >
              <option value="alle">Alle kategorier</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            {/* Committee filter */}
            <select
              value={committeeFilter}
              onChange={(e) => setCommitteeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D8F5C] max-w-[200px]"
            >
              <option value="alle">Alle komiteer</option>
              {committees.map(committee => (
                <option key={committee} value={committee}>{committee}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">
            Viser {filteredVotes.length} av {votes.length} kommende saker
          </p>
          <p className="text-xs text-gray-400">
            Sist oppdatert: {lastUpdated}
          </p>
        </div>

        {/* Votes list */}
        <div className="space-y-4">
          {filteredVotes.length > 0 ? (
            filteredVotes.map(vote => (
              <UpcomingCard key={vote.id} vote={vote} />
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-[#E8E6E2]">
              <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-500">Ingen saker funnet med valgte filtre</p>
              <button
                onClick={() => {
                  setCategoryFilter('alle');
                  setCommitteeFilter('alle');
                  setSearchQuery('');
                }}
                className="mt-4 text-[#2D8F5C] hover:underline text-sm"
              >
                Nullstill filtre
              </button>
            </div>
          )}
        </div>

        {/* Back Link */}
        <div className="text-center mt-8">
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
              Data fra Stortingets åpne API. AI-analyser er utgangspunkt for debatt, ikke fasit.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
