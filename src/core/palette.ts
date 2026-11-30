/**
 * 16 ready-made colour triads (c1, c2, c3) for AMS/MMU. PLACEHOLDER values:
 * c1 = body, c2 = accents (horns/claws/ears), c3 = details (eyes/patterns).
 */
export const PALETTES: readonly (readonly [string, string, string])[] = [
  ['#e8e2d4', '#c25e4e', '#1c2230'], ['#00b8d4', '#ff1744', '#161b22'],
  ['#8d6e63', '#d7ccc8', '#3e2723'], ['#4caf50', '#cddc39', '#1b5e20'],
  ['#7e57c2', '#ffca28', '#311b92'], ['#455a64', '#00e5ff', '#102027'],
  ['#ef6c00', '#fff3e0', '#4e342e'], ['#ec407a', '#f8bbd0', '#880e4f'],
  ['#26a69a', '#ffd54f', '#004d40'], ['#bdbdbd', '#d32f2f', '#212121'],
  ['#5c6bc0', '#e0e0e0', '#1a237e'], ['#a1887f', '#ff8a65', '#3e2723'],
  ['#c0ca33', '#6d4c41', '#33691e'], ['#212121', '#ff1744', '#e0e0e0'],
  ['#fff59d', '#80deea', '#455a64'], ['#d84315', '#ffe082', '#3e2723'],
];

/** '#rrggbb' -> [r, g, b] (0-255). */
export const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
/** [r, g, b] (clamped to 0-255, rounded) -> '#rrggbb'. */
export const toHex = (c: readonly number[]): string => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
/** Colour `a` moved the share `k` of the way towards `b`. */
export const mix = (a: string, b: string, k: number): string => { const p = rgb(a), q = rgb(b); return toHex(p.map((v, i) => v + (q[i]! - v) * k)); };
