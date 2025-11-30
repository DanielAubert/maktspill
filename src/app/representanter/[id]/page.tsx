'use client';

import { notFound, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Link from 'next/link';
import representantData from '@/data/cache/representatives.json';
import votesData from '@/data/cache/votes.json';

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

interface Vote {
  id: string;
  title: string;
  category: string;
  date: string;
  passed: boolean;
  partyResults: Array<{
    party: string;
    shortName: string;
    rebels: string[];
  }>;
}

export default function RepresentantPage() {
  const params = useParams();
  const id = params.id as string;

  // Find the representative
  const rep = (representantData.representatives as Representative[]).find(r => r.id === id);

  if (!rep) {
    notFound();
  }

  // Find votes where this representative was a rebel
  const votes = votesData.votes as Vote[];
  const rebelVotes = votes.filter(vote => {
    const partyResult = vote.partyResults?.find(pr => pr.shortName === rep.party);
    return partyResult?.rebels?.includes(rep.fullName);
  });

  // Find other representatives from the same party
  const partyColleagues = (representantData.representatives as Representative[])
    .filter(r => r.party === rep.party && r.id !== rep.id)
    .slice(0, 6);

  // Calculate birth date formatted
  const birthDateFormatted = new Date(rep.birthDate).toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Section */}
      <div className="bg-[#1A2B4C] text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* Photo */}
            <div className="relative flex-shrink-0">
              <img
                src={rep.imageUrl}
                alt={rep.fullName}
                className="w-48 h-48 md:w-56 md:h-56 object-cover object-top rounded-xl shadow-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(rep.fullName)}&size=224&background=${rep.partyColor.replace('#', '')}&color=fff`;
                }}
              />
              <div
                className="absolute -bottom-3 -right-3 text-white text-lg font-bold px-4 py-2 rounded-lg shadow-lg"
                style={{ backgroundColor: rep.partyColor }}
              >
                {rep.party}
              </div>
            </div>

            {/* Info */}
            <div className="text-center md:text-left">
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-2">
                {rep.fullName}
              </h1>
              <p className="text-xl text-white/80 mb-4">{rep.partyName}</p>

              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <span className="bg-white/10 px-4 py-2 rounded-lg text-sm">
                  {rep.county}
                </span>
                <span className="bg-white/10 px-4 py-2 rounded-lg text-sm">
                  {rep.age} år
                </span>
                <span className="bg-white/10 px-4 py-2 rounded-lg text-sm capitalize">
                  {rep.gender}
                </span>
                {rep.isSubstitute && (
                  <span className="bg-amber-500 px-4 py-2 rounded-lg text-sm font-semibold">
                    Vararepresentant
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 border border-[#E8E6E2] text-center">
            <div className="text-3xl font-bold text-[#1A2B4C]">{rebelVotes.length}</div>
            <div className="text-sm text-gray-600">Ganger avhopper</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E8E6E2] text-center">
            <div className="text-3xl font-bold" style={{ color: rep.partyColor }}>{rep.party}</div>
            <div className="text-sm text-gray-600">Parti</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E8E6E2] text-center">
            <div className="text-3xl font-bold text-[#1A2B4C]">{rep.county.split(' ')[0]}</div>
            <div className="text-sm text-gray-600">Valgdistrikt</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E8E6E2] text-center">
            <div className="text-3xl font-bold text-[#1A2B4C]">{birthDateFormatted.split(' ')[2]}</div>
            <div className="text-sm text-gray-600">Født</div>
          </div>
        </div>

        {/* Biography Summary */}
        {rep.bio && (
          <section className="bg-gradient-to-br from-[#1A2B4C] to-[#2D3E5F] rounded-xl p-6 md:p-8 text-white mb-8">
            <h2 className="font-bold text-xl mb-4">Om {rep.firstName}</h2>
            <p className="text-white/90 text-lg leading-relaxed mb-6">
              {rep.bio.summary}
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Education */}
              {rep.bio.education.length > 0 && (
                <div>
                  <h3 className="font-semibold text-white/60 text-sm uppercase tracking-wider mb-2">Utdanning</h3>
                  <ul className="space-y-1">
                    {rep.bio.education.map((edu, i) => (
                      <li key={i} className="text-white/80 text-sm">{edu}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Committees */}
              {rep.bio.committees.length > 0 && (
                <div>
                  <h3 className="font-semibold text-white/60 text-sm uppercase tracking-wider mb-2">Komiteer</h3>
                  <ul className="space-y-1">
                    {rep.bio.committees.slice(0, 4).map((com, i) => (
                      <li key={i} className="text-white/80 text-sm">{com}</li>
                    ))}
                    {rep.bio.committees.length > 4 && (
                      <li className="text-white/50 text-sm">+ {rep.bio.committees.length - 4} flere</li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Previous political roles */}
            {rep.bio.previousRoles.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/20">
                <h3 className="font-semibold text-white/60 text-sm uppercase tracking-wider mb-2">Politisk bakgrunn</h3>
                <div className="flex flex-wrap gap-2">
                  {rep.bio.previousRoles.map((role, i) => (
                    <span key={i} className="bg-white/10 px-3 py-1 rounded-full text-sm text-white/80">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-white/40 text-xs mt-6">
              Informasjon hentet fra Stortingets offisielle biografi-database
            </p>
          </section>
        )}

        {/* Rebel Votes */}
        {rebelVotes.length > 0 && (
          <section className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">⚡</span>
              <h2 className="font-bold text-xl text-amber-900">
                Avhopper-stemmer ({rebelVotes.length})
              </h2>
            </div>
            <p className="text-amber-800 mb-4">
              {rep.firstName} har stemt mot sitt eget partis flertall i følgende saker:
            </p>
            <div className="space-y-3">
              {rebelVotes.map((vote) => (
                <Link
                  key={vote.id}
                  href={`/sak/${vote.id}`}
                  className="block bg-white p-4 rounded-lg hover:shadow-md transition border border-amber-200"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                      {vote.category}
                    </span>
                    <span className="text-xs text-gray-500">{vote.date}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${vote.passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {vote.passed ? 'Vedtatt' : 'Forkastet'}
                    </span>
                  </div>
                  <h3 className="font-medium text-[#1A2B4C] hover:text-amber-700 transition">
                    {vote.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* About */}
        <section className="bg-white rounded-xl p-6 border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Om {rep.firstName}</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Personlig informasjon</h3>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Fullt navn</dt>
                  <dd className="font-medium">{rep.fullName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Født</dt>
                  <dd className="font-medium">{birthDateFormatted}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Alder</dt>
                  <dd className="font-medium">{rep.age} år</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Kjønn</dt>
                  <dd className="font-medium capitalize">{rep.gender}</dd>
                </div>
              </dl>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Politisk informasjon</h3>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Parti</dt>
                  <dd className="font-medium">{rep.partyName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Valgdistrikt</dt>
                  <dd className="font-medium">{rep.county}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Status</dt>
                  <dd className="font-medium">{rep.isSubstitute ? 'Vararepresentant' : 'Fast representant'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Party Colleagues */}
        {partyColleagues.length > 0 && (
          <section className="mb-8">
            <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">
              Andre fra {rep.partyName}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {partyColleagues.map((colleague) => (
                <Link
                  key={colleague.id}
                  href={`/representanter/${colleague.id}`}
                  className="group"
                >
                  <div className="bg-white rounded-lg overflow-hidden border border-[#E8E6E2] hover:shadow-md transition">
                    <img
                      src={colleague.imageUrl}
                      alt={colleague.fullName}
                      className="w-full h-24 object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(colleague.fullName)}&size=100&background=${colleague.partyColor.replace('#', '')}&color=fff`;
                      }}
                    />
                    <div className="p-2">
                      <p className="text-sm font-medium text-[#1A2B4C] group-hover:text-[#2D8F5C] transition truncate">
                        {colleague.fullName}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-4 text-center">
              <Link
                href={`/representanter#${rep.party}`}
                className="text-[#1A2B4C] hover:text-[#2D8F5C] font-medium transition"
              >
                Se alle {rep.partyName}-representanter →
              </Link>
            </div>
          </section>
        )}

        {/* External Links */}
        <section className="bg-white rounded-xl p-6 border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Eksterne lenker</h2>
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://www.stortinget.no/no/Representanter-og-komiteer/Representantene/Representant/?perid=${rep.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#1A2B4C] text-white px-4 py-2 rounded-lg hover:bg-[#2D3E5F] transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Stortinget.no
            </a>
          </div>
        </section>

        {/* Back Link */}
        <div className="text-center">
          <Link
            href="/representanter"
            className="text-[#1A2B4C] hover:text-[#2D8F5C] font-semibold transition"
          >
            ← Tilbake til alle representanter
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
              Data fra Stortingets åpne API. Bilder brukes med tillatelse fra Stortinget.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
