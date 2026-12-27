// Packs one baked body (three hand shapes on one mesh) into a small binary: see src/lib/demo/figure/body.ts for the reader.
export const UNITS = 16000; // positions are 16-bit, 1/16 mm steps
export function encode(grip, relaxed, flat) {
  const same = JSON.stringify([grip.quads, grip.fans, grip.w]);
  for (const b of [relaxed, flat])
    if (JSON.stringify([b.quads, b.fans, b.w]) !== same) throw new Error("the hand shapes must share one mesh");
  const n = grip.pos.length / 3;
  const q = (x) => {
    const v = Math.round(x * UNITS);
    if (Math.abs(v) > 32767) throw new Error("out of range");
    return v;
  };
  const hands = [];
  for (let i = 0; i < n; i++)
    if ([relaxed, flat].some((b) => [0, 1, 2].some((k) => q(b.pos[i * 3 + k]) !== q(grip.pos[i * 3 + k])))) hands.push(i);
  const out = [];
  const u8 = (x) => out.push(x & 255),
    vary = (x) => {
      while (x > 127) {
        u8((x & 127) | 128);
        x >>>= 7;
      }
      u8(x);
    },
    zig = (x) => vary(x < 0 ? -x * 2 - 1 : x * 2);
  // positions axis by axis, each as the step from the point before: neighbours sit close, so the steps are small
  const track = (list, pos) => {
    for (let k = 0; k < 3; k++) {
      let p = 0;
      for (const i of list) {
        const v = q(pos[i * 3 + k]);
        zig(v - p);
        p = v;
      }
    }
  };
  const all = [...Array(n).keys()];
  track(all, grip.pos);
  let last = 0;
  for (const i of hands) {
    vary(i - last);
    last = i;
  }
  track(hands, relaxed.pos);
  track(hands, flat.pos);
  for (const w of grip.w) {
    const t = w.reduce((a, [, x]) => a + x, 0);
    let left = 255;
    vary(w.length);
    w.forEach(([b, x], k) => {
      const v = k === w.length - 1 ? left : Math.min(left, Math.round((x / t) * 255));
      left -= v;
      u8(b);
      u8(v);
    });
  }
  last = 0;
  for (const f of [...grip.quads, ...grip.fans])
    for (const i of f) {
      zig(i - last);
      last = i;
    }
  return {
    n,
    quads: grip.quads.length,
    fans: grip.fans.length,
    hands: hands.length,
    data: Buffer.from(out).toString("base64"),
    bytes: out.length,
  };
}
