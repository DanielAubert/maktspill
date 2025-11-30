import Header from '@/components/Header';
import Link from 'next/link';

export default function OmOssPage() {
  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Section */}
      <div className="bg-[#1A2B4C] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Om Maktspill
          </h1>
          <p className="text-2xl text-white/80 font-light">
            Forstå makten bak politikken
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Intro */}
        <section className="mb-12">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-[#E8E6E2]">
            <h2 className="text-2xl font-bold text-[#1A2B4C] mb-4">Kjerneverdi</h2>
            <p className="text-lg text-gray-700 leading-relaxed">
              <strong>Maktspill.no gjør norsk politikk tilgjengelig og forståelig</strong> ved å
              forvandle kompleks stortingsdata til engasjerende, lesbart innhold. Vi tror at demokrati
              fungerer best når borgere forstår hva deres folkevalgte faktisk stemmer for og mot.
            </p>
          </div>
        </section>

        {/* Hva gjør oss unike */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-[#1A2B4C] mb-6">Hva gjør Maktspill unikt?</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E8E6E2]">
              <div className="w-12 h-12 bg-[#2D8F5C] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#1A2B4C] mb-2">Politisk innflytelsesrangering</h3>
              <p className="text-gray-600">
                Representanter sorteres etter faktisk makt og innflytelse, ikke alfabetisk.
                Vi synliggjør hvem som faktisk former politikken: partiledere, statsråder og komitéledere.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E8E6E2]">
              <div className="w-12 h-12 bg-[#0066CC] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#1A2B4C] mb-2">AI-genererte nyhetsartikler</h3>
              <p className="text-gray-600">
                Automatisk genererte artikler om stortingsvoteringar og høringer.
                Vi oversetter tørre protokoller til journalistisk innhold som oppdateres kontinuerlig.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E8E6E2]">
              <div className="w-12 h-12 bg-[#C23B3B] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#1A2B4C] mb-2">Partivisualisering</h3>
              <p className="text-gray-600">
                Tydelig visuell identitet med partilogoer og farger.
                Filtrer representanter etter parti og se stemmegivning fordelt på parti.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E8E6E2]">
              <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#1A2B4C] mb-2">Fremtidsorientert</h3>
              <p className="text-gray-600">
                Kommende voteringar og høringer presentert før de skjer.
                Følg med på hva som kommer til å bli debattert og stemt over.
              </p>
            </div>
          </div>
        </section>

        {/* Målgruppe */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-[#1A2B4C] mb-6">Hvem er Maktspill for?</h2>
          <div className="bg-white rounded-xl p-8 shadow-sm border border-[#E8E6E2]">
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-[#2D8F5C] rounded-full mt-2 flex-shrink-0"></span>
                <span className="text-gray-700"><strong>Politisk interesserte borgere</strong> som vil forstå hva som skjer på Stortinget</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-[#0066CC] rounded-full mt-2 flex-shrink-0"></span>
                <span className="text-gray-700"><strong>Journalister</strong> som trenger rask oversikt over avstemninger og høringer</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-[#C23B3B] rounded-full mt-2 flex-shrink-0"></span>
                <span className="text-gray-700"><strong>Studenter og forskere</strong> som studerer norsk politikk</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                <span className="text-gray-700"><strong>Alle</strong> som vil forstå hvem som styrer Norge og hvordan beslutninger tas</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Teknisk fundament */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-[#1A2B4C] mb-6">Teknisk fundament</h2>
          <div className="bg-white rounded-xl p-8 shadow-sm border border-[#E8E6E2]">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-[#1A2B4C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                  </svg>
                </div>
                <h4 className="font-bold text-[#1A2B4C] mb-1">Stortingets API</h4>
                <p className="text-sm text-gray-600">Offisielle data direkte fra Stortinget</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-[#1A2B4C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h4 className="font-bold text-[#1A2B4C] mb-1">AI-teknologi</h4>
                <p className="text-sm text-gray-600">Claude AI for innholdsgenerering</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-[#1A2B4C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h4 className="font-bold text-[#1A2B4C] mb-1">Moderne design</h4>
                <p className="text-sm text-gray-600">Responsivt NRK-inspirert design</p>
              </div>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="mb-12">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
            <h3 className="font-bold text-amber-800 mb-2">Viktig informasjon</h3>
            <p className="text-amber-700 text-sm">
              AI-genererte analyser og artikler er ment som utgangspunkt for debatt og forståelse,
              ikke som endelig fasit. Vi anbefaler alltid å sjekke originalkildene på stortinget.no
              for fullstendig og offisiell informasjon.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center">
          <h2 className="text-2xl font-bold text-[#1A2B4C] mb-4">Utforsk Maktspill</h2>
          <p className="text-gray-600 mb-6">Start med å se de siste avstemningene eller utforsk representantene</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/"
              className="px-6 py-3 bg-[#2D8F5C] text-white rounded-lg font-medium hover:bg-[#247a4d] transition"
            >
              Se avstemninger
            </Link>
            <Link
              href="/representanter"
              className="px-6 py-3 bg-[#0066CC] text-white rounded-lg font-medium hover:bg-[#0052a3] transition"
            >
              Utforsk representanter
            </Link>
            <Link
              href="/partier"
              className="px-6 py-3 bg-white text-[#1A2B4C] border border-[#E8E6E2] rounded-lg font-medium hover:bg-gray-50 transition"
            >
              Se partier
            </Link>
          </div>
        </section>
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
              Data fra Stortingets åpne API. AI-analyser er utgangspunkt for debatt, ikke fasit.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
