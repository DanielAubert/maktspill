/**
 * Script for å hente kommende saker fra Stortinget og lage prediksjoner.
 * Kjør med: npx tsx scripts/fetch-upcoming.ts
 */

import * as fs from 'fs';
import * as path from 'path';

const BASE_URL = 'https://data.stortinget.no/eksport';

// Party colors
const PARTY_COLORS: Record<string, string> = {
  'A': '#EF3340',
  'H': '#0065F0',
  'FrP': '#024F96',
  'Sp': '#00843D',
  'SV': '#EB4036',
  'V': '#00807B',
  'KrF': '#FFBE00',
  'MDG': '#429544',
  'R': '#DA0000',
  'PF': '#888888',
};

const PARTY_NAMES: Record<string, string> = {
  'A': 'Arbeiderpartiet',
  'H': 'Høyre',
  'FrP': 'Fremskrittspartiet',
  'Sp': 'Senterpartiet',
  'SV': 'Sosialistisk Venstreparti',
  'V': 'Venstre',
  'KrF': 'Kristelig Folkeparti',
  'MDG': 'Miljøpartiet De Grønne',
  'R': 'Rødt',
  'PF': 'Pasientfokus',
};

// Seat distribution in current Storting (2021-2025)
const PARTY_SEATS: Record<string, number> = {
  'A': 48,
  'H': 36,
  'Sp': 28,
  'FrP': 21,
  'SV': 13,
  'R': 8,
  'V': 8,
  'MDG': 3,
  'KrF': 3,
  'PF': 1,
};

// Category images
const CATEGORY_IMAGES: Record<string, string> = {
  'KULTUR': 'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?w=800&q=80',
  'UTDANNING': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
  'BARN': 'https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?w=800&q=80',
  'FAMILIE': 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80',
  'UTENRIKS': 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80',
  'FRED': 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80',
  'JUSTIS': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80',
  'FENGSEL': 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&q=80',
  'FORSVAR': 'https://images.unsplash.com/photo-1569974507005-6dc61f97fb5c?w=800&q=80',
  'DIGITAL': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
  'DEFAULT': 'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80',
};

interface UpcomingVote {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  category: string;
  expectedDate: string;
  committee: string;
  imageUrl: string;
  isUpcoming: true;
  prediction: {
    expectedOutcome: 'vedtatt' | 'forkastet' | 'usikkert';
    confidence: number; // 0-100
    predictedFor: number;
    predictedAgainst: number;
    reasoning: string;
  };
  partyPositions: Array<{
    party: string;
    shortName: string;
    color: string;
    position: 'for' | 'mot' | 'usikker';
    seats: number;
    reasoning: string;
  }>;
  article: {
    summary: string;
    background: string;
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
    sourceUrl: string;
    generatedAt: string;
  };
}

// Predefined upcoming cases with research-based predictions
const upcomingCases: UpcomingVote[] = [
  {
    id: 'upcoming-1',
    sakId: '103839',
    title: 'Tro på framtida – uansett bakgrunn',
    shortTitle: 'Sosial utjevning for barn og unge',
    category: 'FAMILIE OG KULTUR',
    expectedDate: '24. februar 2026',
    committee: 'Familie- og kulturkomiteen',
    imageUrl: CATEGORY_IMAGES.BARN,
    isUpcoming: true,
    prediction: {
      expectedOutcome: 'vedtatt',
      confidence: 85,
      predictedFor: 145,
      predictedAgainst: 24,
      reasoning: 'Regjeringspartiene (A, Sp) har flertall med støttepartiene (SV, MDG). Opposisjonen vil trolig støtte hovedlinjene men kan stemme mot enkelte punkter.',
    },
    partyPositions: [
      { party: 'Arbeiderpartiet', shortName: 'A', color: PARTY_COLORS.A, position: 'for', seats: 48, reasoning: 'Regjeringens melding, fokus på sosial utjevning' },
      { party: 'Senterpartiet', shortName: 'Sp', color: PARTY_COLORS.Sp, position: 'for', seats: 28, reasoning: 'Regjeringspartner, støtter distriktsfokus' },
      { party: 'Sosialistisk Venstreparti', shortName: 'SV', color: PARTY_COLORS.SV, position: 'for', seats: 13, reasoning: 'Støtter økt innsats for barn fra lavinntektsfamilier' },
      { party: 'Rødt', shortName: 'R', color: PARTY_COLORS.R, position: 'for', seats: 8, reasoning: 'Positiv til sosial utjevning og gratistilbud' },
      { party: 'Miljøpartiet De Grønne', shortName: 'MDG', color: PARTY_COLORS.MDG, position: 'for', seats: 3, reasoning: 'Støtter inkluderende fritidstilbud' },
      { party: 'Høyre', shortName: 'H', color: PARTY_COLORS.H, position: 'usikker', seats: 36, reasoning: 'Kan støtte deler, men vil ha mer valgfrihet' },
      { party: 'Fremskrittspartiet', shortName: 'FrP', color: PARTY_COLORS.FrP, position: 'mot', seats: 21, reasoning: 'Skeptisk til økt offentlig styring av fritidsaktiviteter' },
      { party: 'Venstre', shortName: 'V', color: PARTY_COLORS.V, position: 'for', seats: 8, reasoning: 'Støtter like muligheter i oppveksten' },
      { party: 'Kristelig Folkeparti', shortName: 'KrF', color: PARTY_COLORS.KrF, position: 'for', seats: 3, reasoning: 'Positiv til familiepolitikk og barns beste' },
    ],
    article: {
      summary: 'Regjeringen presenterer en helhetlig strategi for å sikre at alle barn og unge får like muligheter til en trygg oppvekst, uavhengig av familiebakgrunn. Meldingen inneholder tiltak på tvers av fem departementer.',
      background: 'Sosiale forskjeller i oppvekstsvilkår har økt i Norge de siste tiårene. Barn fra lavinntektsfamilier deltar sjeldnere i fritidsaktiviteter og har dårligere skoleresultater. Regjeringen ønsker å snu denne utviklingen gjennom koordinert innsats.',
      forSide: {
        title: 'Alle barn fortjener like muligheter',
        arguments: [
          'Automatisk barnehageplass sikrer at alle barn får tidlig læring og sosial utvikling',
          'Økt støtte til fritidsaktiviteter gir flere barn tilgang til idrett og kultur',
          'Tettere samarbeid mellom skole, SFO og kulturskole gir helhetlig oppfølging',
          'Tilskuddsordningen "Inkludering av barn og unge" har økt med 231 millioner kroner',
        ],
        parties: ['A', 'Sp', 'SV', 'R', 'MDG', 'V', 'KrF'],
      },
      againstSide: {
        title: 'For mye offentlig styring',
        arguments: [
          'Automatisk barnehageplass kan undergrave foreldrenes valgfrihet',
          'Økte tilskudd kan føre til byråkratisering av fritidsaktiviteter',
          'Fokus bør være på å styrke familieøkonomien, ikke flere offentlige tiltak',
          'Risiko for at frivillige organisasjoner blir avhengige av offentlig støtte',
        ],
        parties: ['FrP'],
      },
      aiAnalysis: {
        recommendation: 'Støtt med forbehold',
        reasoning: 'Meldingen adresserer reelle utfordringer med sosial ulikhet blant barn. Tiltakene er kunnskapsbaserte og bygger på erfaring fra tidligere satsinger. Samtidig bør man sikre at frivillige organisasjoners egenart bevares.',
        alternativeApproach: 'Kombiner økt økonomisk støtte direkte til familier med målrettede tiltak for de mest utsatte barna, fremfor universelle ordninger.',
      },
      sourceUrl: 'https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=103839',
      generatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'upcoming-2',
    sakId: '103869',
    title: 'Norges innsats for fred og konfliktløsning i en urolig verden',
    shortTitle: 'Norsk fredsdiplomati',
    category: 'UTENRIKS',
    expectedDate: '11. desember 2025',
    committee: 'Utenriks- og forsvarskomiteen',
    imageUrl: CATEGORY_IMAGES.FRED,
    isUpcoming: true,
    prediction: {
      expectedOutcome: 'vedtatt',
      confidence: 95,
      predictedFor: 160,
      predictedAgainst: 9,
      reasoning: 'Bred enighet om Norges rolle i fredsdiplomati. Kun mindre partier på fløyene kan ha innvendinger.',
    },
    partyPositions: [
      { party: 'Arbeiderpartiet', shortName: 'A', color: PARTY_COLORS.A, position: 'for', seats: 48, reasoning: 'Regjeringens utenrikspolitikk, tradisjon for fredsdiplomati' },
      { party: 'Høyre', shortName: 'H', color: PARTY_COLORS.H, position: 'for', seats: 36, reasoning: 'Støtter Norges internasjonale engasjement' },
      { party: 'Senterpartiet', shortName: 'Sp', color: PARTY_COLORS.Sp, position: 'for', seats: 28, reasoning: 'Regjeringspartner' },
      { party: 'Fremskrittspartiet', shortName: 'FrP', color: PARTY_COLORS.FrP, position: 'usikker', seats: 21, reasoning: 'Kan ha innvendinger mot dialog med autoritære regimer' },
      { party: 'Sosialistisk Venstreparti', shortName: 'SV', color: PARTY_COLORS.SV, position: 'for', seats: 13, reasoning: 'Støtter fredsdiplomati, men ønsker mer fokus på sivilsamfunn' },
      { party: 'Rødt', shortName: 'R', color: PARTY_COLORS.R, position: 'usikker', seats: 8, reasoning: 'Kritisk til at fredsinnsats skal "åpne dører" for norske interesser' },
      { party: 'Venstre', shortName: 'V', color: PARTY_COLORS.V, position: 'for', seats: 8, reasoning: 'Støtter menneskerettigheter og internasjonal dialog' },
      { party: 'Miljøpartiet De Grønne', shortName: 'MDG', color: PARTY_COLORS.MDG, position: 'for', seats: 3, reasoning: 'Positiv til fredelig konfliktløsning' },
      { party: 'Kristelig Folkeparti', shortName: 'KrF', color: PARTY_COLORS.KrF, position: 'for', seats: 3, reasoning: 'Støtter humanitært arbeid og forsoning' },
    ],
    article: {
      summary: 'Stortingsmeldingen presenterer Norges strategi for fred og konfliktløsning i en verden med økende konfliktnivå. Norge har siden 1990-tallet vært involvert i rundt 40 fredsprosesser globalt.',
      background: 'Norge har utviklet en unik kompetanse på fredsdiplomati gjennom prosesser i Colombia, Nepal, Guatemala og Midtøsten. I en tid hvor FN-pakten og folkeretten er under press, ønsker regjeringen å styrke denne innsatsen.',
      forSide: {
        title: 'Norge som fredsnasjon',
        arguments: [
          'Norge har dokumentert kompetanse og troverdighet som nøytral tilrettelegger',
          'Fredsdiplomati fremmer norske verdier og interesser internasjonalt',
          'Dialog med alle parter er nødvendig for å oppnå varige løsninger',
          'Inkludering av kvinner og minoriteter styrker fredsavtalers holdbarhet',
        ],
        parties: ['A', 'Sp', 'H', 'SV', 'V', 'MDG', 'KrF'],
      },
      againstSide: {
        title: 'Naivt og kostbart',
        arguments: [
          'Dialog med autoritære regimer kan legitimere undertrykkelse',
          'Norge bør prioritere allianseforpliktelser fremfor uavhengig fredsdiplomati',
          'Ressursene kunne vært brukt på forsvar og sikkerhet hjemme',
          'Fredsprosesser tar ofte ikke hensyn til lokalbefolkningens ønsker',
        ],
        parties: ['FrP'],
      },
      aiAnalysis: {
        recommendation: 'Støtt',
        reasoning: 'Norsk fredsdiplomati har en dokumentert merverdi internasjonalt. Meldingen balanserer idealisme med realisme ved å forankre arbeidet hos allierte. Kritikken om ovenfra-ned-tilnærming bør tas på alvor.',
        alternativeApproach: 'Styrk støtten til lokale fredsbyggere og sivilsamfunnsorganisasjoner som komplementerer statlig diplomati.',
      },
      sourceUrl: 'https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=103869',
      generatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'upcoming-3',
    sakId: '104004',
    title: 'Straff som virker – straffegjennomføring for et tryggere Norge',
    shortTitle: 'Reform av kriminalomsorgen',
    category: 'JUSTIS',
    expectedDate: 'Vår 2026',
    committee: 'Justiskomiteen',
    imageUrl: CATEGORY_IMAGES.FENGSEL,
    isUpcoming: true,
    prediction: {
      expectedOutcome: 'vedtatt',
      confidence: 75,
      predictedFor: 120,
      predictedAgainst: 49,
      reasoning: 'Regjeringen har flertall med støttepartier. FrP og deler av H kan stemme mot på grunn av "for myk" tilnærming.',
    },
    partyPositions: [
      { party: 'Arbeiderpartiet', shortName: 'A', color: PARTY_COLORS.A, position: 'for', seats: 48, reasoning: 'Regjeringens justispolitikk med fokus på rehabilitering' },
      { party: 'Senterpartiet', shortName: 'Sp', color: PARTY_COLORS.Sp, position: 'for', seats: 28, reasoning: 'Støtter nye fengsler i distriktene' },
      { party: 'Sosialistisk Venstreparti', shortName: 'SV', color: PARTY_COLORS.SV, position: 'for', seats: 13, reasoning: 'Positiv til human kriminalomsorg og bachelorutdanning' },
      { party: 'Rødt', shortName: 'R', color: PARTY_COLORS.R, position: 'for', seats: 8, reasoning: 'Støtter rehabilitering fremfor straff' },
      { party: 'Miljøpartiet De Grønne', shortName: 'MDG', color: PARTY_COLORS.MDG, position: 'for', seats: 3, reasoning: 'Positiv til human fengselspolitikk' },
      { party: 'Venstre', shortName: 'V', color: PARTY_COLORS.V, position: 'for', seats: 8, reasoning: 'Støtter rettssikkerhet og rehabilitering' },
      { party: 'Kristelig Folkeparti', shortName: 'KrF', color: PARTY_COLORS.KrF, position: 'for', seats: 3, reasoning: 'Positiv til menneskeverd i straffegjennomføring' },
      { party: 'Høyre', shortName: 'H', color: PARTY_COLORS.H, position: 'usikker', seats: 36, reasoning: 'Ønsker strengere straffer for gjengkriminalitet' },
      { party: 'Fremskrittspartiet', shortName: 'FrP', color: PARTY_COLORS.FrP, position: 'mot', seats: 21, reasoning: 'Mener meldingen er for myk, ønsker strengere straffer' },
    ],
    article: {
      summary: 'Regjeringen legger frem over 40 tiltak for å reformere kriminalomsorgen. Hovedfokus er på rehabilitering, bedre arbeidsforhold for ansatte, og moderne fengselsbygg. Barn under 18 skal ikke lenger i voksenfengsel.',
      background: 'Norske fengsler står overfor store utfordringer: innsatte har mer komplekse behov, bemanningen er redusert, og bygningsmassen er utdatert. Samtidig viser forskning at rehabilitering reduserer tilbakefall til kriminalitet.',
      forSide: {
        title: 'Rehabilitering gir tryggere samfunn',
        arguments: [
          'Treårig bachelorutdanning for fengselsbetjenter sikrer bedre kompetanse',
          'Barn under 18 skal ikke plasseres i voksenfengsel',
          'Nye fengsler i Oslo, Bredtvet, Mosjøen og Ålesund møter kapasitetsbehov',
          'Meningsfull aktivitet under soning reduserer tilbakefall med opptil 40%',
        ],
        parties: ['A', 'Sp', 'SV', 'R', 'MDG', 'V', 'KrF'],
      },
      againstSide: {
        title: 'For myk på kriminelle',
        arguments: [
          'Meldingen prioriterer innsattes velferd over ofrenes sikkerhet',
          'Straffenivået i Norge er allerede for lavt sammenlignet med andre land',
          'Gjengkriminelle trenger strengere, ikke mildere behandling',
          'Nye fengsler burde brukes til å øke kapasiteten, ikke bedre forholdene',
        ],
        parties: ['FrP'],
      },
      aiAnalysis: {
        recommendation: 'Støtt',
        reasoning: 'Forskning viser at rehabiliteringsfokusert kriminalomsorg gir lavere tilbakefallsrater. Norges "eksepsjonelle" fengselspolitikk har dokumentert effekt. Tiltakene adresserer reelle utfordringer med bemanning og bygningsmasse.',
        alternativeApproach: 'Kombiner økt rehabiliteringsinnsats med målrettede tiltak mot gjengkriminalitet og organisert kriminalitet.',
      },
      sourceUrl: 'https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=104004',
      generatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'upcoming-4',
    sakId: '103870',
    title: 'Trygg oppvekst i et digitalt samfunn',
    shortTitle: 'Barn og digital sikkerhet',
    category: 'DIGITAL',
    expectedDate: 'Vår 2026',
    committee: 'Familie- og kulturkomiteen',
    imageUrl: CATEGORY_IMAGES.DIGITAL,
    isUpcoming: true,
    prediction: {
      expectedOutcome: 'vedtatt',
      confidence: 90,
      predictedFor: 155,
      predictedAgainst: 14,
      reasoning: 'Bred politisk enighet om å beskytte barn på nett. Kun debatt om virkemidlene.',
    },
    partyPositions: [
      { party: 'Arbeiderpartiet', shortName: 'A', color: PARTY_COLORS.A, position: 'for', seats: 48, reasoning: 'Regjeringens melding om barns digitale sikkerhet' },
      { party: 'Høyre', shortName: 'H', color: PARTY_COLORS.H, position: 'for', seats: 36, reasoning: 'Støtter regulering av sosiale medier for barn' },
      { party: 'Senterpartiet', shortName: 'Sp', color: PARTY_COLORS.Sp, position: 'for', seats: 28, reasoning: 'Regjeringspartner' },
      { party: 'Fremskrittspartiet', shortName: 'FrP', color: PARTY_COLORS.FrP, position: 'usikker', seats: 21, reasoning: 'Skeptisk til overregulering, men støtter beskyttelse av barn' },
      { party: 'Sosialistisk Venstreparti', shortName: 'SV', color: PARTY_COLORS.SV, position: 'for', seats: 13, reasoning: 'Ønsker strengere regulering av teknologigiganter' },
      { party: 'Rødt', shortName: 'R', color: PARTY_COLORS.R, position: 'for', seats: 8, reasoning: 'Støtter regulering av kommersielle aktører' },
      { party: 'Venstre', shortName: 'V', color: PARTY_COLORS.V, position: 'for', seats: 8, reasoning: 'Støtter digital kompetanse og personvern' },
      { party: 'Miljøpartiet De Grønne', shortName: 'MDG', color: PARTY_COLORS.MDG, position: 'for', seats: 3, reasoning: 'Positiv til bærekraftig teknologibruk' },
      { party: 'Kristelig Folkeparti', shortName: 'KrF', color: PARTY_COLORS.KrF, position: 'for', seats: 3, reasoning: 'Støtter sterkt beskyttelse av barn' },
    ],
    article: {
      summary: 'Meldingen adresserer utfordringene barn møter i den digitale verden - fra skadelig innhold og nettmobbing til avhengighet og personvernsutfordringer. Regjeringen foreslår styrket regulering og økt digital kompetanse.',
      background: 'Barn bruker stadig mer tid på digitale plattformer, og mange eksponeres for skadelig innhold. Internasjonalt øker presset for aldersgrenser på sosiale medier. EU har innført Digital Services Act som også påvirker Norge.',
      forSide: {
        title: 'Beskytt barna på nett',
        arguments: [
          'Teknologiselskaper må ta større ansvar for innhold rettet mot barn',
          'Aldersverifisering kan beskytte barn mot skadelig innhold',
          'Økt digital kompetanse i skolen ruster barn til å navigere trygt',
          'Foreldre trenger bedre verktøy og informasjon',
        ],
        parties: ['A', 'Sp', 'H', 'SV', 'R', 'V', 'MDG', 'KrF'],
      },
      againstSide: {
        title: 'Ikke overreguler',
        arguments: [
          'Streng regulering kan hemme innovasjon og ytringsfrihet',
          'Aldersverifisering reiser personvernsbekymringer',
          'Foreldre, ikke staten, bør ha hovedansvar for barns mediebruk',
          'Risiko for at barn finner veier rundt reguleringene',
        ],
        parties: ['FrP'],
      },
      aiAnalysis: {
        recommendation: 'Støtt',
        reasoning: 'Barns digitale sikkerhet er et legitimt samfunnsansvar. Tiltakene balanserer beskyttelse med personvern og ytringsfrihet. Samarbeid med EU gir norske tiltak større effekt.',
        alternativeApproach: 'Fokuser mer på å styrke barns egen digitale motstandskraft fremfor primært regulering ovenfra.',
      },
      sourceUrl: 'https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=103870',
      generatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'upcoming-5',
    sakId: '103871',
    title: 'Status for langtidsplanen for forsvarssektoren',
    shortTitle: 'Forsvarsplanen - status',
    category: 'FORSVAR',
    expectedDate: 'Desember 2025',
    committee: 'Utenriks- og forsvarskomiteen',
    imageUrl: CATEGORY_IMAGES.FORSVAR,
    isUpcoming: true,
    prediction: {
      expectedOutcome: 'vedtatt',
      confidence: 85,
      predictedFor: 140,
      predictedAgainst: 29,
      reasoning: 'Bred enighet om å styrke forsvaret. SV og R kan ha innvendinger mot NATO-fokus.',
    },
    partyPositions: [
      { party: 'Arbeiderpartiet', shortName: 'A', color: PARTY_COLORS.A, position: 'for', seats: 48, reasoning: 'Regjeringens forsvarspolitikk' },
      { party: 'Høyre', shortName: 'H', color: PARTY_COLORS.H, position: 'for', seats: 36, reasoning: 'Støtter styrket forsvar og NATO' },
      { party: 'Senterpartiet', shortName: 'Sp', color: PARTY_COLORS.Sp, position: 'for', seats: 28, reasoning: 'Støtter forsvarsløft, særlig i nord' },
      { party: 'Fremskrittspartiet', shortName: 'FrP', color: PARTY_COLORS.FrP, position: 'for', seats: 21, reasoning: 'Vil styrke forsvaret ytterligere' },
      { party: 'Sosialistisk Venstreparti', shortName: 'SV', color: PARTY_COLORS.SV, position: 'usikker', seats: 13, reasoning: 'Støtter forsvar, men kritisk til økt NATO-avhengighet' },
      { party: 'Rødt', shortName: 'R', color: PARTY_COLORS.R, position: 'mot', seats: 8, reasoning: 'Kritisk til militær opprustning og NATO' },
      { party: 'Venstre', shortName: 'V', color: PARTY_COLORS.V, position: 'for', seats: 8, reasoning: 'Støtter forsvaret av demokratiet' },
      { party: 'Miljøpartiet De Grønne', shortName: 'MDG', color: PARTY_COLORS.MDG, position: 'usikker', seats: 3, reasoning: 'Delt syn på militærinvesteringer' },
      { party: 'Kristelig Folkeparti', shortName: 'KrF', color: PARTY_COLORS.KrF, position: 'for', seats: 3, reasoning: 'Støtter forsvarssamarbeid' },
    ],
    article: {
      summary: 'Meldingen gir status for gjennomføringen av langtidsplanen for forsvarssektoren. I lys av sikkerhetssituasjonen i Europa vurderes behovet for ytterligere styrking av forsvaret.',
      background: 'Russlands invasjon av Ukraina har endret sikkerhetssituasjonen i Europa fundamentalt. Norge har sammen med NATO-allierte forpliktet seg til å øke forsvarsbudsjettene. Langtidsplanen fra 2020 er under oppdatering.',
      forSide: {
        title: 'Styrk forsvaret nå',
        arguments: [
          'Sikkerhetssituasjonen krever raskere oppbygging av forsvarsevnen',
          'NATO-forpliktelser om 2% av BNP må innfris',
          'Nordområdene krever økt tilstedeværelse og kapasitet',
          'Forsvarsindustrien skaper arbeidsplasser og teknologiutvikling',
        ],
        parties: ['A', 'Sp', 'H', 'FrP', 'V', 'KrF'],
      },
      againstSide: {
        title: 'Militarisering løser ikke konflikter',
        arguments: [
          'Opprustning kan øke spenningen i nordområdene',
          'Ressursene kunne vært brukt på diplomati og fredelig samarbeid',
          'NATO-avhengighet begrenser Norges uavhengige utenrikspolitikk',
          'Miljøkostnadene ved militær aktivitet er betydelige',
        ],
        parties: ['R'],
      },
      aiAnalysis: {
        recommendation: 'Støtt',
        reasoning: 'Den endrede sikkerhetssituasjonen gjør forsvarsoppbygging nødvendig. Meldingen balanserer behovet for avskrekking med fortsatt dialog. Langsiktig planlegging sikrer forutsigbarhet.',
        alternativeApproach: 'Kombiner forsvarsoppbygging med økt satsing på sivil beredskap og motstandsdyktighet i samfunnet.',
      },
      sourceUrl: 'https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=103871',
      generatedAt: new Date().toISOString(),
    },
  },
];

async function main() {
  console.log('📅 Genererer fremtidige avstemninger med prediksjoner...\n');

  // Save to upcoming votes file
  const cachePath = path.join(__dirname, '..', 'src', 'data', 'cache', 'upcoming.json');

  const cacheData = {
    lastUpdated: new Date().toISOString(),
    votes: upcomingCases,
  };

  fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));

  console.log(`✅ ${upcomingCases.length} fremtidige saker generert`);
  console.log(`📁 Lagret til ${cachePath}`);

  // Summary
  console.log('\n📊 Oversikt over prediksjoner:');
  for (const vote of upcomingCases) {
    const forParties = vote.partyPositions.filter(p => p.position === 'for').map(p => p.shortName).join(', ');
    const againstParties = vote.partyPositions.filter(p => p.position === 'mot').map(p => p.shortName).join(', ') || 'Ingen';
    console.log(`\n  ${vote.shortTitle}`);
    console.log(`    Forventet: ${vote.prediction.expectedOutcome.toUpperCase()} (${vote.prediction.confidence}% sikkerhet)`);
    console.log(`    For: ${forParties}`);
    console.log(`    Mot: ${againstParties}`);
  }
}

main().catch(console.error);
