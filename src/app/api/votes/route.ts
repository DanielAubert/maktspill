import { NextResponse } from 'next/server';
import {
  getSaker,
  getVoteringerForSak,
  getVoteringsResultat,
  aggregateByParty,
  findRebels,
  getCategoryFromSak,
  type StortingetSak,
  type StortingetVotering,
  type PartiResultat,
} from '@/lib/stortinget-api';

export interface ProcessedVote {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  date: string;
  forVotes: number;
  againstVotes: number;
  absent: number;
  passed: boolean;
  voteTopic: string;
  partyResults: Array<{
    party: string;
    shortName: string;
    color: string;
    forVotes: number;
    againstVotes: number;
    rebels: string[];
  }>;
}

// Cache the results
let cachedVotes: ProcessedVote[] | null = null;
let cacheTime: number = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '20');
  const forceRefresh = searchParams.get('refresh') === 'true';

  // Check cache
  if (cachedVotes && !forceRefresh && Date.now() - cacheTime < CACHE_DURATION) {
    return NextResponse.json({
      votes: cachedVotes.slice(0, limit),
      cached: true,
      cacheAge: Math.round((Date.now() - cacheTime) / 1000),
    });
  }

  try {
    const saker = await getSaker();
    const processedVotes: ProcessedVote[] = [];

    // Sort by last updated
    const sortedSaker = saker
      .filter(s => s.status === 'behandlet' || s.status === 'mottatt')
      .sort((a, b) =>
        new Date(b.sist_oppdatert_dato).getTime() - new Date(a.sist_oppdatert_dato).getTime()
      )
      .slice(0, 50); // Check last 50 cases for votes

    for (const sak of sortedSaker) {
      if (processedVotes.length >= limit * 2) break; // Get extra for variety

      try {
        const voteringer = await getVoteringerForSak(sak.id);

        for (const votering of voteringer) {
          if (processedVotes.length >= limit * 2) break;

          // Skip if no real votes
          if (votering.antall_for === 0 && votering.antall_mot === 0) continue;

          try {
            const resultat = await getVoteringsResultat(votering.votering_id);
            const partyResults = aggregateByParty(resultat);
            const rebels = findRebels(partyResults);

            // Create rebel lookup by party
            const rebelsByParty = new Map<string, string[]>();
            for (const rebel of rebels) {
              if (!rebelsByParty.has(rebel.parti)) {
                rebelsByParty.set(rebel.parti, []);
              }
              rebelsByParty.get(rebel.parti)!.push(rebel.navn);
            }

            const processed: ProcessedVote = {
              id: votering.votering_id,
              sakId: sak.id,
              title: sak.tittel || sak.korttittel || 'Ukjent sak',
              shortTitle: sak.korttittel || sak.tittel || 'Ukjent sak',
              description: votering.votering_tema || '',
              category: getCategoryFromSak(sak),
              date: new Date(votering.votering_tid).toLocaleDateString('nb-NO', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
              forVotes: votering.antall_for,
              againstVotes: votering.antall_mot,
              absent: votering.antall_ikke_tilstede,
              passed: votering.vedtatt,
              voteTopic: votering.votering_tema || '',
              partyResults: partyResults.map(p => ({
                party: p.parti,
                shortName: p.shortName,
                color: p.color,
                forVotes: p.forVotes,
                againstVotes: p.againstVotes,
                rebels: rebelsByParty.get(p.shortName) || [],
              })),
            };

            processedVotes.push(processed);
          } catch (e) {
            console.error(`Error processing votering ${votering.votering_id}:`, e);
          }
        }
      } catch (e) {
        console.error(`Error fetching votes for sak ${sak.id}:`, e);
      }
    }

    // Sort by date (most recent first) and filter for interesting votes
    const sortedVotes = processedVotes
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Update cache
    cachedVotes = sortedVotes;
    cacheTime = Date.now();

    return NextResponse.json({
      votes: sortedVotes.slice(0, limit),
      total: sortedVotes.length,
      cached: false,
    });
  } catch (error) {
    console.error('Error fetching votes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch votes from Stortinget API' },
      { status: 500 }
    );
  }
}
