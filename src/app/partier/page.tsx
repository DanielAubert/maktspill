'use client';

import Header from '@/components/Header';
import Link from 'next/link';
import representantData from '@/data/cache/representatives.json';

interface PartyInfo {
  id: string;
  name: string;
  shortName: string;
  color: string;
  logoUrl: string;
  ideology: string[];
  leader: string;
}

// Political spectrum order (left to right)
const PARTIES: PartyInfo[] = [
  {
    id: 'R',
    name: 'Rødt',
    shortName: 'R',
    color: '#DA0000',
    logoUrl: '/logos/rodt.svg',
    ideology: ['Sosialisme', 'Antikapitalisme'],
    leader: 'Marie Sneve Martinussen',
  },
  {
    id: 'SV',
    name: 'Sosialistisk Venstreparti',
    shortName: 'SV',
    color: '#EB4036',
    logoUrl: '/logos/sv.svg',
    ideology: ['Demokratisk sosialisme', 'Miljøbevegelse'],
    leader: 'Kirsti Bergstø',
  },
  {
    id: 'MDG',
    name: 'Miljøpartiet De Grønne',
    shortName: 'MDG',
    color: '#429544',
    logoUrl: '/logos/mdg.svg',
    ideology: ['Grønn politikk', 'Miljøbevegelse'],
    leader: 'Arild Hermstad',
  },
  {
    id: 'A',
    name: 'Arbeiderpartiet',
    shortName: 'Ap',
    color: '#EF3340',
    logoUrl: '/logos/ap.svg',
    ideology: ['Sosialdemokrati', 'Sentrum-venstre'],
    leader: 'Jonas Gahr Støre',
  },
  {
    id: 'Sp',
    name: 'Senterpartiet',
    shortName: 'Sp',
    color: '#00843D',
    logoUrl: '/logos/sp.svg',
    ideology: ['Agrarianisme', 'Sentrum'],
    leader: 'Trygve Slagsvold Vedum',
  },
  {
    id: 'KrF',
    name: 'Kristelig Folkeparti',
    shortName: 'KrF',
    color: '#FFBE00',
    logoUrl: '/logos/krf.svg',
    ideology: ['Kristendemokrati', 'Sentrum'],
    leader: 'Dag Inge Ulstein',
  },
  {
    id: 'V',
    name: 'Venstre',
    shortName: 'V',
    color: '#00807B',
    logoUrl: '/logos/venstre.svg',
    ideology: ['Sosialliberalisme', 'Sentrum'],
    leader: 'Guri Melby',
  },
  {
    id: 'H',
    name: 'Høyre',
    shortName: 'H',
    color: '#0065F0',
    logoUrl: '/logos/hoyre.svg',
    ideology: ['Konservatisme', 'Sentrum-høyre'],
    leader: 'Erna Solberg',
  },
  {
    id: 'FrP',
    name: 'Fremskrittspartiet',
    shortName: 'FrP',
    color: '#024F96',
    logoUrl: '/logos/frp.svg',
    ideology: ['Høyrepopulisme', 'Liberalisme'],
    leader: 'Sylvi Listhaug',
  },
];

export default function PartierPage() {
  // Get representative counts per party
  const repCounts = representantData.representatives.reduce((acc, rep) => {
    acc[rep.party] = (acc[rep.party] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section - NRK style */}
      <div className="bg-[#1A1A1A] text-white">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Norske partier
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl">
            Oversikt over alle 9 partiene på Stortinget, sortert fra venstre til høyre på den politiske aksen.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Party Grid */}
        <div className="grid gap-4">
          {PARTIES.map((party) => (
            <Link
              key={party.id}
              href={`/partier/${party.id}`}
              className="group"
            >
              <article className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition flex">
                {/* Color bar */}
                <div
                  className="w-1.5 flex-shrink-0"
                  style={{ backgroundColor: party.color }}
                />

                {/* Content */}
                <div className="flex items-center gap-4 md:gap-5 p-4 flex-1">
                  {/* Logo */}
                  <div className="flex-shrink-0">
                    <img
                      src={party.logoUrl}
                      alt={`${party.name} logo`}
                      className="w-14 h-14 md:w-16 md:h-16 object-contain"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-lg md:text-xl font-bold text-[#1A1A1A] group-hover:text-[#0066CC] transition truncate">
                        {party.name}
                      </h2>
                      <span className="text-gray-400 text-sm hidden sm:inline">({party.shortName})</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {party.ideology.map((tag, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-full border"
                          style={{
                            borderColor: party.color,
                            color: party.color,
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                      <span>Leder: {party.leader}</span>
                      <span className="hidden sm:inline">•</span>
                      <span className="font-medium">{repCounts[party.id] || 0} representanter</span>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex-shrink-0 text-gray-300 group-hover:text-[#0066CC] transition">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* Political spectrum legend */}
        <div className="mt-8 bg-gray-50 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-red-600 font-bold">←</span>
              <span>Venstresiden</span>
            </div>
            <span className="text-gray-400 text-xs uppercase tracking-wide">Politisk spektrum</span>
            <div className="flex items-center gap-2">
              <span>Høyresiden</span>
              <span className="text-blue-600 font-bold">→</span>
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#0066CC] hover:underline font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Tilbake til forsiden
          </Link>
        </div>
      </main>

      {/* Footer - NRK style */}
      <footer className="bg-[#1A1A1A] text-white mt-12">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-1">
              <span className="font-bold">MAKTSPILL</span>
              <span className="text-sm text-gray-400">.no</span>
            </div>
            <p className="text-sm text-gray-400">
              Data fra Stortingets åpne API og partienes offisielle nettsider.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
