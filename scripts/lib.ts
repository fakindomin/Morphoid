/** Shared helpers for the developer scripts in this folder (run them with `npx vite-node scripts/<name>.ts`). */
import { defaultGenome, parse, type MorphotypeGenome } from '../src/core/genome';
import { restGeometry } from '../src/core/art/rest';
import { analyzePrint, planModular, planWhole, type PrintPlan, type PrintReport } from '../src/core/print';

/** The command-line argument at `i` (0 = the first one after the script name). */
export const arg = (i: number): string | undefined => process.argv[2 + i];

/** A numeric argument, or `fallback` when it is missing. */
export const numArg = (i: number, fallback: number): number => Number(arg(i) ?? fallback);

/** 'modular' -> the modular print plan, anything else -> printing in one piece. */
export const planArg = (i: number): PrintPlan => (arg(i) === 'modular' ? planModular() : planWhole());

/** A DNA code argument ('default' or missing = the default Morphoid); a bad code stops the script with the reason. */
export function genomeArg(i: number): MorphotypeGenome {
  const code = arg(i);
  if (!code || code === 'default') return defaultGenome();
  return parseOrExit(code);
}

/** Parses a DNA code; a bad code stops the script with the reason. */
export function parseOrExit(code: string): MorphotypeGenome {
  const r = parse(code);
  if (r.ok) return r.genome;
  console.error(`Bad DNA code "${code}": ${r.message}`);
  process.exit(1);
}

/** The print audit of a creature at rest, as the studio shows it. */
export function printReport(g: MorphotypeGenome, plan: PrintPlan): PrintReport {
  const { rig, paths } = restGeometry(g);
  return analyzePrint(paths, rig, plan);
}
