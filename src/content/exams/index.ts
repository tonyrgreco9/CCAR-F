// Content for the additional certifications. CCAR-F content lives in src/content/index.ts.
import type { ExamDef, ExamId, Question, StudyGuide } from '../types';
import { EXTRA_EXAMS } from './registry';
import { studyGuides as gA } from './ccaof/guides';
import { studyGuides as gB } from './ccdvf/guides';
import { studyGuides as gC } from './ccdvp/guides';
import { studyGuides as gD } from './ccarp/guides';
import { questions as a1 } from './ccaof/q1';
import { questions as a2 } from './ccaof/q2';
import { questions as a3 } from './ccaof/q3';
import { questions as b1 } from './ccdvf/q1';
import { questions as b2 } from './ccdvf/q2';
import { questions as b3 } from './ccdvf/q3';
import { questions as c1 } from './ccdvp/q1';
import { questions as c2 } from './ccdvp/q2';
import { questions as c3 } from './ccdvp/q3';
import { questions as d1 } from './ccarp/q1';
import { questions as d2 } from './ccarp/q2';
import { questions as d3 } from './ccarp/q3';

export { EXTRA_EXAMS };
export const EXAM_QUESTIONS: Question[] = [...a1, ...a2, ...a3, ...b1, ...b2, ...b3, ...c1, ...c2, ...c3, ...d1, ...d2, ...d3];
export const STUDY_GUIDES: StudyGuide[] = [...gA, ...gB, ...gC, ...gD];
export const extraExam = (id: ExamId | string): ExamDef | undefined => EXTRA_EXAMS.find((e) => e.id === id);
export const studyGuideById = (id: string) => STUDY_GUIDES.find((g) => g.id === id);
export const examQuestions = (id: ExamId) => EXAM_QUESTIONS.filter((q) => q.exam === id);
