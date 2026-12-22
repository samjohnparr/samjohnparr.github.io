// One source of truth for both the diagrams and the answer checks.
const mod = (x, n) => ((x % n) + n) % n;
const tray = (x, n) => "ABCDEF"[(x - 1) % n];
const match = (a, b, n) => mod(a, n) === mod(b, n);
const candidates = (a, b, counts) => counts.filter((n) => match(a, b, n));
function readInt(raw, signed = false, limit = 999) {
  const s = String(raw).trim();
  if (!(signed ? /^-?[0-9]+$/ : /^[0-9]+$/).test(s)) return null;
  const x = Number(s);
  return x >= (signed ? -limit : 1) && x <= limit ? x : null;
}
if (typeof module !== "undefined")
  module.exports = { mod, tray, match, candidates, readInt };
