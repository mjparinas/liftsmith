// Reads the accessors out of a .glb file (sparse and normalized ones too).
import fs from "fs";

export function load(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + n));
  const bin = b.subarray(20 + n + 8);
  const C = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const view = (bv, off, ct, count, comp) => {
    const v = j.bufferViews[bv];
    const T = C[ct];
    const st = v.byteStride || T.BYTES_PER_ELEMENT * comp;
    const out = new T(count * comp);
    const base = (v.byteOffset || 0) + off;
    const dv = new DataView(bin.buffer, bin.byteOffset);
    const g = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[ct];
    for (let i = 0; i < count; i++) for (let k = 0; k < comp; k++) out[i * comp + k] = dv[g](base + i * st + k * T.BYTES_PER_ELEMENT, true);
    return out;
  };
  const acc = (i) => {
    const a = j.accessors[i],
      comp = N[a.type];
    let o =
      a.bufferView != null ? view(a.bufferView, a.byteOffset || 0, a.componentType, a.count, comp) : new C[a.componentType](a.count * comp);
    if (a.sparse) {
      const ix = view(a.sparse.indices.bufferView, a.sparse.indices.byteOffset || 0, a.sparse.indices.componentType, a.sparse.count, 1),
        vals = view(a.sparse.values.bufferView, a.sparse.values.byteOffset || 0, a.componentType, a.sparse.count, comp);
      ix.forEach((x, q) => {
        for (let k = 0; k < comp; k++) o[x * comp + k] = vals[q * comp + k];
      });
    }
    if (a.normalized) {
      const s = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType];
      o = Float32Array.from(o, (x) => x / s);
    }
    return o;
  };
  return { j, acc };
}
