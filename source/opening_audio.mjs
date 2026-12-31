// Sound for the opening film (blender3d/opening.py): Grandma Sen's lullaby in web/music.js, plus star-passing and shattering sounds. Run: node opening_audio.mjs <out.wav>
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const HN = createRequire(import.meta.url)("./web/music.js");
const SR = HN.SR, DAI = 39, N = SR * DAI, L = new Float32Array(N), R = new Float32Array(N);
const muot = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
let hat = 9; const nn = () => ((hat = (hat * 48271) % 2147483647) / 1073741823.5 - 1);

// bed: first layer through the whole film, second layer joins at the passing; cuts out when the star breaks, then returns softly
const [a0, b0] = HN.lam("ru", 0), [a1, b1] = HN.lam("ru", 1);
for (let i = 0; i < N; i++) {
  const t = i / SR, am = 1.9 * muot(0, 1.5, t) * (1 - .92 * muot(22.6, 23, t) + .62 * muot(26, 30, t)) * (1 - muot(37, 39, t)), hai = muot(7, 8.5, t) * (1 - muot(22, 23, t));
  L[i] = am * (a0[i % a0.length] + hai * a1[i % a1.length]); R[i] = am * (b0[i % b0.length] + hai * b1[i % b1.length]);
}
/** one sound: f(u seconds) -> sample, placed at t, length d, pan -1..1 */
function dat(t, d, to, lech, f) {
  const i0 = Math.round(t * SR), gl = Math.cos((lech + 1) * Math.PI / 4) * to, gr = Math.sin((lech + 1) * Math.PI / 4) * to;
  for (let j = 0; j < d * SR && i0 + j < N; j++) { const v = f(j / SR); L[i0 + j] += v * gl; R[i0 + j] += v * gr; }
}
const ngan = (f, tat) => u => Math.min(1, u * 300) * Math.exp(-u * tat) * (Math.sin(2 * Math.PI * f * u) + .35 * Math.sin(2 * Math.PI * f * 2.76 * u) * Math.exp(-u * tat));
// the sun blooms, twelve hand-overs (ascending pentatonic), the star drifts up then falls
[523, 659, 784, 1047].forEach((f, k) => dat(2.6 + k * .45, 2.2, .10, (k - 1.5) / 3, ngan(f, 2)));
const NOT = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
for (let k = 0; k < 12; k++) dat(8 + .62 * k, 1.4, .13, Math.sin(Math.PI * 2 * (k + 1) / 12) * .7, ngan(NOT[k], 4));
let p = 0; dat(21.4, 1.6, .16, 0, u => { p += 2 * Math.PI * (1500 - 750 * u) / SR; return Math.sin(p) * Math.min(1, u * 4) * (1 - muot(1.45, 1.6, u)); });
// shattering: low boom, rushing noise, glass shards
let q = 0, thap = 0;
dat(23, 3.5, .55, 0, u => { q += 2 * Math.PI * (38 + 70 * Math.exp(-u * 5)) / SR; return Math.sin(q) * Math.exp(-u * 1.3); });
dat(23, 2.5, .30, 0, u => { thap += (nn() - thap) * .35; return thap * Math.exp(-u * 2.6); });
for (let k = 0; k < 26; k++) dat(23 + k * k * .0035 + .01 * (k % 3), 1.2, .06, ((k * 7) % 13 - 6) / 7, ngan(1800 + (k * 977) % 2900, 6 + (k % 4)));
// the first night
[784, 1175].forEach((f, k) => dat(35.9 + k * .28, 2.8, .12, 0, ngan(f, 1.5)));

let dinh = 0; for (let i = 0; i < N; i++) dinh = Math.max(dinh, Math.abs(L[i]), Math.abs(R[i]));
const k = .85 / dinh, B = Buffer.alloc(44 + N * 4);
B.write("RIFF", 0); B.writeUInt32LE(36 + N * 4, 4); B.write("WAVEfmt ", 8); B.writeUInt32LE(16, 16); B.writeUInt16LE(1, 20); B.writeUInt16LE(2, 22);
B.writeUInt32LE(SR, 24); B.writeUInt32LE(SR * 4, 28); B.writeUInt16LE(4, 32); B.writeUInt16LE(16, 34); B.write("data", 36); B.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { B.writeInt16LE(Math.round(L[i] * k * 32767), 44 + i * 4); B.writeInt16LE(Math.round(R[i] * k * 32767), 46 + i * 4); }
writeFileSync(process.argv[2], B); console.log("XONG", (B.length / 1e6).toFixed(1), "MB");
