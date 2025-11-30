/**
 * Script for å hente høringer fra Stortinget og cache dem lokalt.
 * Kjør med: npx tsx scripts/fetch-hearings.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import { XMLParser } from 'fast-xml-parser';

const BASE_URL = 'https://data.stortinget.no/eksport';

// Committee colors (mapped to relevant political areas)
const COMMITTEE_COLORS: Record<string, string> = {
  'Arbeids- og sosialkomiteen': '#EF3340',
  'Energi- og miljøkomiteen': '#429544',
  'Familie- og kulturkomiteen': '#9B59B6',
  'Finanskomiteen': '#0065F0',
  'Helse- og omsorgskomiteen': '#E74C3C',
  'Justiskomiteen': '#1A2B4C',
  'Kommunal- og forvaltningskomiteen': '#00807B',
  'Kontroll- og konstitusjonskomiteen': '#2C3E50',
  'Næringskomiteen': '#F39C12',
  'Transport- og kommunikasjonskomiteen': '#3498DB',
  'Utdannings- og forskningskomiteen': '#8E44AD',
  'Utenriks- og forsvarskomiteen': '#024F96',
};

// Category images for hearings
const HEARING_IMAGES: Record<string, string[]> = {
  'statsbudsjett': [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80', // calculator money
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80', // coins
    'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&q=80', // budget
  ],
  'helse': [
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80',
    'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80',
  ],
  'miljø': [
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
  ],
  'utdanning': [
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
  ],
  'justis': [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80',
    'https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=800&q=80',
  ],
  'næring': [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80',
  ],
  'transport': [
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
    'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&q=80',
  ],
  'default': [
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&q=80', // parliament
    'https://images.unsplash.com/photo-1577415124269-fc1140a69e91?w=800&q=80', // meeting
  ],
};

interface RawHearing {
  id: string;
  horing_sak_info_liste?: {
    horing_sak_info?: {
      sak_id?: string;
      sak_korttittel?: string;
      sak_tittel?: string;
      sak_henvisning?: string;
    } | Array<{
      sak_id?: string;
      sak_korttittel?: string;
      sak_tittel?: string;
      sak_henvisning?: string;
    }>;
  };
  komite?: {
    navn?: string;
    id?: string;
  };
  horing_status?: string;
  status?: string;
  start_dato?: string;
  anmodningsfrist_dato_tid?: string;
  innspillsfrist?: string;
  soknadfrist_dato?: string;
  skriftlig?: boolean | string;
  horingstidspunkt_liste?: {
    horingstidspunkt?: {
      sted?: string;
      tidspunkt?: string;
    } | Array<{
      sted?: string;
      tidspunkt?: string;
    }>;
  };
  type?: string;
}

interface SakInfo {
  type: string;
  reference: string;
  topics: string[];
  proposers: Array<{ name: string; party: string; county: string }>;
  documentUrl?: string;
  stortingetUrl: string;
}

interface ProcessedHearing {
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
  article?: {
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
  };
}

function getImageForHearing(title: string, committee: string): string {
  const titleLower = title.toLowerCase();
  const committeeLower = committee.toLowerCase();

  if (titleLower.includes('statsbudsjett')) {
    const images = HEARING_IMAGES['statsbudsjett'];
    return images[Math.floor(Math.random() * images.length)];
  }
  if (committeeLower.includes('helse')) {
    const images = HEARING_IMAGES['helse'];
    return images[Math.floor(Math.random() * images.length)];
  }
  if (committeeLower.includes('miljø') || committeeLower.includes('energi')) {
    const images = HEARING_IMAGES['miljø'];
    return images[Math.floor(Math.random() * images.length)];
  }
  if (committeeLower.includes('utdanning')) {
    const images = HEARING_IMAGES['utdanning'];
    return images[Math.floor(Math.random() * images.length)];
  }
  if (committeeLower.includes('justis')) {
    const images = HEARING_IMAGES['justis'];
    return images[Math.floor(Math.random() * images.length)];
  }
  if (committeeLower.includes('næring')) {
    const images = HEARING_IMAGES['næring'];
    return images[Math.floor(Math.random() * images.length)];
  }
  if (committeeLower.includes('transport')) {
    const images = HEARING_IMAGES['transport'];
    return images[Math.floor(Math.random() * images.length)];
  }

  const defaultImages = HEARING_IMAGES['default'];
  return defaultImages[Math.floor(Math.random() * defaultImages.length)];
}

function getCommitteeColor(committee: string): string {
  for (const [name, color] of Object.entries(COMMITTEE_COLORS)) {
    if (committee.includes(name) || name.includes(committee)) {
      return color;
    }
  }
  return '#1A2B4C';
}

function calculateStatus(deadline: string, startDate: string): 'åpen' | 'pågår' | 'avsluttet' {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const startDateObj = new Date(startDate);

  if (now < startDateObj && now < deadlineDate) {
    return 'åpen';
  } else if (now >= startDateObj && now <= deadlineDate) {
    return 'pågår';
  }
  return 'avsluttet';
}

function calculateDaysUntilDeadline(deadline: string): number {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffTime = deadlineDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

async function fetchSakInfo(sakId: string, parser: XMLParser): Promise<SakInfo | undefined> {
  if (!sakId) return undefined;

  try {
    const response = await fetch(`${BASE_URL}/sak?sakid=${sakId}`);
    const xmlText = await response.text();
    const result = parser.parse(xmlText);
    const sak = result.detaljert_sak;

    if (!sak) return undefined;

    // Extract topics
    const emnerList = sak.emne_liste?.emne;
    const topics: string[] = [];
    if (emnerList) {
      const emneArray = Array.isArray(emnerList) ? emnerList : [emnerList];
      emneArray.forEach((e: { navn?: string; er_hovedemne?: boolean }) => {
        if (e.navn) topics.push(e.navn);
      });
    }

    // Extract proposers (nested inside sak_opphav)
    const forslagstillerList = sak.sak_opphav?.forslagstiller_liste?.representant;
    const proposers: Array<{ name: string; party: string; county: string }> = [];
    if (forslagstillerList) {
      const forslagstillerArray = Array.isArray(forslagstillerList) ? forslagstillerList : [forslagstillerList];
      forslagstillerArray.forEach((f: { fornavn?: string; etternavn?: string; parti?: { navn?: string }; fylke?: { navn?: string } }) => {
        proposers.push({
          name: `${f.fornavn || ''} ${f.etternavn || ''}`.trim(),
          party: f.parti?.navn || '',
          county: f.fylke?.navn || '',
        });
      });
    }

    return {
      type: sak.dokumentgruppe || sak.type || '',
      reference: sak.henvisning || '',
      topics,
      proposers,
      documentUrl: sak.publikasjon_referanse_liste?.publikasjon_referanse?.lenke_url || undefined,
      stortingetUrl: `https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=${sakId}`,
    };
  } catch (error) {
    console.error(`Feil ved henting av sak ${sakId}:`, error);
    return undefined;
  }
}

// Helper to add delay between API calls
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchHearings(): Promise<ProcessedHearing[]> {
  console.log('Henter høringer fra Stortinget...');

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    removeNSPrefix: true, // Remove namespace prefix
  });

  const response = await fetch(`${BASE_URL}/horinger`);
  const xmlText = await response.text();

  const result = parser.parse(xmlText);
  const hearings = result.horinger_oversikt?.horinger_liste?.horing || [];
  const hearingArray = Array.isArray(hearings) ? hearings : [hearings];

  console.log(`Fant ${hearingArray.length} høringer`);

  const processedHearings: ProcessedHearing[] = [];

  for (let i = 0; i < hearingArray.length; i++) {
    const h = hearingArray[i] as RawHearing;
    const committee = h.komite?.navn || 'Ukjent komité';

    // Get sak info from nested structure
    const sakInfoList = h.horing_sak_info_liste?.horing_sak_info;
    const basicSakInfo = Array.isArray(sakInfoList) ? sakInfoList[0] : sakInfoList;

    const title = basicSakInfo?.sak_tittel || basicSakInfo?.sak_korttittel || 'Ukjent tittel';
    const shortTitle = basicSakInfo?.sak_korttittel || title;
    const sakId = basicSakInfo?.sak_id || '';

    const deadline = h.innspillsfrist || h.anmodningsfrist_dato_tid || h.start_dato || '';
    const startDate = h.start_dato || '';
    const isWritten = h.skriftlig === true || h.skriftlig === 'true';

    // Get location from horingstidspunkt_liste
    const tidspunktList = h.horingstidspunkt_liste?.horingstidspunkt;
    const tidspunkt = Array.isArray(tidspunktList) ? tidspunktList[0] : tidspunktList;
    const location = tidspunkt?.sted || (isWritten ? 'Skriftlig' : 'Stortinget');

    // Fetch detailed sak info for open hearings (limit to first 30 to avoid rate limiting)
    let sakInfo: SakInfo | undefined;
    const hearingStatus = calculateStatus(deadline, startDate);
    if (sakId && (hearingStatus !== 'avsluttet' || i < 30)) {
      process.stdout.write(`\rHenter saksinfo ${i + 1}/${hearingArray.length}...`);
      sakInfo = await fetchSakInfo(sakId, parser);
      await delay(100); // Be nice to the API
    }

    processedHearings.push({
      id: String(h.id),
      sakId: String(sakId),
      title,
      shortTitle,
      committee,
      committeeColor: getCommitteeColor(committee),
      status: hearingStatus,
      startDate,
      deadline,
      applicationDeadline: h.soknadfrist_dato || h.anmodningsfrist_dato_tid || '',
      isWritten,
      location,
      imageUrl: getImageForHearing(title, committee),
      daysUntilDeadline: calculateDaysUntilDeadline(deadline),
      sakInfo,
    });
  }
  console.log(''); // New line after progress

  // Sort by deadline (most urgent first), then by status
  return processedHearings.sort((a, b) => {
    // Prioritize open hearings
    if (a.status !== b.status) {
      const statusOrder = { 'åpen': 0, 'pågår': 1, 'avsluttet': 2 };
      return statusOrder[a.status] - statusOrder[b.status];
    }
    // Then by days until deadline
    return a.daysUntilDeadline - b.daysUntilDeadline;
  });
}

async function main() {
  try {
    const hearings = await fetchHearings();

    const openHearings = hearings.filter(h => h.status === 'åpen' || h.status === 'pågår');
    const closedHearings = hearings.filter(h => h.status === 'avsluttet');

    console.log(`\nÅpne/pågående høringer: ${openHearings.length}`);
    console.log(`Avsluttede høringer: ${closedHearings.length}`);

    // Cache data
    const cacheDir = path.join(process.cwd(), 'src/data/cache');
    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    const cacheData = {
      lastUpdated: new Date().toISOString(),
      totalCount: hearings.length,
      openCount: openHearings.length,
      hearings,
    };

    fs.writeFileSync(
      path.join(cacheDir, 'hearings.json'),
      JSON.stringify(cacheData, null, 2)
    );

    console.log('\n✅ Høringer cachet til src/data/cache/hearings.json');

  } catch (error) {
    console.error('Feil ved henting av høringer:', error);
    process.exit(1);
  }
}

main();
