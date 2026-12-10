// External resources for the four additional exams. Compiled from web search on 2026-11-30.
// Official items are Anthropic / Pearson VUE. All others are third-party and unofficial; links were found by
// search and not opened from the build environment, so some may move. Deliberately excluded: document-sharing
// re-uploads of exam guides, "real exam questions"/dump sources (exam NDA), and playlist links returned truncated.
import type { ExamId } from './types';
import type { LinkGroup } from './links';

const B = 'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public';
const common = [
  { title: 'Anthropic Partner Academy — Earn your Claude certification', url: 'https://anthropic-partners.skilljar.com/page/partner-certifications', note: 'Registration (Claude Partner Network members).' },
  { title: 'Pearson VUE — Claude Certification Program by Anthropic', url: 'https://www.pearsonvue.com/us/en/anthropic.html', note: 'Scheduling, online proctoring, test centres, support.' },
  { title: 'Anthropic Partner Academy — Certifications FAQ', url: 'https://anthropic-partners.skilljar.com/page/faq-certifications' },
];
const studyAll = [
  { title: 'Amey-Thakur/CLAUDE-CERTIFICATIONS — study guide for all five exams (GitHub)', url: 'https://github.com/Amey-Thakur/CLAUDE-CERTIFICATIONS' },
  { title: 'preporato/claude-certification-guide — guides for the Claude certifications (GitHub)', url: 'https://github.com/preporato/claude-certification-guide' },
  { title: 'Pratech Labs — learning guides and practice exams for all five exams', url: 'https://certprep.pratechlabs.com/' },
];

export const EXAM_LINKS: Partial<Record<ExamId, LinkGroup[]>> = {
  'ccao-f': [
    { id: 'official', title: 'Official exam resources', intro: 'From Anthropic and Pearson VUE.', links: [
      { title: 'CCAO-F Exam Guide v1.1 — effective December 7, 2026 (PDF)', url: `${B}/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf`, note: 'Used for this app: 70 items (60 scored), 120 min, six domains.' },
      { title: 'CCAO-F Exam Guide v1.1 — effective November 2026 (PDF)', url: `${B}/1794946524/Claude_Certified_Associate_-_Foundations_Exam_Guide.pdf`, note: 'For exams taken through December 6, 2026.' },
      ...common,
    ] },
    { id: 'courses', title: 'Free Anthropic courses', intro: 'Background the guide assumes for everyday professional use of Claude.', links: [
      { title: 'Claude Academy — course catalog', url: 'https://academy.claude.com/' },
      { title: 'Anthropic Academy (legacy catalog: Claude 101, AI Fluency, AI Capabilities and Limitations)', url: 'https://anthropic.skilljar.com/' },
      { title: 'Claude Help Center — Projects, connectors, Skills, memory', url: 'https://support.claude.com/' },
    ] },
    { id: 'guides', title: 'Study guides (third-party, unofficial)', intro: 'Check claims against the official guide; older pages may describe the November edition.', links: [
      ...studyAll,
      { title: 'Claude Certification Guide — CCAO-F', url: 'https://claudecertificationguide.com/ccao-f' },
      { title: 'Timo Labs — CCAO-F exam guide', url: 'https://www.timolabs.dev/certifications/associate-foundations' },
      { title: 'Cloud Fluently — CCAO-F exam guide 2026', url: 'https://cloudfluently.com/blog/anthropic-claude-certified-associate-foundations-ccao-f-exam-guide-2026' },
      { title: 'ScrumPass — CCAO-F exam prep', url: 'https://scrumpass.com/en/certifications/ccao-f/' },
    ] },
    { id: 'practice', title: 'Practice exams (third-party, unofficial)', intro: 'Quality varies. Avoid anything claiming real exam questions.', links: [
      { title: 'Szymon Paluch — free CCAO-F mock exam (60 questions, timed mode)', url: 'https://szymonpaluch.com/claude-certified-associate-practice-exam' },
      { title: 'Timo Labs — free CCAO-F mock exam', url: 'https://www.timolabs.dev/mock-exams/ccao-f' },
      { title: 'Claude Architects — CCAO-F mock exams', url: 'https://claudearchitects.org/mockexams/CCAO-F' },
      { title: 'Open Exam Prep — free CCAO-F practice questions', url: 'https://open-exam-prep.com/practice/anthropic-ccao-f' },
      { title: 'Claude Test Prep — Associate Foundations', url: 'https://claudetestprep.com/associate-foundations' },
      { title: 'Isha Training — CCAO-F mock exam', url: 'https://ishatrainingsolutions.org/claude-certified-associate-mock-exams.html' },
    ] },
    { id: 'videos', title: 'YouTube videos (third-party, unofficial)', intro: 'Creator-published reviews and practice walkthroughs.', links: [
      { title: 'Full Claude Certified Associate Foundations exam prep in 1 hour', url: 'https://www.youtube.com/watch?v=gjtuWZtKXqE' },
      { title: 'CCAO-F practice exam 2026: 28 questions with explanations', url: 'https://www.youtube.com/watch?v=HfJlZMJmxGE' },
      { title: 'CCAO-F — 15 practice exam questions explained', url: 'https://www.youtube.com/watch?v=45bpUGTfQ1Q' },
      { title: 'CCAO-F practice exam 02: 12 questions', url: 'https://www.youtube.com/watch?v=tfuNlbrWjho' },
      { title: 'CCAO-F practice questions with explanations', url: 'https://www.youtube.com/watch?v=EqG7fHqYecM' },
      { title: 'CCAO-F Claude Certified Associate – Foundations exam', url: 'https://www.youtube.com/watch?v=WJ3SS1aKhtA' },
    ] },
  ],
  'ccdv-f': [
    { id: 'official', title: 'Official exam resources', intro: 'From Anthropic and Pearson VUE.', links: [
      { title: 'CCDV-F Exam Guide v1.1 — effective December 7, 2026 (PDF)', url: `${B}/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf`, note: 'Used for this app: 70 items (60 scored), 120 min, eight domains.' },
      { title: 'Claude Certified Developer – Foundations prep path (Partner Academy)', url: 'https://anthropic-partners.skilljar.com/path/claude-certified-developer-foundations', note: 'Five courses; lessons need a partner login. See the Developer companion in this app.' },
      ...common,
    ] },
    { id: 'labs', title: 'Hands-on labs', intro: 'Practice the developer blueprint by building and debugging, not just answering questions.', links: [
      { title: 'CCDV-F developer lab — eight hands-on benches, one per domain', url: 'https://tonyrgreco9.github.io/CCAR-F/labs/ccdv-f-lab.html', note: 'Fix API requests, price caching and batching, build tools, defend against prompt injection, configure Claude Code hooks, triage traces. Each bench includes runnable Python.' },
    ] },
    { id: 'courses', title: 'Free Anthropic courses and docs', intro: 'Hands-on background for the developer blueprint.', links: [
      { title: 'Claude Academy — Building with the Claude API', url: 'https://academy.claude.com/courses/building-with-the-claude-api' },
      { title: 'Claude Academy — Introduction to Model Context Protocol', url: 'https://academy.claude.com/courses/introduction-to-model-context-protocol' },
      { title: 'Claude Docs — Tool use', url: 'https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview' },
      { title: 'Claude Docs — Agent SDK overview', url: 'https://docs.claude.com/en/docs/agent-sdk/overview' },
      { title: 'Claude Code Docs — Overview', url: 'https://docs.claude.com/en/docs/claude-code/overview' },
    ] },
    { id: 'guides', title: 'Study guides (third-party, unofficial)', intro: 'Several still describe the July edition (53 items); the December 7 edition has 70.', links: [
      ...studyAll,
      { title: 'vkorost/claude-certified-developer-guide — practitioner guide (GitHub)', url: 'https://github.com/vkorost/claude-certified-developer-guide' },
      { title: 'Timo Labs — CCDV-F exam guide', url: 'https://www.timolabs.dev/certifications/developer-foundations' },
      { title: 'CertMadeEasy — CCDV-F exam guide', url: 'https://certmadeeasy.com/claude-certification/certified-developer' },
      { title: 'Whizlabs — CCDV-F exam guide', url: 'https://www.whizlabs.com/blog/claude-certified-developer-foundations-exam-guide/' },
    ] },
    { id: 'practice', title: 'Practice exams (third-party, unofficial)', intro: 'Quality varies. Avoid anything claiming real exam questions.', links: [
      { title: 'Timo Labs — free CCDV-F mock exam', url: 'https://www.timolabs.dev/mock-exams/ccdv-f' },
      { title: 'Szymon Paluch — CCDV-F practice questions with answers', url: 'https://szymonpaluch.com/blog/posts/claude-certified-developer-practice-questions' },
      { title: 'CCDV Prep — CCDV-F exam prep', url: 'https://ccdvprep.org/' },
      { title: 'AI CertArena — CCDV-F practice test', url: 'https://aicertarena.com/certifications/claude-certified-developer-foundations' },
      { title: 'Claude Test Prep — Developer Foundations', url: 'https://claudetestprep.com/developer-foundations' },
      { title: 'CertCompanion — CCDV-F free practice test', url: 'https://certcompanion.com/blog/anthropic-claude-certified-developer-foundations-ccdv-f-free-practice-test' },
    ] },
    { id: 'videos', title: 'YouTube videos (third-party, unofficial)', intro: 'Creator-published courses and practice walkthroughs.', links: [
      { title: 'CCDV-F: the full exam prep course, all 17 lessons', url: 'https://www.youtube.com/watch?v=Lan-CbQ2IKM' },
      { title: 'CCDV-F certification course', url: 'https://www.youtube.com/watch?v=C_1QKZAcJjk' },
      { title: 'How to pass Claude Certified Developer', url: 'https://www.youtube.com/watch?v=kBLA9KLHD1c' },
      { title: 'CCDV-F practice exam with explanations', url: 'https://www.youtube.com/watch?v=ZxGjh541Gqc' },
      { title: 'CCDV-F exam guide: prepare for Claude Certified Developer', url: 'https://www.youtube.com/watch?v=Swf_V_rQfo8' },
      { title: 'CCDV-F practice questions with explanations', url: 'https://www.youtube.com/watch?v=0prsnm0bGt4' },
      { title: 'Claude certification updates Dec 7: what changed', url: 'https://www.youtube.com/watch?v=GU3pX7iYjRM' },
    ] },
  ],
  'ccdv-p': [
    { id: 'official', title: 'Official exam resources', intro: 'From Anthropic and Pearson VUE.', links: [
      { title: 'CCDV-P Exam Guide v1.0 — effective November 2026 (PDF)', url: `${B}/1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf`, note: 'Used for this app: 70 items (60 scored), 120 min, eight domains.' },
      ...common,
    ] },
    { id: 'courses', title: 'Anthropic docs and engineering posts', intro: 'Production topics the Professional blueprint builds on.', links: [
      { title: 'Claude Docs — Agent SDK overview', url: 'https://docs.claude.com/en/docs/agent-sdk/overview' },
      { title: 'Anthropic Engineering — Effective context engineering for AI agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
      { title: 'Anthropic Engineering — How we built our multi-agent research system', url: 'https://www.anthropic.com/engineering/multi-agent-research-system' },
      { title: 'Claude Docs — Define success criteria and build evaluations', url: 'https://docs.claude.com/en/docs/test-and-evaluate/develop-tests' },
      { title: 'Claude Docs — Prompt caching', url: 'https://docs.claude.com/en/docs/build-with-claude/prompt-caching' },
    ] },
    { id: 'guides', title: 'Study guides (third-party, unofficial)', intro: 'A newer exam: third-party coverage is thinner.', links: [
      ...studyAll,
      { title: 'dbirks — source-cited CCDV-P study guide (GitHub)', url: 'https://github.com/dbirks/claude-certified-developer-professional-study-guide' },
      { title: 'oieduardorabelo — CCDV-P study hub with timed simulator (GitHub)', url: 'https://github.com/oieduardorabelo/claude-certified-developer-professional' },
      { title: 'Timo Labs — CCDV-P exam guide and sample questions', url: 'https://www.timolabs.dev/certifications/developer-professional' },
      { title: 'Velza — CCDV-P: the new Developer Professional exam', url: 'https://www.velza.com/blog/ccdv-p-new-exam-guide/' },
    ] },
    { id: 'practice', title: 'Practice exams (third-party, unofficial)', intro: 'Quality varies. Avoid anything claiming real exam questions.', links: [
      { title: 'CertSafari — CCDV-P practice questions', url: 'https://www.certsafari.com/anthropic/claude-certified-developer-professional' },
      { title: 'CertificationPractice — CCDV-P practice tests', url: 'https://certificationpractice.com/practice-exams/anthropic-claude-certified-developer-professional' },
      { title: 'Impodays — CCDV-P practice course', url: 'https://courses.impodays.com/claude-certified-developer-professional-ccdv-p-practice/' },
    ] },
    { id: 'videos', title: 'YouTube videos (third-party, unofficial)', intro: 'Few CCDV-P-specific videos exist yet.', links: [
      { title: 'Claude certification updates Dec 7 and the new Developer Pro exam', url: 'https://www.youtube.com/watch?v=GU3pX7iYjRM' },
      { title: 'Full Claude Certified Developer exam prep in 1 hour', url: 'https://www.youtube.com/watch?v=87z1JRePCAw' },
    ] },
  ],
  'ccar-p': [
    { id: 'official', title: 'Official exam resources', intro: 'From Anthropic and Pearson VUE.', links: [
      { title: 'CCAR-P Exam Guide v1.1 — effective December 7, 2026 (PDF)', url: `${B}/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf`, note: 'Used for this app: 70 items (60 scored), 120 min, seven domains.' },
      { title: 'CCAR-P Exam Guide v1.1 — effective November 2026 (PDF)', url: `${B}/1794946331/Claude_Certified_Architect_-_Professional_Exam_Guide.pdf`, note: 'For exams taken through December 6, 2026.' },
      ...common,
    ] },
    { id: 'courses', title: 'Anthropic docs and engineering posts', intro: 'Architecture background for the Professional blueprint.', links: [
      { title: 'Anthropic Engineering — Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
      { title: 'Anthropic Engineering — Effective context engineering for AI agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
      { title: 'Claude Docs — Models overview', url: 'https://docs.claude.com/en/docs/about-claude/models/overview' },
      { title: 'Claude Docs — Mitigate jailbreaks and prompt injections', url: 'https://docs.claude.com/en/docs/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks' },
      { title: 'Claude Docs — Prompt caching', url: 'https://docs.claude.com/en/docs/build-with-claude/prompt-caching' },
    ] },
    { id: 'guides', title: 'Study guides (third-party, unofficial)', intro: 'Some describe the November edition (63 items); the December 7 edition has 70.', links: [
      ...studyAll,
      { title: 'avet-davtyan — CCAR-P practitioner guide (GitHub)', url: 'https://github.com/avet-davtyan/claude-certified-architect-professional-guide' },
      { title: 'chintheman — CCAR-P study guide with drills (GitHub)', url: 'https://github.com/chintheman/CCAR-P-Study-Guide' },
      { title: 'Szymon Paluch — CCAR-P exam guide', url: 'https://szymonpaluch.com/blog/posts/claude-certified-architect-professional' },
      { title: 'Claude Architect Guide — CCAR-P study guide', url: 'https://claudearchitectguide.com/guide' },
      { title: 'AI Cert Guides — CCAR-P exam guide and blueprint', url: 'https://aicertguides.com/blog/claude-certified-architect-professional-exam-guide' },
    ] },
    { id: 'practice', title: 'Practice exams (third-party, unofficial)', intro: 'Quality varies. Avoid anything claiming real exam questions.', links: [
      { title: 'Tutorials Dojo — free CCAR-P practice exam sampler', url: 'https://portal.tutorialsdojo.com/courses/free-claude-certified-architect-professional-ccar-p-practice-exams-sampler/' },
      { title: 'Szymon Paluch — CCAR-P practice questions with answers', url: 'https://szymonpaluch.com/blog/posts/claude-certified-architect-professional-practice-questions' },
      { title: 'Claude Architect Guide — CCAR-P practice exam', url: 'https://claudearchitectguide.com/ccar-p' },
      { title: 'Claude Test Prep — Architect Professional', url: 'https://claudetestprep.com/architect-professional' },
      { title: 'BrainyBee — free CCAR-P study resources', url: 'https://learn.brainybeeapp.com/free/claude-certified-architect-professional-ccar-p' },
    ] },
    { id: 'videos', title: 'YouTube videos (third-party, unofficial)', intro: 'Creator-published courses and practice walkthroughs.', links: [
      { title: 'How to pass the CCAR-P exam: full guide', url: 'https://www.youtube.com/watch?v=J8sWJ8htZPw' },
      { title: 'CCAR-P full course (10 hours)', url: 'https://www.youtube.com/watch?v=coG_hBRtq8I' },
      { title: 'CCAR-P practice exam with explanations', url: 'https://www.youtube.com/watch?v=-BrpeCXJmy4' },
      { title: 'CCAR-P practice exam 2026: 28 questions with explanations', url: 'https://www.youtube.com/watch?v=Vv_l0eAiM2U' },
      { title: 'CCAR-P: practice questions, question patterns and pass reports', url: 'https://www.youtube.com/watch?v=2ECNSu5QLz0' },
      { title: 'Anthropic CCAR-P study guide', url: 'https://www.youtube.com/watch?v=2FctIa7_KNY' },
      { title: 'How to pass the Anthropic CCAR-P certification', url: 'https://www.youtube.com/watch?v=4-ndxHaPxRo' },
    ] },
  ],
};
