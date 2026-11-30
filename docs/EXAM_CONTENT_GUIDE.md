# Authoring guide: CCAO-F, CCDV-F, CCDV-P, CCAR-P

Everything in `docs/CONTENT_GUIDE.md` about question quality still applies (realistic decisions, deciding facts in
the stem, plausible distractors with `assumption` / `refutingFact` / `consequence` / `wouldBeRightIf`, correct options
with `whyItWorks` / `supportingClue`, no option letters in rationale text, no generic feedback, no trivia, no
"all/none of the above"). This file adds the rules for the four additional exams.

## Authority

Each exam's official guide (text copies in
`/tmp/claude-0/-home-user/5e3d012d-72d1-5c8e-8420-ac71084732e6/scratchpad/guides/`) is the authority for scope:
`ccaof-dec7.txt`, `ccdvf-dec7.txt`, `ccdvp.txt`, `ccarp-dec7.txt`. Read sections 1–7 of your exam's guide in full,
including **Sample Questions**. Objectives, IDs, weights and per-form targets are in `src/content/exams/registry.ts`.

- Teach and test only what the guide's objectives describe. Respect any out-of-scope list in the guide.
- Never copy or closely paraphrase the guide's sample questions. If you test the same idea, use a different
  situation, different distractors, and a different deciding detail.
- Do not invent private course content or exam content. Write original material.
- Product facts: use what the guide states; for anything else, write only what is well established, and put
  version-sensitive points in a dated note (`2026-11-30`) rather than in an answer key.
- Associate (CCAO-F) is for professionals using Claude apps (Projects, connectors, Skills, memory, Research,
  artifacts, model and effort choice, governance) — not for developers. Keep its language non-technical.

## Questions

- File: `src/content/exams/<key>/q<n>.ts`, `export const questions: Question[] = [...]`.
- Fields: `exam: '<exam id>'`, `scenario: 'standalone'`, `objective: '<key>-<d>.<i>'`,
  `familyId: '<key>-<slug>'`, `id: '<familyId>-v1'`,
  `remediation: { lesson: '<key>-d<d>', section: '<objective id>' }`, `sources` must include `'guide-<key>'`
  (plus any IDs from `src/content/sources.ts`).
- Every item is **scenario-based**: the stem carries its own short scenario (role, organisation, situation, the
  facts that decide it), 60–180 words, then the question, ending with `Select ONE.` / `Select TWO.` / `Select THREE.`
- Single-answer: exactly 4 options. Multiple-response: 5–6 options with 2 or 3 correct. About 20% multi.
- One family per distinct decision. A changed constraint that flips the answer is a new family.
- Spread families across the objectives of each domain as evenly as possible.
- The correct option must not be the longest option more than ~30% of the time; keep options within ±20% length.
  Vary which option id is correct.
- Pitch difficulty to the level: Foundations = sound practice decisions; Professional = trade-offs under several
  simultaneous constraints, plausible distractors that are right in a nearby situation.

## Study guides

- File: `src/content/exams/<key>/guides.ts`, `export const studyGuides: StudyGuide[]` — one per domain,
  `id: '<key>-d<n>'`, covering every objective of that domain in registry order.
- Per objective: `explanation` (original, plain English first, 200–400 words), `example` (realistic worked example or
  scenario walkthrough; code/config only where the exam is technical), `mistake` (the mistake, why it is tempting, how to
  recognise it, the fix), 3–5 `keyPoints`, one closed-book `check` (4 options, correct not the longest, `why` explains
  the answer and the most tempting distractor), and optional `related` links to existing Architect lessons
  (`'1.1'`…`'5.6'`), Developer companion lessons (`'dev-…'` ids from `src/content/devLessons`) and course names.
- Markdown subset only (see CONTENT_GUIDE). No secrets, no real-looking keys.
