/// <reference lib="webworker" />
import { buildParts3D } from '../core/art/spec3d';
import { projectViews } from '../core/art/views';
import type { MorphotypeGenome } from '../core/genome';
import { restGeometry } from '../core/art/rest';

interface Req { key: string; genome: MorphotypeGenome }

/** The side, front and top views of a creature at rest, from its 3D parts (see views.ts). */
self.onmessage = (e: MessageEvent<Req>): void => {
  const { key, genome } = e.data;
  try {
    const { rig, paths } = restGeometry(genome);
    self.postMessage({ key, views: projectViews(buildParts3D(paths, genome, rig)) });
  } catch (err) {
    self.postMessage({ key, error: err instanceof Error ? err.message : String(err) });
  }
};
