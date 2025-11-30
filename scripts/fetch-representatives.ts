/**
 * Script for å hente alle representanter fra Stortinget.
 * Kjør med: npx tsx scripts/fetch-representatives.ts
 */

import * as fs from 'fs';
import * as path from 'path';

const BASE_URL = 'https://data.stortinget.no/eksport';

// Party colors and info
const PARTY_INFO: Record<string, { name: string; color: string; order: number }> = {
  'A': { name: 'Arbeiderpartiet', color: '#EF3340', order: 1 },
  'H': { name: 'Høyre', color: '#0065F0', order: 2 },
  'Sp': { name: 'Senterpartiet', color: '#00843D', order: 3 },
  'FrP': { name: 'Fremskrittspartiet', color: '#024F96', order: 4 },
  'SV': { name: 'Sosialistisk Venstreparti', color: '#EB4036', order: 5 },
  'R': { name: 'Rødt', color: '#DA0000', order: 6 },
  'V': { name: 'Venstre', color: '#00807B', order: 7 },
  'MDG': { name: 'Miljøpartiet De Grønne', color: '#429544', order: 8 },
  'KrF': { name: 'Kristelig Folkeparti', color: '#FFBE00', order: 9 },
  'PF': { name: 'Pasientfokus', color: '#888888', order: 10 },
};

interface ApiRepresentant {
  id: string;
  fornavn: string;
  etternavn: string;
  parti: {
    id: string;
    navn: string;
  };
  fylke: {
    id: string;
    navn: string;
  };
  kjoenn: number; // 0 = mann, 1 = kvinne
  foedselsdato: string;
  vara_representant: boolean;
}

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

async function fetchRepresentatives(): Promise<Representative[]> {
  console.log('Henter representanter fra Stortinget API...');

  // Fetch current session representatives
  const response = await fetch(`${BASE_URL}/representanter?format=json`);

  if (!response.ok) {
    throw new Error(`Failed to fetch representatives: ${response.status}`);
  }

  const data = await response.json();
  const apiReps: ApiRepresentant[] = data.representanter_liste;

  console.log(`Fant ${apiReps.length} representanter`);

  const representatives: Representative[] = apiReps.map(rep => {
    const partyId = rep.parti?.id || 'Ukjent';
    const partyInfo = PARTY_INFO[partyId] || { name: rep.parti?.navn || 'Ukjent', color: '#888888', order: 99 };

    // Calculate age - handle .NET JSON date format /Date(timestamp)/
    // Note: timestamps can be negative for dates before 1970
    let age = 0;
    let birthDateStr = rep.foedselsdato;
    if (rep.foedselsdato) {
      const match = rep.foedselsdato.match(/\/Date\((-?\d+)/);
      if (match) {
        const timestamp = parseInt(match[1], 10);
        const birthDate = new Date(timestamp);
        birthDateStr = birthDate.toISOString().split('T')[0];
        const today = new Date();
        age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
      }
    }

    return {
      id: rep.id,
      firstName: rep.fornavn,
      lastName: rep.etternavn,
      fullName: `${rep.fornavn} ${rep.etternavn}`,
      party: partyId,
      partyName: partyInfo.name,
      partyColor: partyInfo.color,
      county: rep.fylke?.navn || 'Ukjent',
      gender: rep.kjoenn === 1 ? 'kvinne' : 'mann',
      birthDate: birthDateStr,
      age,
      imageUrl: `https://www.stortinget.no/Personimages/PersonImages_ExtraLarge/${rep.id}_ekstrastort.jpg`,
      isSubstitute: rep.vara_representant || false,
    };
  });

  // Sort by party order, then by last name
  representatives.sort((a, b) => {
    const partyOrderA = PARTY_INFO[a.party]?.order || 99;
    const partyOrderB = PARTY_INFO[b.party]?.order || 99;
    if (partyOrderA !== partyOrderB) return partyOrderA - partyOrderB;
    return a.lastName.localeCompare(b.lastName, 'nb');
  });

  return representatives;
}

async function fetchBiography(repId: string): Promise<any> {
  try {
    const response = await fetch(`${BASE_URL}/kodetbiografi?personid=${repId}&format=json`);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function generateBioSummary(rep: Representative, bioData: any): Representative['bio'] {
  if (!bioData) return undefined;

  // Extract education (type 10)
  const education: string[] = [];
  const higherEducation: { navn: string; merknad?: string; fra_aar: number; til_aar: number }[] = [];

  // Extract professional experience (type 20)
  const professionalExperience: { navn: string; fra_aar: number; til_aar: number }[] = [];

  // Extract awards (type 40)
  const awards: string[] = [];

  if (bioData.utdanning_yrke_kodet_liste) {
    for (const item of bioData.utdanning_yrke_kodet_liste) {
      if (!item.navn) continue;

      if (item.type === '10') { // Education
        education.push(item.navn);
        // Check if it's higher education
        const lowerName = item.navn.toLowerCase();
        if (lowerName.includes('universitet') || lowerName.includes('høgskole') ||
            lowerName.includes('høyskole') || lowerName.includes('college') ||
            lowerName.includes('institut') || lowerName.includes('school') ||
            lowerName.includes('skolen') && (item.merknad || item.fra_aar > 1980)) {
          higherEducation.push({
            navn: item.navn,
            merknad: item.merknad,
            fra_aar: item.fra_aar,
            til_aar: item.til_aar
          });
        }
      } else if (item.type === '20') { // Professional experience
        professionalExperience.push({
          navn: item.navn,
          fra_aar: item.fra_aar,
          til_aar: item.til_aar > 0 ? item.til_aar : new Date().getFullYear()
        });
      } else if (item.type === '40') { // Awards
        awards.push(item.navn);
      }
    }
  }

  // Extract government positions (ministers, etc.)
  const governmentPositions: { verv: string; departement: string; fra_aar: number; til_aar: number }[] = [];
  const committees: string[] = [];
  const currentCommittees: string[] = [];

  if (bioData.stortingsverv_kodet_liste) {
    const now = Date.now();
    for (const verv of bioData.stortingsverv_kodet_liste) {
      if (verv.komite_type === 'REGJ' && verv.verv) {
        // Government position (minister, statssekretær)
        governmentPositions.push({
          verv: verv.verv,
          departement: verv.komite_navn,
          fra_aar: verv.fra_aar,
          til_aar: verv.til_aar > 0 ? verv.til_aar : new Date().getFullYear()
        });
      } else if (verv.komite_type === 'FAG' && verv.komite_navn) {
        // Committee membership
        const tilDato = verv.til_dato?.match(/\/Date\((\d+)/);
        const endTime = tilDato ? parseInt(tilDato[1], 10) : 0;
        if (endTime > now || endTime < 0) {
          currentCommittees.push(`${verv.verv} i ${verv.komite_navn}`);
        }
        if (!committees.includes(verv.komite_navn)) {
          committees.push(verv.komite_navn);
        }
      }
    }
  }

  // Get first elected year
  let firstElectedYear = 0;
  if (bioData.stortingsperiode_kodet_liste?.length > 0) {
    const sorted = [...bioData.stortingsperiode_kodet_liste].sort((a, b) => {
      const aMatch = a.fra_dato?.match(/\/Date\((\d+)/);
      const bMatch = b.fra_dato?.match(/\/Date\((\d+)/);
      return (aMatch ? parseInt(aMatch[1]) : 0) - (bMatch ? parseInt(bMatch[1]) : 0);
    });
    const firstMatch = sorted[0]?.fra_dato?.match(/\/Date\((\d+)/);
    if (firstMatch) {
      firstElectedYear = new Date(parseInt(firstMatch[1])).getFullYear();
    }
  }

  // Calculate years in parliament
  let yearsInParliament = 0;
  if (bioData.personalia_kodet?.ansiennitet_aar) {
    yearsInParliament = bioData.personalia_kodet.ansiennitet_aar;
  }

  // Get birth place
  let birthPlace = '';
  if (bioData.personalia_kodet?.foede_kommune) {
    birthPlace = bioData.personalia_kodet.foede_kommune;
  }

  // Extract party roles
  const partyRoles: string[] = [];
  if (bioData.verv_kodet_liste) {
    for (const verv of bioData.verv_kodet_liste) {
      if (verv.type === 'parti' && verv.verv && verv.organisasjon) {
        const role = `${verv.verv} i ${verv.organisasjon}`;
        if (!partyRoles.includes(role)) {
          partyRoles.push(role);
        }
      }
    }
  }

  // Extract published books
  const books: string[] = [];
  if (bioData.litteratur_kodet_liste) {
    for (const book of bioData.litteratur_kodet_liste) {
      if (book.tittel && book.type === 'Forfatter') {
        books.push(`«${book.tittel}» (${book.aar})`);
      }
    }
  }

  // Generate rich summary text (at least 4 sentences)
  const summaryParts: string[] = [];

  // Sentence 1: Basic intro with party and county
  let intro = `${rep.fullName} representerer ${rep.partyName} på Stortinget`;
  if (rep.county) {
    intro += `, valgt inn fra ${rep.county}`;
  }
  intro += '.';
  summaryParts.push(intro);

  // Sentence 2: Parliamentary experience and first election
  if (yearsInParliament > 0 || firstElectedYear > 0) {
    let experienceSentence = '';
    if (firstElectedYear > 0 && yearsInParliament > 0) {
      experienceSentence = `${rep.gender === 'kvinne' ? 'Hun' : 'Han'} ble første gang valgt inn på Stortinget i ${firstElectedYear} og har ${yearsInParliament} års erfaring som folkevalgt.`;
    } else if (yearsInParliament > 0) {
      experienceSentence = `${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har ${yearsInParliament} års erfaring på Stortinget.`;
    } else if (firstElectedYear > 0) {
      experienceSentence = `${rep.gender === 'kvinne' ? 'Hun' : 'Han'} ble første gang valgt inn på Stortinget i ${firstElectedYear}.`;
    }
    if (experienceSentence) summaryParts.push(experienceSentence);
  }

  // Sentence 3: Government positions (if any - very interesting!)
  if (governmentPositions.length > 0) {
    // Sort by importance (minister > statssekretær) and recency
    const ministerPositions = governmentPositions.filter(p =>
      p.verv.toLowerCase().includes('minister') || p.verv.toLowerCase().includes('statsråd')
    );
    const otherGovPositions = governmentPositions.filter(p =>
      !p.verv.toLowerCase().includes('minister') && !p.verv.toLowerCase().includes('statsråd')
    );

    if (ministerPositions.length > 0) {
      const positions = ministerPositions.map(p => `${p.verv} (${p.fra_aar}-${p.til_aar})`);
      if (positions.length === 1) {
        summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har tjenestegjort som ${positions[0].toLowerCase()}.`);
      } else {
        summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har hatt flere ministerposter, inkludert ${positions.slice(0, 2).join(' og ').toLowerCase()}.`);
      }
    } else if (otherGovPositions.length > 0) {
      summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har tjenestegjort i regjeringsapparatet som ${otherGovPositions[0].verv.toLowerCase()}.`);
    }
  }

  // Sentence 4: Current committee work
  if (currentCommittees.length > 0) {
    summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} er for tiden ${currentCommittees[0].toLowerCase()}.`);
  } else if (committees.length > 0) {
    summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har sittet i ${committees.slice(0, 2).join(' og ')}.`);
  }

  // Sentence 5: Education background
  if (higherEducation.length > 0) {
    const topEdu = higherEducation[higherEducation.length - 1];
    let eduText = `Utdannet ved ${topEdu.navn}`;
    if (topEdu.merknad) {
      eduText += ` (${topEdu.merknad})`;
    }
    eduText += '.';
    summaryParts.push(eduText);
  }

  // Sentence 6: Professional background (if interesting)
  const interestingJobs = professionalExperience.filter(job => {
    const lowerName = job.navn.toLowerCase();
    return lowerName.includes('direktør') || lowerName.includes('leder') ||
           lowerName.includes('minister') || lowerName.includes('sekretær') ||
           lowerName.includes('advokat') || lowerName.includes('lege') ||
           lowerName.includes('professor') || lowerName.includes('forsker') ||
           lowerName.includes('ordfører') || lowerName.includes('rådmann') ||
           lowerName.includes('general') || lowerName.includes('who') ||
           lowerName.includes('røde kors') || lowerName.includes('fn');
  });

  if (interestingJobs.length > 0 && summaryParts.length < 5) {
    const topJob = interestingJobs[interestingJobs.length - 1];
    summaryParts.push(`Før politikken arbeidet ${rep.gender === 'kvinne' ? 'hun' : 'han'} blant annet som ${topJob.navn.toLowerCase()}.`);
  }

  // Sentence 7: Party leadership role (if any)
  const leaderRoles = partyRoles.filter(r => r.toLowerCase().includes('leder'));
  if (leaderRoles.length > 0 && summaryParts.length < 5) {
    summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har også vært ${leaderRoles[0].toLowerCase()}.`);
  }

  // Sentence 8: Books (if any - interesting!)
  if (books.length > 0 && summaryParts.length < 6) {
    if (books.length === 1) {
      summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har utgitt boken ${books[0]}.`);
    } else {
      summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} har utgitt flere bøker, blant annet ${books[0]}.`);
    }
  }

  // Sentence 9: Birth place (if we need more content)
  if (birthPlace && summaryParts.length < 4) {
    summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} er født i ${birthPlace}.`);
  }

  // Ensure we have at least 4 sentences by adding generic content if needed
  if (summaryParts.length < 4) {
    if (rep.age) {
      summaryParts.push(`${rep.firstName} er ${rep.age} år gammel.`);
    }
    if (summaryParts.length < 4 && birthPlace) {
      summaryParts.push(`${rep.gender === 'kvinne' ? 'Hun' : 'Han'} kommer opprinnelig fra ${birthPlace}.`);
    }
  }

  const summary = summaryParts.join(' ');

  return {
    birthPlace: birthPlace || undefined,
    education: education.slice(-3),
    committees,
    yearsInParliament,
    currentRole: currentCommittees[0],
    previousRoles: partyRoles.slice(0, 5),
    summary,
  };
}

async function main() {
  console.log('Starter henting av representanter...\n');

  const representatives = await fetchRepresentatives();

  // Fetch biographies for each representative
  console.log('\nHenter biografier...');
  let bioCount = 0;
  for (let i = 0; i < representatives.length; i++) {
    const rep = representatives[i];
    process.stdout.write(`\r  ${i + 1}/${representatives.length} - ${rep.fullName}                    `);

    const bioData = await fetchBiography(rep.id);
    if (bioData) {
      rep.bio = generateBioSummary(rep, bioData);
      if (rep.bio) bioCount++;
    }

    // Small delay to not overload API
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  console.log(`\n  ${bioCount} biografier hentet`);

  // Group by party for summary
  const byParty = representatives.reduce((acc, rep) => {
    if (!acc[rep.party]) acc[rep.party] = [];
    acc[rep.party].push(rep);
    return acc;
  }, {} as Record<string, Representative[]>);

  console.log('\nRepresentanter per parti:');
  for (const [party, reps] of Object.entries(byParty)) {
    const partyInfo = PARTY_INFO[party] || { name: party };
    console.log(`  ${partyInfo.name}: ${reps.length}`);
  }

  // Save to cache
  const cachePath = path.join(__dirname, '..', 'src', 'data', 'cache', 'representatives.json');

  const cacheData = {
    lastUpdated: new Date().toISOString(),
    totalCount: representatives.length,
    parties: Object.entries(byParty).map(([id, reps]) => ({
      id,
      name: PARTY_INFO[id]?.name || id,
      color: PARTY_INFO[id]?.color || '#888888',
      count: reps.length,
    })).sort((a, b) => (PARTY_INFO[a.id]?.order || 99) - (PARTY_INFO[b.id]?.order || 99)),
    representatives,
  };

  fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));

  console.log(`\n✅ ${representatives.length} representanter lagret til ${cachePath}`);
}

main().catch(console.error);
