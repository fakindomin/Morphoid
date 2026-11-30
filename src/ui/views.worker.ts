/// <reference lib="webworker" />
import { projectViews } from '../core/art/views';
import type { MorphotypeGenome } from '../core/genome';
import { restParts } from '../core/art/rest';
import { errorText } from './errorText';

interface Req { key: string; genome: MorphotypeGenome }

/** The side, front and top views of a creature at rest, from its 3D parts (see views.ts). */
self.onmessage = (e: MessageEvent<Req>): void => {
  const { key, genome } = e.data;
  try {
    self.postMessage({ key, views: projectViews(restParts(genome)) });
  } catch (err) {
    self.postMessage({ key, error: errorText(err) });
  }
};
