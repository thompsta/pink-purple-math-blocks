// The visual representation and answer checking share this single source of truth.
export const LEVELS = [
  { id: "tens-ones", title: "Tens & ones", detail: "Add two numbers without trading." },
  { id: "bigger", title: "Bigger numbers", detail: "Add numbers with more groups of ten." },
  { id: "regroup", title: "Trade a ten", detail: "Turn ten ones into one group of ten." },
];
export const CORE = 8;
export const MAX = 10;
export function decompose(n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError("Expected a whole number");
  return { tens: Math.floor(n / 10), ones: n % 10 };
}
export function describe(a, b) {
  const left = decompose(a), right = decompose(b);
  const tens = left.tens + right.tens, ones = left.ones + right.ones;
  const trade = Math.floor(ones / 10);
  return { left, right, tens, ones, trade, finalTens: tens + trade,
    finalOnes: ones % 10, answer: a + b };
}
export function finalStage(q) { return describe(q.a, q.b).trade ? 3 : 2; }
export function isCorrect(q, value) {
  return /^\d+$/.test(String(value).trim()) && Number(value) === q.a + q.b;
}

// Each difficulty band has explicit operand and ones constraints.
// Pool selection avoids repeats, including reversed operands.
function candidates(level, i) {
  const warm = i < 2, challenge = i >= 5;
  const result = [];
  for (let a = 10; a <= 39; a++) for (let b = a; b <= 39; b++) {
    const { ones, tens, trade, left, right } = describe(a, b);
    if (!left.ones || !right.ones) continue;
    if (level === "tens-ones") {
      if (a > 19 || b > 19 || trade) continue;
      if (warm ? ones > 5 : challenge ? ones < 7 : ones < 5) continue;
    } else if (level === "bigger") {
      if (trade || b < 20 || (warm ? tens > 4 || ones > 5 : challenge ? tens < 5 || ones < 6 : tens < 4)) continue;
    } else if (level === "regroup") {
      if (warm ? trade || a > 19 || b > 19 : !trade) continue;
      if (!warm && !challenge && (a > 19 || b > 19 || ones > 13)) continue;
      if (challenge && (tens < 3 || ones < 12)) continue;
    } else throw new RangeError("Unrecognized level");
    result.push({ a, b });
  }
  return result;
}
export function generateSession(level, random = Math.random) {
  if (!LEVELS.some(l => l.id === level)) throw new RangeError("Unrecognized level");
  const used = new Set();
  const pick = i => {
    const pool = candidates(level, i).filter(q => !used.has(q.a + ":" + q.b));
    if (!pool.length) throw new Error("Insufficient unique problems");
    const q = pool[Math.floor(random() * pool.length)];
    used.add(q.a + ":" + q.b);
    return random() < .5 ? q : { a: q.b, b: q.a };
  };
  return Array.from({length: MAX}, (_, i) => pick(i));
}
