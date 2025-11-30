'use client';

import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Link from 'next/link';
import hearingsData from '@/data/cache/hearings.json';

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
}

type FilterStatus = 'alle' | 'åpen' | 'avsluttet';
type FilterType = 'alle' | 'skriftlig' | 'muntlig';

function formatDate(dateString: string): string {
  if (!dateString || dateString.startsWith('0001')) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDeadline(days: number): string {
  if (days < 0) return 'Utløpt';
  if (days === 0) return 'I dag';
  if (days === 1) return 'I morgen';
  if (days <= 7) return `${days} dager`;
  if (days <= 14) return `${Math.ceil(days / 7)} uke${days > 7 ? 'r' : ''}`;
  return `${Math.ceil(days / 7)} uker`;
}

function HearingCard({ hearing }: { hearing: Hearing }) {
  const isUrgent = hearing.daysUntilDeadline >= 0 && hearing.daysUntilDeadline <= 3;
  const isOpen = hearing.status === 'åpen' || hearing.status === 'pågår';

  return (
    <Link href={`/horinger/${hearing.id}`} className="group block">
      <article className="bg-white rounded-xl border border-[#E8E6E2] overflow-hidden hover:shadow-lg transition">
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="relative w-full md:w-48 h-40 md:h-auto flex-shrink-0">
            <img
              src={hearing.imageUrl}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {isOpen && (
              <div className={`absolute top-3 left-3 px-2 py-1 rounded text-xs font-bold text-white ${
                isUrgent ? 'bg-red-500 animate-pulse' : 'bg-amber-500'
              }`}>
                {isUrgent ? `${formatDeadline(hearing.daysUntilDeadline)}!` : 'Åpen'}
              </div>
            )}
            {hearing.isWritten && (
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded">
                Skriftlig
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 p-5">
            {/* Committee badge */}
            <div className="flex items-center gap-2 mb-2">
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded"
                style={{
                  backgroundColor: `${hearing.committeeColor}15`,
                  color: hearing.committeeColor,
                }}
              >
                {hearing.committee}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                hearing.status === 'avsluttet'
                  ? 'bg-gray-100 text-gray-500'
                  : 'bg-green-100 text-green-700'
              }`}>
                {hearing.status === 'avsluttet' ? 'Avsluttet' : 'Åpen for innspill'}
              </span>
            </div>

            {/* Title */}
            <h3 className="font-display text-lg font-bold text-[#1A2B4C] group-hover:text-[#2D8F5C] transition line-clamp-2 mb-2">
              {hearing.shortTitle}
            </h3>

            {/* Details */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              {hearing.deadline && !hearing.deadline.startsWith('0001') && (
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Frist: {formatDate(hearing.deadline)}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="truncate max-w-[200px]">{hearing.location}</span>
              </div>
            </div>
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

export default function HoringerPage() {
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('alle');
  const [typeFilter, setTypeFilter] = useState<FilterType>('alle');
  const [committeeFilter, setCommitteeFilter] = useState<string>('alle');
  const [searchQuery, setSearchQuery] = useState('');

  const hearings = hearingsData.hearings as Hearing[];
  const lastUpdated = new Date(hearingsData.lastUpdated).toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Get unique committees for filter
  const committees = useMemo(() => {
    const uniqueCommittees = [...new Set(hearings.map(h => h.committee))];
    return uniqueCommittees.sort();
  }, [hearings]);

  // Filter hearings
  const filteredHearings = useMemo(() => {
    return hearings.filter(hearing => {
      // Status filter
      if (statusFilter === 'åpen' && hearing.status === 'avsluttet') return false;
      if (statusFilter === 'avsluttet' && hearing.status !== 'avsluttet') return false;

      // Type filter
      if (typeFilter === 'skriftlig' && !hearing.isWritten) return false;
      if (typeFilter === 'muntlig' && hearing.isWritten) return false;

      // Committee filter
      if (committeeFilter !== 'alle' && hearing.committee !== committeeFilter) return false;

      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          hearing.title.toLowerCase().includes(query) ||
          hearing.shortTitle.toLowerCase().includes(query) ||
          hearing.committee.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [hearings, statusFilter, typeFilter, committeeFilter, searchQuery]);

  const openCount = hearings.filter(h => h.status !== 'avsluttet').length;

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Section */}
      <div className="bg-[#1A2B4C] text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-amber-500 text-amber-900 text-sm font-bold px-3 py-1 rounded-full">
              {openCount} åpne
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Høringer
          </h1>
          <p className="text-xl text-white/80 max-w-2xl">
            Stortingets komiteer inviterer til å gi innspill på saker som er til behandling.
            Her kan du se alle aktive og avsluttede høringer.
          </p>
        </div>
      </div>

      {/* Info Box */}
      <div className="max-w-5xl mx-auto px-4 -mt-6">
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
          <h2 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Hva er en høring?
          </h2>
          <p className="text-amber-800 text-sm">
            En høring er en demokratisk prosess der alle kan gi innspill til saker Stortinget behandler.
            Du kan sende skriftlige innspill eller melde deg på muntlige høringer der du presenterer
            ditt syn for komiteen. Fristene varierer, så følg med på sakene som interesserer deg.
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
                  placeholder="Søk i høringer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D8F5C] focus:border-transparent"
                />
              </div>
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D8F5C]"
            >
              <option value="alle">Alle statuser</option>
              <option value="åpen">Åpne høringer</option>
              <option value="avsluttet">Avsluttede</option>
            </select>

            {/* Type filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as FilterType)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D8F5C]"
            >
              <option value="alle">Alle typer</option>
              <option value="skriftlig">Skriftlige</option>
              <option value="muntlig">Muntlige</option>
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
            Viser {filteredHearings.length} av {hearings.length} høringer
          </p>
          <p className="text-xs text-gray-400">
            Sist oppdatert: {lastUpdated}
          </p>
        </div>

        {/* Hearings list */}
        <div className="space-y-4">
          {filteredHearings.length > 0 ? (
            filteredHearings.map(hearing => (
              <HearingCard key={hearing.id} hearing={hearing} />
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-[#E8E6E2]">
              <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-500">Ingen høringer funnet med valgte filtre</p>
              <button
                onClick={() => {
                  setStatusFilter('alle');
                  setTypeFilter('alle');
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
              Data fra Stortingets åpne API.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
