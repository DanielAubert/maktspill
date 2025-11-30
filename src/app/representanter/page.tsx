'use client';

import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Link from 'next/link';
import representantData from '@/data/cache/representatives.json';

interface Representative {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  party: string;
  partyName: string;
  partyColor: string;
  county: string;
  gender: 'mann' | 'kvinne';
  birthDate: string;
  age: number;
  imageUrl: string;
  isSubstitute: boolean;
  bio?: {
    birthPlace?: string;
    education: string[];
    committees: string[];
    yearsInParliament: number;
    currentRole?: string;
    previousRoles: string[];
    summary: string;
  };
}

interface Party {
  id: string;
  name: string;
  color: string;
  count: number;
}

// Political spectrum order (left to right)
const POLITICAL_ORDER: Record<string, number> = {
  'R': 1,    // Rødt - far left
  'SV': 2,   // Sosialistisk Venstreparti - left
  'MDG': 3,  // Miljøpartiet De Grønne - center-left/green
  'A': 4,    // Arbeiderpartiet - center-left
  'Sp': 5,   // Senterpartiet - center
  'KrF': 6,  // Kristelig Folkeparti - center
  'V': 7,    // Venstre - center (liberal)
  'H': 8,    // Høyre - center-right
  'FrP': 9,  // Fremskrittspartiet - right
};

// Party logo paths
const PARTY_LOGOS: Record<string, string> = {
  'R': '/logos/rodt.svg',
  'SV': '/logos/sv.svg',
  'MDG': '/logos/mdg.svg',
  'A': '/logos/ap.svg',
  'Sp': '/logos/sp.svg',
  'KrF': '/logos/krf.svg',
  'V': '/logos/venstre.svg',
  'H': '/logos/hoyre.svg',
  'FrP': '/logos/frp.svg',
};

// Known party leaders (current)
const PARTY_LEADERS: Record<string, string> = {
  'A': 'Jonas Gahr Støre',
  'H': 'Erna Solberg',
  'Sp': 'Trygve Slagsvold Vedum',
  'FrP': 'Sylvi Listhaug',
  'SV': 'Kirsti Bergstø',
  'R': 'Marie Sneve Martinussen',
  'V': 'Guri Melby',
  'MDG': 'Arild Hermstad',
  'KrF': 'Dag Inge Ulstein',
};

// Current government (Støre-regjeringen)
const CURRENT_GOVERNMENT: Record<string, number> = {
  'Jonas Gahr Støre': 600, // Statsminister
  'Trygve Slagsvold Vedum': 400, // Finansminister
  'Jan Christian Vestre': 350, // Næringsminister
  'Bjørnar Skjæran': 350, // Fiskeri- og havminister
  'Terje Aasland': 350, // Energiminister
  'Tonje Brenna': 350, // Kunnskapsminister
  'Cecilie Myrseth': 350, // Helse- og omsorgsminister
  'Lubna Boby Jaffery': 300, // Kultur- og likestillingsminister
  'Andreas Bjelland Eriksen': 300, // Klima- og miljøminister
  'Erling Sande': 300, // Landbruks- og matminister
  'Bjørn Arild Gram': 300, // Kommunal- og distriktsminister
  'Kjersti Toppe': 300, // Barne- og familieminister
};

// Calculate importance score for a representative
function calculateImportance(rep: Representative): number {
  let score = 0;
  const bio = rep.bio;
  const summary = bio?.summary?.toLowerCase() || '';

  // Current government members get bonus
  if (CURRENT_GOVERNMENT[rep.fullName]) {
    score += CURRENT_GOVERNMENT[rep.fullName];
  }

  // Party leader gets highest score
  if (PARTY_LEADERS[rep.party] === rep.fullName) {
    score += 1000;
  }

  // Current/former ministers get high score
  if (summary.includes('statsminister')) {
    score += 500;
  } else if (summary.includes('minister')) {
    score += 300;
  } else if (summary.includes('statsråd')) {
    score += 250;
  } else if (summary.includes('statssekretær')) {
    score += 100;
  }

  // Committee leadership
  const currentRole = bio?.currentRole?.toLowerCase() || '';
  if (currentRole.includes('leder')) {
    score += 150;
  } else if (currentRole.includes('nestleder')) {
    score += 75;
  }

  // Years in parliament (seniority)
  const years = bio?.yearsInParliament || 0;
  score += years * 5;

  // Party leadership roles in summary
  if (summary.includes('leder i') || summary.includes('partileder')) {
    score += 50;
  }

  // Substitute representatives are less prominent
  if (rep.isSubstitute) {
    score -= 50;
  }

  return score;
}

function RepresentativeCard({ rep, showPartyBadge = true }: { rep: Representative; showPartyBadge?: boolean }) {
  const isPartyLeader = PARTY_LEADERS[rep.party] === rep.fullName;
  const years = rep.bio?.yearsInParliament || 0;

  return (
    <Link href={`/representanter/${rep.id}`} className="group block">
      <article className="bg-white rounded-xl overflow-hidden shadow-sm border border-[#E8E6E2] hover:shadow-md transition">
        <div className="relative">
          <img
            src={rep.imageUrl}
            alt={rep.fullName}
            className="w-full h-48 object-cover object-top group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(rep.fullName)}&size=200&background=${rep.partyColor.replace('#', '')}&color=fff`;
            }}
          />
          {showPartyBadge && (
            <div
              className="absolute top-3 right-3 flex items-center gap-1 text-white text-xs font-bold px-2 py-1 rounded"
              style={{ backgroundColor: rep.partyColor }}
            >
              {PARTY_LOGOS[rep.party] && (
                <img
                  src={PARTY_LOGOS[rep.party]}
                  alt=""
                  className="w-3.5 h-3.5 object-contain brightness-0 invert"
                />
              )}
              {rep.party}
            </div>
          )}
          {isPartyLeader && (
            <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded">
              Partileder
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-bold text-[#1A2B4C] group-hover:text-[#2D8F5C] transition">
            {rep.fullName}
          </h3>
          <p className="text-sm text-gray-600">{rep.partyName}</p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs text-gray-400">{rep.county}</p>
            {years > 0 && (
              <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                {years} år
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}

export default function RepresentanterPage() {
  const [selectedParty, setSelectedParty] = useState<string | null>(null);

  const parties = (representantData.parties as Party[]).sort(
    (a, b) => (POLITICAL_ORDER[a.id] || 99) - (POLITICAL_ORDER[b.id] || 99)
  );
  const representatives = representantData.representatives as Representative[];
  const lastUpdated = new Date(representantData.lastUpdated).toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Sort representatives by importance
  const sortedByImportance = useMemo(() => {
    return [...representatives].sort((a, b) => {
      const scoreA = calculateImportance(a);
      const scoreB = calculateImportance(b);
      if (scoreB !== scoreA) return scoreB - scoreA;
      // Tie-breaker: alphabetically by last name
      return a.lastName.localeCompare(b.lastName, 'nb');
    });
  }, [representatives]);

  // Filter by selected party if any
  const displayedReps = useMemo(() => {
    if (!selectedParty) return sortedByImportance;
    return sortedByImportance.filter(r => r.party === selectedParty);
  }, [sortedByImportance, selectedParty]);

  const selectedPartyInfo = selectedParty
    ? parties.find(p => p.id === selectedParty)
    : null;

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Section */}
      <div className="bg-[#1A2B4C] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Stortingsrepresentanter
          </h1>
          <p className="text-white/70 text-lg max-w-2xl">
            {selectedParty
              ? `${selectedPartyInfo?.count} representanter fra ${selectedPartyInfo?.name}`
              : `Alle ${representantData.totalCount} folkevalgte representanter, sortert etter politisk innflytelse.`
            }
          </p>
          <p className="text-white/50 text-sm mt-2">
            Sist oppdatert: {lastUpdated}
          </p>
        </div>
      </div>

      {/* Party filter */}
      <div className="bg-white border-b border-[#E8E6E2] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <span className="text-sm text-gray-500 flex-shrink-0">Filtrer:</span>
            {parties.map((party) => (
              <button
                key={party.id}
                onClick={() => setSelectedParty(selectedParty === party.id ? null : party.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition flex-shrink-0 ${
                  selectedParty === party.id
                    ? 'ring-2 ring-offset-2'
                    : 'hover:opacity-80'
                }`}
                style={{
                  backgroundColor: party.color,
                  color: 'white',
                  ...(selectedParty === party.id ? { ringColor: party.color } : {})
                }}
              >
                {PARTY_LOGOS[party.id] && (
                  <img
                    src={PARTY_LOGOS[party.id]}
                    alt=""
                    className="w-4 h-4 object-contain brightness-0 invert"
                  />
                )}
                {party.id}
                <span className="text-white/70">({party.count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Selected party header */}
        {selectedPartyInfo && (
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-2 h-16 rounded"
              style={{ backgroundColor: selectedPartyInfo.color }}
            />
            {PARTY_LOGOS[selectedPartyInfo.id] && (
              <img
                src={PARTY_LOGOS[selectedPartyInfo.id]}
                alt={selectedPartyInfo.name}
                className="w-12 h-12 object-contain"
              />
            )}
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A2B4C]">
                {selectedPartyInfo.name}
              </h2>
              <p className="text-gray-600">{selectedPartyInfo.count} representanter</p>
            </div>
          </div>
        )}

        {/* Representatives Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {displayedReps.map((rep) => (
            <RepresentativeCard
              key={rep.id}
              rep={rep}
              showPartyBadge={!selectedParty}
            />
          ))}
        </div>

        {displayedReps.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Ingen representanter funnet.
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1A2B4C] text-white/60 py-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white">MAKTSPILL</span>
              <span className="text-sm">.no</span>
            </div>
            <p className="text-sm">
              Data fra Stortingets åpne API. Bilder brukes med tillatelse fra Stortinget.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
