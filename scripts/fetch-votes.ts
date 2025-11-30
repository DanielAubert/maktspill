/**
 * Script for å hente avstemninger fra Stortinget og cache dem lokalt.
 * Kjør med: npx tsx scripts/fetch-votes.ts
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
  'Uavh': '#666666',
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
  'Uavh': 'Uavhengig',
};

// Copyright-free images from Unsplash for each category
// Multiple unique options per category for variety
const CATEGORY_IMAGES: Record<string, string[]> = {
  'ENERGI': [
    'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&q=80', // power lines sunset
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80', // solar panels
    'https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?w=800&q=80', // wind turbines
    'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800&q=80', // wind farm
    'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=800&q=80', // electricity
    'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=800&q=80', // lightbulb
  ],
  'OLJE': [
    'https://images.unsplash.com/photo-1548613053-22087dd8edb8?w=800&q=80', // oil rig
    'https://images.unsplash.com/photo-1513828583688-c52646db42da?w=800&q=80', // oil platform
    'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=800&q=80', // refinery
    'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=800&q=80', // gas station
    'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=800&q=80', // industrial
  ],
  'MILJØ': [
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80', // forest
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80', // mountains
    'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80', // waterfall
    'https://images.unsplash.com/photo-1518173946687-a4c036bc3c95?w=800&q=80', // nature landscape
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=80', // green leaves
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', // aerial forest
  ],
  'KLIMA': [
    'https://images.unsplash.com/photo-1569163139599-0f4517e36f51?w=800&q=80', // glacier
    'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=800&q=80', // climate protest
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80', // nature
    'https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=800&q=80', // ice
    'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80', // drought
  ],
  'HELSE': [
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80', // hospital
    'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80', // hospital building
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80', // medical
    'https://images.unsplash.com/photo-1551076805-e1869033e561?w=800&q=80', // doctor
    'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800&q=80', // stethoscope
    'https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=800&q=80', // nurse
  ],
  'UTDANNING': [
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80', // graduation
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80', // classroom
    'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80', // students
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80', // library
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80', // teacher
    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80', // books
  ],
  'FORSVAR': [
    'https://images.unsplash.com/photo-1569974507005-6dc61f97fb5c?w=800&q=80', // military
    'https://images.unsplash.com/photo-1580752300992-559f8e10e6c4?w=800&q=80', // fighter jet
    'https://images.unsplash.com/photo-1534704752411-46e083d2ab1a?w=800&q=80', // soldiers
    'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=800&q=80', // navy ship
    'https://images.unsplash.com/photo-1579912437766-7896df6d3cd3?w=800&q=80', // helicopter
    'https://images.unsplash.com/photo-1562564055-71e051d33c19?w=800&q=80', // tank
  ],
  'UTENRIKS': [
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80', // UN flags
    'https://images.unsplash.com/photo-1524850011238-e3d235c7d4c9?w=800&q=80', // globe
    'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=800&q=80', // diplomacy
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80', // world map
    'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?w=800&q=80', // handshake
  ],
  'ØKONOMI': [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80', // finances
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80', // stock market
    'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?w=800&q=80', // money
    'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800&q=80', // charts
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', // business
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80', // suit
  ],
  'SKATT': [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80', // finances
    'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&q=80', // calculator
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80', // documents
    'https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?w=800&q=80', // coins
  ],
  'JUSTIS': [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80', // courthouse
    'https://images.unsplash.com/photo-1575505586569-646b2ca898fc?w=800&q=80', // scales of justice
    'https://images.unsplash.com/photo-1436450412740-6b988f486c6b?w=800&q=80', // gavel
    'https://images.unsplash.com/photo-1568092775154-7fa176a29c0f?w=800&q=80', // law books
    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&q=80', // library
  ],
  'KRIMINALITET': [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80', // courthouse
    'https://images.unsplash.com/photo-1453873531674-2151bcd01707?w=800&q=80', // police
    'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800&q=80', // dark
    'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&q=80', // prison
  ],
  'SAMFERDSEL': [
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80', // bus
    'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&q=80', // road
    'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?w=800&q=80', // train
    'https://images.unsplash.com/photo-1530035415911-95194de4ebcc?w=800&q=80', // airport
    'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80', // city traffic
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80', // bicycle
  ],
  'VEGTRAFIKK': [
    'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80', // city traffic
    'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&q=80', // road
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80', // bicycle
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80', // bus
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80', // car
  ],
  'LANDBRUK': [
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800&q=80', // farm field
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&q=80', // tractor
    'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=800&q=80', // barn
    'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=800&q=80', // cows
    'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&q=80', // vegetables
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&q=80', // farmer
  ],
  'FISKERI': [
    'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80', // fishing boat
    'https://images.unsplash.com/photo-1545450660-3378a7f3a364?w=800&q=80', // fish
    'https://images.unsplash.com/photo-1498654200943-1088dd4438ae?w=800&q=80', // ocean
    'https://images.unsplash.com/photo-1534575557946-e54e475bd6aa?w=800&q=80', // fisherman
  ],
  'ARBEID': [
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&q=80', // office work
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80', // workers
    'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80', // office
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80', // meeting
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', // construction
  ],
  'INNVANDRING': [
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80', // flags
    'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=800&q=80', // people
    'https://images.unsplash.com/photo-1494059980473-813e73ee784b?w=800&q=80', // passport
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800&q=80', // diversity
  ],
  'KULTUR': [
    'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?w=800&q=80', // concert
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800&q=80', // art
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', // museum
    'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&q=80', // theater
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80', // painting
  ],
  'BOLIG': [
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80', // house keys
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80', // house
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80', // apartment
    'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80', // neighborhood
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80', // interior
  ],
  'FAMILIE': [
    'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80', // family
    'https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?w=800&q=80', // children
    'https://images.unsplash.com/photo-1536640712-4d4c36ff0e4e?w=800&q=80', // baby
    'https://images.unsplash.com/photo-1606567595334-d39972c85dfd?w=800&q=80', // playground
  ],
  'PENSJON': [
    'https://images.unsplash.com/photo-1454418747937-bd95bb945625?w=800&q=80', // elderly
    'https://images.unsplash.com/photo-1447069387593-a5de0862481e?w=800&q=80', // retirement
    'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80', // office
    'https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?w=800&q=80', // savings
  ],
  'STORTINGSMELDING': [
    'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80', // parliament
    'https://images.unsplash.com/photo-1577415124269-fc1140815f3f?w=800&q=80', // documents
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80', // signing
    'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&q=80', // meeting room
  ],
  'LOV': [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80', // courthouse
    'https://images.unsplash.com/photo-1575505586569-646b2ca898fc?w=800&q=80', // scales
    'https://images.unsplash.com/photo-1568092775154-7fa176a29c0f?w=800&q=80', // law books
    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&q=80', // library
  ],
  'REPRESENTANTFORSLAG': [
    'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80', // parliament
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&q=80', // discussion
    'https://images.unsplash.com/photo-1577415124269-fc1140815f3f?w=800&q=80', // documents
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80', // meeting
  ],
  'REGJERING': [
    'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80', // parliament
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&q=80', // discussion
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80', // flags
    'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&q=80', // meeting
  ],
  'STATENS': [
    'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80', // parliament
    'https://images.unsplash.com/photo-1577415124269-fc1140815f3f?w=800&q=80', // documents
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80', // government building
  ],
  'DEFAULT': [
    'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&q=80', // parliament building
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80', // flags
    'https://images.unsplash.com/photo-1577415124269-fc1140815f3f?w=800&q=80', // documents
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&q=80', // discussion
    'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&q=80', // meeting
  ],
};

async function fetchJson(endpoint: string) {
  const url = `${BASE_URL}/${endpoint}`;
  console.log(`Fetching: ${url}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  const text = await response.text();
  // Check if response is HTML (error page) instead of JSON
  if (text.startsWith('<!DOCTYPE') || text.startsWith('<html')) {
    throw new Error('Received HTML instead of JSON - endpoint may not exist');
  }
  return JSON.parse(text);
}

function getCurrentSessionId(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  if (month >= 9) {
    return `${year}-${year + 1}`;
  }
  return `${year - 1}-${year}`;
}

// Track used images to ensure variety
const usedImages = new Set<string>();

function getImageForCategory(category: string): string {
  const upper = category.toUpperCase();

  // Find matching category
  let images: string[] = CATEGORY_IMAGES.DEFAULT;
  for (const [key, urls] of Object.entries(CATEGORY_IMAGES)) {
    if (upper.includes(key)) {
      images = urls;
      break;
    }
  }

  // Pick an unused image if possible
  const unusedImages = images.filter(img => !usedImages.has(img));
  const availableImages = unusedImages.length > 0 ? unusedImages : images;

  // Pick random from available
  const selectedImage = availableImages[Math.floor(Math.random() * availableImages.length)];
  usedImages.add(selectedImage);

  return selectedImage;
}

function getCategoryFromSak(sak: any): string {
  // Try to get category from emne_liste
  const emner = sak.emne_liste;
  if (Array.isArray(emner) && emner.length > 0) {
    const hovedemne = emner.find((e: any) => e.er_hovedemne) || emner[0];
    if (hovedemne?.navn) return hovedemne.navn.toUpperCase();
  }
  // Fallback to dokumentgruppe name mapping
  const dokumentgruppeNavn: Record<number, string> = {
    1: 'LOV',
    2: 'STORTINGSMELDING',
    3: 'REDEGJØRELSE',
    4: 'REPRESENTANTFORSLAG',
    5: 'INTERPELLASJON',
    6: 'GRUNNLOVSFORSLAG',
  };
  if (typeof sak.dokumentgruppe === 'number') {
    return dokumentgruppeNavn[sak.dokumentgruppe] || 'STORTINGSSAK';
  }
  return 'STORTINGSSAK';
}

interface CachedVote {
  id: string;
  sakId: string;
  title: string;
  category: string;
  date: string;
  forVotes: number;
  againstVotes: number;
  absent: number;
  passed: boolean;
  imageUrl: string;
  partyResults: Array<{
    party: string;
    shortName: string;
    color: string;
    forVotes: number;
    againstVotes: number;
    absentVotes: number;
    rebels: string[];
  }>;
}

// Vote values from API: 1=ikke_tilstede, 2=for, 3=mot
const VOTE_ABSENT = 1;
const VOTE_FOR = 2;
const VOTE_AGAINST = 3;

function parseStortingetDate(dateStr: string): Date {
  // Parse Stortinget's date format: /Date(1739452196690+0100)/
  const match = dateStr.match(/\/Date\((\d+)/);
  if (match) {
    return new Date(parseInt(match[1]));
  }
  return new Date(dateStr);
}

async function main() {
  console.log('🏛️  Henter avstemninger fra Stortinget...\n');

  // Try multiple sessions to find votes
  const sessions = ['2024-2025', '2023-2024', '2022-2023'];
  const cachedVotes: CachedVote[] = [];
  const maxVotes = 30;
  const maxSakerPerSession = 200;
  const maxVotesPerSak = 2; // Limit votes per sak for variety
  const sakVoteCounts = new Map<string, number>();

  for (const sessionId of sessions) {
    if (cachedVotes.length >= maxVotes) break;

    console.log(`📅 Sjekker sesjon: ${sessionId}\n`);

    try {
      const sakData = await fetchJson(`saker?sesjonid=${sessionId}&format=json`);
      const saker = sakData.saker_liste || [];
      console.log(`📋 Fant ${saker.length} saker i ${sessionId}\n`);

      // Sort by last updated
      const sortedSaker = saker.sort((a: any, b: any) => {
        const dateA = a.sist_oppdatert_dato ? parseStortingetDate(a.sist_oppdatert_dato).getTime() : 0;
        const dateB = b.sist_oppdatert_dato ? parseStortingetDate(b.sist_oppdatert_dato).getTime() : 0;
        return dateB - dateA;
      });

      for (const sak of sortedSaker.slice(0, maxSakerPerSession)) {
        if (cachedVotes.length >= maxVotes) break;

        try {
          const voteData = await fetchJson(`voteringer?sakid=${sak.id}&format=json`);
          const voteringer = voteData.sak_votering_liste || [];

          for (const votering of voteringer) {
            if (cachedVotes.length >= maxVotes) break;
            if (votering.antall_for === 0 && votering.antall_mot === 0) continue;

            // Limit votes per sak for variety
            const sakId = String(sak.id);
            const currentCount = sakVoteCounts.get(sakId) || 0;
            if (currentCount >= maxVotesPerSak) continue;
            sakVoteCounts.set(sakId, currentCount + 1);

            // Fetch detailed results
            const resultatData = await fetchJson(`voteringsresultat?voteringid=${votering.votering_id}&format=json`);
            const representanter = resultatData.voteringsresultat_liste || [];

            // Aggregate by party
            const partyMap = new Map<string, {
              forVotes: number;
              againstVotes: number;
              absentVotes: number;
              reps: Array<{ navn: string; vote: number }>;
            }>();

            for (const rep of representanter) {
              const partyId = rep.representant?.parti?.id || 'Uavh';
              if (!partyMap.has(partyId)) {
                partyMap.set(partyId, { forVotes: 0, againstVotes: 0, absentVotes: 0, reps: [] });
              }
              const party = partyMap.get(partyId)!;
              const vote = rep.votering;

              if (vote === VOTE_FOR) party.forVotes++;
              else if (vote === VOTE_AGAINST) party.againstVotes++;
              else party.absentVotes++;

              const navn = `${rep.representant?.fornavn || ''} ${rep.representant?.etternavn || ''}`.trim();
              party.reps.push({ navn, vote });
            }

            // Find rebels and format party results
            const partyResults: CachedVote['partyResults'] = [];

            for (const [partyId, data] of partyMap) {
              const majorityVote = data.forVotes >= data.againstVotes ? VOTE_FOR : VOTE_AGAINST;
              const rebels: string[] = [];

              // Only find rebels if there's a clear majority
              if (data.forVotes !== data.againstVotes) {
                for (const rep of data.reps) {
                  if (rep.vote !== majorityVote && rep.vote !== VOTE_ABSENT) {
                    rebels.push(rep.navn);
                  }
                }
              }

              partyResults.push({
                party: PARTY_NAMES[partyId] || partyId,
                shortName: partyId,
                color: PARTY_COLORS[partyId] || '#888888',
                forVotes: data.forVotes,
                againstVotes: data.againstVotes,
                absentVotes: data.absentVotes,
                rebels,
              });
            }

            // Sort by total votes (largest parties first)
            partyResults.sort((a, b) => (b.forVotes + b.againstVotes) - (a.forVotes + a.againstVotes));

            const category = getCategoryFromSak(sak);
            const voteDate = parseStortingetDate(votering.votering_tid);

            cachedVotes.push({
              id: String(votering.votering_id),
              sakId: String(sak.id),
              title: sak.korttittel || sak.tittel || 'Ukjent sak',
              category,
              date: voteDate.toLocaleDateString('nb-NO', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
              forVotes: votering.antall_for,
              againstVotes: votering.antall_mot,
              absent: votering.antall_ikke_tilstede,
              passed: votering.vedtatt,
              imageUrl: getImageForCategory(category),
              partyResults,
            });

            console.log(`✅ ${cachedVotes.length}/${maxVotes}: ${sak.korttittel?.substring(0, 50) || sak.id}`);
          }
        } catch (error: any) {
          console.error(`❌ Feil for sak ${sak.id}:`, error.message);
        }
      }
    } catch (error) {
      console.error(`❌ Feil for sesjon ${sessionId}:`, error);
    }
  }

  // Sort by date (newest first)
  cachedVotes.sort((a, b) => {
    const dateA = new Date(a.date.split(' ').reverse().join('-')).getTime();
    const dateB = new Date(b.date.split(' ').reverse().join('-')).getTime();
    return dateB - dateA;
  });

  // Write to cache file
  const cacheDir = path.join(__dirname, '..', 'src', 'data', 'cache');
  const cachePath = path.join(cacheDir, 'votes.json');

  const cacheData = {
    lastUpdated: new Date().toISOString(),
    sessions,
    votes: cachedVotes,
  };

  fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));

  console.log(`\n✨ Ferdig! ${cachedVotes.length} avstemninger lagret til ${cachePath}`);
  console.log(`📅 Sist oppdatert: ${cacheData.lastUpdated}`);
}

main().catch(console.error);
