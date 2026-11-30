// Exam-aware helpers shared by pages: domains, objectives and links for whichever exam is selected.
import type { ExamId, Question } from '../content/types';
import { DOMAINS, OBJECTIVES, EXAM_GUIDE, INDEPENDENCE_NOTICE } from '../content/blueprint';
import { EXTRA_EXAMS, studyGuideById } from '../content/exams';
import { lessonById } from '../content';
import { store, lessonHref } from './ctx';

export interface ExamMeta { id: ExamId; code: string; title: string; order: number; short: string }

export const ALL_EXAMS: ExamMeta[] = [
  ...EXTRA_EXAMS.map((e) => ({ id: e.id, code: e.code, title: e.title, order: e.order, short: e.title.replace('Claude Certified ', '') })),
  { id: 'ccar-f' as ExamId, code: 'CCAR-F', title: 'Claude Certified Architect – Foundations', order: 4, short: 'Architect – Foundations' },
].sort((a, b) => a.order - b.order);

export const isCcarF = (id: ExamId = store.currentExam) => id === 'ccar-f';
export const examMeta = (id: ExamId = store.currentExam) => ALL_EXAMS.find((e) => e.id === id)!;
export const extraDef = (id: ExamId = store.currentExam) => EXTRA_EXAMS.find((e) => e.id === id);

/** Domains of an exam with weight and per-form item target. */
export function examDomains(id: ExamId = store.currentExam): { n: number; title: string; weight: number; target: number }[] {
  if (id === 'ccar-f') return DOMAINS.map((d) => ({ n: d.id, title: d.title, weight: d.weight, target: EXAM_GUIDE.format.domainTargets[d.id] }));
  return extraDef(id)!.domains.map((d) => ({ n: d.n, title: d.title, weight: d.weight, target: d.formTarget }));
}

/** Objectives of an exam (CCAR-F task statements or the other exams' named objectives). */
export function examObjectives(id: ExamId = store.currentExam): { id: string; domain: number; title: string }[] {
  if (id === 'ccar-f') return OBJECTIVES.map((o) => ({ id: o.id, domain: o.domain, title: lessonById(o.id)?.title ?? o.statement }));
  return extraDef(id)!.domains.flatMap((d) => d.objectives.map((o) => ({ id: o.id, domain: d.n, title: o.title })));
}

export const objectiveTitle = (oid: string) => {
  for (const e of ALL_EXAMS) { const o = examObjectives(e.id).find((x) => x.id === oid); if (o) return o.title; }
  return oid;
};

export const studyHref = (guideId: string, section?: string) => `#/study/${guideId}${section ? `?s=${encodeURIComponent(section)}` : ''}`;

/** Where a question's "Review this concept" link goes. */
export function remediationHref(q: Question) {
  const lesson = String(q.remediation.lesson);
  if (!q.exam || q.exam === 'ccar-f') return lessonHref(lesson, String(q.remediation.section));
  return studyHref(lesson, String(q.remediation.section));
}
export function remediationLabel(q: Question) {
  const lesson = String(q.remediation.lesson);
  if (!q.exam || q.exam === 'ccar-f') return `Lesson ${lesson}: ${lessonById(lesson)?.title ?? 'lesson'}`;
  const g = studyGuideById(lesson);
  return `${g?.title ?? 'Study guide'} — ${objectiveTitle(String(q.remediation.section))}`;
}

export const guideFacts = (id: ExamId = store.currentExam) => {
  if (id === 'ccar-f') return { version: EXAM_GUIDE.version!, effective: EXAM_GUIDE.effectiveDate!, url: EXAM_GUIDE.url, items: 60, scored: 60, minutes: 120 };
  const d = extraDef(id)!;
  return { version: d.guide.version, effective: d.guide.effective, url: d.guide.url, items: d.items, scored: d.scored, minutes: d.minutes };
};
export { INDEPENDENCE_NOTICE };
