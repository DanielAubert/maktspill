/**
 * Script for å slå sammen genererte artikler med votes.json
 * Kjør med: npx tsx scripts/merge-articles.ts
 */

import * as fs from 'fs';
import * as path from 'path';

const articlesDir = path.join(__dirname, '..', 'src', 'data', 'articles');
const cachePath = path.join(__dirname, '..', 'src', 'data', 'cache', 'votes.json');

function main() {
  console.log('📝 Slår sammen artikler med votes.json...\n');

  // Read cache
  const cacheData = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
  const votes = cacheData.votes;

  // Read all article files
  const articleFiles = fs.readdirSync(articlesDir).filter(f => f.endsWith('.json'));
  console.log(`📄 Fant ${articleFiles.length} artikkelfiler\n`);

  let merged = 0;
  for (const file of articleFiles) {
    const voteId = file.replace('.json', '');
    const articlePath = path.join(articlesDir, file);

    try {
      const article = JSON.parse(fs.readFileSync(articlePath, 'utf-8'));

      // Find all votes with this ID and add article
      for (const vote of votes) {
        if (vote.id === voteId && !vote.article) {
          vote.article = article;
          merged++;
          console.log(`✅ Lagt til artikkel for vote ${voteId}: ${vote.title.substring(0, 40)}...`);
        }
      }
    } catch (error: any) {
      console.error(`❌ Feil for ${file}: ${error.message}`);
    }
  }

  // Save updated cache
  cacheData.articlesUpdated = new Date().toISOString();
  fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));

  console.log(`\n✨ Ferdig! ${merged} artikler slått sammen.`);

  // Count votes without articles
  const withoutArticles = votes.filter((v: any) => !v.article).length;
  console.log(`📊 ${votes.length - withoutArticles}/${votes.length} avstemninger har artikler.`);
}

main();
