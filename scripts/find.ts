/**
 * Finds up to 3 random Morphoids whose print audit has an error on the given part (whole print).
 *   npx vite-node scripts/find.ts [part name=podbródek]
 */
import { mulberry32, randomGenome, serialize } from '../src/core/genome';
import { planWhole } from '../src/core/print';
import { arg, printReport } from './lib';

const want = arg(0) ?? 'podbródek';
const rnd = mulberry32(7);
let found = 0;
for (let i = 0; i < 400 && found < 3; i++) {
  const g = randomGenome(rnd);
  const rep = printReport(g, planWhole());
  const hit = rep.issues.find((x) => x.severity === 'error' && x.part === want);
  if (hit) { console.log(serialize(g), hit.message); found++; }
}
