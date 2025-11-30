const BASE_URL = 'https://data.stortinget.no/eksport';

// Types based on Stortinget API responses
export interface StortingetSak {
  id: string;
  tittel: string;
  korttittel: string;
  type: string;
  status: string;
  behandlet_sesjon_id: string;
  sist_oppdatert_dato: string;
  komite?: {
    id: string;
    navn: string;
  };
  emne_liste?: {
    emne: Array<{
      navn: string;
      underemne_liste?: {
        underemne: Array<{ navn: string }>;
      };
    }>;
  };
  dokumentgruppe: string;
  henvisning: string;
}

export interface StortingetVotering {
  votering_id: string;
  sak_id: string;
  vedtatt: boolean;
  antall_for: number;
  antall_mot: number;
  antall_ikke_tilstede: number;
  votering_tema: string;
  votering_tid: string;
  votering_resultat_type: string;
  president?: {
    fornavn: string;
    etternavn: string;
  };
}

export interface StortingetVoteringsResultat {
  representant_voteringsresultat: Array<{
    fornavn: string;
    etternavn: string;
    parti: {
      id: string;
      navn: string;
    };
    fylke: {
      navn: string;
    };
    votering: string; // 'for', 'mot', 'ikke_tilstede'
  }>;
}

export interface PartiResultat {
  parti: string;
  shortName: string;
  color: string;
  forVotes: number;
  againstVotes: number;
  absentVotes: number;
  representatives: Array<{
    navn: string;
    votering: string;
  }>;
}

// Party colors (official-ish)
const PARTY_COLORS: Record<string, string> = {
  'A': '#EF3340',    // Arbeiderpartiet
  'H': '#0065F0',    // Høyre
  'FrP': '#024F96',  // Fremskrittspartiet
  'Sp': '#00843D',   // Senterpartiet
  'SV': '#EB4036',   // SV
  'V': '#00807B',    // Venstre
  'KrF': '#FFBE00',  // KrF
  'MDG': '#429544',  // MDG
  'R': '#DA0000',    // Rødt
  'PF': '#888888',   // Pasientfokus
  'Uavh': '#666666', // Uavhengig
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

// Fetch with error handling
async function fetchFromStortinget<T>(endpoint: string): Promise<T> {
  const url = `${BASE_URL}/${endpoint}`;
  console.log(`Fetching: ${url}`);

  const response = await fetch(url, {
    headers: {
      'Accept': 'application/json',
    },
    next: { revalidate: 3600 } // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`Stortinget API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Get current session ID (e.g., "2024-2025")
export function getCurrentSessionId(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  // Session starts in October (month 9)
  if (month >= 9) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
}

// Fetch all cases for a session
export async function getSaker(sessionId?: string): Promise<StortingetSak[]> {
  const sesjon = sessionId || getCurrentSessionId();
  const data = await fetchFromStortinget<{ saker_liste: StortingetSak[] }>(
    `saker?sesjonid=${sesjon}&format=json`
  );
  return data.saker_liste || [];
}

// Fetch votes for a specific case
export async function getVoteringerForSak(sakId: string): Promise<StortingetVotering[]> {
  const data = await fetchFromStortinget<{ votering_liste: StortingetVotering[] }>(
    `voteringer?sakid=${sakId}&format=json`
  );
  return data.votering_liste || [];
}

// Fetch detailed voting results
export async function getVoteringsResultat(voteringId: string): Promise<StortingetVoteringsResultat> {
  return fetchFromStortinget<StortingetVoteringsResultat>(
    `voteringsresultat?voteringid=${voteringId}&format=json`
  );
}

// Aggregate results by party
export function aggregateByParty(resultat: StortingetVoteringsResultat): PartiResultat[] {
  const partyMap = new Map<string, PartiResultat>();

  for (const rep of resultat.representant_voteringsresultat || []) {
    const partyId = rep.parti?.id || 'Uavh';

    if (!partyMap.has(partyId)) {
      partyMap.set(partyId, {
        parti: PARTY_NAMES[partyId] || rep.parti?.navn || 'Ukjent',
        shortName: partyId,
        color: PARTY_COLORS[partyId] || '#888888',
        forVotes: 0,
        againstVotes: 0,
        absentVotes: 0,
        representatives: [],
      });
    }

    const party = partyMap.get(partyId)!;
    const vote = rep.votering?.toLowerCase() || '';

    if (vote === 'for') {
      party.forVotes++;
    } else if (vote === 'mot') {
      party.againstVotes++;
    } else {
      party.absentVotes++;
    }

    party.representatives.push({
      navn: `${rep.fornavn} ${rep.etternavn}`,
      votering: vote,
    });
  }

  // Sort by total votes (biggest parties first)
  return Array.from(partyMap.values()).sort(
    (a, b) => (b.forVotes + b.againstVotes) - (a.forVotes + a.againstVotes)
  );
}

// Find rebels (those voting against party majority)
export function findRebels(partyResults: PartiResultat[]): Array<{
  navn: string;
  parti: string;
  votedAgainst: string;
}> {
  const rebels: Array<{ navn: string; parti: string; votedAgainst: string }> = [];

  for (const party of partyResults) {
    const majorityVote = party.forVotes > party.againstVotes ? 'for' : 'mot';

    // Only count as rebels if there's a clear majority
    if (party.forVotes === party.againstVotes) continue;

    for (const rep of party.representatives) {
      if (rep.votering && rep.votering !== majorityVote && rep.votering !== 'ikke_tilstede') {
        rebels.push({
          navn: rep.navn,
          parti: party.shortName,
          votedAgainst: majorityVote === 'for' ? 'flertallet (stemte mot)' : 'flertallet (stemte for)',
        });
      }
    }
  }

  return rebels;
}

// Get category from emne_liste
export function getCategoryFromSak(sak: StortingetSak): string {
  const emne = sak.emne_liste?.emne?.[0];
  if (emne?.navn) {
    return emne.navn.toUpperCase();
  }

  // Fallback to dokumentgruppe
  if (sak.dokumentgruppe) {
    return sak.dokumentgruppe.toUpperCase();
  }

  return 'STORTINGSSAK';
}

// Fetch recent votes with case info (main function for the app)
export async function getRecentVotesWithDetails(limit: number = 10): Promise<Array<{
  sak: StortingetSak;
  votering: StortingetVotering;
  partyResults: PartiResultat[];
  rebels: Array<{ navn: string; parti: string; votedAgainst: string }>;
}>> {
  const saker = await getSaker();
  const results: Array<{
    sak: StortingetSak;
    votering: StortingetVotering;
    partyResults: PartiResultat[];
    rebels: Array<{ navn: string; parti: string; votedAgainst: string }>;
  }> = [];

  // Sort by last updated, most recent first
  const sortedSaker = saker.sort((a, b) =>
    new Date(b.sist_oppdatert_dato).getTime() - new Date(a.sist_oppdatert_dato).getTime()
  );

  for (const sak of sortedSaker) {
    if (results.length >= limit) break;

    try {
      const voteringer = await getVoteringerForSak(sak.id);

      for (const votering of voteringer) {
        if (results.length >= limit) break;

        const resultat = await getVoteringsResultat(votering.votering_id);
        const partyResults = aggregateByParty(resultat);
        const rebels = findRebels(partyResults);

        results.push({
          sak,
          votering,
          partyResults,
          rebels,
        });
      }
    } catch (error) {
      console.error(`Error fetching votes for sak ${sak.id}:`, error);
    }
  }

  return results;
}
