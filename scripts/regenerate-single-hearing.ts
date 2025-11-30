/**
 * Script for å regenerere AI-artikkel for én enkelt høring med utvidet format.
 * Henter faktiske forslag fra Stortinget.no dokumenter.
 * Kjør med: ANTHROPIC_API_KEY=your-key npx tsx scripts/regenerate-single-hearing.ts [hearing-id]
 */

import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs';
import * as path from 'path';

const client = new Anthropic();

/**
 * Konstruerer dokument-URL fra referanse
 * Eksempel: "Dokument 8:45 S (2025-2026)" -> "https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Representantforslag/2025-2026/dok8-202526-045s/"
 */
function constructDocumentUrl(reference: string): string | null {
  // Match "Dokument 8:45 S (2025-2026)" format
  const match = reference.match(/Dokument\s+8:(\d+)\s+(\w)\s+\((\d{4})-(\d{4})\)/i);
  if (!match) return null;

  const [, number, type, startYear, endYear] = match;
  const paddedNumber = number.padStart(3, '0');
  // Kombiner år: 2025-2026 -> 202526
  const session = `${startYear}${endYear.slice(2)}`;
  const typeChar = type.toLowerCase();

  return `https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Representantforslag/${startYear}-${endYear}/dok8-${session}-${paddedNumber}${typeChar}/`;
}

/**
 * Henter faktiske forslag fra Stortinget.no dokumentside
 */
async function fetchActualProposals(sakId: string, reference?: string, documentUrl?: string): Promise<string[]> {
  try {
    // Konstruer URL fra referanse hvis mulig
    const constructedUrl = reference ? constructDocumentUrl(reference) : null;

    // Prøv flere URL-er i rekkefølge
    const urls = [
      constructedUrl,
      documentUrl,
      `https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=${sakId}`,
    ].filter(Boolean) as string[];

    for (const url of urls) {
      console.log(`  Henter forslag fra: ${url}`);

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Maktspill.no - Norsk politikk for alle',
          'Accept': 'text/html,application/xhtml+xml',
        },
      });

      if (!response.ok) {
        console.log(`  Kunne ikke hente ${url}: ${response.status}`);
        continue;
      }

      const html = await response.text();

      // Parse HTML for å finne forslagene
      const proposals = parseProposalsFromHtml(html);

      if (proposals.length > 0) {
        console.log(`  Fant ${proposals.length} forslag`);
        return proposals;
      }
    }

    return [];
  } catch (error) {
    console.error('  Feil ved henting av forslag:', error);
    return [];
  }
}

/**
 * Parser HTML for å ekstrahere forslagstekst
 */
function parseProposalsFromHtml(html: string): string[] {
  const proposals: string[] = [];

  // Metode 1: Se etter "Forslag:" seksjonen med nummererte forslag
  // Mønster: "Forslag:" etterfulgt av nummererte punkter
  const forslagMatch = html.match(/Forslag:[\s\S]*?(?=<\/div>|<h[1-6]|$)/i);

  if (forslagMatch) {
    const forslagText = forslagMatch[0];

    // Finn nummererte forslag (1., 2., 3., etc.)
    // HTML-struktur: ofte i <p> tags eller som ren tekst
    const numberPattern = /(\d+)\.\s*([^<\d]+?)(?=\d+\.|$|<)/g;
    let match;

    while ((match = numberPattern.exec(forslagText)) !== null) {
      const proposalText = match[2].trim()
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (proposalText.length > 20) {
        proposals.push(proposalText);
      }
    }
  }

  // Metode 2: Se etter "Stortinget ber regjeringen" mønsteret
  if (proposals.length === 0) {
    const berPattern = /Stortinget ber (?:regjeringen|regjeringa)[^.]*\./gi;
    const matches = html.match(berPattern);

    if (matches) {
      for (const m of matches) {
        const cleanText = m
          .replace(/<[^>]*>/g, '')
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (cleanText.length > 30 && !proposals.includes(cleanText)) {
          proposals.push(cleanText);
        }
      }
    }
  }

  // Metode 3: Se etter punktlister med forslag
  if (proposals.length === 0) {
    // Finn <li> elementer som inneholder forslagstekst
    const liPattern = /<li[^>]*>([^<]*(?:Stortinget|regjeringen|regjeringa)[^<]*)<\/li>/gi;
    let match;

    while ((match = liPattern.exec(html)) !== null) {
      const text = match[1]
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (text.length > 30) {
        proposals.push(text);
      }
    }
  }

  return proposals;
}

interface SakInfo {
  type: string;
  reference: string;
  topics: string[];
  proposers: Array<{ name: string; party: string; county: string }>;
  documentUrl?: string;
  stortingetUrl: string;
}

interface HearingArticle {
  articleTitle: string;  // Kort, fengende overskrift (3-6 ord)
  summary: string;
  background: string;
  situationToday: string;
  proposedChanges: string;
  specificProposals: Array<{
    title: string;
    description: string;
    estimatedCost: string;  // AI-estimat med ansvarsfraskrivelse
  }>;
  prosAndCons: {
    pros: string[];
    cons: string[];
  };
  stakeholders: string[];
  aiAnalysis: {
    importance: string;
    whoAffected: string;
    politicalLandscape: string;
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

const ARTICLE_PROMPT_WITH_PROPOSALS = `Du er en erfaren politisk journalist for Maktspill.no - en nøytral, faktabasert nettside som forklarer norsk politikk for vanlige folk.

Skriv en grundig, journalistisk artikkel om følgende høring fra Stortinget. Artikkelen skal være informativ, engasjerende og balansert.

HØRING:
Tittel: {title}
Kort tittel: {shortTitle}
Komité: {committee}
Type: {type}
Referanse: {reference}
Temaer: {topics}
Forslagsstillere: {proposers}
Status: {status}
Frist: {deadline}

FAKTISKE FORSLAG FRA STORTINGET:
{actualProposals}

INSTRUKSJONER:
Skriv en JSON-respons med følgende struktur. Bruk et enkelt, forståelig språk. Tenk deg at du skriver for en vanlig person som ikke følger politikk til daglig, men som vil forstå hva saken betyr for dem.

VIKTIG: Du MÅ bruke de faktiske forslagene fra Stortinget som er listet opp over. Ikke finn på egne forslag - bruk ordlyden fra de offisielle forslagene, men forklar dem på en forståelig måte.

{
  "articleTitle": "Kort, fengende overskrift på 4-8 ord. Inkluder relevant geografisk sted hvis saken gjelder et spesifikt område. Eksempler: 'Kamp for sykehusene i Sogn og Fjordane', 'Vil styrke fødetilbudet i nord', 'Krever bedre helsetilbud på Vestlandet'. Unngå kjedelige byråkratiske titler.",

  "summary": "En engasjerende ingress på 3-4 setninger som fanger oppmerksomheten og forklarer kjernen i saken. Skriv som en journalist - start med det viktigste og mest interessante.",

  "background": "Grundig bakgrunn på 4-6 setninger. Forklar historien bak forslaget: Hvorfor fremmes dette nå? Hva har skjedd tidligere? Hvilken politisk kontekst er dette en del av?",

  "situationToday": "Beskriv dagens situasjon på 3-4 setninger. Hvordan fungerer ting i dag? Hvilke problemer eller utfordringer eksisterer som dette forslaget forsøker å løse?",

  "proposedChanges": "Forklar hovedendringene på 4-5 setninger. Hva vil forslagsstillerne endre? Hvordan vil det fungere i praksis? Vær konkret og tydelig.",

  "specificProposals": [
    // Lag ETT objekt for HVERT av de faktiske forslagene fra Stortinget (alle {numProposals} forslag)
    {
      "title": "Kort, beskrivende tittel for forslaget (2-5 ord)",
      "description": "Forklar hva forslaget betyr i praksis for vanlige folk. 2-3 setninger. Bruk den faktiske ordlyden som utgangspunkt.",
      "estimatedCost": "Hvis offisiell kostnad er kjent, bruk den. Hvis ikke, gjør et AI-estimat med ansvarsfraskrivelse. Eksempel: 'AI-estimat: 50-100 mill. kr/år (usikkert anslag basert på lignende tiltak)'. Vær realistisk og gi et spenn."
    }
  ],

  "prosAndCons": {
    "pros": [
      "Argument for forslaget 1 - forklar hvorfor dette kan være positivt (1-2 setninger)",
      "Argument for forslaget 2 - et annet positivt aspekt (1-2 setninger)",
      "Argument for forslaget 3 - enda et argument (1-2 setninger)"
    ],
    "cons": [
      "Argument mot forslaget 1 - forklar bekymringer eller ulemper (1-2 setninger)",
      "Argument mot forslaget 2 - en annen innvending (1-2 setninger)",
      "Argument mot forslaget 3 - enda en bekymring (1-2 setninger)"
    ]
  },

  "stakeholders": [
    "Gruppe 1 som berøres direkte",
    "Gruppe 2 som påvirkes",
    "Gruppe 3 med interesse i saken",
    "Gruppe 4 som kan bli berørt"
  ],

  "aiAnalysis": {
    "importance": "Vurder sakens viktighet og konsekvenser. Er dette en stor eller liten sak? Kan det sette presedens? 2-3 setninger.",
    "whoAffected": "Hvem påvirkes mest og hvordan? Vær spesifikk om hvilke grupper som vil merke endringene. 2-3 setninger.",
    "politicalLandscape": "Beskriv det politiske landskapet. Hvem støtter og hvem er imot? Er dette kontroversielt? 2-3 setninger.",
    "recommendation": "Hvem bør vurdere å engasjere seg i høringen? Gi konkrete råd om hvem som bør sende innspill og hvorfor. 2-3 setninger."
  }
}

VIKTIG:
- Bruk de FAKTISKE forslagene fra Stortinget - ikke finn på egne
- Vær objektiv og nøytral - presenter begge sider av saken
- Bruk konkrete eksempler og tall der mulig
- Unngå politisk sjargong - forklar med vanlige ord
- Gjør innholdet relevant for vanlige folks hverdag
- Svar KUN med gyldig JSON, ingen annen tekst`;

const ARTICLE_PROMPT_WITHOUT_PROPOSALS = `Du er en erfaren politisk journalist for Maktspill.no - en nøytral, faktabasert nettside som forklarer norsk politikk for vanlige folk.

Skriv en grundig, journalistisk artikkel om følgende høring fra Stortinget. Artikkelen skal være informativ, engasjerende og balansert.

HØRING:
Tittel: {title}
Kort tittel: {shortTitle}
Komité: {committee}
Type: {type}
Referanse: {reference}
Temaer: {topics}
Forslagsstillere: {proposers}
Status: {status}
Frist: {deadline}

INSTRUKSJONER:
Skriv en JSON-respons med følgende struktur. Bruk et enkelt, forståelig språk. Tenk deg at du skriver for en vanlig person som ikke følger politikk til daglig, men som vil forstå hva saken betyr for dem.

{
  "articleTitle": "Kort, fengende overskrift på 4-8 ord. Inkluder relevant geografisk sted hvis saken gjelder et spesifikt område. Eksempler: 'Kamp for sykehusene i Sogn og Fjordane', 'Vil styrke fødetilbudet i nord', 'Krever bedre helsetilbud på Vestlandet'. Unngå kjedelige byråkratiske titler.",

  "summary": "En engasjerende ingress på 3-4 setninger som fanger oppmerksomheten og forklarer kjernen i saken. Skriv som en journalist - start med det viktigste og mest interessante.",

  "background": "Grundig bakgrunn på 4-6 setninger. Forklar historien bak forslaget: Hvorfor fremmes dette nå? Hva har skjedd tidligere? Hvilken politisk kontekst er dette en del av?",

  "situationToday": "Beskriv dagens situasjon på 3-4 setninger. Hvordan fungerer ting i dag? Hvilke problemer eller utfordringer eksisterer som dette forslaget forsøker å løse?",

  "proposedChanges": "Forklar hovedendringene på 4-5 setninger. Hva vil forslagsstillerne endre? Hvordan vil det fungere i praksis? Vær konkret og tydelig.",

  "specificProposals": [
    {
      "title": "Kort tittel på forslag 1 (2-5 ord)",
      "description": "Detaljert beskrivelse av hva dette konkrete forslaget innebærer. 2-3 setninger.",
      "estimatedCost": "Hvis offisiell kostnad er kjent, bruk den. Hvis ikke, gjør et AI-estimat med ansvarsfraskrivelse. Eksempel: 'AI-estimat: 50-100 mill. kr/år (usikkert anslag basert på lignende tiltak)'. Vær realistisk og gi et spenn."
    },
    {
      "title": "Kort tittel på forslag 2 (2-5 ord)",
      "description": "Detaljert beskrivelse. 2-3 setninger.",
      "estimatedCost": "AI-estimat med ansvarsfraskrivelse hvis offisiell kostnad mangler"
    },
    {
      "title": "Kort tittel på forslag 3 (2-5 ord)",
      "description": "Detaljert beskrivelse. 2-3 setninger.",
      "estimatedCost": "AI-estimat med ansvarsfraskrivelse hvis offisiell kostnad mangler"
    }
  ],

  "prosAndCons": {
    "pros": [
      "Argument for forslaget 1 - forklar hvorfor dette kan være positivt (1-2 setninger)",
      "Argument for forslaget 2 - et annet positivt aspekt (1-2 setninger)",
      "Argument for forslaget 3 - enda et argument (1-2 setninger)"
    ],
    "cons": [
      "Argument mot forslaget 1 - forklar bekymringer eller ulemper (1-2 setninger)",
      "Argument mot forslaget 2 - en annen innvending (1-2 setninger)",
      "Argument mot forslaget 3 - enda en bekymring (1-2 setninger)"
    ]
  },

  "stakeholders": [
    "Gruppe 1 som berøres direkte",
    "Gruppe 2 som påvirkes",
    "Gruppe 3 med interesse i saken",
    "Gruppe 4 som kan bli berørt"
  ],

  "aiAnalysis": {
    "importance": "Vurder sakens viktighet og konsekvenser. Er dette en stor eller liten sak? Kan det sette presedens? 2-3 setninger.",
    "whoAffected": "Hvem påvirkes mest og hvordan? Vær spesifikk om hvilke grupper som vil merke endringene. 2-3 setninger.",
    "politicalLandscape": "Beskriv det politiske landskapet. Hvem støtter og hvem er imot? Er dette kontroversielt? 2-3 setninger.",
    "recommendation": "Hvem bør vurdere å engasjere seg i høringen? Gi konkrete råd om hvem som bør sende innspill og hvorfor. 2-3 setninger."
  }
}

VIKTIG:
- Vær objektiv og nøytral - presenter begge sider av saken
- Bruk konkrete eksempler og tall der mulig
- Unngå politisk sjargong - forklar med vanlige ord
- Gjør innholdet relevant for vanlige folks hverdag
- Svar KUN med gyldig JSON, ingen annen tekst`;

async function generateArticle(hearing: Hearing, actualProposals: string[]): Promise<HearingArticle | null> {
  // Velg riktig prompt basert på om vi har faktiske forslag
  const basePrompt = actualProposals.length > 0
    ? ARTICLE_PROMPT_WITH_PROPOSALS
    : ARTICLE_PROMPT_WITHOUT_PROPOSALS;

  // Formater faktiske forslag som nummerert liste
  const proposalsText = actualProposals.length > 0
    ? actualProposals.map((p, i) => `${i + 1}. ${p}`).join('\n')
    : 'Ingen forslag funnet';

  const prompt = basePrompt
    .replace('{title}', hearing.title)
    .replace('{shortTitle}', hearing.shortTitle)
    .replace('{committee}', hearing.committee)
    .replace('{type}', hearing.sakInfo?.type || 'Ukjent')
    .replace('{reference}', hearing.sakInfo?.reference || 'Ukjent')
    .replace('{topics}', hearing.sakInfo?.topics?.join(', ') || 'Ikke oppgitt')
    .replace('{proposers}', hearing.sakInfo?.proposers?.map(p => `${p.name} (${p.party})`).join(', ') || 'Ikke oppgitt')
    .replace('{status}', hearing.status)
    .replace('{deadline}', hearing.deadline || 'Ikke oppgitt')
    .replace('{actualProposals}', proposalsText)
    .replace('{numProposals}', String(actualProposals.length));

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    // Strip markdown code blocks if present
    let jsonText = content.text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.slice(7);
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.slice(3);
    }
    if (jsonText.endsWith('```')) {
      jsonText = jsonText.slice(0, -3);
    }
    jsonText = jsonText.trim();

    const article = JSON.parse(jsonText) as Omit<HearingArticle, 'generatedAt'>;
    return {
      ...article,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Feil ved generering av artikkel:`, error);
    return null;
  }
}

async function main() {
  const hearingId = process.argv[2];

  if (!hearingId) {
    console.error('Bruk: npx tsx scripts/regenerate-single-hearing.ts [hearing-id]');
    process.exit(1);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY må settes som miljøvariabel');
    process.exit(1);
  }

  const cacheDir = path.join(process.cwd(), 'src/data/cache');
  const hearingsPath = path.join(cacheDir, 'hearings.json');

  if (!fs.existsSync(hearingsPath)) {
    console.error('Fant ikke hearings.json.');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(hearingsPath, 'utf-8'));
  const hearings = data.hearings as Hearing[];

  const hearingIndex = hearings.findIndex(h => h.id === hearingId);

  if (hearingIndex === -1) {
    console.error(`Fant ikke høring med ID: ${hearingId}`);
    console.log('Tilgjengelige IDer:', hearings.slice(0, 10).map(h => `${h.id}: ${h.shortTitle.substring(0, 50)}`).join('\n'));
    process.exit(1);
  }

  const hearing = hearings[hearingIndex];
  console.log(`Regenererer artikkel for: ${hearing.shortTitle}`);
  console.log(`ID: ${hearing.id}`);
  console.log(`SakId: ${hearing.sakId}`);

  // Hent faktiske forslag fra Stortinget.no
  console.log('\nHenter faktiske forslag fra Stortinget.no...');
  const actualProposals = await fetchActualProposals(
    hearing.sakId,
    hearing.sakInfo?.reference,
    hearing.sakInfo?.documentUrl
  );

  if (actualProposals.length > 0) {
    console.log('\nFaktiske forslag funnet:');
    actualProposals.forEach((p, i) => console.log(`  ${i + 1}. ${p.substring(0, 80)}...`));
  } else {
    console.log('\nIngen faktiske forslag funnet - bruker AI til å generere basert på tittel/tema');
  }

  console.log('\nGenererer artikkel med Claude...');
  const article = await generateArticle(hearing, actualProposals);

  if (article) {
    hearings[hearingIndex].article = article;
    data.hearings = hearings;
    data.lastUpdated = new Date().toISOString();

    fs.writeFileSync(hearingsPath, JSON.stringify(data, null, 2));
    console.log('\n✅ Artikkel regenerert og lagret!');
    console.log('\nNy artikkel:');
    console.log(JSON.stringify(article, null, 2));
  } else {
    console.error('Kunne ikke generere artikkel');
    process.exit(1);
  }
}

main();
