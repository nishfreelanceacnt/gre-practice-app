/**
 * Sequentially tops up one section's bank across all difficulties.
 * Run one process per section to parallelize:
 *   node scripts/generate-all.mjs quant 50
 *   node scripts/generate-all.mjs verbal 50
 *   node scripts/generate-all.mjs essay 60
 */
import { spawnSync } from 'child_process';

const section = process.argv[2];
const perDifficulty = parseInt(process.argv[3] ?? '50', 10);

const jobs =
  section === 'essay'
    ? [['--section', 'essay', '--count', String(perDifficulty)]]
    : ['easy', 'medium', 'hard'].map((d) => [
        '--section', section, '--difficulty', d, '--count', String(perDifficulty),
      ]);

for (const jobArgs of jobs) {
  console.log('\n=== node scripts/generate-drills.mjs', jobArgs.join(' '), '===');
  const res = spawnSync('node', ['scripts/generate-drills.mjs', ...jobArgs], {
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    console.error('Job failed, continuing with next difficulty…');
  }
}
console.log('\nAll jobs for', section, 'finished.');
