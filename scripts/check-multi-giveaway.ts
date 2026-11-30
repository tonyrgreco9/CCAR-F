// Reports multiple-response items where the correct options are exactly the k longest options (a length giveaway).
import { QUESTIONS } from '../src/content';
import { EXAM_QUESTIONS } from '../src/content/exams';
const all = [...QUESTIONS, ...EXAM_QUESTIONS];
const byExam = new Map<string, { n: number; bad: string[] }>();
for (const q of all.filter((x) => x.type === 'multi')) {
  const ex = q.exam ?? 'ccar-f';
  const e = byExam.get(ex) ?? byExam.set(ex, { n: 0, bad: [] }).get(ex)!;
  e.n++;
  const k = q.selectCount;
  const sorted = [...q.options].sort((a, b) => b.text.length - a.text.length);
  const topK = sorted.slice(0, k);
  // giveaway only if the top-k are all correct AND strictly longer than the next option
  if (topK.every((o) => o.correct) && topK[k - 1].text.length > sorted[k].text.length) e.bad.push(q.id);
}
let total = 0;
for (const [ex, e] of byExam) { total += e.bad.length; console.log(`${ex.padEnd(7)} ${e.bad.length}/${e.n} multi items give away the answer by length`); }
if (process.argv[2] === '--list') for (const [ex, e] of byExam) for (const id of e.bad) console.log(ex, id);
process.exit(total ? 1 : 0);
