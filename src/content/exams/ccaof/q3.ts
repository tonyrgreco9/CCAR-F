// CCAO-F practice questions: Domain 5 (Configuration and Knowledge Management)
// and Domain 6 (Responsible Use, Data Protection, and Governance). Original items.
import type { Question, QuestionOption } from '../../types';

const SRC = ['guide-ccaof', 'claude-help-center'];

type Body = Pick<Question, 'stem' | 'options' | 'decidingClue' | 'explanation'> & { select?: 1 | 2 | 3; sources?: string[] };

function q(objective: string, slug: string, b: Body): Question {
  const familyId = `ccaof-${slug}`;
  const select = b.select ?? 1;
  return {
    id: `${familyId}-v1`,
    familyId,
    exam: 'ccao-f',
    scenario: 'standalone',
    objective,
    type: select === 1 ? 'single' : 'multi',
    selectCount: select,
    stem: b.stem,
    options: b.options,
    decidingClue: b.decidingClue,
    explanation: b.explanation,
    remediation: { lesson: `ccaof-d${objective.split('-')[1].split('.')[0]}`, section: objective },
    sources: b.sources ?? SRC,
  };
}

/** Correct option. */
const ok = (id: string, text: string, whyItWorks: string, supportingClue: string): QuestionOption => ({ id, text, correct: true, whyItWorks, supportingClue });
/** Distractor. */
const no = (id: string, text: string, assumption: string, refutingFact: string, consequence: string, wouldBeRightIf?: string): QuestionOption => ({
  id, text, correct: false, assumption, refutingFact, consequence, ...(wouldBeRightIf ? { wouldBeRightIf } : {}),
});

export const questions: Question[] = [
  // ───────────── Domain 5.1 Project Configuration ─────────────
  q('ccaof-5.1', 'project-style-rules-instructions', {
    stem: `A communications lead at a regional water utility sets up a Project for drafting customer service notices. Every notice must use plain English at about a Year 8 reading level, open with what the customer needs to do, and stay under 200 words. She has uploaded the utility's 40-page service-area guide and three past notices as knowledge. In the first week the drafts are accurate, but their length varies and many open with background history. Colleagues have started retyping the reading-level, opening, and length rules into every request.

Where should these three rules live? Select ONE.`,
    options: [
      no('a', 'In a short document added to the Project knowledge next to the service-area guide.',
        'Anything Claude should know can go into knowledge files, so rules and reference material are interchangeable.',
        'The three rules govern how every notice is written; the knowledge already holds reference material that Claude draws on when relevant.',
        'The rules would be treated as one more reference document and could still be applied unevenly, so length and openings would keep drifting.',
        'The rules were part of a long brand manual that writers consult only for occasional edge cases.'),
      no('b', 'In a custom Skill that holds the three rules and is enabled for the Project.',
        'Any requirement that repeats on every request needs to be packaged as a Skill.',
        'These are three short behaviour rules for one Project, not a multi-step procedure or a file format reused across teams.',
        'The team takes on a Skill to maintain for something a few lines of Project instructions handle, with no gain in consistency.',
        'Notices had to be produced as formatted documents through a multi-step template shared by several teams.'),
      ok('c', 'In the Project instructions, so they apply to every request automatically.',
        'Project instructions apply to every conversation in the Project, so the reading level, opening, and length limit hold without anyone retyping them.',
        'The rules apply to every notice, and colleagues are already retyping them into each request.'),
      no('d', 'In each request, using a saved snippet that colleagues paste in every time.',
        'Per-request prompting is enough as long as people have the wording to hand.',
        'Colleagues are already retyping the rules per request and the drafts still vary.',
        'Any request where someone forgets or edits the snippet produces an off-standard notice, so consistency depends on memory.',
        'The rules applied only to an occasional special type of notice rather than to every notice.'),
    ],
    decidingClue: 'The rules apply to every notice the Project produces, and per-request retyping is already failing.',
    explanation: 'Requirements that govern every output belong in Project instructions. Knowledge files hold reference material, and Skills package reusable procedures or document formats. Three short, always-on writing rules are exactly what instructions are for.',
  }),

  q('ccaof-5.1', 'project-catalogue-as-knowledge', {
    stem: `A sales enablement manager at a furniture maker runs a Project that drafts replies to dealer questions. Replies must quote exact dimensions, materials, and lead times from the 120-page product catalogue, which is reissued each season. To get started, she pasted catalogue highlights for the 30 best-selling items into the Project instructions. The instructions are now very long, and when dealers ask about items she did not paste, Claude gives plausible but wrong dimensions.

What change should she make? Select ONE.`,
    options: [
      ok('a', 'Add the full catalogue as knowledge and keep the instructions about how to reply.',
        'The catalogue is reference material Claude can consult for any item, while the instructions go back to describing tone, structure, and how to answer.',
        'Wrong dimensions appear for items that are not in the pasted highlights, and the catalogue is a long seasonal reference document.'),
      no('b', 'Paste the rest of the catalogue into the instructions so every product is covered.',
        'Instructions are the most reliable place for any information Claude must use.',
        'The instructions are already very long, and the catalogue runs to 120 pages and changes every season.',
        'The instructions become unmanageable to maintain, and replacing the catalogue each season means rewriting them.',
        'The facts needed were a handful of stable figures short enough to state as rules.'),
      no('c', 'Tell Claude to use general furniture knowledge and say when it is unsure.',
        'Claude can fill gaps reliably from what it already knows about furniture.',
        'Dealers need this maker\'s exact dimensions and lead times, which general knowledge cannot supply.',
        'Replies would keep containing invented specifics, now with hedging, and dealers could still act on wrong figures.',
        'Dealers were asking for general care advice, such as how to clean oak, rather than company-specific specifications.'),
      no('d', 'Create a Skill describing the steps for answering dealer product questions.',
        'A Skill will give Claude the product information it is missing.',
        'The failure is missing product facts for items not pasted, not a missing answering procedure.',
        'Claude would follow a tidy procedure but still lack the catalogue, so dimensions would still be guessed.',
        'The catalogue were already in knowledge and replies varied because there was no consistent multi-step answering method.'),
    ],
    decidingClue: 'Errors occur exactly for catalogue items that were not pasted, and the catalogue is a long, seasonal reference.',
    explanation: 'Large reference material that Claude must look up belongs in Project knowledge, not in instructions. Instructions should describe behaviour. A Skill packages a method, which does not supply missing facts.',
  }),

  q('ccaof-5.1', 'project-shared-procedure-skill', {
    stem: `The operations team at a consultancy produces an "engagement close-out pack" at the end of every client engagement. It is a Word document with a fixed section order, a specific lessons-learned table, and a file-naming convention. The team keeps a separate Project for each of its five active clients, and each Project's instructions contain a copy of the close-out formatting steps. When the format changed last month, two Projects were missed and produced packs in the old layout.

How should the team configure the close-out procedure? Select ONE.`,
    options: [
      no('a', 'Move all close-out work into one master Project that holds the formatting steps.',
        'Keeping the procedure in one place matters more than how client work is separated.',
        'Each client has its own Project, and combining them would put five clients\' material side by side.',
        'Client knowledge and memory would mix in one Project, raising confidentiality and cross-client errors.',
        'The team served a single client, so one Project would hold everything anyway.'),
      no('b', 'Upload the latest template file to the knowledge of each of the five Projects.',
        'Adding a template file in each Project solves the update problem.',
        'Five copies would still need updating by hand, which is how two Projects were missed last month.',
        'The next format change would again leave some Projects on an old template.',
        'The pack were used in only one Project and its format almost never changed.'),
      no('c', 'Shorten each Project\'s steps to "format it like previous close-out packs."',
        'Claude can infer the exact format from earlier packs without explicit steps.',
        'The pack has a fixed section order, a specific table, and a naming convention that must match exactly.',
        'Output would vary with whichever earlier pack Claude drew on, including packs in the outdated layout.',
        'Exact format consistency did not matter and each Project held several recent approved packs.'),
      ok('d', 'Package the close-out procedure as one Skill used in every client Project.',
        'A single Skill holds the procedure once, so a format change is made in one place and every client Project picks it up, while client material stays separate.',
        'The same procedure is copied into five Projects and a format change was missed in two of them.'),
    ],
    decidingClue: 'One multi-step document procedure is duplicated across five client Projects and updates are being missed.',
    explanation: 'A repeatable procedure that produces a formatted document and is needed across several Projects is what Skills are for. Keeping it in one Skill removes duplicate copies while each client keeps its own isolated Project.',
  }),

  q('ccaof-5.1', 'project-isolate-competing-clients', {
    stem: `An independent marketing consultant works for two competing coffee chains. For convenience she uses a single Project called "Coffee clients" that holds both brand guides, both sets of campaign plans, and memory is on. This week a tagline Claude drafted for one chain echoed a phrase from the other chain's confidential launch plan. She will keep working with both clients for at least another year and wants a setup she can rely on.

What should she do? Select ONE.`,
    options: [
      no('a', 'Keep one Project and add an instruction never to mix the two clients\' material.',
        'A clear instruction is enough to keep two clients\' material apart.',
        'Both chains\' confidential plans would still sit in the same knowledge and Project memory.',
        'Separation would depend on Claude following the instruction every time, and one slip exposes confidential material to a competitor.',
        'Both sets of material were public brand guides with no confidentiality concern.'),
      ok('b', 'Create a separate Project for each chain, holding only that chain\'s material.',
        'Each Project then has its own knowledge and its own memory, so one client\'s plans cannot surface in work for the other.',
        'The two clients are competitors, the leak came from shared material, and the work continues for a year.'),
      no('c', 'Turn off memory in her account and keep working in the shared Project.',
        'The leak must have come from memory, so switching it off fixes the problem.',
        'Both clients\' campaign plans remain in the same Project knowledge.',
        'Claude could still draw on the other chain\'s plans from shared knowledge, so leaks can recur.',
        'The Project held only one client and the phrase came from a remembered unrelated chat.'),
      no('d', 'Use incognito chats for one chain and the shared Project for the other.',
        'Incognito chats provide the separation she needs for one of the clients.',
        'She needs a lasting, repeatable setup for both clients for at least a year.',
        'Work for one chain loses its saved setup and brand guide each time, and the shared Project still mixes material.',
        'The work for one chain were a single one-off exchange that needed no saved context.'),
    ],
    decidingClue: 'Competing clients share one Project\'s knowledge and memory, and the work is long-running.',
    explanation: 'Unrelated or competing work streams should be isolated in separate Projects, because each Project scopes its own knowledge and memory. An instruction or a memory toggle leaves the shared material in place.',
  }),

  q('ccaof-5.1', 'project-onboarding-config-choices', {
    select: 2,
    stem: `An HR coordinator at a hospital network is configuring a Project to draft welcome packs for new hires. Her requirements are:

1. Every pack uses the network's warm but concise voice and never promises pay details, which are confirmed separately by payroll.
2. Packs must reflect the current benefits summary and the parking rules for each site, which HR reissues every January.
3. She also sometimes asks Claude to help plan her own team's social events.

Which TWO configuration choices fit these requirements? Select TWO.`,
    options: [
      ok('a', 'Put the voice guidance and the "never promise pay details" rule in the instructions.',
        'These rules govern every pack, so stating them once in the instructions applies them to every request without retyping.',
        'Requirement 1 applies to every pack the Project produces.'),
      ok('b', 'Add the benefits summary and parking rules as knowledge, and replace them each January.',
        'Reference documents that change on a known schedule belong in knowledge, where they can be swapped for the new versions each year.',
        'Requirement 2 is reference content that HR reissues every January.'),
      no('c', 'Plan the team social events in the same Project so Claude learns her preferences.',
        'Using one Project for everything she does gives Claude more useful context.',
        'Social-event planning is unrelated to new-hire welcome packs.',
        'Project memory and conversations mix unrelated work, and event details could surface in welcome packs.',
        'The events were new-hire orientation sessions that formed part of onboarding.'),
      no('d', 'Write the benefits and parking details into the instructions so they always apply.',
        'Putting facts in instructions guarantees Claude uses them.',
        'The benefits and parking material is detailed, site-specific, and reissued every January.',
        'The instructions grow long and must be rewritten each year, which makes stale details more likely.',
        'The details were two or three stable facts that rarely changed.'),
      no('e', 'Create a Skill that contains the voice guidance and the pay-details rule.',
        'Tone and content rules for one Project need to be packaged as a Skill.',
        'These are short behaviour rules for a single Project rather than a reusable procedure.',
        'The coordinator maintains a Skill for something the Project instructions already handle.',
        'The same voice guidance and document format were needed across many teams\' Projects.'),
    ],
    decidingClue: 'Always-on rules (requirement 1) and periodically replaced reference documents (requirement 2) map to different layers.',
    explanation: 'Behaviour rules that apply to every output go in instructions; reference documents that are refreshed on a schedule go in knowledge. Unrelated work, such as planning social events, belongs outside the Project.',
  }),

  q('ccaof-5.1', 'project-approved-examples-knowledge', {
    stem: `A bid writer at an engineering firm uses a Project to draft customer case studies. Marketing has approved three recent case studies as the model to follow: each has a specific rhythm of challenge, approach, and measurable result, plus a pull quote and a short "at a glance" box. The writer has tried describing this structure in two paragraphs of Project instructions, but drafts still miss the "at a glance" box and the results read vaguely. The approved case studies are not confidential.

What is the most effective configuration change? Select ONE.`,
    options: [
      no('a', 'Rewrite the instructions with stronger wording about tone, polish, and overall quality.',
        'Vague drafts come from the instructions not stressing quality strongly enough.',
        'The drafts miss a concrete element, the "at a glance" box, which wording about tone does not supply.',
        'Drafts sound more emphatic but still miss the structure shown in the approved examples.',
        'The structure were already being followed and only the tone was off.'),
      no('b', 'Switch to the most capable model so Claude infers the house structure itself.',
        'A stronger model will work out the structure without being shown it.',
        'Claude has never seen the approved case studies, so it has nothing to infer the structure from.',
        'Cost rises while the missing box and vague results remain, because the gap is missing context.',
        'Examples were already in knowledge and the drafts failed on complex technical reasoning.'),
      ok('c', 'Add the three approved case studies as knowledge and cite them in instructions.',
        'Concrete approved examples show the rhythm, the pull quote, and the "at a glance" box directly, which is easier for Claude to match than an abstract description.',
        'Marketing has approved three examples to follow, and describing the structure in words has not worked.'),
      no('d', 'Ask for each section in separate requests and assemble the case study by hand.',
        'Splitting the work into pieces fixes structure problems.',
        'The issue is that Claude lacks a model of the house style, not that the task is too large for one request.',
        'More manual effort every time, and each section still lacks the approved style.',
        'Each case study were long and complex enough that a single request lost track of details.'),
    ],
    decidingClue: 'Approved examples exist and a written description of the structure has already failed.',
    explanation: 'When the requirement is "match these approved outputs", adding the examples as knowledge and referring to them in the instructions gives Claude a concrete pattern. Stronger adjectives or a bigger model do not supply the missing reference.',
  }),

  // ───────────── Domain 5.2 Connector and Knowledge Management ─────────────
  q('ccaof-5.2', 'connector-live-risk-log', {
    stem: `A project manager keeps the project's risk log as a Google Doc in a shared Drive folder. Six team members edit it most days. Every Friday she asks Claude for a summary of new and escalated risks for the steering group. Until now she has downloaded the document each Friday and uploaded it to her Project, but twice she uploaded an older copy by mistake. Her organization has approved the Google Drive connector for her team.

What should she change? Select ONE.`,
    options: [
      no('a', 'Upload the log once to the Project knowledge and ask the team to email her changes.',
        'A single uploaded copy plus emailed updates keeps Claude current.',
        'The log is edited by six people most days, so any uploaded copy goes stale within a day.',
        'Summaries would reflect an old copy plus whatever emails she remembered to include.',
        'The risk log changed only a few times a year.'),
      no('b', 'Paste only the rows that changed this week into the chat each Friday.',
        'Copying the changes by hand is a safer way to keep the input accurate.',
        'She already makes manual mistakes when moving the document, and six people make daily edits.',
        'Changes she misses or mis-copies drop out of the steering-group summary.',
        'Only one or two lines changed each week and nobody else edited the log.'),
      ok('c', 'Use the Drive connector so Claude reads the current log each time she asks.',
        'The connector retrieves the live document at the moment of the request, so the summary reflects the team\'s latest edits without a manual upload step.',
        'The document changes daily, manual uploads have gone wrong twice, and the connector is approved.'),
      no('d', 'Rely on memory to keep track of the risks from earlier Friday summaries.',
        'Memory can stand in for reading the current document.',
        'New and escalated risks appear in the live document, which memory does not read.',
        'Summaries would repeat older risks and miss new ones entered during the week.'),
    ],
    decidingClue: 'A frequently edited document, an approved connector, and repeated stale-upload mistakes.',
    explanation: 'For source material that changes often, a connector keeps Claude reading the current version and removes a manual step that has already failed. Uploads suit stable documents; memory is not a substitute for reading the source.',
  }),

  q('ccaof-5.2', 'upload-approved-policy-not-folder', {
    stem: `A compliance officer is building a Project to answer staff questions about the travel and expenses policy. The approved policy is a final PDF that changes once a year. It sits in a Drive folder that also holds 14 superseded drafts, comment exports from the review process, and a legal memo proposing wording that was rejected. The Drive connector is available. Staff must get answers that match the approved policy only.

How should she give the Project its knowledge? Select ONE.`,
    options: [
      ok('a', 'Upload only the approved PDF and replace it when the annual revision is issued.',
        'Only the approved text is in the Project, so answers cannot draw on drafts or rejected wording, and the yearly update is a single file swap.',
        'The folder is full of drafts and rejected wording, while the approved policy changes only once a year.'),
      no('b', 'Connect the whole Drive folder so the Project always reflects the latest material.',
        'A connector is always better because it keeps knowledge current.',
        'The folder holds 14 superseded drafts and a memo with rejected wording.',
        'Answers could quote draft or rejected clauses as if they were policy.',
        'The folder contained only the current approved version and it changed every few weeks.'),
      no('c', 'Connect the folder and add an instruction to prefer the most recent file.',
        'An instruction can reliably filter out the noise in a connected folder.',
        'The newest file in the folder may be a comment export or memo, not the approved policy.',
        'Claude could still pick up unapproved wording, and staff would not know which source an answer used.',
        'The approved file were clearly labelled and the other files were removed from the folder.'),
      no('d', 'Have staff attach the policy themselves when they ask a question.',
        'Letting each person supply the source keeps things flexible.',
        'Staff do not know which of the 15 versions in the folder is approved.',
        'Different staff would attach different drafts and receive conflicting answers.',
        'One trained person asked occasional questions and always used the approved file.'),
    ],
    decidingClue: 'The connected folder is full of drafts and rejected wording, and the approved policy changes only annually.',
    explanation: 'Connectors are best when the source is clean and changes often. Here the folder is noisy and the authoritative document is stable, so a curated upload of the approved version keeps answers correct.',
  }),

  q('ccaof-5.2', 'knowledge-curation-cleanup', {
    select: 2,
    stem: `A marketing team's "Campaign Briefs" Project has accumulated 60 knowledge files over two years. They include three versions of the brand voice guide (2023, 2024, and the current 2025 edition), briefs for products the company discontinued last year, two copies of the same audience-research deck, and the current product sheets. Recent drafts sometimes use taglines from the 2023 voice guide and mention discontinued products. The team owns the Project and may edit its knowledge.

Which TWO actions should the team take? Select TWO.`,
    options: [
      no('a', 'Add an instruction telling Claude to ignore any file dated before 2025.',
        'An instruction is the quickest way to stop Claude from using old files.',
        'The team is allowed to edit the knowledge, and the outdated files are the source of the errors.',
        'The old guides stay in knowledge and can still influence drafts whenever the instruction is not applied.',
        'The team could not edit the knowledge and needed a stopgap until the Project owner removed the files.'),
      ok('b', 'Remove the 2023 and 2024 voice guides so only the current edition remains.',
        'With a single authoritative voice guide, Claude cannot pick up superseded taglines.',
        'Drafts reuse 2023 taglines while three versions of the guide sit in knowledge.'),
      no('c', 'Upload the 2025 voice guide a second time so it outweighs the older ones.',
        'Duplicating the current file makes Claude favour it.',
        'Duplication is already part of the problem, and the old guides would still be present.',
        'More noise and conflicting guidance remain in knowledge, so old taglines can still appear.'),
      ok('d', 'Remove the discontinued-product briefs and the duplicate research deck.',
        'Removing irrelevant and duplicate files leaves knowledge focused on current products, so drafts stop mentioning discontinued items.',
        'Drafts mention products the company discontinued, and one deck is stored twice.'),
      no('e', 'Merge all 60 files into one combined PDF so Claude reads everything together.',
        'Combining files improves how Claude uses them.',
        'The problem is outdated and irrelevant content, which a merged file still contains.',
        'The same conflicting material remains, now harder for the team to find and curate.'),
    ],
    decidingClue: 'Errors trace to superseded guides and discontinued-product briefs that the team is free to remove.',
    explanation: 'Keeping knowledge current and free of noise means removing superseded and irrelevant files, not adding instructions or duplicates to work around them. One authoritative version per document prevents drift.',
  }),

  q('ccaof-5.2', 'snapshot-for-point-in-time', {
    stem: `A finance analyst is preparing answers to external auditors' questions about the company's second-quarter close. The close procedures are kept in a Google Doc that the team is already editing for third-quarter changes. The auditors' questions must be answered from the procedures that were in force at the end of the second quarter. The Drive connector is set up, and the document's version history is available.

How should the analyst give Claude the source material? Select ONE.`,
    options: [
      no('a', 'Use the Drive connector so Claude reads the procedures document directly.',
        'The connector always provides the right version of a document.',
        'The live document already contains third-quarter edits, while answers must reflect the second-quarter version.',
        'Answers to the auditors could describe procedures that were not in force during the quarter under audit.',
        'The auditors were asking about current procedures rather than a past period.'),
      ok('b', 'Save the quarter-end version from history and upload that copy for the audit work.',
        'A fixed copy of the quarter-end version cannot change while the team keeps editing, so every answer matches the procedures in force at the time.',
        'Answers must reflect the end of the second quarter, the live document is being changed, and version history is available.'),
      no('c', 'Use the connector and ask Claude to work out which parts changed since quarter end.',
        'Claude can reconstruct the earlier version from the current text.',
        'The current document does not show what it said before the third-quarter edits.',
        'Claude would have to guess at earlier wording, putting unsupported statements in audit answers.',
        'The document kept a dated change log listing every edit and its previous wording.'),
      no('d', 'Ask the team to stop editing the document until the audit work is finished.',
        'Freezing the live document is the simplest way to keep the source stable.',
        'The team is actively preparing third-quarter changes, and a fixed copy is available from history.',
        'Third-quarter work is held up, and an accidental edit would still change the audit source.',
        'The audit questions would take a single afternoon and the team had no pending edits.'),
    ],
    decidingClue: 'The answers must reflect a past point in time while the live document keeps changing.',
    explanation: 'Connectors read the current state of a source. When work must be anchored to a specific earlier version, upload a fixed snapshot of that version instead.',
  }),
];
