import type { Vec } from "./rig";

// Cambered EZ curl bar for the 3D demo. Coordinates match the rig: x forward, y up, z along the
// shaft (left ↔ right). The demo camera sits nearly level with the figure (pitch ~10°), so a
// forward-only bend hides in depth and the bar reads as a straight Olympic shaft. The W lives in
// y, which the usual Front / 3/4 / Orbit views see as a zigzag. Sleeves stay at y = 0 so the
// plates and collars (collar at 0.42 m) sit on the shaft; the grip span (0.09–0.22 m, skull
// crusher through pullover) stays on the hand line.

/** How far the W dips, in metres. Deep enough to read on the workout card and the how-to sheet. */
export const EZ_CAMBER = 0.18;

/**
 * Shaft centreline, left sleeve to right sleeve. Collar and plates occupy |z| ≥ 0.42; grip flats
 * cover skull crusher 0.13, overhead 0.09, curl 0.17 and pullover 0.20.
 */
export const EZ_BAR_PATH: readonly Vec[] = [
  [0, 0, -0.75],
  [0, 0, -0.42],
  [0, -EZ_CAMBER, -0.32],
  [0, 0, -0.22],
  [0, 0, -0.09],
  [0, -EZ_CAMBER, 0],
  [0, 0, 0.09],
  [0, 0, 0.22],
  [0, -EZ_CAMBER, 0.32],
  [0, 0, 0.42],
  [0, 0, 0.75],
];
