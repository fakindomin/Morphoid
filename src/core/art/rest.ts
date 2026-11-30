/**
 * The creature at rest: no breathing, the head not following the cursor. This is the pose that gets printed, baked,
 * audited and projected into the 2D views, so every caller builds it through these helpers.
 */
import type { MorphotypeGenome } from '../genome';
import { solveRig, type Rig } from '../rig';
import { targetPose, type Pose } from './pose';
import { buildPaths, type SlotPaths } from './shapes';
import { buildParts3D, type Part3D } from './spec3d';

/** The rest pose of a solved rig. */
export const restPose = (g: MorphotypeGenome, rig: Rig): Pose => targetPose(rig, g, 0, false, { x: 0, y: 0 });

/** The side-view outlines (mm) of a solved rig at rest; `bones` adds the skeleton overlay. */
export const restPaths = (g: MorphotypeGenome, rig: Rig, bones = false): SlotPaths => buildPaths(restPose(g, rig), g, rig, bones);

/** Rest-pose geometry in mm: exactly what gets printed. */
export function restGeometry(g: MorphotypeGenome): { rig: Rig; paths: SlotPaths } {
  const rig = solveRig(g);
  return { rig, paths: restPaths(g, rig) };
}

/** The 3D parts of a creature at rest (`print`: as the bake builds them, see buildParts3D). */
export function restParts(g: MorphotypeGenome, print = false): Part3D[] {
  const { rig, paths } = restGeometry(g);
  return buildParts3D(paths, g, rig, print);
}
