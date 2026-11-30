/**
 * The solid parts of a Morphoid's side view with the print issues marked, as an SVG in mm.
 *   npx vite-node scripts/debug-svg.ts [DNA code|default] [out.svg=debug.svg] [whole|modular]
 */
import { writeFileSync } from 'node:fs';
import { analyzePrint, PRINT_SOLID_SLOTS } from '../src/core/print';
import { restGeometry } from '../src/core/art/rest';
import { arg, genomeArg, planArg } from './lib';

const g = genomeArg(0);
const { rig, paths } = restGeometry(g);
const rep = analyzePrint(paths, rig, planArg(2));
const S = 8, X0 = 60, H = 90;
const to = (x: number, y: number) => [(X0 - x) * S, (H - y) * S] as const;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(X0 + 80) * S}" height="${(H + 4) * S}" style="background:#fff">`;
svg += `<line x1="0" x2="${(X0 + 80) * S}" y1="${H * S}" y2="${H * S}" stroke="#08f" stroke-width="2"/>`;
for (const id of PRINT_SOLID_SLOTS) {
  const d = paths[id].d(to);
  if (d) svg += `<path d="${d}" fill="#9cb" fill-opacity=".55" stroke="#243" stroke-width="1"/>`;
}
for (const i of rep.issues) {
  const [x, y] = to(...i.at);
  svg += `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="red" stroke-width="3"/><text x="${x + 12}" y="${y}" font-size="14" fill="red">${i.code} ${i.part} ${i.size.toFixed(1)}</text>`;
}
writeFileSync(arg(1) ?? 'debug.svg', svg + '</svg>');
console.log(rep.issues.map((i) => `${i.code} ${i.part} @${i.at.map((v) => v.toFixed(1))} ${i.size.toFixed(1)}`).join('\n'));
