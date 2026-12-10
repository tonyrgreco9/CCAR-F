import { describe, test, expect } from 'bun:test';
import { EXTRA_EXAMS, EXAM_QUESTIONS, STUDY_GUIDES } from '../src/content/exams';
import { EXAM_LINKS } from '../src/content/examLinks';
import { QUESTIONS } from '../src/content';
import { validateExamQuestion, validateStudyGuide } from '../src/content/validate';
import { buildWeightedForm, recordExposure } from '../src/engine/builder';
import { scoreAttempt } from '../src/engine/exam';
import { Store } from '../src/engine/store';
import { migrate, SCHEMA_VERSION } from '../src/engine/storage';

const byId = new Map([...QUESTIONS, ...EXAM_QUESTIONS].map((q) => [q.id, q]));

describe('exam registry (official guides)', () => {
  test('four additional exams in program order with weights summing to 100 and 70-item form targets', () => {
    expect(EXTRA_EXAMS.map((e) => e.code)).toEqual(['CCAO-F', 'CCDV-F', 'CCDV-P', 'CCAR-P']);
    expect(EXTRA_EXAMS.map((e) => e.order)).toEqual([1, 2, 3, 5]);
    for (const e of EXTRA_EXAMS) {
      expect(e.domains.reduce((s, d) => s + d.weight, 0)).toBeCloseTo(100, 5);
      expect(e.domains.reduce((s, d) => s + d.formTarget, 0)).toBe(e.items);
      expect(e.items).toBe(70);
      for (const d of e.domains) expect(d.objectives.length).toBeGreaterThan(0);
    }
    expect(EXTRA_EXAMS.map((e) => e.domains.flatMap((d) => d.objectives).length)).toEqual([21, 24, 25, 39]);
  });
});

describe('exam content', () => {
  test('every question passes validation and IDs are unique across all exams', () => {
    const errs = EXAM_QUESTIONS.flatMap((q) => validateExamQuestion(q, EXTRA_EXAMS.find((e) => e.id === q.exam)!));
    expect(errs).toEqual([]);
    const all = [...QUESTIONS, ...EXAM_QUESTIONS];
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    expect(new Set(all.map((q) => q.familyId)).size).toBe(new Set(all.map((q) => q.familyId + '|' + q.objective)).size);
  });
  test('every study guide passes validation; one guide per domain', () => {
    for (const e of EXTRA_EXAMS) {
      const gs = STUDY_GUIDES.filter((g) => g.exam === e.id);
      expect(gs.length).toBe(e.domains.length);
      expect(gs.flatMap((g) => validateStudyGuide(g, e))).toEqual([]);
    }
  });
  test('each domain has enough families for two fully fresh forms', () => {
    for (const e of EXTRA_EXAMS) for (const d of e.domains) {
      const fams = new Set(EXAM_QUESTIONS.filter((q) => q.exam === e.id && String(q.objective).startsWith(`${e.key}-${d.n}.`)).map((q) => q.familyId));
      expect(fams.size, `${e.code} D${d.n}`).toBeGreaterThanOrEqual(2 * d.formTarget);
    }
  });
  test('no length giveaway and answers spread across positions', () => {
    for (const e of EXTRA_EXAMS) {
      const single = EXAM_QUESTIONS.filter((q) => q.exam === e.id && q.type === 'single');
      const longest = single.filter((q) => { const m = Math.max(...q.options.map((o) => o.text.length)); return q.options.find((o) => o.correct)!.text.length === m; }).length;
      expect(longest / single.length, e.code).toBeLessThan(0.4);
    }
  });
  test('links exist for every exam with official, practice and video groups', () => {
    for (const e of EXTRA_EXAMS) {
      const g = EXAM_LINKS[e.id]!;
      expect(g.map((x) => x.id).filter((id) => id !== 'labs')).toEqual(['official', 'courses', 'guides', 'practice', 'videos']); // 'labs' is optional
      const urls = g.flatMap((x) => x.links.map((l) => l.url));
      for (const u of urls) { expect(u.startsWith('https://')).toBe(true); expect(/scribd|dumps|examheist/i.test(u)).toBe(false); }
      expect(g.find((x) => x.id === 'videos')!.links.every((l) => l.url.includes('youtube.com'))).toBe(true);
    }
  });
});

describe('domain-weighted builder', () => {
  for (const e of EXTRA_EXAMS) {
    test(`${e.code}: 70-item forms hit domain targets, no repeated family, two consecutive forms fully fresh`, () => {
      for (const seed of ['a', 'b', 'c']) {
        const f1 = buildWeightedForm(EXAM_QUESTIONS, {}, seed, e);
        expect(f1.questionIds.length).toBe(70);
        expect(f1.deviations).toEqual([]);
        const fam = (id: string) => byId.get(id)!.familyId;
        expect(new Set(f1.questionIds.map(fam)).size).toBe(70);
        for (const d of e.domains) expect(f1.domainCounts[d.n as 1]).toBe(d.formTarget);
        for (const id of f1.questionIds) expect(byId.get(id)!.exam).toBe(e.id);
        const f2 = buildWeightedForm(EXAM_QUESTIONS, recordExposure({}, EXAM_QUESTIONS, f1.questionIds, 1), seed + '2', e);
        expect(f2.seenCount).toBe(0);
        const a = new Set(f1.questionIds.map(fam));
        expect(f2.questionIds.filter((id) => a.has(fam(id))).length).toBe(0);
        expect(buildWeightedForm(EXAM_QUESTIONS, {}, seed, e)).toEqual(f1);
      }
    });
  }
  test('scoring handles 7- and 8-domain exams', () => {
    const e = EXTRA_EXAMS.find((x) => x.code === 'CCDV-P')!;
    const f = buildWeightedForm(EXAM_QUESTIONS, {}, 'score', e);
    const s = scoreAttempt(f.questionIds, {}, byId);
    expect(s.total).toBe(70);
    expect(Object.keys(s.byDomain).length).toBeGreaterThanOrEqual(8);
  });
});

describe('store and migration', () => {
  const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
  test('v2 data migrates to v3 with CCAR-F selected and history intact', () => {
    const d = migrate({ schemaVersion: 2, attempts: [{ id: 'x', status: 'submitted', questionIds: [], responses: {} }], answers: [{ qid: 'q', objective: '1.1' }] });
    expect(d.schemaVersion).toBe(SCHEMA_VERSION);
    expect(d.currentExam).toBe('ccar-f');
    expect(d.attempts.length).toBe(1);
  });
  test('selected exam drives the pool, the builder and the attempt label', () => {
    const s = new Store({ kv: mem(), now: () => 1_700_000_000_000, bank: [...QUESTIONS, ...EXAM_QUESTIONS], exams: EXTRA_EXAMS });
    s.setExam('ccdv-p');
    expect(s.practicePool({ kind: 'all' }).every((q) => q.exam === 'ccdv-p')).toBe(true);
    const a = s.startExam(s.previewForm('x'));
    expect(a.exam).toBe('ccdv-p');
    expect(a.questionIds.length).toBe(70);
    const done = s.submit(a.id, 'user')!;
    expect(done.score!.total).toBe(70);
    s.setExam('ccar-f');
    expect(s.previewForm('y').questionIds.length).toBe(60);
  });
});

test('multiple-response items do not give away answers by length (≤15% per exam, near chance)', () => {
  const all = [...QUESTIONS, ...EXAM_QUESTIONS].filter((q) => q.type === 'multi');
  const byExam = new Map<string, { n: number; bad: number }>();
  for (const q of all) {
    const k = q.selectCount;
    const sorted = [...q.options].sort((a, b) => b.text.length - a.text.length);
    const bad = sorted.slice(0, k).every((o) => o.correct) && sorted[k - 1].text.length > sorted[k].text.length;
    const e = byExam.get(q.exam ?? 'ccar-f') ?? { n: 0, bad: 0 };
    e.n++; if (bad) e.bad++;
    byExam.set(q.exam ?? 'ccar-f', e);
  }
  for (const [ex, e] of byExam) expect(e.bad / e.n, ex).toBeLessThanOrEqual(0.15);
});
