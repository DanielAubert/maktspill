/**
 * Script for å generere beskrivelser for høringer basert på eksisterende data.
 * Kjør med: npx tsx scripts/generate-hearing-descriptions.ts
 */

import * as fs from 'fs';
import * as path from 'path';

interface SakInfo {
  type: string;
  reference: string;
  topics: string[];
  proposers: Array<{ name: string; party: string; county: string }>;
  documentUrl?: string;
  stortingetUrl: string;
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

interface HearingArticle {
  summary: string;
  background: string;
  keyPoints: string[];
  stakeholders: string[];
  aiAnalysis: {
    importance: string;
    whoAffected: string;
    recommendation: string;
  };
  generatedAt: string;
}

// Mapping av komiteer til beskrivelser
const COMMITTEE_DESCRIPTIONS: Record<string, string> = {
  'Arbeids- og sosialkomiteen': 'arbeidsliv, trygdeordninger og sosialpolitikk',
  'Energi- og miljøkomiteen': 'energipolitikk, klima og miljøvern',
  'Familie- og kulturkomiteen': 'familie, barn, kultur og medier',
  'Finanskomiteen': 'statsbudsjett, skatter og økonomisk politikk',
  'Helse- og omsorgskomiteen': 'helsevesen, sykehus og omsorgstjenester',
  'Justiskomiteen': 'rettsvesen, politi og kriminalitet',
  'Kommunal- og forvaltningskomiteen': 'kommuner, boligpolitikk og offentlig forvaltning',
  'Kontroll- og konstitusjonskomiteen': 'grunnloven og kontroll av regjeringen',
  'Næringskomiteen': 'næringsliv, handel og fiskeri',
  'Transport- og kommunikasjonskomiteen': 'samferdsel, vei, jernbane og kommunikasjon',
  'Utdannings- og forskningskomiteen': 'skole, høyere utdanning og forskning',
  'Utenriks- og forsvarskomiteen': 'utenrikspolitikk, forsvar og sikkerhet',
};

// Mapping av sakstyper til beskrivelser
const TYPE_DESCRIPTIONS: Record<string, string> = {
  'representantforslag': 'et forslag fremmet av stortingsrepresentanter',
  'proposisjon': 'et lovforslag fra regjeringen',
  'melding': 'en stortingsmelding fra regjeringen',
  'lovforslag': 'et forslag om endring av lover',
  'budsjett': 'forslag knyttet til statsbudsjettet',
};

function getPartyFullName(shortName: string): string {
  const parties: Record<string, string> = {
    'Ap': 'Arbeiderpartiet',
    'H': 'Høyre',
    'Sp': 'Senterpartiet',
    'FrP': 'Fremskrittspartiet',
    'SV': 'Sosialistisk Venstreparti',
    'R': 'Rødt',
    'V': 'Venstre',
    'KrF': 'Kristelig Folkeparti',
    'MDG': 'Miljøpartiet De Grønne',
    'Arbeiderpartiet': 'Arbeiderpartiet',
    'Høyre': 'Høyre',
    'Senterpartiet': 'Senterpartiet',
    'Fremskrittspartiet': 'Fremskrittspartiet',
    'Sosialistisk Venstreparti': 'Sosialistisk Venstreparti',
    'Rødt': 'Rødt',
    'Venstre': 'Venstre',
    'Kristelig Folkeparti': 'Kristelig Folkeparti',
    'Miljøpartiet De Grønne': 'Miljøpartiet De Grønne',
  };
  return parties[shortName] || shortName;
}

function generateArticle(hearing: Hearing): HearingArticle {
  const { sakInfo, committee, title, shortTitle, isWritten } = hearing;

  // Get committee area description
  const committeeArea = COMMITTEE_DESCRIPTIONS[committee] || 'politiske saker';

  // Get type description
  const typeDesc = sakInfo?.type ? TYPE_DESCRIPTIONS[sakInfo.type.toLowerCase()] || sakInfo.type : 'en sak';

  // Get topics
  const topics = sakInfo?.topics || [];
  const topicsText = topics.length > 0
    ? topics.join(', ').toLowerCase()
    : committeeArea;

  // Get proposers info
  const proposers = sakInfo?.proposers || [];
  const uniqueParties = [...new Set(proposers.map(p => p.party))];
  const proposerNames = proposers.slice(0, 3).map(p => p.name);

  // Generate summary
  let summary = '';
  if (proposers.length > 0) {
    const partyText = uniqueParties.length === 1
      ? getPartyFullName(uniqueParties[0])
      : uniqueParties.map(p => getPartyFullName(p)).join(' og ');
    summary = `${shortTitle}. Dette er ${typeDesc} fra ${partyText} som handler om ${topicsText}.`;
  } else {
    summary = `${shortTitle}. Saken behandles av ${committee} og handler om ${topicsText}.`;
  }

  // Generate background
  let background = `Denne høringen er en del av Stortingets arbeid med ${committeeArea}. `;
  if (isWritten) {
    background += 'Det er en skriftlig høring der alle kan sende inn sine synspunkter elektronisk. ';
  } else {
    background += 'Det er en muntlig høring der utvalgte aktører kan presentere sine synspunkter for komiteen. ';
  }
  background += `Innspillene vil bli vurdert av ${committee} før saken behandles videre.`;

  // Generate key points based on title analysis
  const keyPoints: string[] = [];

  // Analyze title for key points
  const titleLower = title.toLowerCase();

  if (titleLower.includes('styrke') || titleLower.includes('bedre') || titleLower.includes('øke')) {
    keyPoints.push('Forslaget ønsker å styrke eller forbedre dagens ordninger');
  }
  if (titleLower.includes('endre') || titleLower.includes('reform')) {
    keyPoints.push('Forslaget innebærer endringer i eksisterende regelverk eller praksis');
  }
  if (titleLower.includes('sikre') || titleLower.includes('bevare')) {
    keyPoints.push('Forslaget handler om å sikre eller bevare viktige verdier eller tjenester');
  }
  if (titleLower.includes('avvikle') || titleLower.includes('fjerne') || titleLower.includes('oppheve')) {
    keyPoints.push('Forslaget innebærer å fjerne eller avvikle noe');
  }
  if (titleLower.includes('ny') || titleLower.includes('innføre') || titleLower.includes('etablere')) {
    keyPoints.push('Forslaget handler om å innføre noe nytt');
  }

  // Add topic-based key points
  if (topics.length > 0) {
    keyPoints.push(`Saken berører temaene: ${topics.join(', ')}`);
  }

  // Add committee context
  keyPoints.push(`Saken behandles av ${committee}`);

  // Ensure at least 3 key points
  if (keyPoints.length < 3) {
    keyPoints.push('Alle kan sende inn høringsinnspill før fristen');
  }

  // Generate stakeholders based on topics and committee
  const stakeholders: string[] = [];

  // Committee-based stakeholders
  if (committee.includes('Helse')) {
    stakeholders.push('Pasienter og pårørende', 'Helsepersonell', 'Sykehus og helseforetak');
  } else if (committee.includes('Utdanning')) {
    stakeholders.push('Elever og studenter', 'Lærere og forskere', 'Utdanningsinstitusjoner');
  } else if (committee.includes('Arbeids')) {
    stakeholders.push('Arbeidstakere', 'Arbeidsgivere', 'NAV og trygdemottakere');
  } else if (committee.includes('Transport')) {
    stakeholders.push('Pendlere og reisende', 'Transportbransjen', 'Kommuner og fylker');
  } else if (committee.includes('Energi') || committee.includes('miljø')) {
    stakeholders.push('Miljøorganisasjoner', 'Energibransjen', 'Lokalsamfunn');
  } else if (committee.includes('Familie') || committee.includes('kultur')) {
    stakeholders.push('Familier med barn', 'Kulturarbeidere', 'Frivillige organisasjoner');
  } else if (committee.includes('Justis')) {
    stakeholders.push('Rettsapparatet', 'Politiet', 'Ofre for kriminalitet');
  } else if (committee.includes('Finans')) {
    stakeholders.push('Skattebetalere', 'Næringslivet', 'Offentlig sektor');
  } else if (committee.includes('Nærings')) {
    stakeholders.push('Bedrifter og næringsliv', 'Gründere', 'Arbeidstakere i næringen');
  } else if (committee.includes('Kommunal')) {
    stakeholders.push('Kommuner', 'Innbyggere', 'Offentlig ansatte');
  } else {
    stakeholders.push('Berørte innbyggere', 'Relevante organisasjoner', 'Offentlige etater');
  }

  // Add topic-specific stakeholders
  if (topics.some(t => t.toLowerCase().includes('sykehus'))) {
    if (!stakeholders.includes('Sykehus og helseforetak')) {
      stakeholders.push('Sykehus og helseforetak');
    }
  }

  // Generate AI analysis
  const importance = proposers.length > 3
    ? 'Dette forslaget har bred støtte blant forslagsstillerne, noe som kan øke sjansen for at det blir vedtatt.'
    : 'Saken vil bli grundig vurdert av komiteen før den eventuelt går videre til behandling i Stortinget.';

  const whoAffected = stakeholders.length > 0
    ? `Saken berører først og fremst ${stakeholders.slice(0, 2).join(' og ').toLowerCase()}.`
    : 'Saken kan berøre flere grupper i samfunnet.';

  const recommendation = hearing.status !== 'avsluttet'
    ? `Hvis du er interessert i ${topicsText}, bør du vurdere å sende inn et høringsinnspill. Det er en direkte måte å påvirke politiske beslutninger på.`
    : 'Høringsfristen er utløpt, men du kan fortsatt følge med på sakens videre behandling.';

  return {
    summary,
    background,
    keyPoints: keyPoints.slice(0, 4),
    stakeholders: stakeholders.slice(0, 4),
    aiAnalysis: {
      importance,
      whoAffected,
      recommendation,
    },
    generatedAt: new Date().toISOString(),
  };
}

async function main() {
  const cacheDir = path.join(process.cwd(), 'src/data/cache');
  const hearingsPath = path.join(cacheDir, 'hearings.json');

  if (!fs.existsSync(hearingsPath)) {
    console.error('Fant ikke hearings.json. Kjør fetch-hearings.ts først.');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(hearingsPath, 'utf-8'));
  const hearings = data.hearings as Hearing[];

  // Generate articles for hearings that have sakInfo
  const hearingsToProcess = hearings.filter(h => h.sakInfo && !h.article);

  console.log(`Genererer beskrivelser for ${hearingsToProcess.length} høringer...`);

  let generated = 0;
  for (const hearing of hearingsToProcess) {
    const article = generateArticle(hearing);

    // Find and update the hearing in the original array
    const index = hearings.findIndex(h => h.id === hearing.id);
    if (index !== -1) {
      hearings[index].article = article;
      generated++;
      process.stdout.write(`\r[${generated}/${hearingsToProcess.length}] Generert...`);
    }
  }

  // Save updated data
  data.hearings = hearings;
  data.lastUpdated = new Date().toISOString();

  fs.writeFileSync(hearingsPath, JSON.stringify(data, null, 2));
  console.log(`\n\n✅ Genererte ${generated} beskrivelser`);
  console.log(`   Lagret til ${hearingsPath}`);
}

main();
