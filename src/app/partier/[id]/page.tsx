'use client';

import { notFound, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Link from 'next/link';
import representantData from '@/data/cache/representatives.json';

interface PartyInfo {
  id: string;
  name: string;
  shortName: string;
  color: string;
  programUrl: string;
  founded: number;
  ideology: string[];
  leader: string;
  logoUrl: string;
  stortingetUrl: string;
  positions: {
    category: string;
    stance: string;
  }[];
  summary: string;
}

const PARTIES: Record<string, PartyInfo> = {
  'A': {
    id: 'A',
    name: 'Arbeiderpartiet',
    shortName: 'Ap',
    color: '#EF3340',
    programUrl: 'https://www.arbeiderpartiet.no/politikk/partiprogram/',
    founded: 1887,
    ideology: ['Sosialdemokrati', 'Sentrum-venstre'],
    leader: 'Jonas Gahr Støre',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/aplogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Arbeiderpartiet/',
    summary: 'Arbeiderpartiet er Norges største parti og har historisk vært den dominerende kraften i norsk politikk. Partiet bygger på sosialdemokratiske verdier og vektlegger fellesskap, rettferdig fordeling og en sterk velferdsstat. De ønsker et samfunn der alle har like muligheter uavhengig av bakgrunn.',
    positions: [
      { category: 'Økonomi', stance: 'For progressiv beskatning og omfordeling. Støtter en aktiv næringspolitikk og statlig eierskap i viktige sektorer.' },
      { category: 'Klima', stance: 'Vil kutte utslipp med 55% innen 2030. Støtter videre oljeutvinning i en overgangsfase, men vil satse på grønn industri.' },
      { category: 'Innvandring', stance: 'For en streng, men rettferdig innvandringspolitikk. Vektlegger integrering og kvalifisering til arbeidslivet.' },
      { category: 'Helse', stance: 'For å styrke den offentlige helsetjenesten. Vil redusere helsekøer og sikre likeverdig tilgang uavhengig av lommebok.' },
      { category: 'Utdanning', stance: 'For gratis utdanning og styrking av den offentlige skolen. Vil ha flere lærere og mindre klasser.' },
    ],
  },
  'H': {
    id: 'H',
    name: 'Høyre',
    shortName: 'H',
    color: '#0065F0',
    programUrl: 'https://hoyre.no/politikk/partiprogram/',
    founded: 1884,
    ideology: ['Konservatisme', 'Liberalkonservatisme', 'Sentrum-høyre'],
    leader: 'Erna Solberg',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/hlogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Hoyre/',
    summary: 'Høyre er et konservativt parti som vektlegger personlig frihet, privat eiendomsrett og en markedsøkonomi med sosiale sikkerhetsnett. Partiet ønsker en effektiv offentlig sektor og lavere skatter for å stimulere verdiskaping og privat initiativ.',
    positions: [
      { category: 'Økonomi', stance: 'For lavere skatter og avgifter. Ønsker å stimulere privat næringsliv og redusere offentlig byråkrati.' },
      { category: 'Klima', stance: 'Vil kutte utslipp gjennom teknologi og markedsmekanismer. Støtter videre oljevirksomhet med strenge miljøkrav.' },
      { category: 'Innvandring', stance: 'For en kontrollert og bærekraftig innvandring. Vektlegger integrering gjennom arbeid og norskopplæring.' },
      { category: 'Helse', stance: 'For fritt behandlingsvalg mellom offentlige og private tilbydere. Vil redusere ventetider.' },
      { category: 'Utdanning', stance: 'For mer kunnskap i skolen og flere karriereveier. Vil styrke yrkesfagene og gi mer frihet til skolene.' },
    ],
  },
  'Sp': {
    id: 'Sp',
    name: 'Senterpartiet',
    shortName: 'Sp',
    color: '#00843D',
    programUrl: 'https://www.senterpartiet.no/politikk/partiprogram',
    founded: 1920,
    ideology: ['Agrarianisme', 'Sentrum', 'Desentralisme'],
    leader: 'Trygve Slagsvold Vedum',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/splogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Senterpartiet/',
    summary: 'Senterpartiet er et sentrumsparti med røtter i bondebevegelsen. Partiet kjemper for levende distrikter, norsk matproduksjon og lokal selvråderett. De er skeptiske til sentralisering og maktoverføring til EU/EØS.',
    positions: [
      { category: 'Økonomi', stance: 'For å styrke distriktene gjennom målrettede tiltak. Skeptisk til stordriftsfordeler og sentralisering.' },
      { category: 'Klima', stance: 'Vil kutte utslipp, men verner om norsk matproduksjon og industri. Skeptisk til tiltak som rammer distriktene.' },
      { category: 'Innvandring', stance: 'For en moderat innvandringspolitikk med fokus på integrering i lokale samfunn.' },
      { category: 'EU/EØS', stance: 'Sterkt imot EU-medlemskap og vil reforhandle EØS-avtalen for mer norsk selvråderett.' },
      { category: 'Landbruk', stance: 'For å styrke norsk landbruk med økte overføringer og bedre importvern.' },
    ],
  },
  'FrP': {
    id: 'FrP',
    name: 'Fremskrittspartiet',
    shortName: 'FrP',
    color: '#024F96',
    programUrl: 'https://www.frp.no/var-politikk/partiprogram',
    founded: 1973,
    ideology: ['Høyrepopulisme', 'Liberalisme', 'Nasjonalkonservatisme'],
    leader: 'Sylvi Listhaug',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/frplogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Fremskrittspartiet/',
    summary: 'Fremskrittspartiet er et liberalistisk parti som kjemper for lavere skatter, mindre stat og mer personlig frihet. Partiet er opptatt av streng innvandringspolitikk, bedre eldreomsorg og at folk skal få bestemme mer over egen økonomi.',
    positions: [
      { category: 'Økonomi', stance: 'For betydelig lavere skatter og avgifter. Vil redusere offentlig sektor og byråkrati kraftig.' },
      { category: 'Klima', stance: 'Skeptisk til dyre klimatiltak. Vil fortsette norsk olje- og gassvirksomhet uten innskrenkninger.' },
      { category: 'Innvandring', stance: 'For en svært restriktiv innvandringspolitikk. Vil stramme inn asylordningen betydelig.' },
      { category: 'Samferdsel', stance: 'For mer veibygging og lavere bompenger. Imot rushtidsavgift og veiprising.' },
      { category: 'Eldreomsorg', stance: 'For fritt brukervalg i eldreomsorgen og en verdig eldreomsorg med høy kvalitet.' },
    ],
  },
  'SV': {
    id: 'SV',
    name: 'Sosialistisk Venstreparti',
    shortName: 'SV',
    color: '#EB4036',
    programUrl: 'https://www.sv.no/politikken/',
    founded: 1975,
    ideology: ['Demokratisk sosialisme', 'Venstresiden', 'Miljøbevegelse'],
    leader: 'Kirsti Bergstø',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/svlogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Sosialistisk-Venstreparti/',
    summary: 'Sosialistisk Venstreparti er et parti på venstresiden som kombinerer sosialisme med miljøpolitikk. Partiet kjemper for en rettferdig fordeling, et sterkt offentlig velferdstilbud, og er blant de mest ambisiøse på klimapolitikk.',
    positions: [
      { category: 'Økonomi', stance: 'For kraftig omfordeling gjennom skattesystemet. Vil øke skattene for de rikeste betydelig.' },
      { category: 'Klima', stance: 'Vil stanse ny oljeleting og fase ut oljeindustrien raskere. Svært ambisiøse klimamål.' },
      { category: 'Innvandring', stance: 'For en human flyktningpolitikk. Vil ta imot flere kvoteflyktninger og gi amnesti til lengeventende barn.' },
      { category: 'Velferd', stance: 'For å styrke og utvide velferdsordningene. Imot privatisering og konkurranseutsetting.' },
      { category: 'Arbeidsliv', stance: 'For å styrke arbeidstakerrettigheter og fagbevegelsen. Imot bemanningsbransjen.' },
    ],
  },
  'R': {
    id: 'R',
    name: 'Rødt',
    shortName: 'R',
    color: '#DA0000',
    programUrl: 'https://roedt.no/arbeidsprogram',
    founded: 2007,
    ideology: ['Sosialisme', 'Antikapitalisme', 'Venstresiden'],
    leader: 'Marie Sneve Martinussen',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/rodtlogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/rodt/',
    summary: 'Rødt er et sosialistisk parti som ønsker et brudd med kapitalismen. Partiet kjemper for arbeiderrettigheter, mot økonomisk ulikhet og for et samfunn der de viktigste ressursene er felleseie. De er også sterke motstandere av NATO.',
    positions: [
      { category: 'Økonomi', stance: 'For demokratisk kontroll over næringslivet. Vil nasjonalisere viktige sektorer og avskaffe milliardærer.' },
      { category: 'Klima', stance: 'Vil stanse all ny oljeleting umiddelbart. Krever rask utfasing av olje- og gassindustrien.' },
      { category: 'Arbeidsliv', stance: 'For sekstimersdag med full lønnskompensasjon. Sterke arbeidstakerrettigheter.' },
      { category: 'Forsvar/NATO', stance: 'Vil melde Norge ut av NATO. For en selvstendig norsk forsvarspolitikk.' },
      { category: 'Bolig', stance: 'For ikke-kommersiell boligsektor og streng regulering av boligmarkedet.' },
    ],
  },
  'V': {
    id: 'V',
    name: 'Venstre',
    shortName: 'V',
    color: '#00807B',
    programUrl: 'https://www.venstre.no/politikk/partiprogram/',
    founded: 1884,
    ideology: ['Sosialliberalisme', 'Sentrum', 'Miljøbevegelse'],
    leader: 'Guri Melby',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/vlogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Venstre/',
    summary: 'Venstre er Norges eldste parti og bygger på sosialliberale verdier. Partiet kombinerer personlig frihet med sosialt ansvar, og er opptatt av miljø, kunnskap og liberale verdier som ytringsfrihet og rettssikkerhet.',
    positions: [
      { category: 'Økonomi', stance: 'For en grønn markedsøkonomi med vekt på gründerskap og innovasjon. Moderat skattepolitikk.' },
      { category: 'Klima', stance: 'For ambisiøs klimapolitikk. Vil fase ut oljeindustrien og satse på fornybar energi.' },
      { category: 'Innvandring', stance: 'For en liberal og human innvandringspolitikk. Vil gjøre det lettere å få arbeidsinnvandring.' },
      { category: 'Utdanning', stance: 'For mer kunnskap og forskning. Vil ha tidlig innsats i skolen og styrke høyere utdanning.' },
      { category: 'Personvern', stance: 'Sterkt for personvern og digitale rettigheter. Skeptisk til overvåking.' },
    ],
  },
  'MDG': {
    id: 'MDG',
    name: 'Miljøpartiet De Grønne',
    shortName: 'MDG',
    color: '#429544',
    programUrl: 'https://www.mdg.no/politikk',
    founded: 1988,
    ideology: ['Grønn politikk', 'Miljøbevegelse', 'Sentrum'],
    leader: 'Arild Hermstad',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/mdglogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Miljopartiet-De-Gronne/',
    summary: 'Miljøpartiet De Grønne er et miljøparti som setter klima og natur først. Partiet mener dagens økonomiske system må endres fundamentalt for å løse klimakrisen, og kjemper for en rask omstilling bort fra olje og gass.',
    positions: [
      { category: 'Klima', stance: 'Vil stanse all ny oljeleting og sette sluttdato for norsk oljeindustri. Mest ambisiøse klimaparti.' },
      { category: 'Natur', stance: 'For strengt naturvern og vil stanse tap av biologisk mangfold. Imot naturødeleggende utbygginger.' },
      { category: 'Transport', stance: 'For billigere kollektivtransport og færre biler. Vil ha bilfrie bysentra.' },
      { category: 'Økonomi', stance: 'For en sirkulær økonomi og nytt mål på samfunnsutvikling utover BNP-vekst.' },
      { category: 'Dyrevelferd', stance: 'For strengere krav til dyrevelferd og vil avvikle pelsdyrnæringen.' },
    ],
  },
  'KrF': {
    id: 'KrF',
    name: 'Kristelig Folkeparti',
    shortName: 'KrF',
    color: '#FFBE00',
    programUrl: 'https://www.krf.no/politikk/partiprogram/',
    founded: 1933,
    ideology: ['Kristendemokrati', 'Sentrum', 'Verdikonservatisme'],
    leader: 'Dag Inge Ulstein',
    logoUrl: 'https://www.stortinget.no/globalassets/bilder/responsive-stortinget.no/500/partilogoer/krflogo500.jpg',
    stortingetUrl: 'https://www.stortinget.no/no/Representanter-og-komiteer/Partiene/Kristelig-Folkeparti/',
    summary: 'Kristelig Folkeparti er et kristendemokratisk parti som bygger politikken på kristne verdier og menneskeverdet. Partiet er opptatt av familiepolitikk, internasjonal solidaritet og en verdig eldreomsorg.',
    positions: [
      { category: 'Familie', stance: 'For valgfrihet for familiene. Støtter kontantstøtte og vil styrke foreldres rettigheter.' },
      { category: 'Bistand', stance: 'For å opprettholde 1% av BNI til bistand. Sterkt engasjement for global fattigdomsbekjempelse.' },
      { category: 'Abort', stance: 'For å begrense abort og vil fjerne muligheten for abort etter uke 12 ved tvillingsvangerskap.' },
      { category: 'Livssyn', stance: 'For religionsfrihet og vil bevare kristne tradisjoner i det offentlige rom.' },
      { category: 'Eldreomsorg', stance: 'For en verdig eldreomsorg med vekt på enkeltmenneskets behov og livssynsbaserte tilbud.' },
    ],
  },
};

// Political spectrum order (left to right)
const POLITICAL_ORDER = ['R', 'SV', 'MDG', 'A', 'Sp', 'KrF', 'V', 'H', 'FrP'];

export default function PartyPage() {
  const params = useParams();
  const id = params.id as string;

  const party = PARTIES[id];

  if (!party) {
    notFound();
  }

  // Get representatives for this party
  const representatives = (representantData.representatives as any[])
    .filter(r => r.party === id)
    .slice(0, 8);

  const repCount = (representantData.representatives as any[])
    .filter(r => r.party === id).length;

  // Get adjacent parties in political spectrum
  const currentIndex = POLITICAL_ORDER.indexOf(id);
  const prevParty = currentIndex > 0 ? PARTIES[POLITICAL_ORDER[currentIndex - 1]] : null;
  const nextParty = currentIndex < POLITICAL_ORDER.length - 1 ? PARTIES[POLITICAL_ORDER[currentIndex + 1]] : null;

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero Section */}
      <div className="text-white" style={{ backgroundColor: party.color }}>
        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* Logo */}
            <div className="flex-shrink-0">
              <img
                src={party.logoUrl}
                alt={`${party.name} logo`}
                className="w-32 h-32 md:w-40 md:h-40 object-contain bg-white rounded-xl p-2"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>

            {/* Info */}
            <div className="text-center md:text-left">
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-2">
                {party.name}
              </h1>
              <p className="text-xl text-white/80 mb-4">({party.shortName})</p>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-4">
                {party.ideology.map((tag, i) => (
                  <span key={i} className="bg-white/20 px-3 py-1 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-white/70">
                <span>Stiftet {party.founded}</span>
                <span>|</span>
                <span>Leder: {party.leader}</span>
                <span>|</span>
                <span>{repCount} representanter</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Summary */}
        <section className="bg-white rounded-xl p-6 border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Om {party.name}</h2>
          <p className="text-gray-700 text-lg leading-relaxed">
            {party.summary}
          </p>
        </section>

        {/* Positions */}
        <section className="bg-white rounded-xl p-6 border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Politiske standpunkter</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {party.positions.map((pos, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-[#1A2B4C] mb-1">{pos.category}</h3>
                <p className="text-sm text-gray-600">{pos.stance}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Representatives */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-xl text-[#1A2B4C]">Representanter</h2>
            <Link
              href={`/representanter`}
              className="text-sm hover:underline"
              style={{ color: party.color }}
              onClick={() => {
                // This will be handled by the representanter page's party filter
              }}
            >
              Se alle {repCount} →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 gap-4">
            {representatives.map((rep: any) => (
              <Link
                key={rep.id}
                href={`/representanter/${rep.id}`}
                className="group"
              >
                <div className="bg-white rounded-lg overflow-hidden border border-[#E8E6E2] hover:shadow-md transition">
                  <img
                    src={rep.imageUrl}
                    alt={rep.fullName}
                    className="w-full h-28 object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(rep.fullName)}&size=100&background=${party.color.replace('#', '')}&color=fff`;
                    }}
                  />
                  <div className="p-2">
                    <p className="text-sm font-medium text-[#1A2B4C] group-hover:text-[#2D8F5C] transition truncate">
                      {rep.fullName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{rep.county}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Links */}
        <section className="bg-white rounded-xl p-6 border border-[#E8E6E2] mb-8">
          <h2 className="font-bold text-xl mb-4 text-[#1A2B4C]">Eksterne lenker</h2>
          <div className="flex flex-wrap gap-3">
            <a
              href={party.programUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white transition hover:opacity-90"
              style={{ backgroundColor: party.color }}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Partiprogram
            </a>
            <a
              href={party.stortingetUrl}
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

        {/* Navigation between parties */}
        <div className="flex justify-between items-center">
          {prevParty ? (
            <Link
              href={`/partier/${prevParty.id}`}
              className="flex items-center gap-2 text-gray-600 hover:text-[#1A2B4C] transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm">{prevParty.name}</span>
            </Link>
          ) : <div />}

          <Link
            href="/partier"
            className="text-[#1A2B4C] hover:text-[#2D8F5C] font-semibold transition"
          >
            Alle partier
          </Link>

          {nextParty ? (
            <Link
              href={`/partier/${nextParty.id}`}
              className="flex items-center gap-2 text-gray-600 hover:text-[#1A2B4C] transition"
            >
              <span className="text-sm">{nextParty.name}</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ) : <div />}
        </div>

        {/* Disclaimer */}
        <div className="mt-8 text-center text-xs text-gray-400">
          Informasjon hentet fra partienes offisielle nettsider og Stortinget.no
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
              Partilogoer brukes med tillatelse fra Stortinget.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
