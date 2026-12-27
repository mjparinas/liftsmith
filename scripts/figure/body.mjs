// Turns the CC0 MakeHuman base body into one of the figure's athletes: morph it, weld it into one skin, shape the
// hands (`hand`: grip, relaxed or flat), smooth it into a featureless mannequin (no face, navel or other detail), lay
// clean grids over the dense knots so the wireframe draws evenly, and shape the muscles. Run by scripts/figure-bake.mjs.
import { load } from "./glb.mjs";

const { j, acc } = load(new URL("../../public/lab/glb/athlete.glb", import.meta.url));
const mesh = j.meshes[0],
  p = mesh.primitives[0],
  names = mesh.extras.targetNames;
const base = acc(p.attributes.POSITION),
  idx = acc(p.indices),
  W = acc(p.attributes.WEIGHTS_0),
  JN = acc(p.attributes.JOINTS_0);
const T = p.targets.map((t) => acc(t.POSITION));
const ib = acc(j.skins[0].inverseBindMatrices);
const bn = j.skins[0].joints.map((n) => j.nodes[n].name);
const wsum = (i) => W[i * 4] + W[i * 4 + 1] + W[i * 4 + 2] + W[i * 4 + 3];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len = (a) => Math.hypot(...a),
  norm = (a) => mul(a, 1 / (len(a) || 1)),
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const conv = (v) => [v[2], v[1], -v[0]]; // to the app's frame: x forward, y up, z lifter's right
const jbase = {};
bn.forEach((n, i) => {
  const M = ib.subarray(i * 16, i * 16 + 16);
  const t = [M[12], M[13], M[14]],
    s2 = M[0] ** 2 + M[1] ** 2 + M[2] ** 2;
  jbase[n] = [0, 1, 2].map((k) => -(M[k * 4] * t[0] + M[k * 4 + 1] * t[1] + M[k * 4 + 2] * t[2]) / s2);
});
const parent = {};
j.nodes.forEach((n) => (n.children || []).forEach((c) => (parent[j.nodes[c].name] = n.name)));
// weld
const wmap = new Int32Array(base.length / 3),
  first = [];
{
  const k = new Map();
  for (let i = 0; i < wmap.length; i++) {
    const s = [0, 1, 2].map((q) => Math.round(base[i * 3 + q] * 1e5)).join();
    if (!k.has(s)) {
      k.set(s, first.length);
      first.push(i);
    }
    wmap[i] = k.get(s);
  }
}
const N0 = first.length;
const quads0 = [];
for (let i = 0; i < idx.length; i += 6) {
  const a = [...idx.subarray(i, i + 3)].map((x) => wmap[x]),
    b = [...idx.subarray(i + 3, i + 6)].map((x) => wmap[x]);
  const nb = b.find((x) => !a.includes(x)),
    oa = a.findIndex((x) => !b.includes(x)); // quad: oa, next, nb, prev
  quads0.push([a[oa], a[(oa + 1) % 3], nb, a[(oa + 2) % 3]]);
}
const BONES = [
  "torso",
  "clavL",
  "clavR",
  "neck",
  "head",
  "upperL",
  "upperR",
  "foreL",
  "foreR",
  "handL",
  "handR",
  "thighL",
  "thighR",
  "shinL",
  "shinR",
  "footL",
  "footR",
];
const mapBone = (n) => {
  const s = n.endsWith("_l") ? "L" : n.endsWith("_r") ? "R" : "";
  const q = n.replace(/_[lr]$/, "");
  if (/^(Root|pelvis|spine)/.test(q)) return "torso";
  if (q == "clavicle") return "clav" + s;
  if (q == "neck_01") return "neck";
  if (q == "head") return "head";
  if (q == "upperarm") return "upper" + s;
  if (q == "lowerarm") return "fore" + s;
  if (/^(hand|index|middle|ring|pinky|thumb)/.test(q)) return "hand" + s;
  if (q == "thigh") return "thigh" + s;
  if (q == "calf") return "shin" + s;
  return "foot" + s;
};

const lerp3 = (a, b, t) => add(a, mul(sub(b, a), t));
export function bake(o) {
  const w = { ...o.morph };
  names.forEach((n) => {
    if (n.startsWith("corr_")) {
      const [a, b] = n.slice(5).split("__");
      const v = (w[a] || 0) * (w[b] || 0);
      if (v) w[n] = v;
    }
  });
  const D = new Float32Array(base.length);
  for (const [n, v] of Object.entries(w)) {
    const t = T[names.indexOf(n)];
    for (let k = 0; k < D.length; k++) D[k] += v * t[k];
  }
  // joints follow the flesh around them
  const jt = {};
  for (const n of bn) {
    const par = parent[n];
    const a = bn.indexOf(n),
      b = bn.indexOf(par);
    let s = 0,
      d = [0, 0, 0];
    for (let i = 0; i < N0; i++) {
      const v = first[i];
      let wa = 0,
        wb = 0;
      for (let k = 0; k < 4; k++) {
        if (JN[v * 4 + k] == a) wa += W[v * 4 + k];
        if (JN[v * 4 + k] == b) wb += W[v * 4 + k];
      }
      const q = wa * wb;
      if (q > 0) {
        s += q;
        for (let k = 0; k < 3; k++) d[k] += q * D[v * 3 + k];
      }
    }
    jt[n] = s ? add(jbase[n], mul(d, 1 / s)) : jbase[n];
  }
  for (const n of bn)
    if (n.endsWith("_l")) {
      const r = n.slice(0, -1) + "r";
      const a = jt[n],
        b = jt[r];
      const x = (a[0] - b[0]) / 2,
        y = (a[1] + b[1]) / 2,
        z = (a[2] + b[2]) / 2;
      jt[n] = [x, y, z];
      jt[r] = [-x, y, z];
    }
  let P = first.map((v) => [0, 1, 2].map((k) => base[v * 3 + k] + D[v * 3 + k]));
  // fingers curl to a loose fist (rotate each finger bone about the knuckle line)
  for (const s of ["l", "r"]) {
    const kn = norm(sub(jt["index_01_" + s], jt["pinky_01_" + s]));
    const along = norm(sub(jt["middle_01_" + s], jt["hand_" + s]));
    let palm = norm(cross(kn, along)); // palm faces the thigh/down: thumb side test
    const th = sub(jt["thumb_03_" + s], jt["middle_01_" + s]);
    if (dot(th, palm) < 0) palm = mul(palm, -1);
    const rot = (v, c, a, ang) => {
      const q = sub(v, c),
        C = Math.cos(ang),
        Sx = Math.sin(ang);
      return add(c, add(add(mul(q, C), mul(cross(a, q), Sx)), mul(a, dot(a, q) * (1 - C))));
    };
    // the bar runs along the knuckles, in the crease at the base of the fingers
    const al = norm(cross(palm, kn));
    const fwd = dot(al, along) < 0 ? mul(al, -1) : al,
      pl = (() => {
        const q = norm(cross(kn, fwd));
        return dot(q, palm) < 0 ? mul(q, -1) : q;
      })();
    const M = jt["middle_01_" + s];
    const RB = o.rb ?? 0.0155;
    const C0 = add(M, add(mul(pl, 0.0135 + RB), mul(fwd, o.fw ?? -0.002)));
    const uv = (v) => {
      const q = sub(v, C0);
      return [dot(q, fwd), dot(q, pl)];
    };
    const D2 = (t) => add(mul(fwd, Math.cos(t)), mul(pl, Math.sin(t)));
    const arc = (a, b) => {
      const u = norm(a),
        v = norm(b),
        c = cross(u, v);
      return [len(c) < 1e-6 ? kn : norm(c), Math.atan2(len(c), dot(u, v))];
    };
    if (o.hand === "relaxed" || o.hand === "flat") {
      jt["grip_" + s] = C0;
      if (o.hand === "flat") {
        for (const f of ["index", "middle", "ring", "pinky"]) {
          const J1 = jt[f + "_01_" + s],
            J2 = jt[f + "_02_" + s],
            J3 = jt[f + "_03_" + s];
          const sp = { index: 0.09, middle: 0.02, ring: -0.06, pinky: -0.15 }[f];
          const d1 = norm(add(add(fwd, mul(kn, sp)), mul(pl, 0.0))),
            d2 = norm(add(add(fwd, mul(kn, sp)), mul(pl, 0.05))),
            d3 = norm(add(add(fwd, mul(kn, sp)), mul(pl, 0.1)));
          const A1 = arc(sub(J2, J1), d1),
            q1 = (x) => rot(x, J1, ...A1);
          const A2 = arc(sub(q1(J3), q1(J2)), d2),
            q2 = (x) => rot(q1(x), q1(J2), ...A2);
          const tip = add(J3, sub(J3, J2));
          const A3 = arc(sub(q2(tip), q2(J3)), d3),
            q3 = (x) => rot(q2(x), q2(J3), ...A3);
          const X = (x, l) => (l == 1 ? q1(x) : l == 2 ? q2(x) : q3(x));
          const id = [1, 2, 3].map((k) => bn.indexOf(`${f}_0${k}_${s}`));
          for (let i = 0; i < N0; i++) {
            const v = first[i];
            let acc = [0, 0, 0],
              any = 0;
            for (let k = 0; k < 4; k++) {
              const l = id.indexOf(JN[v * 4 + k]);
              const ww = W[v * 4 + k];
              if (l >= 0 && ww > 0) {
                any = 1;
                acc = add(acc, mul(X(P[i], l + 1), ww));
              } else acc = add(acc, mul(P[i], ww));
            }
            if (any) P[i] = mul(acc, 1 / wsum(v));
          }
        }
        {
          const J1 = jt["thumb_01_" + s],
            J3 = jt["thumb_03_" + s];
          const d0 = norm(add(add(mul(fwd, 0.62), mul(kn, 0.78)), mul(pl, 0.12)));
          const A1 = arc(sub(J3, J1), d0);
          const ids = [1, 2, 3].map((k) => bn.indexOf("thumb_0" + k + "_" + s));
          for (let i = 0; i < N0; i++) {
            const v = first[i];
            let w = 0;
            for (let k = 0; k < 4; k++) if (ids.includes(JN[v * 4 + k])) w += W[v * 4 + k];
            if (w > 0) P[i] = lerp3(P[i], rot(P[i], J1, ...A1), w / wsum(v));
          }
        }
      }
      jt["_pl_" + s] = pl;
      jt["_fw_" + s] = fwd;
      jt["_kn_" + s] = kn;
      continue;
    }
    for (const f of ["index", "middle", "ring", "pinky"]) {
      {
        const g = { index: 1.2, middle: 1.04, ring: 1.1, pinky: 1.36 }[f],
          a = jt[f + "_01_" + s],
          dr = norm(sub(jt[f + "_03_" + s], a)),
          st = (v, w) => add(v, mul(dr, (g - 1) * w * Math.max(0, dot(sub(v, a), dr))));
        const id = [1, 2, 3].map((k) => bn.indexOf(`${f}_0${k}_${s}`));
        for (let i = 0; i < N0; i++) {
          const v = first[i];
          let w = 0;
          for (let k = 0; k < 4; k++) if (id.includes(JN[v * 4 + k])) w += W[v * 4 + k];
          if (w > 0) P[i] = st(P[i], w / wsum(v));
        }
        jt[f + "_02_" + s] = st(jt[f + "_02_" + s], 1);
        jt[f + "_03_" + s] = st(jt[f + "_03_" + s], 1);
      }
      const J1 = jt[f + "_01_" + s],
        J2 = jt[f + "_02_" + s],
        J3 = jt[f + "_03_" + s];
      const h = f == "pinky" ? 0.0062 : 0.0072,
        R = RB + h;
      const l1 = len(sub(J2, J1)),
        l2 = len(sub(J3, J2));
      const [u, v] = uv(J1);
      const dc = Math.max(Math.hypot(u, v), R * 1.02);
      const T1 = Math.sqrt(dc * dc - R * R);
      const t1 = Math.atan2(-v, -u) - Math.asin(R / dc) + 0.08; // tangent round the far side of the bar
      const r1 = Math.max(l1 - T1, 0.002),
        b2 = 2 * Math.atan(r1 / R) * (f == "index" || f == "pinky" ? 0.9 : 1.06),
        r2 = Math.max(l2 - r1, 0.002),
        b3 = Math.min(1.4, Math.max(f == "index" ? 0.95 : 1.05, 2 * Math.atan(r2 / R) * 1.15));
      const spread = mul(kn, f == "index" ? 0.05 : f == "pinky" ? -0.05 : 0);
      const d1 = norm(add(D2(t1), spread)),
        d2 = D2(t1 + b2),
        d3 = D2(t1 + b2 + b3);
      const A1 = arc(sub(J2, J1), d1),
        q1 = (x) => rot(x, J1, ...A1);
      const A2 = arc(sub(q1(J3), q1(J2)), d2),
        q2 = (x) => rot(q1(x), q1(J2), ...A2);
      const tip = add(J3, sub(J3, J2));
      const A3 = arc(sub(q2(tip), q2(J3)), d3),
        q3 = (x) => rot(q2(x), q2(J3), ...A3);
      const X = (x, l) => (l == 1 ? q1(x) : l == 2 ? q2(x) : q3(x));
      const id = [1, 2, 3].map((k) => bn.indexOf(`${f}_0${k}_${s}`));
      for (let i = 0; i < N0; i++) {
        const v = first[i];
        let acc = [0, 0, 0],
          any = 0;
        for (let k = 0; k < 4; k++) {
          const l = id.indexOf(JN[v * 4 + k]);
          const ww = W[v * 4 + k];
          if (l >= 0 && ww > 0) {
            any = 1;
            acc = add(acc, mul(X(P[i], l + 1), ww));
          } else acc = add(acc, mul(P[i], ww));
        }
        if (any) P[i] = mul(acc, 1 / wsum(v));
      }
      if (f == "index") {
        jt["_ix2_" + s] = q1(J2);
        jt["_ix3_" + s] = q2(J3);
        jt["_ixt_" + s] = q3(tip);
      }
      if (f == "middle") {
        jt["_md3_" + s] = q2(J3);
        jt["_mdt_" + s] = q3(tip);
      }
    }
    // the thumb goes round the other way and closes over the first two fingers
    {
      const J1 = jt["thumb_01_" + s],
        J2 = jt["thumb_02_" + s],
        J3 = jt["thumb_03_" + s];
      const ids = [1, 2, 3].map((k) => bn.indexOf("thumb_0" + k + "_" + s));
      const L = [len(sub(J2, J1)), len(sub(J3, J2)), 0.026];
      const Rt = RB + 0.0105;
      const dir = (a, b) => norm(add(add(mul(fwd, Math.cos(a) * Math.cos(b)), mul(pl, Math.sin(a) * Math.cos(b))), mul(kn, Math.sin(b))));
      const rest = norm(sub(J2, J1));
      const ax = (x) => {
        const [u, v] = uv(x);
        return Math.hypot(u, v);
      };
      const block = [jt["_ix2_" + s], jt["_ix3_" + s], jt["_ixt_" + s], jt["_md3_" + s], jt["_mdt_" + s]];
      const segD = (p, a, b) => {
        const ab = sub(b, a),
          t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab)));
        return len(sub(p, add(a, mul(ab, t))));
      };
      const mid = lerp3(jt["_ix3_" + s], jt["_ixt_" + s], 0.35),
        mm = sub(mid, C0),
        rad = norm(sub(mm, mul(kn, dot(mm, kn))));
      const goal = add(add(mid, mul(rad, 0.0165)), mul(kn, -0.004));
      const cost = (q) => {
        const d = [dir(q[0], q[1]), dir(q[2], q[3]), dir(q[4], q[5])];
        const a = add(J1, mul(d[0], L[0])),
          b = add(a, mul(d[1], L[1])),
          c = add(b, mul(d[2], L[2]));
        let e = 0;
        const m = Math.acos(Math.max(-1, Math.min(1, dot(d[0], rest))));
        e += Math.max(0, m - 0.45) ** 2 * 0.004 + m * m * 0.00002;
        for (const t of [0.0, 0.35, 0.7, 1]) {
          e += Math.min(0, ax(add(a, mul(sub(b, a), t))) - Rt) ** 2 * 6;
          e += Math.min(0, ax(add(b, mul(sub(c, b), t))) - Rt) ** 2 * 6;
        }
        e += (ax(lerp3(a, b, 0.6)) - Rt - 0.003) ** 2 * 0.6;
        e += len(sub(c, goal)) ** 2 * 1.1;
        for (const t of [0.2, 0.5, 0.8, 1])
          for (const [x, y] of [
            [block[0], block[1]],
            [block[1], block[2]],
            [block[3], block[4]],
          ]) {
            for (const p of [lerp3(a, b, t), lerp3(b, c, t)]) {
              const g = segD(p, x, y) - 0.0165;
              if (g < 0) e += g * g * 4;
            }
          }
        const k1 = Math.acos(Math.max(-1, Math.min(1, dot(d[0], d[1])))),
          k2 = Math.acos(Math.max(-1, Math.min(1, dot(d[1], d[2]))));
        e += (Math.max(0, k1 - 0.95) ** 2 + Math.max(0, k2 - 1.05) ** 2) * 0.004;
        return e;
      };
      let best = null,
        bc = 1e9;
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 4000; k++) {
        const q = [rnd() * 1.8 - 0.2, rnd() * 1.6 - 0.6, rnd() * 2 - 0.8, rnd() * 1.6 - 1, rnd() * 2.6 - 1.8, rnd() * 1.6 - 1.1];
        const c = cost(q);
        if (c < bc) {
          bc = c;
          best = q;
        }
      }
      let st = 0.25;
      for (let k = 0; k < 6000; k++) {
        const q = best.map((x) => x + (rnd() - 0.5) * st);
        const c = cost(q);
        if (c < bc) {
          bc = c;
          best = q;
        } else st = Math.max(0.004, st * 0.9992);
      }
      const d = [dir(best[0], best[1]), dir(best[2], best[3]), dir(best[4], best[5])];
      const A1 = arc(sub(J2, J1), d[0]),
        q1 = (x) => rot(x, J1, ...A1);
      const A2 = arc(sub(q1(J3), q1(J2)), d[1]),
        q2 = (x) => rot(q1(x), q1(J2), ...A2);
      const tip = add(J3, sub(J3, J2));
      const A3 = arc(sub(q2(tip), q2(J3)), d[2]),
        q3 = (x) => rot(q2(x), q2(J3), ...A3);
      const X = (x, l) => (l == 1 ? q1(x) : l == 2 ? q2(x) : q3(x));
      for (let i = 0; i < N0; i++) {
        const v = first[i];
        let acc = [0, 0, 0],
          any = 0;
        for (let k = 0; k < 4; k++) {
          const l = ids.indexOf(JN[v * 4 + k]),
            ww = W[v * 4 + k];
          if (l >= 0 && ww > 0) {
            any = 1;
            acc = add(acc, mul(X(P[i], l + 1), ww));
          } else acc = add(acc, mul(P[i], ww));
        }
        if (any) P[i] = mul(acc, 1 / wsum(v));
      }
    }
    for (const k in jt) if (k[0] == "_" && !/^_(pl|fw|kn)_/.test(k)) delete jt[k];
    jt["grip_" + s] = C0;
    jt["_pl_" + s] = pl;
    jt["_fw_" + s] = fwd;
    jt["_kn_" + s] = kn;
  }
  P = P.map(conv);
  const J = {};
  for (const n in jt) J[n] = conv(jt[n]);
  // bone weights
  let BW = first.map((v) => {
    const q = {};
    for (let k = 0; k < 4; k++) {
      const ww = W[v * 4 + k];
      if (ww > 0) {
        const b = mapBone(bn[JN[v * 4 + k]]);
        q[b] = (q[b] || 0) + ww;
      }
    }
    const s = Object.values(q).reduce((a, b) => a + b, 0);
    for (const b in q) q[b] /= s;
    return q;
  });
  // drop inner mouth and socket surfaces: head faces whose outward ray meets more of the head
  let quads = quads0;
  const headC = add(J.head, [0.022, 0.04, 0]);
  {
    const hq = [];
    quads.forEach((q, i) => {
      if (q.every((v) => (BW[v].head || 0) > 0.6 && P[v][0] > headC[0] - 0.02)) hq.push(i);
    });
    const tri = [];
    hq.forEach((i) => {
      const q = quads[i];
      tri.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
    });
    const hit = (o, d) => {
      for (const [a, b, c] of tri) {
        const e1 = sub(P[b], P[a]),
          e2 = sub(P[c], P[a]),
          h = cross(d, e2),
          A = dot(e1, h);
        if (Math.abs(A) < 1e-12) continue;
        const s = sub(o, P[a]),
          u = dot(s, h) / A;
        if (u < 0 || u > 1) continue;
        const q = cross(s, e1),
          v = dot(d, q) / A;
        if (v < 0 || u + v > 1) continue;
        if (dot(e2, q) / A > 0.004) return true;
      }
      return false;
    };
    const drop = new Set();
    for (const i of hq) {
      const q = quads[i];
      const c = mul(
        q.reduce((a, v) => add(a, P[v]), [0, 0, 0]),
        0.25,
      );
      const d = norm(sub(c, headC));
      const n = cross(sub(P[q[2]], P[q[0]]), sub(P[q[3]], P[q[1]]));
      const f = norm([1, 0, c[2] * 3]);
      if (dot(n, d) <= 0 || hit(c, f) || hit(c, d)) drop.add(i);
    }
    // keep ears (sides) as they are
    quads = quads.filter((q, i) => !drop.has(i) || Math.abs(P[q[0]][2]) > 0.066);
  }
  // largest connected piece
  {
    const par = [...Array(N0).keys()];
    const f = (x) => {
      while (par[x] != x) x = par[x] = par[par[x]];
      return x;
    };
    quads.forEach((q) => q.forEach((v) => (par[f(v)] = f(q[0]))));
    const c = {};
    quads.forEach((q) => {
      const r = f(q[0]);
      c[r] = (c[r] || 0) + 1;
    });
    const big = +Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
    quads = quads.filter((q) => f(q[0]) == big);
  }
  // fill boundary loops with a centre fan
  let fans = [];
  {
    const e = new Map();
    quads.forEach((q) =>
      q.forEach((v, i) => {
        const b = q[(i + 1) % 4];
        e.set(v + "_" + b, 1);
      }),
    );
    const nx = new Map();
    for (const k of e.keys()) {
      const [a, b] = k.split("_").map(Number);
      if (!e.has(b + "_" + a)) nx.set(b, a);
    }
    while (nx.size) {
      const s = nx.keys().next().value;
      const L = [];
      let v = s;
      while (nx.has(v)) {
        L.push(v);
        const n = nx.get(v);
        nx.delete(v);
        v = n;
      }
      if (L.length < 3) continue;
      const c = mul(
        L.reduce((a, v) => add(a, P[v]), [0, 0, 0]),
        1 / L.length,
      );
      const id = P.length;
      P.push(c);
      BW.push({ ...BW[L[0]] });
      for (let i = 0; i < L.length; i++) fans.push([id, L[i], L[(i + 1) % L.length]]);
    }
  }
  const patches = [];
  let faceSurf = null;
  const n = P.length;
  const nb = Array.from({ length: n }, () => new Set());
  quads.forEach((q) =>
    q.forEach((v, i) => {
      nb[v].add(q[(i + 1) % 4]);
      nb[q[(i + 1) % 4]].add(v);
    }),
  );
  fans.forEach(([a, b]) => {
    nb[a].add(b);
    nb[b].add(a);
  });
  const smooth = (mask, it, lam = 0.6, mu = 0) => {
    for (let k = 0; k < it; k++)
      for (const l of mu ? [lam, mu] : [lam]) {
        const Q = P.map((v, i) => {
          const m = mask[i];
          if (!m || !nb[i].size) return v;
          let s = [0, 0, 0];
          for (const x of nb[i]) s = add(s, P[x]);
          return add(v, mul(sub(mul(s, 1 / nb[i].size), v), l * m));
        });
        P = Q;
      }
  };
  const hipY = J.thigh_l[1],
    shY = J.upperarm_l[1],
    H = shY - hipY;
  const ty = (v) => (v[1] - hipY) / H; // 0 at the hip joints, 1 at the shoulder joints
  const trunk = BW.map((b) => (b.torso || 0) + (b.clavL || 0) + (b.clavR || 0));
  const leg = BW.map((b) => (b.thighL || 0) + (b.thighR || 0));
  const face = P.map((v, i) => (BW[i].head || 0) * ss(headC[0] - 0.01, headC[0] + 0.03, v[0]));
  smooth(
    face.map((f) => (f > 0.02 ? f : 0)),
    6,
    0.5,
  );
  {
    const c = [headC[0] - 0.01, headC[1], 0];
    const NU = 72,
      NV = 60;
    const G = new Float32Array(NU * NV);
    const uv = (d) => [((Math.atan2(d[2], d[0]) / Math.PI) * 0.5 + 0.5) * NU, (Math.acos(Math.max(-1, Math.min(1, d[1]))) / Math.PI) * NV];
    const tri = [];
    quads.forEach((q) => {
      if (q.every((v) => (BW[v].head || 0) + (BW[v].neck || 0) > 0.5)) {
        tri.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
      }
    });
    fans.forEach((f) => {
      if ((BW[f[0]].head || 0) > 0.5) tri.push(f);
    });
    for (let a = 0; a < NU; a++)
      for (let b = 0; b < NV; b++) {
        const th = ((a + 0.5) / NU - 0.5) * 2 * Math.PI,
          ph = ((b + 0.5) / NV) * Math.PI;
        const d = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
        let r = 0;
        if (d[0] < -0.2) continue;
        for (const [i0, i1, i2] of tri) {
          const e1 = sub(P[i1], P[i0]),
            e2 = sub(P[i2], P[i0]),
            h = cross(d, e2),
            A = dot(e1, h);
          if (Math.abs(A) < 1e-12) continue;
          const s0 = sub(c, P[i0]),
            u = dot(s0, h) / A;
          if (u < -0.01 || u > 1.01) continue;
          const q = cross(s0, e1),
            v = dot(d, q) / A;
          if (v < -0.01 || u + v > 1.01) continue;
          r = Math.max(r, dot(e2, q) / A);
        }
        G[a * NV + b] = r;
      }
    const blur = (Gi, sg) => {
      const O = new Float32Array(NU * NV),
        k = Math.ceil(sg * 2.5);
      for (let a = 0; a < NU; a++)
        for (let b = 0; b < NV; b++) {
          let w = 0,
            q = 0;
          for (let x = -k; x <= k; x++)
            for (let y = -k; y <= k; y++) {
              const aa = a + x,
                bb = b + y;
              if (aa < 0 || aa >= NU || bb < 0 || bb >= NV) continue;
              const g = Gi[aa * NV + bb];
              if (g <= 0) continue;
              const e = Math.exp(-(x * x + y * y) / (2 * sg * sg));
              w += e;
              q += e * g;
            }
          O[a * NV + b] = w ? q / w : 0;
        }
      return O;
    };
    const B2 = blur(G, o.faceBlur ?? 1.5);
    const samp = (u, v) => {
      u = Math.min(NU - 1.001, Math.max(0, u - 0.5));
      v = Math.min(NV - 1.001, Math.max(0, v - 0.5));
      const a = Math.floor(u),
        b = Math.floor(v),
        x = u - a,
        y = v - b;
      return (
        (B2[a * NV + b] * (1 - y) + B2[a * NV + b + 1] * y) * (1 - x) + (B2[(a + 1) * NV + b] * (1 - y) + B2[(a + 1) * NV + b + 1] * y) * x
      );
    };
    faceSurf = (v) => {
      const d0 = sub(v, c),
        d = norm(d0);
      const r = samp(...uv(d));
      return r ? add(c, mul(d, r)) : v;
    };
    P = P.map((v, i) => {
      const d0 = sub(v, c),
        l = len(d0),
        d = mul(d0, 1 / l);
      const m = (BW[i].head || 0) * ss(0.05, 0.3, d[0]) * ss(-0.86, -0.72, d[1]);
      if (m <= 0) return v;
      const r = samp(...uv(d));
      if (!r) return v;
      return add(c, mul(d, l + (r - l) * m));
    });
  }
  const earM = P.map((v, i) => ((BW[i].head || 0) > 0.6 && Math.abs(v[2]) > 0.066 && v[1] < headC[1] + 0.03 ? 1 : 0));
  smooth(earM, 30, 0.6);
  // sharpen the muscle relief: push away from a heavily smoothed copy of the same body
  if (o.relief) {
    const keep = P;
    smooth(
      P.map(() => 1),
      14,
      0.6,
    );
    const low = P;
    P = keep.map((v, i) => {
      const t = ty(v);
      const m =
        (1 - (BW[i].head || 0)) *
        (1 - (BW[i].handL || 0) - (BW[i].handR || 0)) *
        (1 - (BW[i].footL || 0) - (BW[i].footR || 0)) *
        (o.top && v[0] > 0 ? 1 - gauss(t, 0.72, 0.16) * trunk[i] : 1);
      const d = sub(v, low[i]);
      const l = len(d),
        c = Math.min(l, 0.012) / (l || 1);
      return add(v, mul(d, o.relief * m * c));
    });
  }
  for (const sg of [-1, 1]) {
    const F = P.map((v, i) => (BW[i]["foot" + (sg < 0 ? "L" : "R")] || 0) > 0.5);
    const A = J[sg < 0 ? "foot_l" : "foot_r"],
      Bl = J[sg < 0 ? "ball_l" : "ball_r"];
    const dir = norm([Bl[0] - A[0], 0, Bl[2] - A[2]]),
      sd = [-dir[2], 0, dir[0]];
    const L = P.map((v) => {
      const q = sub(v, A);
      return [dot(q, dir), v[1], dot(q, sd)];
    });
    let xm = -9,
      ym = 9;
    L.forEach((q, i) => {
      if (F[i]) {
        xm = Math.max(xm, q[0]);
        ym = Math.min(ym, q[1]);
      }
    });
    const x0 = xm - 0.105;
    let zl = 9,
      zh = -9,
      top = -9;
    L.forEach((q, i) => {
      if (F[i] && Math.abs(q[0] - x0 - 0.012) < 0.014) {
        zl = Math.min(zl, q[2]);
        zh = Math.max(zh, q[2]);
        top = Math.max(top, q[1]);
      }
    });
    const zc = (zl + zh) / 2,
      hw = (zh - zl) / 2 + 0.002,
      h = top - ym,
      e = 2.6;
    P = P.map((v, i) => {
      if (!F[i] || L[i][0] < x0 - 0.02) return v;
      const [x, y, z] = L[i];
      const k = ss(x0 - 0.02, x0 + 0.02, x);
      const X = Math.max(0, (x - x0) / (xm + 0.004 - x0));
      const lx = X;
      const hh = h * (1 - 0.42 * lx);
      let py = (y - ym) / hh - 0.5,
        pz = (z - zc) / hw;
      const lim = Math.pow(Math.max(0.0, 1 - Math.pow(Math.min(1, lx), 3.2)), 1 / 2.4);
      const n = Math.pow(Math.pow(Math.abs(py * 2), e) + Math.pow(Math.abs(pz), e), 1 / e) || 1e-3;
      const s0 = Math.max(0.08, lim) / n;
      py *= s0;
      pz *= s0;
      const ny = ym + (py + 0.5) * hh,
        nz = zc + pz * hw;
      const t = [x, y + (ny - y) * k, z + (nz - z) * k];
      const w = add(A, add(mul(dir, t[0]), mul(sd, t[2])));
      return [w[0], t[1], w[2]];
    });
  }
  smooth(
    BW.map((b) => Math.min(1, (b.footL || 0) + (b.footR || 0))),
    10,
    0.5,
  );
  // clothes: shorts, and a sports top for her. Smoothed underneath, so the figure stays a sports mannequin
  const under = P.map((v, i) => {
    const t = ty(v);
    return (trunk[i] + leg[i]) * ss(0.2, 0.12, t) * ss(-0.2, -0.1, t) * Math.max(gauss(v[2], 0, 0.055), 0.12);
  });
  smooth(under, 60, 0.6);
  for (const sg of [-1, 1]) {
    let a = -1,
      ad = 9;
    P.forEach((v, i) => {
      const t = ty(v);
      if (trunk[i] > 0.6 && v[0] > 0.03 && v[2] * sg > 0.04 && v[2] * sg < 0.15 && t > 0.5 && t < 0.86 && nb[i].size > 2) {
        let q = 0;
        for (const x of nb[i]) q += len(sub(P[x], v)) / nb[i].size;
        if (q < ad) {
          ad = q;
          a = i;
        }
      }
    });
    const A = P[a];
    const R = o.top ? 0.036 : 0.026;
    const rows = [],
      ys = [];
    const fe = (y, z) => [1, y, z, y * y, y * z, z * z];
    P.forEach((v, i) => {
      const r = Math.hypot(v[1] - A[1], v[2] - A[2]);
      if (trunk[i] > 0.6 && v[0] > A[0] - 0.06 && r > R && r < R * 1.9) {
        rows.push(fe((v[1] - A[1]) * 20, (v[2] - A[2]) * 20));
        ys.push(v[0]);
      }
    });
    const M = Array.from({ length: 6 }, (_, r) =>
      [...Array(6)]
        .map((_, c) => rows.reduce((q, w) => q + w[r] * w[c], r == c ? 1e-6 : 0))
        .concat(rows.reduce((q, w, n) => q + w[r] * ys[n], 0)),
    );
    for (let c = 0; c < 6; c++) {
      let pv = c;
      for (let r = c; r < 6; r++) if (Math.abs(M[r][c]) > Math.abs(M[pv][c])) pv = r;
      [M[c], M[pv]] = [M[pv], M[c]];
      for (let r = 0; r < 6; r++)
        if (r != c) {
          const q = M[r][c] / M[c][c];
          for (let k = c; k < 7; k++) M[r][k] -= q * M[c][k];
        }
    }
    const X = M.map((r, c) => r[6] / r[c]);
    patches.push({ A, R, f: (y, z) => fe((y - A[1]) * 20, (z - A[2]) * 20).reduce((q, w, k) => q + w * X[k], 0) });
    P = P.map((v, i) => {
      const r = Math.hypot(v[1] - A[1], v[2] - A[2]);
      if (trunk[i] < 0.6 || v[0] < A[0] - 0.06 || r > R * 1.5) return v;
      const x = fe((v[1] - A[1]) * 20, (v[2] - A[2]) * 20).reduce((q, w, k) => q + w * X[k], 0);
      return [v[0] + (x - v[0]) * ss(R * 1.5, R * 0.9, r), v[1], v[2]];
    });
  }
  if (o.top) {
    const chest = P.map((v, i) => {
      const t = ty(v);
      return v[0] > 0 ? trunk[i] * ss(0.5, 0.58, t) * ss(0.92, 0.84, t) : 0;
    });
    smooth(chest, o.topIt ?? 34, 0.6);
  } else {
    const chest = P.map((v, i) => {
      const t = ty(v);
      return v[0] > 0.02 ? trunk[i] * gauss(t, 0.72, 0.07) * gauss(Math.abs(v[2]), 0.1, 0.035) : 0;
    });
    smooth(chest, 18, 0.6);
  }
  smooth(
    P.map((v, i) => (v[0] > 0 ? trunk[i] * gauss(ty(v), 0.27, 0.05) * gauss(v[2], 0, 0.03) : 0)),
    10,
    0.5,
  ); // navel
  smooth(
    P.map(() => 1),
    2,
    0.5,
    -0.52,
  );
  // build: widen or narrow the trunk by height, and swell muscles along their own normals
  if (o.build) {
    const nr = normals();
    P = P.map((v, i) => {
      const t = ty(v);
      const tr = Math.min(1, trunk[i] + (t < 0.3 ? leg[i] : 0));
      const [kz, kx] = o.build(t);
      let q = [J.thigh_l[0] * 0 + v[0] * (1 + (kx - 1) * tr), v[1], v[2] * (1 + (kz - 1) * tr)];
      const g = o.swell ? o.swell(v, i, BW[i], t, J) : 0;
      return add(q, mul(nr[i], g));
    });
  }
  function normals() {
    const N = P.map(() => [0, 0, 0]);
    const F = (a, b, c) => {
      const m = cross(sub(P[b], P[a]), sub(P[c], P[a]));
      N[a] = add(N[a], m);
      N[b] = add(N[b], m);
      N[c] = add(N[c], m);
    };
    quads.forEach((q) => {
      F(q[0], q[1], q[2]);
      F(q[0], q[2], q[3]);
    });
    fans.forEach((f) => F(...f));
    return N.map(norm);
  }
  // clean grids in place of the dense knots
  let F = [...quads.map((q) => [...q]), ...fans.map((f) => [...f])];
  const loopOf = (set) => {
    const e = new Map();
    for (const f of set) f.forEach((v, i) => e.set(v + "_" + f[(i + 1) % f.length], 1));
    const nx = new Map();
    for (const k of e.keys()) {
      const [a, b] = k.split("_").map(Number);
      if (!e.has(b + "_" + a)) {
        if (nx.has(a)) return null;
        nx.set(a, b);
      }
    }
    const st = nx.keys().next().value;
    const L = [];
    let v = st;
    do {
      L.push(v);
      v = nx.get(v);
    } while (v !== st && v !== undefined && L.length < 4000);
    return v === st && L.length === nx.size ? L : null;
  };
  const lerpW = (list) => {
    const q = {};
    for (const [i, w] of list) for (const b in BW[i]) q[b] = (q[b] || 0) + BW[i][b] * w;
    const t = Object.values(q).reduce((a, b) => a + b, 0);
    for (const b in q) q[b] /= t;
    return q;
  };
  const vf = () => {
    const m = new Map();
    F.forEach((f, i) =>
      f.forEach((v) => {
        if (!m.has(v)) m.set(v, []);
        m.get(v).push(i);
      }),
    );
    return m;
  };
  // grow rings of faces from a start until the wanted size, then fill any pinched corners so the edge is one simple loop
  const region = (seedV, stop) => {
    const m = vf();
    let set = new Set(m.get(seedV));
    for (let k = 0; k < 60; k++) {
      const vs = new Set();
      for (const i of set) F[i].forEach((v) => vs.add(v));
      if (stop(vs, k)) break;
      for (const v of vs) for (const i of m.get(v)) set.add(i);
    }
    return set;
  };
  const tidy = (set) => {
    for (let k = 0; k < 12; k++) {
      const m = vf();
      let add0 = [];
      const e = new Set();
      for (const i of set) {
        const f = F[i];
        f.forEach((v, j) => e.add(v + "_" + f[(j + 1) % f.length]));
      }
      F.forEach((f, i) => {
        if (set.has(i)) return;
        let c = 0;
        f.forEach((v, j) => {
          if (e.has(f[(j + 1) % f.length] + "_" + v)) c++;
        });
        if (c >= 2) add0.push(i);
      });
      {
        const out = new Map();
        for (const x of e) {
          const [p0, q0] = x.split("_");
          if (!e.has(q0 + "_" + p0)) out.set(+p0, (out.get(+p0) || 0) + 1);
        }
        for (const [v, c] of out)
          if (c > 1)
            m.get(v).forEach((i) => {
              if (!set.has(i)) add0.push(i);
            });
      }
      if (!add0.length) break;
      add0.forEach((i) => set.add(i));
    }
    return set;
  };
  const fill = (set, proj, relax = 30) => {
    const L = loopOf([...set].map((i) => F[i]));
    if (!L || L.length % 2 || L.length < 8) {
      console.log("  fill skipped", L && L.length, set.size);
      return false;
    }
    const N = L.length;
    let h = 0;
    for (let i = 0; i < N; i++) h += len(sub(P[L[i]], P[L[(i + 1) % N]])) / N;
    let best = [1e9];
    for (let a = 2; a <= N / 2 - 2; a++) {
      const b = N / 2 - a;
      for (let s0 = 0; s0 < N / 2; s0++) {
        let c = 0;
        for (let i = 0; i <= a; i++) c += (len(sub(P[L[(s0 + i) % N]], P[L[(s0 + 2 * a + b - i) % N]])) / b - h) ** 2;
        for (let i = 0; i <= b; i++) c += (len(sub(P[L[(s0 + a + i) % N]], P[L[(s0 + 2 * a + 2 * b - i) % N]])) / a - h) ** 2;
        c /= a + b + 2;
        {
          let k = 0;
          for (let i = 1; i < a; i++) {
            const e = norm(sub(P[L[(s0 + i) % N]], P[L[(s0 + 2 * a + b - i) % N]]));
            const y = Math.abs(e[1]);
            k += (y * Math.sqrt(1 - Math.min(1, y * y))) / (a - 1);
          }
          c += k * h * h * 6;
        }
        if (c < best[0]) best = [c, a, b, s0];
      }
    }
    const [, a, b, s0] = best;
    const at = (i) => L[(((s0 + i) % N) + N) % N];
    const id = [...Array(a + 1)].map(() => Array(b + 1));
    for (let i = 0; i <= a; i++) {
      id[i][0] = at(i);
      id[i][b] = at(2 * a + b - i);
    }
    for (let j = 0; j <= b; j++) {
      id[a][j] = at(a + j);
      id[0][j] = at(2 * a + 2 * b - j);
    }
    const inner = [];
    for (let i = 1; i < a; i++)
      for (let j = 1; j < b; j++) {
        const u = i / a,
          v = j / b;
        const w = [
          [id[i][0], 1 - v],
          [id[i][b], v],
          [id[0][j], 1 - u],
          [id[a][j], u],
          [id[0][0], -(1 - u) * (1 - v)],
          [id[a][0], -u * (1 - v)],
          [id[0][b], -(1 - u) * v],
          [id[a][b], -u * v],
        ];
        const p0 = w.reduce((q, [k, x]) => add(q, mul(P[k], x)), [0, 0, 0]);
        const k = P.length;
        P.push(p0);
        BW.push(
          lerpW([
            [id[i][0], (1 - v) / 2],
            [id[i][b], v / 2],
            [id[0][j], (1 - u) / 2],
            [id[a][j], u / 2],
          ]),
        );
        id[i][j] = k;
        inner.push([k, i, j]);
      }
    for (let r = 0; r < relax; r++) {
      const Q = inner.map(([, i, j]) => mul(add(add(P[id[i - 1][j]], P[id[i + 1][j]]), add(P[id[i][j - 1]], P[id[i][j + 1]])), 0.25));
      inner.forEach(([k], n) => (P[k] = proj ? proj(Q[n]) : Q[n]));
    }
    F = F.filter((f, i) => !set.has(i));
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) F.push([id[i][j], id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]]);
    return true;
  };
  const near = (p, ok) => {
    let b = -1,
      d = 9;
    const live = new Set(F.flat());
    for (const i of live)
      if (!ok || ok(i)) {
        const l = len(sub(P[i], p));
        if (l < d) {
          d = l;
          b = i;
        }
      }
    return b;
  };
  const rad = (vs, c) => {
    let r = 0;
    for (const v of vs) r = Math.max(r, len(sub(P[v], P[c])));
    return r;
  };
  // chest
  for (const p of patches) {
    const eN = new Map();
    F.forEach((f) =>
      f.forEach((v, i) => {
        const w = f[(i + 1) % f.length];
        for (const [x, y] of [
          [v, w],
          [w, v],
        ]) {
          if (!eN.has(x)) eN.set(x, new Set());
          eN.get(x).add(y);
        }
      }),
    );
    let c = -1,
      bd = 9;
    for (const [v, s0] of eN) {
      const q0 = P[v],
        t = ty(q0);
      if (q0[0] < 0.03 || t < 0.5 || t > 0.9 || q0[2] * Math.sign(p.A[2]) < 0.05 || Math.abs(q0[2]) > 0.15 || (BW[v].torso || 0) < 0.4)
        continue;
      let q = 0;
      for (const x of s0) q += len(sub(P[x], q0)) / s0.size;
      if (q < bd) {
        bd = q;
        c = v;
      }
    }
    const C = P[c];
    let ok = false;
    for (const R of o.top ? [0.046, 0.043, 0.049, 0.04, 0.052] : [0.05, 0.047, 0.053, 0.044, 0.056, 0.041]) {
      const set = new Set();
      F.forEach((f, i) => {
        const m = mul(
          f.reduce((q, v) => add(q, P[v]), [0, 0, 0]),
          1 / f.length,
        );
        if (m[0] > 0.03 && Math.hypot(m[1] - C[1], m[2] - C[2]) < R && f.every((v) => (BW[v].torso || 0) > 0.3)) set.add(i);
      });
      if (fill(tidy(set), (v) => [p.f(v[1], v[2]), v[1], v[2]], 40)) {
        ok = true;
        break;
      }
    }
    console.log("  chest", ok, ty(C).toFixed(2), C[2].toFixed(3));
  }
  // navel
  {
    let c = -1,
      cd = 9;
    const m = vf();
    for (const [v, fs1] of m) {
      const t = ty(P[v]);
      if (P[v][0] > 0.03 && Math.abs(P[v][2]) < 0.02 && t > 0.12 && t < 0.45) {
        let q = 0;
        for (const i of fs1) F[i].forEach((x) => (q += len(sub(P[x], P[v])) / fs1.length / 3));
        if (q < cd) {
          cd = q;
          c = v;
        }
      }
    }
    console.log("  navel", fill(tidy(region(c, (vs) => rad(vs, c) >= 0.021)), null, 60), ty(P[c]).toFixed(2));
  }
  // face: eyes, then mouth and nose, on the blurred surface
  {
    const zoneF = (ok) => {
      const set = new Set();
      F.forEach((f, i) => {
        const c = mul(
          f.reduce((q, v) => add(q, P[v]), [0, 0, 0]),
          1 / f.length,
        );
        if (ok(c, f)) set.add(i);
      });
      return set;
    };
    const inHead = (f) => f.every((v) => (BW[v].head || 0) > 0.75);
    let set = zoneF(
      (c, f) =>
        inHead(f) &&
        c[0] > headC[0] + 0.034 - 0.0 * Math.abs(c[2]) &&
        c[1] < headC[1] + 0.052 &&
        c[1] > headC[1] - 0.082 &&
        Math.abs(c[2]) < 0.058,
    );
    // keep the largest piece and fill pinholes
    const m = vf();
    const st = near(add(headC, [0.09, -0.01, 0]), (i) => [...m.get(i)].every((q) => set.has(q)));
    const keep = new Set();
    const q = [...m.get(st)];
    while (q.length) {
      const i = q.pop();
      if (keep.has(i) || !set.has(i)) continue;
      keep.add(i);
      F[i].forEach((v) => m.get(v).forEach((x) => q.push(x)));
    }
    const ok = fill(tidy(keep), faceSurf, 60);
    console.log("  face", ok, keep.size);
    const tries = [];
    for (const z of [0.046, 0.048, 0.05, 0.052, 0.054, 0.056, 0.058, 0.06])
      for (const x1 of [0.036, 0.04, 0.044, 0.048])
        for (const y1 of [0.036, 0.042, 0.048]) for (const y0 of [-0.045, -0.05, -0.055, -0.06]) tries.push([z, x1, y1, y0]);
    tries.sort(
      (a, b) =>
        Math.abs(a[0] - 0.052) * 4 +
        Math.abs(a[1] - 0.042) +
        Math.abs(a[2] - 0.044) +
        Math.abs(a[3] + 0.053) -
        (Math.abs(b[0] - 0.052) * 4 + Math.abs(b[1] - 0.042) + Math.abs(b[2] - 0.044) + Math.abs(b[3] + 0.053)),
    );
    let good = null;
    for (const sg of o.top ? [1, -1] : [-1, 1]) {
      let done = false;
      const cen = (f) =>
        mul(
          f.reduce((q, v) => add(q, P[v]), [0, 0, 0]),
          1 / f.length,
        );
      if (good) {
        const set = new Set();
        const hc = [];
        F.forEach((f, i) => {
          if (f.some((v) => (BW[v].head || 0) > 0.3)) {
            const c = cen(f);
            if (c[2] * sg > 0) hc.push([i, c]);
          }
        });
        for (const g of good) {
          let b = -1,
            d = 9;
          for (const [i, c] of hc) {
            const l = Math.hypot(c[0] - g[0], c[1] - g[1], c[2] + g[2]);
            if (l < d) {
              d = l;
              b = i;
            }
          }
          if (d < 0.012) set.add(b);
        }
        if (fill(tidy(set), null, 60)) {
          console.log("  ear", sg, "mirrored");
          continue;
        }
      }
      for (const [z, x1, y1, y0] of tries) {
        const e = zoneF(
          (c, f) =>
            f.some((v) => (BW[v].head || 0) > 0.6) &&
            c[2] * sg > z &&
            c[1] < headC[1] + y1 &&
            c[1] > headC[1] + y0 &&
            Math.abs(c[0] - headC[0] + 0.012) < x1,
        );
        const m2 = vf();
        const s2 = near([headC[0] - 0.01, headC[1], sg * 0.085], (i) => (m2.get(i) || []).every((q) => e.has(q)));
        const kp = new Set(),
          qq = [...(m2.get(s2) || [])];
        while (qq.length) {
          const i = qq.pop();
          if (kp.has(i) || !e.has(i)) continue;
          kp.add(i);
          F[i].forEach((v) => m2.get(v).forEach((x) => qq.push(x)));
        }
        const T = tidy(kp),
          L = loopOf([...T].map((i) => F[i]));
        if (!L || L.length % 2 || L.length < 16) continue;
        const gs = [...T].map((i) => cen(F[i]));
        if (fill(T, null, 60)) {
          good = gs;
          console.log("  ear", sg, "filled", L.length);
          done = true;
          break;
        }
      }
      if (!done) console.log("  ear", sg, "NOT filled");
    }
  }
  // groin: one smooth saddle, front to back
  {
    const set = new Set();
    const m = vf();
    F.forEach((f, i) => {
      const c = mul(
        f.reduce((q, v) => add(q, P[v]), [0, 0, 0]),
        1 / f.length,
      );
      const t = ty(c);
      if (
        t < (o.top ? 0.07 : 0.02) &&
        t > -0.2 &&
        Math.abs(c[2]) < (o.top ? 0.028 : 0.024) &&
        f.every((v) => (BW[v].handL || 0) + (BW[v].handR || 0) < 0.1)
      )
        set.add(i);
    });
    const lo = near([J.thigh_l[0], hipY - 0.07, 0], (i) => m.get(i).every((q) => set.has(q)));
    const kp = new Set(),
      q = [...(m.get(lo) || [])];
    while (q.length) {
      const i = q.pop();
      if (kp.has(i) || !set.has(i)) continue;
      kp.add(i);
      F[i].forEach((v) => m.get(v).forEach((x) => q.push(x)));
    }
    console.log("  groin", fill(tidy(kp), null, 200), kp.size);
  }
  // toes: a rounded toe box
  for (const sg of [-1, 1]) {
    const key = "foot" + (sg < 0 ? "L" : "R"),
      A = J[sg < 0 ? "foot_l" : "foot_r"],
      Bl = J[sg < 0 ? "ball_l" : "ball_r"];
    const dir = norm([Bl[0] - A[0], 0, Bl[2] - A[2]]);
    const along = (v) => dot(sub(v, A), dir);
    let xm = -9;
    for (const f of F) for (const v of f) if ((BW[v][key] || 0) > 0.5) xm = Math.max(xm, along(P[v]));
    const x0 = xm - 0.082;
    const set = new Set();
    F.forEach((f, i) => {
      if (f.every((v) => (BW[v][key] || 0) > 0.5 && along(P[v]) > x0)) set.add(i);
    });
    tidy(set);
    const L = loopOf([...set].map((i) => F[i]));
    if (!L) {
      console.log("  toes skipped");
      continue;
    }
    F = F.filter((f, i) => !set.has(i));
    const N = L.length;
    let C = [0, 0, 0];
    L.forEach((v) => (C = add(C, mul(P[v], 1 / N))));
    const w = BW[L[0]];
    let ring = L;
    const M = 6;
    const floor = Math.min(...L.map((v) => P[v][1]));
    const xs = L.map((v) => along(P[v]));
    const xa = xs.reduce((a, b) => a + b, 0) / N;
    for (let r = 1; r <= M; r++) {
      const ph = (((r / M) * Math.PI) / 2) * 0.975;
      const nx = L.map((v, i) => {
        const off = sub(P[v], C);
        const lat = sub(off, mul(dir, dot(off, dir)));
        const k = Math.pow(Math.cos(ph), 0.62);
        const base = xs[i] + (xm - xs[i]) * Math.sin(ph);
        const p = add(add(C, mul(dir, base - xa + 0)), [lat[0] * k, 0, lat[2] * k]);
        const y = floor + (C[1] - floor) * (1 - 0.35 * Math.sin(ph)) + lat[1] * k * (1 - 0.35 * Math.sin(ph));
        const id = P.length;
        P.push([p[0], y, p[2]]);
        BW.push({ ...w });
        return id;
      });
      for (let i = 0; i < N; i++) F.push([ring[i], ring[(i + 1) % N], nx[(i + 1) % N], nx[i]]);
      ring = nx;
    }
    const c = P.length;
    P.push(
      mul(
        ring.reduce((q, v) => add(q, P[v]), [0, 0, 0]),
        1 / N,
      ),
    );
    BW.push({ ...w });
    for (let i = 0; i < N; i++) F.push([ring[i], ring[(i + 1) % N], c]);
  }
  {
    const c = [headC[0] - 0.012, headC[1] + 0.012, 0];
    const NU = 64,
      NV = 40,
      G = new Float32Array(NU * NV);
    const tri = [];
    F.forEach((f) => {
      if (f.every((v) => (BW[v].head || 0) > 0.3)) {
        tri.push([f[0], f[1], f[2]]);
        if (f[3] !== undefined) tri.push([f[0], f[2], f[3]]);
      }
    });
    for (let a = 0; a < NU; a++)
      for (let b = 0; b < NV; b++) {
        const th = ((a + 0.5) / NU) * 2 * Math.PI,
          ph = ((b + 0.5) / NV) * Math.PI,
          d = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
        let r = 0;
        for (const [i0, i1, i2] of tri) {
          const e1 = sub(P[i1], P[i0]),
            e2 = sub(P[i2], P[i0]),
            h = cross(d, e2),
            A = dot(e1, h);
          if (Math.abs(A) < 1e-12) continue;
          const s0 = sub(c, P[i0]),
            u = dot(s0, h) / A;
          if (u < -0.01 || u > 1.01) continue;
          const q = cross(s0, e1),
            v = dot(d, q) / A;
          if (v < -0.01 || u + v > 1.01) continue;
          r = Math.max(r, dot(e2, q) / A);
        }
        if (r > 0) {
          const el = 1 / Math.sqrt((d[0] / 0.1) ** 2 + (d[1] / (d[1] > 0 ? 0.108 : 0.125)) ** 2 + (d[2] / (d[1] > 0 ? 0.079 : 0.07)) ** 2);
          const k = Math.max(0.75 * ss(0.35, 0.7, Math.abs(d[2])), 0.85 * ss(0.25, 0.75, d[1]));
          r = r * (1 - k) + el * k;
        }
        G[a * NV + b] = r;
      }
    const sg = 1.6,
      k = 4,
      O = new Float32Array(NU * NV);
    for (let a = 0; a < NU; a++)
      for (let b = 0; b < NV; b++) {
        let w = 0,
          q = 0;
        for (let x = -k; x <= k; x++)
          for (let y = -k; y <= k; y++) {
            const bb = b + y;
            if (bb < 0 || bb >= NV) continue;
            const g = G[((a + x + NU) % NU) * NV + bb];
            if (g <= 0) continue;
            const e = Math.exp(-(x * x + y * y) / (2 * sg * sg));
            w += e;
            q += e * g;
          }
        O[a * NV + b] = w ? q / w : 0;
      }
    P = P.map((v, i) => {
      const hw = (BW[i] && BW[i].head) || 0;
      if (hw < 0.3) return v;
      const d0 = sub(v, c),
        l = len(d0),
        d = mul(d0, 1 / l);
      const m = ss(0.3, 0.8, hw) * ss(-0.8, -0.5, d[1]);
      if (!m) return v;
      let u = ((Math.atan2(d[2], d[0]) / (2 * Math.PI) + 1) % 1) * NU - 0.5;
      const w = Math.min(NV - 1.001, Math.max(0, (Math.acos(d[1]) / Math.PI) * NV - 0.5));
      const a = Math.floor(u),
        b = Math.floor(w),
        x = u - a,
        y = w - b,
        g = (i0, j0) => O[((i0 + NU) % NU) * NV + j0];
      const r = (g(a, b) * (1 - y) + g(a, b + 1) * y) * (1 - x) + (g(a + 1, b) * (1 - y) + g(a + 1, b + 1) * y) * x;
      return r ? add(c, mul(d, l + (r - l) * m)) : v;
    });
  }
  if (o.neck)
    P = P.map((v, i) => {
      const w = (BW[i] && BW[i].neck) || 0;
      if (!w) return v;
      const cx = (J.neck_01[0] + J.head[0]) / 2 - 0.004;
      return [cx + (v[0] - cx) * (1 + (o.neck - 1) * w), v[1], v[2] * (1 + (o.neck - 1) * w)];
    });
  {
    const nb3 = new Map();
    F.forEach((f) =>
      f.forEach((v, i) => {
        const w = f[(i + 1) % f.length];
        if (!nb3.has(v)) nb3.set(v, new Set());
        if (!nb3.has(w)) nb3.set(w, new Set());
        nb3.get(v).add(w);
        nb3.get(w).add(v);
      }),
    );
    for (let k = 0; k < (o.top ? 10 : 8); k++)
      for (const l of [0.5, -0.4]) {
        const Q = new Map();
        for (const [v, s0] of nb3) {
          if ((BW[v].torso || 0) < 0.4 || P[v][0] < 0.02) continue;
          let m = 0;
          for (const p of patches) m = Math.max(m, ss(0.1, 0.06, Math.hypot(P[v][1] - p.A[1], P[v][2] - p.A[2])));
          if (!m) continue;
          let q = [0, 0, 0];
          for (const x of s0) q = add(q, P[x]);
          Q.set(v, add(P[v], mul(sub(mul(q, 1 / s0.size), P[v]), l * m)));
        }
        for (const [v, q] of Q) P[v] = q;
      }
  }
  {
    const nb3 = new Map();
    F.forEach((f) =>
      f.forEach((v, i) => {
        const w = f[(i + 1) % f.length];
        if (!nb3.has(v)) nb3.set(v, new Set());
        if (!nb3.has(w)) nb3.set(w, new Set());
        nb3.get(v).add(w);
        nb3.get(w).add(v);
      }),
    );
    for (let k = 0; k < 40; k++)
      for (const l of [0.55, -0.5]) {
        const Q = new Map();
        for (const [v, s0] of nb3) {
          const p = P[v],
            hw = (BW[v].head || 0) + (BW[v].neck || 0);
          if (hw < 0.6) continue;
          const m = ss(0.028, 0.045, Math.abs(p[2])) * ss(-0.12, -0.09, p[1] - headC[1]) * ss(0.075, 0.045, p[1] - headC[1]);
          if (!m) continue;
          let q = [0, 0, 0];
          for (const x of s0) q = add(q, P[x]);
          Q.set(v, add(p, mul(sub(mul(q, 1 / s0.size), p), l * m)));
        }
        for (const [v, q] of Q) P[v] = q;
      }
  }
  // even out the seams
  {
    const live = new Set(F.flat());
    const nb2 = new Map();
    F.forEach((f) =>
      f.forEach((v, i) => {
        const w = f[(i + 1) % f.length];
        if (!nb2.has(v)) nb2.set(v, new Set());
        if (!nb2.has(w)) nb2.set(w, new Set());
        nb2.get(v).add(w);
        nb2.get(w).add(v);
      }),
    );
    for (let k = 0; k < 3; k++)
      for (const l of [0.45, -0.46]) {
        const Q = new Map();
        for (const v of live) {
          if ((BW[v].handL || 0) + (BW[v].handR || 0) > 0.5) continue;
          let q = [0, 0, 0];
          for (const x of nb2.get(v)) q = add(q, P[x]);
          Q.set(v, add(P[v], mul(sub(mul(q, 1 / nb2.get(v).size), P[v]), l)));
        }
        for (const [v, p0] of Q) P[v] = p0;
      }
  }
  quads = F.filter((f) => f.length == 4);
  const fans2 = F.filter((f) => f.length == 3);
  // compact
  const used = new Map();
  const rm = (v) => {
    if (!used.has(v)) used.set(v, used.size);
    return used.get(v);
  };
  const Q = quads.map((q) => q.map(rm)),
    Fn = fans2.map((f) => f.map(rm));
  const inv = [...used.keys()];
  return {
    joints: J,
    bones: BONES,
    pos: inv.flatMap((i) => P[i].map((x) => +x.toFixed(5))),
    w: inv.map((i) =>
      Object.entries(BW[i])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([b, x]) => [BONES.indexOf(b), +x.toFixed(3)]),
    ),
    quads: Q,
    fans: Fn,
    headC,
  };
}
