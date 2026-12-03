// node sil/test.js
const assert = require("assert");
const S = require("./sil.js");
const near = (a, b) => assert(Math.abs(a - b) <= 1e-12 + 1e-9 * Math.abs(b), a + " != " + b);

// Architekturtabellen (Stichproben aus dem Datenblatt)
assert.strictEqual(S.archSil("A", 50, "1oo1"), 1);
assert.strictEqual(S.archSil("A", 75, "1oo2"), 3);
assert.strictEqual(S.archSil("A", 99, "1oo1"), 3);
assert.strictEqual(S.archSil("B", 50, "1oo1"), 0);
assert.strictEqual(S.archSil("B", 50, "1oo3"), 2);
assert.strictEqual(S.archSil("B", 90, "2oo3"), 3);
assert.strictEqual(S.archSil("B", 89.9, "2oo2"), 1);

// Formeln (9)-(12)
const p = 1e-2, b = 0.05;
near(S.pfdArch("1oo2", p, b), (4 / 3) * 1e-4 + 5e-4);
near(S.pfdArch("1oo3", p, b), 2e-6 + 2.5e-4);
near(S.pfdArch("2oo2", p, b), 2e-2);
near(S.pfdArch("2oo3", p, b), 4e-4 + 7.5e-4);

// SIL-Grenzen
assert.strictEqual(S.pfdSil(1e-4), 3);
assert.strictEqual(S.pfdSil(9.9e-5), 4);
assert.strictEqual(S.pfdSil(0.1), 0);

// Gesamtkreis
const r = S.evaluate([
  { type: "A", sff: 70, arch: "1oo2", pfd1: 1e-3 },
  { type: "B", sff: 95, arch: "1oo1", pfd1: 5e-4 },
  { type: "A", sff: 65, arch: "1oo1", pfd1: 2e-3 },
], b);
near(r.pfd, ((4 / 3) * 1e-6 + 5e-5) + 5e-4 + 2e-3);
assert.strictEqual(r.silPfd, 2);
assert.strictEqual(r.silArch, 2);
assert.strictEqual(r.sil, 2);
console.log("ok");
