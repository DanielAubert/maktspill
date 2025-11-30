/**
 * Script for å generere AI-artikler for kommende avstemninger.
 * Henter faktiske saker fra Stortinget API og genererer prediksjoner.
 *
 * Kjør med: ANTHROPIC_API_KEY=your-key npx tsx scripts/generate-upcoming-articles.ts
 *
 * Flagg:
 *   --regenerate    Regenerer alle artikler (overskriver eksisterende)
 *   --limit=N       Begrens antall artikler som genereres (standard: 10)
 */

import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs';
import * as path from 'path';
import { XMLParser } from 'fast-xml-parser';

const client = new Anthropic();
const BASE_URL = 'https://data.stortinget.no/eksport';

// ============================================================================
// PARTY DATA
// ============================================================================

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
  'HELSE': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80',
  'ARBEID': 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&q=80',
  'MILJØ': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
  'TRANSPORT': 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'NÆRING': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
  'FINANS': 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
  'DEFAULT': 'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80',
};

// ============================================================================
// INTERFACES
// ============================================================================

interface SakInfo {
  id: string;
  title: string;
  shortTitle: string;
  type: string;
  reference: string;
  status: string;
  committee: string;
  topics: string[];
  proposers: Array<{ name: string; party: string; county: string }>;
  documentUrl?: string;
  stortingetUrl: string;
  expectedDate?: string;
}

interface PartyPosition {
  party: string;
  shortName: string;
  color: string;
  position: 'for' | 'mot' | 'usikker';
  seats: number;
  reasoning: string;
}

interface UpcomingArticle {
  articleTitle: string;
  summary: string;
  background: string;
  situationToday: string;
  proposedChanges: string;
  specificProposals: Array<{
    title: string;
    description: string;
    estimatedCost: string;
  }>;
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
  partyPositions: PartyPosition[];
  prediction: {
    expectedOutcome: 'vedtatt' | 'forkastet' | 'usikkert';
    confidence: number;
    predictedFor: number;
    predictedAgainst: number;
    reasoning: string;
  };
  aiAnalysis: {
    recommendation: string;
    reasoning: string;
    alternativeApproach?: string;
  };
  generatedAt: string;
}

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
  sakInfo: SakInfo;
  article?: UpcomingArticle;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
});

/**
 * Henter saker som er til behandling fra Stortinget API
 */
async function fetchUpcomingSaker(): Promise<SakInfo[]> {
  console.log('Henter saker fra Stortinget API...');

  // Hent saker fra inneværende sesjon som er til behandling
  const sesjon = '2024-2025';
  const response = await fetch(`${BASE_URL}/saker?sesjonid=${sesjon}`);
  const xmlText = await response.text();
  const result = parser.parse(xmlText);

  const sakerListe = result.saker_oversikt?.saker_liste?.sak;
  if (!sakerListe) {
    console.log('Ingen saker funnet');
    return [];
  }

  const saker = Array.isArray(sakerListe) ? sakerListe : [sakerListe];

  // Filtrer saker som er til behandling (ikke ferdig behandlet)
  const upcomingSaker: SakInfo[] = [];

  for (const sak of saker) {
    const status = sak.status || '';

    // Vi vil ha saker som:
    // - Er stortingsmeldinger eller proposisjoner (store saker)
    // - Ikke er ferdig behandlet
    const isRelevantType = ['stortingsmelding', 'proposisjon', 'lovforslag'].some(t =>
      (sak.dokumentgruppe || '').toLowerCase().includes(t) ||
      (sak.type || '').toLowerCase().includes(t)
    );

    const isNotFinished = !['mottatt_vedtak', 'behandlet', 'vedtatt', 'forkastet', 'trukket'].includes(status.toLowerCase());

    if (isRelevantType && isNotFinished && sak.komite?.navn) {
      upcomingSaker.push({
        id: String(sak.id),
        title: sak.tittel || '',
        shortTitle: sak.korttittel || sak.tittel || '',
        type: sak.dokumentgruppe || sak.type || '',
        reference: sak.henvisning || '',
        status: status,
        committee: sak.komite?.navn || '',
        topics: [],
        proposers: [],
        stortingetUrl: `https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=${sak.id}`,
      });
    }
  }

  console.log(`Fant ${upcomingSaker.length} saker til behandling`);
  return upcomingSaker.slice(0, 30); // Begrens for testing
}

/**
 * Henter detaljert info om en sak
 */
async function fetchSakDetails(sakId: string): Promise<Partial<SakInfo>> {
  try {
    const response = await fetch(`${BASE_URL}/sak?sakid=${sakId}`);
    const xmlText = await response.text();
    const result = parser.parse(xmlText);
    const sak = result.detaljert_sak;

    if (!sak) return {};

    // Extract topics
    const emnerList = sak.emne_liste?.emne;
    const topics: string[] = [];
    if (emnerList) {
      const emneArray = Array.isArray(emnerList) ? emnerList : [emnerList];
      emneArray.forEach((e: { navn?: string }) => {
        if (e.navn) topics.push(e.navn);
      });
    }

    // Extract proposers
    const forslagstillerList = sak.sak_opphav?.forslagstiller_liste?.representant;
    const proposers: Array<{ name: string; party: string; county: string }> = [];
    if (forslagstillerList) {
      const array = Array.isArray(forslagstillerList) ? forslagstillerList : [forslagstillerList];
      array.forEach((f: { fornavn?: string; etternavn?: string; parti?: { navn?: string }; fylke?: { navn?: string } }) => {
        proposers.push({
          name: `${f.fornavn || ''} ${f.etternavn || ''}`.trim(),
          party: f.parti?.navn || '',
          county: f.fylke?.navn || '',
        });
      });
    }

    // Get document URL
    const docRef = sak.publikasjon_referanse_liste?.publikasjon_referanse;
    const documentUrl = Array.isArray(docRef) ? docRef[0]?.lenke_url : docRef?.lenke_url;

    return {
      topics,
      proposers,
      documentUrl,
    };
  } catch (error) {
    console.error(`Feil ved henting av sak ${sakId}:`, error);
    return {};
  }
}

/**
 * Henter faktiske forslag fra Stortinget.no
 */
async function fetchActualProposals(documentUrl?: string, reference?: string): Promise<string[]> {
  if (!documentUrl && !reference) return [];

  try {
    const urls: string[] = [];
    if (documentUrl) urls.push(documentUrl);

    // Construct URL from reference if possible
    if (reference) {
      const match = reference.match(/Meld\.\s*St\.\s*(\d+)\s*\((\d{4})-(\d{4})\)/i);
      if (match) {
        const [, number, startYear, endYear] = match;
        urls.push(`https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Meldinger-til-Stortinget/${startYear}-${endYear}/meld-st-${number}-${startYear}${endYear.slice(2)}/`);
      }
    }

    for (const url of urls) {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Maktspill.no - Norsk politikk for alle',
          'Accept': 'text/html,application/xhtml+xml',
        },
      });

      if (!response.ok) continue;

      const html = await response.text();

      // Look for main points or proposals
      const proposals: string[] = [];

      // Method 1: Look for numbered points
      const numberPattern = /(\d+)\.\s*([^<\d]+?)(?=\d+\.|$|<)/g;
      let match;
      while ((match = numberPattern.exec(html)) !== null) {
        const text = match[2].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        if (text.length > 30 && text.length < 500) {
          proposals.push(text);
        }
      }

      if (proposals.length > 0) return proposals.slice(0, 10);
    }

    return [];
  } catch {
    return [];
  }
}

/**
 * Velger passende bilde basert på komité og tema
 */
function getImageForSak(committee: string, topics: string[]): string {
  const committeeLower = committee.toLowerCase();
  const topicsLower = topics.join(' ').toLowerCase();

  if (committeeLower.includes('helse')) return CATEGORY_IMAGES.HELSE;
  if (committeeLower.includes('utdanning')) return CATEGORY_IMAGES.UTDANNING;
  if (committeeLower.includes('justis')) return CATEGORY_IMAGES.JUSTIS;
  if (committeeLower.includes('forsvar') || committeeLower.includes('utenriks')) return CATEGORY_IMAGES.FORSVAR;
  if (committeeLower.includes('familie') || committeeLower.includes('kultur')) return CATEGORY_IMAGES.FAMILIE;
  if (committeeLower.includes('energi') || committeeLower.includes('miljø')) return CATEGORY_IMAGES.MILJØ;
  if (committeeLower.includes('transport')) return CATEGORY_IMAGES.TRANSPORT;
  if (committeeLower.includes('nærings')) return CATEGORY_IMAGES.NÆRING;
  if (committeeLower.includes('finans')) return CATEGORY_IMAGES.FINANS;
  if (committeeLower.includes('arbeids')) return CATEGORY_IMAGES.ARBEID;

  if (topicsLower.includes('barn')) return CATEGORY_IMAGES.BARN;
  if (topicsLower.includes('digital')) return CATEGORY_IMAGES.DIGITAL;

  return CATEGORY_IMAGES.DEFAULT;
}

/**
 * Utleder kategori fra komité
 */
function getCategoryFromCommittee(committee: string): string {
  const c = committee.toLowerCase();
  if (c.includes('helse')) return 'HELSE';
  if (c.includes('utdanning')) return 'UTDANNING';
  if (c.includes('justis')) return 'JUSTIS';
  if (c.includes('forsvar')) return 'FORSVAR';
  if (c.includes('utenriks')) return 'UTENRIKS';
  if (c.includes('familie')) return 'FAMILIE OG KULTUR';
  if (c.includes('kultur')) return 'KULTUR';
  if (c.includes('energi')) return 'ENERGI';
  if (c.includes('miljø')) return 'MILJØ';
  if (c.includes('transport')) return 'TRANSPORT';
  if (c.includes('nærings')) return 'NÆRING';
  if (c.includes('finans')) return 'FINANS';
  if (c.includes('arbeids')) return 'ARBEID';
  if (c.includes('kommunal')) return 'KOMMUNAL';
  return 'STORTINGET';
}

// ============================================================================
// AI ARTICLE GENERATION
// ============================================================================

const ARTICLE_PROMPT = `Du er en erfaren politisk journalist og analytiker for Maktspill.no.
Din oppgave er å analysere en kommende Stortings-sak og predikere utfallet basert på partienes kjente standpunkter.

SAK:
Tittel: {title}
Kort tittel: {shortTitle}
Komité: {committee}
Type: {type}
Referanse: {reference}
Temaer: {topics}
Forslagsstillere: {proposers}
Status: {status}

{proposalsSection}

PARTIER I STORTINGET (setetall i parentes):
- Arbeiderpartiet (A): 48 seter - Regjeringsparti, sosialdemokratisk
- Senterpartiet (Sp): 28 seter - Regjeringsparti, distriktsfokus
- Høyre (H): 36 seter - Konservativt, markedsliberalt
- Fremskrittspartiet (FrP): 21 seter - Høyrepopulistisk, lavere skatter
- Sosialistisk Venstreparti (SV): 13 seter - Venstresiden, støtteparti for regjeringen
- Rødt (R): 8 seter - Sosialistisk, kan støtte regjeringen
- Venstre (V): 8 seter - Sosialliberalt, miljøfokus
- Kristelig Folkeparti (KrF): 3 seter - Kristendemokratisk, familiefokus
- Miljøpartiet De Grønne (MDG): 3 seter - Miljøparti

REGJERINGEN: Arbeiderpartiet + Senterpartiet (76 seter)
FLERTALL KREVER: 85 seter

INSTRUKSJONER:
Skriv en GRUNDIG og LANG artikkel som forklarer saken på en engasjerende måte. Tenk som en erfaren journalist som skriver for VG eller NRK.

{
  "articleTitle": "Kort, fengende overskrift på 4-8 ord. Eksempler: 'Regjeringen vil beskytte barn på nett', 'Kamp om fremtidens forsvar'. Unngå byråkratiske titler.",

  "summary": "LANG ingress på 5-6 setninger som forklarer kjernen i saken, hvorfor den er viktig, og hvem som påvirkes. Gjør leseren nysgjerrig på å lese videre.",

  "background": "OMFATTENDE bakgrunn på 8-12 setninger. Forklar den historiske konteksten, tidligere lovgivning på området, politiske debatter som har ledet frem til dette, og hvorfor saken fremmes akkurat nå. Gi leseren full forståelse av hvordan vi kom hit.",

  "situationToday": "DETALJERT beskrivelse av dagens situasjon på 6-8 setninger. Hvilke konkrete problemer eller utfordringer finnes? Hvem rammes i dag? Bruk gjerne eksempler eller tall for å illustrere problemet.",

  "proposedChanges": "GRUNDIG gjennomgang av hovedendringene på 8-10 setninger. Forklar hva som vil endres i praksis, steg for steg. Hvordan vil hverdagen se annerledes ut for de som berøres? Når skal endringene tre i kraft?",

  "specificProposals": [
    {
      "title": "Kort tittel (2-5 ord)",
      "description": "Hva forslaget betyr i praksis. 2-3 setninger.",
      "estimatedCost": "Offisiell kostnad eller 'AI-estimat: X-Y mill. kr (usikkert anslag)'"
    }
  ],

  "forSide": {
    "title": "Overskrift for argumenter FOR (2-4 ord)",
    "arguments": [
      "Argument 1 for forslaget (1-2 setninger)",
      "Argument 2 for forslaget (1-2 setninger)",
      "Argument 3 for forslaget (1-2 setninger)",
      "Argument 4 for forslaget (1-2 setninger)"
    ],
    "parties": ["A", "Sp", "SV"] // Partier som støtter
  },

  "againstSide": {
    "title": "Overskrift for argumenter MOT (2-4 ord)",
    "arguments": [
      "Argument 1 mot forslaget (1-2 setninger)",
      "Argument 2 mot forslaget (1-2 setninger)",
      "Argument 3 mot forslaget (1-2 setninger)"
    ],
    "parties": ["FrP", "H"] // Partier som er mot
  },

  "partyPositions": [
    {
      "party": "Arbeiderpartiet",
      "shortName": "A",
      "position": "for", // "for", "mot", eller "usikker"
      "seats": 48,
      "reasoning": "Kort begrunnelse for partiets forventede standpunkt (1 setning)"
    },
    // Gjenta for alle 9 partier
  ],

  "prediction": {
    "expectedOutcome": "vedtatt", // "vedtatt", "forkastet", eller "usikkert"
    "confidence": 85, // 0-100 prosent sikkerhet
    "predictedFor": 145, // Forventet antall stemmer for
    "predictedAgainst": 24, // Forventet antall stemmer mot
    "reasoning": "Grundig forklaring på hvorfor vi forventer dette utfallet (2-3 setninger). Nevn hvilke partier som utgjør flertallet."
  },

  "aiAnalysis": {
    "recommendation": "Støtt" eller "Støtt med forbehold" eller "Avvent",
    "reasoning": "Maktspills vurdering av saken (2-3 setninger). Vær objektiv og balansert.",
    "alternativeApproach": "Evt. alternativ tilnærming eller kompromiss (1-2 setninger, kan utelates)"
  }
}

VIKTIG:
- Inkluder ALLE 9 partier i partyPositions
- Sørg for at summen av seter i "for" + "mot" + "usikker" = 169
- Vær realistisk i prediksjonene basert på partienes faktiske politikk
- Regjeringssaker (fra A/Sp) vil normalt ha støtte fra regjeringspartiene
- Opposisjonsforslag vil ofte møte motstand fra regjeringen
- Svar KUN med gyldig JSON, ingen annen tekst`;

/**
 * Genererer artikkel og prediksjon for en sak
 */
async function generateArticle(sak: SakInfo, actualProposals: string[]): Promise<UpcomingArticle | null> {
  const proposalsSection = actualProposals.length > 0
    ? `HOVEDPUNKTER FRA DOKUMENTET:\n${actualProposals.map((p, i) => `${i + 1}. ${p}`).join('\n')}`
    : 'Ingen detaljerte forslag tilgjengelig - analyser basert på tittel og kontekst.';

  const prompt = ARTICLE_PROMPT
    .replace('{title}', sak.title)
    .replace('{shortTitle}', sak.shortTitle)
    .replace('{committee}', sak.committee)
    .replace('{type}', sak.type)
    .replace('{reference}', sak.reference)
    .replace('{topics}', sak.topics.join(', ') || 'Ikke oppgitt')
    .replace('{proposers}', sak.proposers.map(p => `${p.name} (${p.party})`).join(', ') || 'Regjeringen')
    .replace('{status}', sak.status)
    .replace('{proposalsSection}', proposalsSection);

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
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

    const article = JSON.parse(jsonText) as Omit<UpcomingArticle, 'generatedAt'>;

    // Add party colors to positions
    article.partyPositions = article.partyPositions.map(pos => ({
      ...pos,
      color: PARTY_COLORS[pos.shortName] || '#888888',
      seats: PARTY_SEATS[pos.shortName] || 0,
    }));

    return {
      ...article,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Feil ved generering:', error);
    return null;
  }
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  // Parse command line arguments
  const args = process.argv.slice(2);
  const regenerateAll = args.includes('--regenerate');
  const limitArg = args.find(a => a.startsWith('--limit='));
  const limit = limitArg ? parseInt(limitArg.split('=')[1], 10) : 10;

  // Check for API key
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY må settes som miljøvariabel');
    console.error('Kjør: ANTHROPIC_API_KEY=your-key npx tsx scripts/generate-upcoming-articles.ts');
    process.exit(1);
  }

  console.log('\n📊 MAKTSPILL KOMMENDE AVSTEMNINGER');
  console.log('====================================\n');

  // Fetch upcoming saker from API
  const saker = await fetchUpcomingSaker();

  if (saker.length === 0) {
    console.log('Ingen saker funnet til behandling');
    process.exit(0);
  }

  // Load existing data if any
  const cacheDir = path.join(process.cwd(), 'src/data/cache');
  const cachePath = path.join(cacheDir, 'upcoming.json');

  let existingData: { votes: UpcomingVote[] } = { votes: [] };
  if (fs.existsSync(cachePath)) {
    existingData = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
  }

  const upcomingVotes: UpcomingVote[] = [];
  let generated = 0;
  let failed = 0;

  const sakerToProcess = saker.slice(0, limit);

  for (const sak of sakerToProcess) {
    const num = generated + failed + 1;
    console.log(`\n[${num}/${sakerToProcess.length}] ${sak.shortTitle.substring(0, 50)}...`);

    // Check if we already have this and should skip
    const existing = existingData.votes.find(v => v.sakId === sak.id);
    if (existing?.article && !regenerateAll) {
      console.log('  → Hopper over (allerede generert)');
      upcomingVotes.push(existing);
      continue;
    }

    // Fetch detailed info
    process.stdout.write('  → Henter detaljer fra API... ');
    const details = await fetchSakDetails(sak.id);
    sak.topics = details.topics || [];
    sak.proposers = details.proposers || [];
    sak.documentUrl = details.documentUrl;
    console.log('✓');

    // Fetch actual proposals
    process.stdout.write('  → Henter dokumentinnhold... ');
    const proposals = await fetchActualProposals(sak.documentUrl, sak.reference);
    console.log(proposals.length > 0 ? `✓ ${proposals.length} punkter` : '✗ Ingen');

    // Generate article
    process.stdout.write('  → Genererer prediksjon med Claude... ');
    const article = await generateArticle(sak, proposals);

    if (article) {
      const vote: UpcomingVote = {
        id: `upcoming-${sak.id}`,
        sakId: sak.id,
        title: sak.title,
        shortTitle: sak.shortTitle,
        category: getCategoryFromCommittee(sak.committee),
        expectedDate: 'Vår 2026', // TODO: Hent faktisk dato
        committee: sak.committee,
        imageUrl: getImageForSak(sak.committee, sak.topics),
        isUpcoming: true,
        sakInfo: sak,
        article,
      };

      upcomingVotes.push(vote);
      generated++;
      console.log(`✓ "${article.articleTitle}"`);
    } else {
      failed++;
      console.log('✗ Feilet');
    }

    // Save after each to avoid data loss
    const cacheData = {
      lastUpdated: new Date().toISOString(),
      votes: upcomingVotes,
    };
    fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));

    // Pause between requests
    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  console.log('\n====================================');
  console.log(`✅ Generert: ${generated} prediksjoner`);
  if (failed > 0) console.log(`❌ Feilet: ${failed}`);
  console.log(`📁 Lagret til: ${cachePath}\n`);
}

main().catch(console.error);
