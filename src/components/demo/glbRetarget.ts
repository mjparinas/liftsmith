import { Euler, Matrix4, Quaternion, Skeleton, Vector3, type Bone, type Object3D, type SkinnedMesh } from "three";

import type { Joints, Vec } from "@/lib/demo/rig";

// Lab bench-press retarget for the MakeHuman game_engine GLB.
// Morph targets ship with every slider at 1 (opposing pairs) — zero them on load or the
// gut/chest/glutes shred. Lie face-up (face +Y, head −X, left −Z), then two-bone limb IK,
// plant the feet, and curl the fingers around the bar.

const _q = new Quaternion();
const _euler = new Euler();
const _from = new Vector3();
const _to = new Vector3();
const _offset = new Vector3();
const _dir = new Vector3();
const _bindDir = new Vector3();
const _parentQ = new Quaternion();
const _worldQ = new Quaternion();
const _sh = new Vector3();
const _elbow = new Vector3();
const _hand = new Vector3();
const _pole = new Vector3();
const _mid = new Vector3();
const _n = new Vector3();
const _ikQ = new Quaternion();
const _basis = new Matrix4();
const _xAxis = new Vector3();
const _yAxis = new Vector3();
const _zAxis = new Vector3();

export function v3(v: Vec, out = new Vector3()): Vector3 {
  return out.set(v[0], v[1], v[2]);
}

export type BoneMap = Map<string, Bone>;

export type BindPose = {
  quats: Map<string, Quaternion>;
};

export function findSkeleton(root: Object3D): BoneMap | null {
  let found: BoneMap | null = null;
  root.traverse((o) => {
    if (found) return;
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
    const m: BoneMap = new Map();
    for (const b of mesh.skeleton.bones) {
      if (b.name) m.set(b.name, b);
    }
    found = m;
  });
  return found;
}

export function findSkinnedSkeleton(root: Object3D): Skeleton | null {
  let found: Skeleton | null = null;
  root.traverse((o) => {
    if (found) return;
    const mesh = o as SkinnedMesh;
    if (mesh.isSkinnedMesh && mesh.skeleton) found = mesh.skeleton;
  });
  return found;
}

/**
 * Rebind every skinned mesh under `cloth` onto `donor` (same bone names/order as the MakeHuman
 * clothing GLBs). Sharing one skeleton avoids the duplicate-Root fight that spiked the gut/glutes.
 */
export function rebindToSkeleton(cloth: Object3D, donor: Skeleton): void {
  cloth.traverse((o) => {
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
    const byName = new Map(donor.bones.map((b) => [b.name, b]));
    // Keep the clothing's own inverse-bind matrices — recomputing from the athlete's live
    // pose shreds the fabric into shards. Only swap the bone object references.
    const bones = mesh.skeleton.bones.map((b) => byName.get(b.name) ?? b);
    const inverses = mesh.skeleton.boneInverses.map((m) => m.clone());
    mesh.bind(new Skeleton(bones, inverses), mesh.bindMatrix);
  });
}

/**
 * MakeHuman exports every morph influence as 1. Opposing pairs stack into a shredded midsection.
 * Reset to the clean base mesh (influences all 0).
 */
export function resetAthleteMorphs(root: Object3D, body: "male" | "female" = "male"): void {
  void body;
  root.traverse((o) => {
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh || !mesh.morphTargetInfluences) return;
    for (let i = 0; i < mesh.morphTargetInfluences.length; i++) mesh.morphTargetInfluences[i] = 0;
  });
}

export function captureBind(bones: BoneMap): BindPose {
  const quats = new Map<string, Quaternion>();
  for (const [name, bone] of bones) {
    quats.set(name, bone.quaternion.clone());
  }
  return { quats };
}

export function copyPose(from: BoneMap, to: BoneMap): void {
  for (const [name, bone] of from) {
    const other = to.get(name);
    if (!other || other === bone) continue;
    other.quaternion.copy(bone.quaternion);
    other.position.copy(bone.position);
    other.scale.copy(bone.scale);
  }
}

/**
 * One-time: lie the loaded GLB face-up (head −X, face +Y, left −Z) and park the pelvis on hipC.
 */
export function layOnBench(root: Object3D, bones: BoneMap, hipC: Vec): void {
  // XYZ Euler: +90° X, 180° Y, −90° Z → face +Y, head −X, left −Z.
  root.rotation.set(Math.PI / 2, Math.PI, -Math.PI / 2);
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  const pelvis = bones.get("pelvis");
  if (!pelvis) return;
  pelvis.getWorldPosition(_from);
  v3(hipC, _to);
  _offset.subVectors(_to, _from);
  root.position.copy(_offset);
  root.updateMatrixWorld(true);
}

const ARM = /^(clavicle_|upperarm_|lowerarm_|hand_)/;
const LEG = /^(thigh_|calf_|foot_|ball_)/;
const FINGER = /^(thumb_|index_|middle_|ring_|pinky_)/;
const FINGERS = ["index", "middle", "ring", "pinky"] as const;

/** Wrist sits this far under the bar so the palm can grip from below. */
// Metacarpals are ~10 cm along hand +Y. Drop the wrist and aim slightly toward the head so the
// palm sits under the shaft without a long "fingers pointing at the ceiling" run.
const GRIP_DROP = 0.06;

/**
 * Each frame: arm + leg IK from Liftsmith joints, plant feet flat, curl fingers around the bar.
 * Clavicles stay at bind. Thigh IK is blended toward bind so hip/glute weights don't hollow out.
 */
export function poseFromJoints(bones: BoneMap, bind: BindPose, J: Joints, root?: Object3D): void {
  void root;
  for (const [name, q] of bind.quats) {
    const bone = bones.get(name);
    if (bone && (ARM.test(name) || LEG.test(name) || FINGER.test(name))) bone.quaternion.copy(q);
  }
  bones.get("clavicle_l")?.updateMatrixWorld(true);
  bones.get("clavicle_r")?.updateMatrixWorld(true);
  bones.get("pelvis")?.updateMatrixWorld(true);

  // Wrists under and slightly toward the feet so metacarpals approach the shaft on a diagonal.
  const gripL: Vec = [J.handL[0] + 0.04, J.handL[1] - GRIP_DROP, J.handL[2]];
  const gripR: Vec = [J.handR[0] + 0.04, J.handR[1] - GRIP_DROP, J.handR[2]];
  twoBoneLimb(bones, bind, "upperarm_l", "lowerarm_l", gripL, J.elbowL);
  twoBoneLimb(bones, bind, "upperarm_r", "lowerarm_r", gripR, J.elbowR);

  const soleL: Vec = [J.ankleL[0], 0.02, J.ankleL[2]];
  const soleR: Vec = [J.ankleR[0], 0.02, J.ankleR[2]];
  twoBoneLimb(bones, bind, "thigh_l", "calf_l", soleL, J.kneeL, 0.88);
  twoBoneLimb(bones, bind, "thigh_r", "calf_r", soleR, J.kneeR, 0.88);

  plantFoot(bones, bind, "foot_l", "ball_l", soleL, J.toeL ?? soleL);
  plantFoot(bones, bind, "foot_r", "ball_r", soleR, J.toeR ?? soleR);

  gripBar(bones, bind, "l");
  gripBar(bones, bind, "r");
}

/**
 * Analytical two-bone IK. MakeHuman limbs are +Y toward the child.
 * `thighBlend` < 1 softens the upper-bone delta (hip weights on this CC0 mesh).
 */
function twoBoneLimb(
  bones: BoneMap,
  bind: BindPose,
  upperName: string,
  lowerName: string,
  handW: Vec,
  elbowHintW: Vec,
  thighBlend = 1,
): void {
  const upper = bones.get(upperName);
  const lower = bones.get(lowerName);
  const upperBind = bind.quats.get(upperName);
  const lowerBind = bind.quats.get(lowerName);
  if (!upper || !lower || !upperBind || !lowerBind) return;

  const upperLen = Math.max(1e-4, lower.position.length());
  const handBone = lower.children.find((c) => (c as Bone).isBone) as Bone | undefined;
  const lowerLen = Math.max(1e-4, handBone ? handBone.position.length() : 0.24);
  const total = upperLen + lowerLen;

  upper.getWorldPosition(_sh);
  v3(handW, _hand);
  v3(elbowHintW, _pole);
  _dir.subVectors(_hand, _sh);
  let dist = _dir.length();
  if (dist < 1e-5) return;
  if (dist > total - 0.002) {
    _dir.setLength(total - 0.002);
    _hand.copy(_sh).add(_dir);
    dist = _dir.length();
  }
  const minDist = Math.abs(upperLen - lowerLen) + 0.002;
  if (dist < minDist) {
    _dir.setLength(minDist);
    _hand.copy(_sh).add(_dir);
    dist = _dir.length();
  }

  _dir.normalize();
  _n.subVectors(_pole, _sh).cross(_dir);
  if (_n.lengthSq() < 1e-8) {
    _n.crossVectors(_dir, new Vector3(0, 1, 0));
    if (_n.lengthSq() < 1e-8) _n.crossVectors(_dir, new Vector3(1, 0, 0));
  }
  _n.normalize();
  _mid.crossVectors(_n, _dir).normalize();
  const cosA = Math.max(-1, Math.min(1, (upperLen * upperLen + dist * dist - lowerLen * lowerLen) / (2 * upperLen * dist)));
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _elbow
    .copy(_sh)
    .addScaledVector(_dir, cosA * upperLen)
    .addScaledVector(_mid, sinA * upperLen);
  _from
    .copy(_sh)
    .addScaledVector(_dir, cosA * upperLen)
    .addScaledVector(_mid, -sinA * upperLen);
  if (_from.distanceToSquared(_pole) < _elbow.distanceToSquared(_pole)) _elbow.copy(_from);

  aimBoneY(upper, upperBind, _sh, _elbow);
  if (thighBlend < 1) {
    _ikQ.copy(upper.quaternion);
    upper.quaternion.copy(upperBind).slerp(_ikQ, thighBlend);
    upper.updateMatrixWorld(true);
  } else {
    upper.updateMatrixWorld(true);
  }
  lower.getWorldPosition(_from);
  aimBoneY(lower, lowerBind, _from, _hand);
}

/** Point the foot toward the toe joint so the sole sits on the floor. */
function plantFoot(bones: BoneMap, bind: BindPose, footName: string, ballName: string, ankleW: Vec, toeW: Vec): void {
  const foot = bones.get(footName);
  const footBind = bind.quats.get(footName);
  if (!foot || !footBind) return;
  // Keep the ankle height; aim foot +Y along ankle→toe on the ground plane.
  v3(ankleW, _from);
  v3(toeW, _to);
  _to.y = _from.y; // flat on the floor
  if (_to.distanceToSquared(_from) < 1e-8) {
    _to.set(_from.x + 0.08, _from.y, _from.z);
  }
  aimBoneY(foot, footBind, _from, _to);
  const ball = bones.get(ballName);
  const ballBind = bind.quats.get(ballName);
  if (ball && ballBind) ball.quaternion.copy(ballBind);
}

/**
 * Overhand bench grip: wrist under the bar, hand +X along the shaft, +Y into the knuckles.
 * Finger bones on this CC0 rig flex on local −Z (probe-tuned).
 */
function gripBar(bones: BoneMap, bind: BindPose, side: "l" | "r"): void {
  const hand = bones.get(`hand_${side}`);
  if (!hand) return;

  // +X out along the bar toward the plates; +Y up-and-head onto the shaft.
  const alongBar = new Vector3(0, 0, side === "l" ? -1 : 1);
  const yAxis = new Vector3(-0.35, 0.94, 0);
  setHandBasis(hand, alongBar, yAxis);
  hand.updateMatrixWorld(true);

  // Local −Z closes the fingers over the top of the shaft toward the head.
  const mcp = -1.05;
  const pip = -2.25;
  const dip = -1.6;
  for (const finger of FINGERS) {
    addLocalBone(bones, bind, `${finger}_01_${side}`, 0, 0, mcp);
    addLocalBone(bones, bind, `${finger}_02_${side}`, 0, 0, pip);
    addLocalBone(bones, bind, `${finger}_03_${side}`, 0, 0, dip);
  }
  // Thumb: oppose across the shaft, then flex onto it.
  const s = side === "l" ? 1 : -1;
  addLocalBone(bones, bind, `thumb_01_${side}`, 0.15, 0.55 * s, -0.55);
  addLocalBone(bones, bind, `thumb_02_${side}`, 0, 0, -1.2);
  addLocalBone(bones, bind, `thumb_03_${side}`, 0, 0, -0.9);
}

/** Set hand local rotation so world +X/+Y match the given axes (Z = X × Y). */
function setHandBasis(hand: Bone, xAxis: Vector3, yAxis: Vector3): void {
  _xAxis.copy(xAxis).normalize();
  _yAxis.copy(yAxis).normalize();
  _zAxis.crossVectors(_xAxis, _yAxis).normalize();
  if (_zAxis.lengthSq() < 1e-8) return;
  _yAxis.crossVectors(_zAxis, _xAxis).normalize();
  _basis.makeBasis(_xAxis, _yAxis, _zAxis);
  _worldQ.setFromRotationMatrix(_basis);
  hand.parent?.updateMatrixWorld(true);
  hand.parent?.getWorldQuaternion(_parentQ);
  hand.quaternion.copy(_parentQ).invert().multiply(_worldQ);
}

function addLocalBone(bones: BoneMap, bind: BindPose, name: string, x: number, y: number, z: number): void {
  const bone = bones.get(name);
  const bindQ = bind.quats.get(name);
  if (!bone || !bindQ) return;
  addLocal(bone, bindQ, x, y, z);
}

function addLocal(bone: Bone, bindQ: Quaternion, x: number, y: number, z: number): void {
  _euler.set(x, y, z, "XYZ");
  _q.setFromEuler(_euler);
  bone.quaternion.copy(bindQ).multiply(_q);
}

/** Set local quat so bind +Y maps to (to − from) in world. */
function aimBoneY(bone: Bone, bindQ: Quaternion, from: Vector3, to: Vector3): void {
  _dir.subVectors(to, from);
  if (_dir.lengthSq() < 1e-10) {
    bone.quaternion.copy(bindQ);
    return;
  }
  _dir.normalize();
  bone.quaternion.copy(bindQ);
  bone.updateMatrixWorld(true);
  _bindDir.set(0, 1, 0).applyQuaternion(bone.getWorldQuaternion(_worldQ)).normalize();
  _q.setFromUnitVectors(_bindDir, _dir);
  bone.parent?.getWorldQuaternion(_parentQ);
  _worldQ.copy(_parentQ).multiply(bindQ);
  _worldQ.premultiply(_q);
  bone.quaternion.copy(_parentQ).invert().multiply(_worldQ);
}
