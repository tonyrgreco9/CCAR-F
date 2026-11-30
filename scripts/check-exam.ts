// Usage: bun scripts/check-exam.ts <ccao-f|ccdv-f|ccdv-p|ccar-p> [questions|guides]
// Validates the exam's question files and study guides and reports allocation progress.
import { EXTRA_EXAMS } from '../src/content/exams/registry';
import { validateExamQuestion, validateStudyGuide } from '../src/content/validate';
const exam = EXTRA_EXAMS.find((e) => e.id === process.argv[2]);
if (!exam) { console.error('unknown exam'); process.exit(2); }
const what = process.argv[3] ?? 'all';
const errs: string[] = [];
if (what !== 'guides') {
  const qs = (await Promise.all([1, 2, 3].map((n) => import(`../src/content/exams/${exam.key}/q${n}.ts`)))).flatMap((m) => m.questions);
  const ids = new Set<string>(); const fams = new Map<string, string>();
  for (const q of qs) {
    if (ids.has(q.id)) errs.push('duplicate id ' + q.id); ids.add(q.id);
    if (fams.has(q.familyId) && fams.get(q.familyId) !== q.objective) errs.push('family spans objectives ' + q.familyId);
    fams.set(q.familyId, q.objective);
    errs.push(...validateExamQuestion(q, exam));
  }
  console.log(`${exam.code}: ${qs.length} questions, ${fams.size} families, ${qs.filter((q) => q.type === 'multi').length} multi`);
  for (const d of exam.domains) {
    const want = 2 * d.formTarget + 2;
    const famD = [...fams.entries()].filter(([, o]) => o.startsWith(`${exam.key}-${d.n}.`));
    const per = d.objectives.map((o) => `${o.id.split('-')[1]}:${famD.filter(([, x]) => x === o.id).length}`).join(' ');
    console.log(`  D${d.n} ${famD.length}/${want} families  [${per}]`);
  }
  const single = qs.filter((q) => q.type === 'single');
  const longest = single.filter((q) => { const m = Math.max(...q.options.map((o: any) => o.text.length)); return q.options.find((o: any) => o.correct).text.length === m; }).length;
  const pos: Record<string, number> = {}; for (const q of single) { const k = q.options.find((o: any) => o.correct).id; pos[k] = (pos[k] ?? 0) + 1; }
  console.log(`  correct option is longest in ${longest}/${single.length} single items; correct ids ${JSON.stringify(pos)}`);
}
if (what !== 'questions') {
  const { studyGuides } = await import(`../src/content/exams/${exam.key}/guides.ts`);
  for (const g of studyGuides) errs.push(...validateStudyGuide(g, exam));
  console.log(`  study guides: ${studyGuides.length}/${exam.domains.length}`);
}
if (errs.length) { console.log(errs.slice(0, 60).join('\n')); console.log(`${errs.length} problem(s)`); process.exit(1); }
console.log('OK');
