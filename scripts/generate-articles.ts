/**
 * Script for å generere AI-artikler for avstemninger.
 * Kjør med: ANTHROPIC_API_KEY=your-key npx tsx scripts/generate-articles.ts
 */

import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs';
import * as path from 'path';

const client = new Anthropic();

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
    rebels: string[];
  }>;
  article?: Article;
}

interface Article {
  articleTitle?: string;
  summary: string;
  articleText?: string;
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
  generatedAt: string;
}

// Parse command line arguments
const args = process.argv.slice(2);
const regenerate = args.includes('--regenerate');
const limitArg = args.find(a => a.startsWith('--limit='));
const limit = limitArg ? parseInt(limitArg.split('=')[1]) : undefined;

const ARTICLE_PROMPT = `Du er en erfaren politisk journalist for Maktspill.no - en nøytral, faktabasert nettside som forklarer norsk politikk på en engasjerende måte.

Gitt følgende avstemning fra Stortinget, skriv en grundig journalistisk analyse.

AVSTEMNING:
Tittel: {title}
Kategori: {category}
Dato: {date}
Resultat: {result}
For: {forVotes} stemmer
Mot: {againstVotes} stemmer

Partier FOR: {partiesFor}
Partier MOT: {partiesAgainst}

INSTRUKSJONER:
Skriv en JSON-respons med følgende struktur. Skriv som en erfaren journalist - engasjerende, informativt og grundig.
Bruk norsk språk.

{
  "articleTitle": "En fengende, journalistisk overskrift (maks 10 ord, uten anførselstegn)",
  "summary": "En LANG og grundig oppsummering på 4-6 setninger som forklarer saken i detalj. Inkluder bakgrunn, hva som sto på spill, og hvorfor dette er viktig for vanlige folk. Dette skal være ingressen til artikkelen.",
  "articleText": "Hovedteksten til artikkelen på 3-4 avsnitt. Forklar bakgrunnen for saken, hva de ulike partiene mener og hvorfor, hvilke konsekvenser dette har for samfunnet, og gi kontekst. Skriv engasjerende og informativt som en god nyhetsartikkel. Bruk \\n\\n mellom avsnitt.",
  "forSide": {
    "title": "Kort overskrift for FOR-siden",
    "arguments": ["Argument 1 (2-3 setninger)", "Argument 2 (2-3 setninger)", "Argument 3 (2-3 setninger)"],
    "parties": ["Liste over partier som stemte for"]
  },
  "againstSide": {
    "title": "Kort overskrift for MOT-siden",
    "arguments": ["Argument 1 (2-3 setninger)", "Argument 2 (2-3 setninger)", "Argument 3 (2-3 setninger)"],
    "parties": ["Liste over partier som stemte mot"]
  },
  "aiAnalysis": {
    "recommendation": "Kort anbefaling (FOR/MOT/NYANSERT)",
    "reasoning": "Grundig begrunnelse for anbefalingen (3-4 setninger)",
    "alternativeApproach": "Forslag til kompromiss eller bedre løsning (2-3 setninger)"
  }
}

Viktig:
- Skriv som en erfaren journalist - engasjerende, ikke tørr byråkratisk tekst
- Forklar hvorfor dette er viktig for vanlige folk
- Gi kontekst og bakgrunn
- Vær politisk nøytral i oppsummeringen
- Presenter begge siders argumenter rettferdig
- AI-analysen skal være pragmatisk og løsningsorientert
- Svar KUN med gyldig JSON, ingen annen tekst`;

function getPartiesForAgainst(vote: CachedVote): { forParties: string[], againstParties: string[] } {
  const forParties: string[] = [];
  const againstParties: string[] = [];

  for (const party of vote.partyResults) {
    if (party.forVotes > party.againstVotes) {
      forParties.push(party.party);
    } else if (party.againstVotes > party.forVotes) {
      againstParties.push(party.party);
    }
  }

  return { forParties, againstParties };
}

async function generateArticle(vote: CachedVote): Promise<Article> {
  const { forParties, againstParties } = getPartiesForAgainst(vote);

  const prompt = ARTICLE_PROMPT
    .replace('{title}', vote.title)
    .replace('{category}', vote.category)
    .replace('{date}', vote.date)
    .replace('{result}', vote.passed ? 'VEDTATT' : 'FORKASTET')
    .replace('{forVotes}', String(vote.forVotes))
    .replace('{againstVotes}', String(vote.againstVotes))
    .replace('{partiesFor}', forParties.join(', ') || 'Ingen flertall')
    .replace('{partiesAgainst}', againstParties.join(', ') || 'Ingen flertall');

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [
      { role: 'user', content: prompt }
    ]
  });

  const content = response.content[0];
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

  const article = JSON.parse(jsonText) as Omit<Article, 'generatedAt'>;
  return {
    ...article,
    generatedAt: new Date().toISOString()
  };
}

async function main() {
  console.log('📝 Genererer AI-artikler for avstemninger...\n');
  if (regenerate) {
    console.log('🔄 Regenererer alle artikler med oppdatert prompt\n');
  }
  if (limit) {
    console.log(`📊 Begrenser til ${limit} artikler\n`);
  }

  const cachePath = path.join(__dirname, '..', 'src', 'data', 'cache', 'votes.json');
  const cacheData = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
  const votes: CachedVote[] = cacheData.votes;

  // Filter votes that need articles (all if regenerating, or just those without)
  let votesNeedingArticles = regenerate ? votes : votes.filter(v => !v.article);

  // Apply limit if specified
  if (limit && votesNeedingArticles.length > limit) {
    votesNeedingArticles = votesNeedingArticles.slice(0, limit);
  }

  console.log(`📊 ${votesNeedingArticles.length} av ${votes.length} avstemninger vil få artikler\n`);

  if (votesNeedingArticles.length === 0) {
    console.log('✅ Alle avstemninger har allerede artikler!');
    return;
  }

  // Process in batches of 5 for parallel processing
  const batchSize = 5;
  let processed = 0;

  for (let i = 0; i < votesNeedingArticles.length; i += batchSize) {
    const batch = votesNeedingArticles.slice(i, i + batchSize);

    console.log(`\n🔄 Prosesserer batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(votesNeedingArticles.length / batchSize)}...`);

    const results = await Promise.allSettled(
      batch.map(async (vote) => {
        try {
          const article = await generateArticle(vote);
          // Find and update the vote in the original array
          const originalVote = votes.find(v => v.id === vote.id);
          if (originalVote) {
            originalVote.article = article;
          }
          processed++;
          console.log(`  ✅ ${processed}/${votesNeedingArticles.length}: ${vote.title.substring(0, 50)}...`);
          return { success: true, id: vote.id };
        } catch (error: any) {
          console.error(`  ❌ Feil for ${vote.id}: ${error.message}`);
          return { success: false, id: vote.id, error: error.message };
        }
      })
    );

    // Save after each batch
    cacheData.votes = votes;
    cacheData.articlesUpdated = new Date().toISOString();
    fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));
  }

  console.log(`\n✨ Ferdig! ${processed} artikler generert.`);
  console.log(`📅 Lagret til: ${cachePath}`);
}

main().catch(console.error);
