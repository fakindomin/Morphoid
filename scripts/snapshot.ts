/**
 * A fingerprint of everything the studio makes, for checking that a refactor changes nothing: for 41 Morphoids (the
 * default, every preset, random and surprise ones) the DNA round trip, name, rig, 2D paths, 3D parts, views, print
 * reports, the sketch's drawing calls, the preview solid and, with `full`, the bytes of every STL, ZIP and 3MF file of
 * 10 of them; plus every radial-menu thumbnail. Run it before and after a change and compare the two files.
 *   npx vite-node scripts/snapshot.ts <out.json> [full]
 */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { defaultGenome, mulberry32, randomGenome, surpriseGenome, serialize, parse, creatureName, PRESETS, presetGenome, withoutSculpt, type MorphotypeGenome } from '../src/core/genome';
import { solveRig } from '../src/core/rig';
import { targetPose } from '../src/core/art/pose';
import { buildPaths } from '../src/core/art/shapes';
import { buildParts3D } from '../src/core/art/spec3d';
import { projectViews } from '../src/core/art/views';
import { analyzePrint, planModular, planWhole } from '../src/core/print';
import { bake } from '../src/core/bake/bake';
import { exportFiles, exportBundle } from '../src/core/bake/orient';
import { unzipSync } from 'fflate';
import { export3mf } from '../src/core/bake/threemf';
import { previewSolid } from '../src/core/bake/preview';
import { reportFor, creatureInks, fittedPlan } from '../src/ui/printReport';
import { drawSketch } from '../src/ui/sketch';
import { makeThumb } from '../src/ui/thumbs';
import { treeForSocket } from '../src/core/radial';
import { PALETTES } from '../src/core/palette';
import * as D from '../src/core/rig/dimensions';

const H = (x: unknown): string => createHash('sha1').update(typeof x === 'string' ? x : x instanceof Uint8Array ? x : JSON.stringify(x, (_k, v) => (v instanceof Float32Array || v instanceof Uint32Array || v instanceof Int32Array || v instanceof Uint8Array) ? Array.from(v) : typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)).digest('hex').slice(0, 12);
const rec = (): { ctx: CanvasRenderingContext2D; log: string[] } => {
  const log: string[] = [];
  const ctx = new Proxy({}, {
    get: (_t, p) => (p === 'measureText' ? () => ({ width: 10 }) : (...a: unknown[]) => { log.push(`${String(p)}(${a.map((x) => typeof x === 'number' ? x.toFixed(4) : String(x)).join(',')})`); return { addColorStop: () => {} }; }),
    set: (_t, p, v) => { log.push(`${String(p)}=${typeof v === 'number' ? v.toFixed(4) : String(v)}`); return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, log };
};
const full = process.argv[3] === 'full';
const rnd = mulberry32(11);
const gs: MorphotypeGenome[] = [defaultGenome(), ...PRESETS.map(presetGenome), ...Array.from({ length: 12 }, () => randomGenome(rnd)), ...Array.from({ length: 6 }, () => surpriseGenome(rnd))];
const out: Record<string, unknown> = {};
for (const g0 of gs) {
  const code = serialize(g0);
  const p = parse(code); if (!p.ok) throw new Error('parse ' + code);
  const g = p.genome;
  const o: Record<string, unknown> = { rt: serialize(g) === code, name: creatureName(code) };
  const rig = solveRig(g); o.rig = H(rig);
  const paths = buildPaths(targetPose(rig, g, 0, false, { x: 0, y: 0 }), g, rig, false);
  o.paths = H(Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, (v as { d: (f: (x: number, y: number) => readonly [number, number]) => string }).d((x, y) => [x, y])])));
  const parts = buildParts3D(paths, g, rig); o.parts = H(parts); o.partsPrint = H(buildParts3D(paths, g, rig, true));
  o.views = H(projectViews(parts));
  o.whole = H(analyzePrint(paths, rig, planWhole())); o.mod = H(analyzePrint(paths, rig, planModular()));
  const rep = reportFor(g, planWhole()); o.rep = H(rep); o.inks = creatureInks(g); o.fit = H(fittedPlan(g, planModular()));
  for (const mode of ['color', 'print'] as const) {
    const { ctx, log } = rec(); const torso = targetPose(rig, g, 0, false, { x: 0, y: 0 }).pos.torso;
    const g2 = withoutSculpt(g), r2 = solveRig(g2);
    drawSketch(ctx, 0.1, { paths: buildPaths(targetPose(r2, g2, 0, false, { x: 0, y: 0 }), g2, r2, true), mode, palette: PALETTES[g.palette!.index!] ?? PALETTES[0]!, colors: g.colors, report: rep, hot: null, showBones: true, insect: r2.dims.plan === D.PLAN.insect, away: [torso[0], torso[1]], torso: [torso[0], torso[1]] });
    o['sk_' + mode] = H(log.join('\n'));
  }
  o.preview = H({ ...previewSolid(g), ms: 0 });
  if (full && gs.indexOf(g0) < 10) {
    for (const [pn, plan] of [['W', planWhole()], ['M', planModular()]] as const) {
      const r = bake(g, plan, 'draft'); const who = { name: creatureName(code), code };
      o['stl' + pn] = exportFiles(r, who).map((f) => f.name + ':' + H(f.bytes));
      const zb = exportBundle(r, who).bytes; o['zip' + pn] = zb[0] !== 0x50 ? [H(zb)] : Object.entries(unzipSync(zb)).map(([k, v]) => k + ':' + H(v));
      const tm = await export3mf(r, who, PALETTES[0]!, 'p1s', 1); o['3mf' + pn] = [tm.name, ...Object.entries(unzipSync(tm.bytes)).map(([k, v]) => k + ':' + H(v))];
    }
  }
  out[code] = o;
}
const th: string[] = [];
for (const s of ['head', 'chest', 'tail', 'legF', 'legB'] as never[]) { try { const t = treeForSocket(s); const walk = (n: typeof t): void => { if (n.preview) th.push(H(makeThumb(defaultGenome(), n.preview.ops, n.preview.block, n.preview.field))); n.children?.forEach(walk); }; walk(t); } catch (e) { th.push('ERR ' + s); } }
out.thumbs = H(th); out.thumbN = th.length;
writeFileSync(process.argv[2]!, JSON.stringify(out, null, 1));
console.log('genomes', gs.length, 'thumbs', th.length);
