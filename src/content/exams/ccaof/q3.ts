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

  q('ccaof-5.2', 'connector-narrow-mail-request', {
    stem: `A partnerships manager uses her organization's approved Gmail connector. She asks Claude to "summarize everything about Orion." Orion is the internal codename for a joint venture she has been negotiating with one partner company since March. The summary mixes in a travel newsletter advertising "Orion Cruises", an IT ticket about a server named Orion, and only part of the partner email thread. She needs an accurate summary of the negotiation before tomorrow's partner call.

What should she do next? Select ONE.`,
    options: [
      no('a', 'Switch off the Gmail connector and paste in the partner emails she remembers.',
        'Manual pasting is more reliable than a connector that returned noise.',
        'The connector found the right thread; the request was too broad, and pasting from memory risks gaps.',
        'Emails she forgets to paste drop out, so the summary could miss commitments made in the thread.',
        'The Gmail connector had not been approved for use with partner correspondence.'),
      no('b', 'Repeat the same request with "be more accurate this time" added to the end.',
        'Asking for more accuracy will make Claude filter the results better.',
        'The request still gives no way to tell the partner thread apart from other uses of "Orion".',
        'Claude has no new criteria, so the summary is likely to mix in unrelated emails again.',
        'The first summary had misread the partner thread rather than mixing in unrelated mail.'),
      no('c', 'Upload a full export of her mailbox so Claude has every email available.',
        'Giving Claude more material will make the summary more complete.',
        'Noise from unrelated emails is the problem, and a full export adds far more of it.',
        'Unrelated and possibly sensitive mail is shared and the summary becomes noisier.',
        'She needed a search across all mail and the connector were unavailable to her.'),
      ok('d', 'Rerun it naming the partner, its email domain, and the dates since March.',
        'Specific criteria let the connector retrieve the negotiation thread and exclude newsletters and IT tickets that only share the word "Orion".',
        'The noise came from unrelated emails that happen to contain "Orion", while the real thread is with one partner since March.'),
    ],
    decidingClue: 'The connector retrieved unrelated mail that shares a keyword with the real topic.',
    explanation: 'Connected sources stay useful when requests are scoped tightly: name the people, sender domain, subject, or date range. Dropping the connector or adding more data does not remove the noise.',
  }),

  q('ccaof-5.2', 'team-project-restricted-source', {
    stem: `A legal operations lead is setting up a shared team Project so six contract coordinators can ask questions about the master services agreement with a key vendor. Legal has confirmed the agreement itself may be shared with all six coordinators. It is stored in a restricted Drive folder that only the legal lead can open, alongside other confidential legal files. The agreement changes only at renewal, every three years. Each coordinator has the Drive connector enabled on their own account.

How should the agreement be made available to the team? Select ONE.`,
    options: [
      no('a', 'Rely on each coordinator\'s Drive connector to find the agreement when they ask.',
        'A connector gives everyone in the Project the same access to Drive files.',
        'Connectors work with each person\'s own access, and only the legal lead can open the restricted folder.',
        'Coordinators\' questions would come back without the agreement, or answers would rest on whatever else they can reach.',
        'The agreement were stored in a folder all six coordinators could already open.'),
      ok('b', 'Have the legal lead upload the agreement to the shared Project\'s knowledge.',
        'An upload to the shared Project gives every coordinator the same approved source, and the three-year renewal cycle makes a stable upload easy to maintain.',
        'The agreement is cleared for all six coordinators, sits in a folder only the lead can open, and changes only every three years.'),
      no('c', 'Give all six coordinators access to the restricted legal folder in Drive.',
        'Widening folder access is the simplest way to let the connector work.',
        'The folder also holds other confidential legal files that were not cleared for coordinators.',
        'Coordinators gain access to confidential documents unrelated to their work.',
        'Everything in the folder had been cleared for the coordinators to see.'),
      no('d', 'Ask coordinators to send questions to the legal lead, who pastes relevant clauses.',
        'Keeping the lead in the loop for every question is the safest arrangement.',
        'The agreement is already cleared for the coordinators, and six people will ask questions regularly.',
        'The legal lead becomes a bottleneck and the Project adds little value for the team.',
        'Questions about the agreement came up only a few times a year.'),
    ],
    decidingClue: 'The cleared document sits in a folder the team cannot reach, and it changes only every three years.',
    explanation: 'A connector reads sources with each person\'s own access, so it cannot share a restricted file. For a stable document that is cleared for the team, a curated upload to the shared Project gives everyone the same source without widening access to other files.',
  }),

  // ───────────── Domain 5.3 Persistent-Instruction Design ─────────────
  q('ccaof-5.3', 'instructions-timebound-details', {
    stem: `An events marketer's Project for webinar promotion has instructions covering house style and the call-to-action format. In March someone added a line: "This month's webinar is Cloud Costs 101 on 14 March; link to the registration page." It is now June. Drafts for the June webinar keep slipping in references to Cloud Costs 101 and 14 March. The team runs a different webinar every month, and several people use the Project.

What is the best fix? Select ONE.`,
    options: [
      no('a', 'Add an instruction telling Claude to check today\'s date before writing.',
        'Claude used the March details because it did not know the current date.',
        'The March webinar details are stated in the instructions as current, so Claude treats them as current.',
        'The stale line remains in force, and drafts can keep citing the old event.',
        'The instructions held only evergreen rules and the dates came from elsewhere.'),
      no('b', 'Create a new Project each month with that month\'s webinar in the instructions.',
        'Monthly details justify a fresh configuration each month.',
        'House style and the call-to-action format stay the same every month.',
        'The team rebuilds and maintains twelve near-identical Projects a year, and the style rules drift.',
        'Each webinar series needed very different style rules and knowledge.'),
      no('c', 'Keep the line, but have someone update it whenever a new webinar is announced.',
        'Time-bound details are fine in instructions as long as someone maintains them.',
        'The line has already gone unchanged for three months while several people use the Project.',
        'Whenever an update is missed, every draft that month promotes the wrong event.',
        'One owner reliably updated it on a fixed date and every chat that month was about that webinar.'),
      ok('d', 'Remove the webinar line and give each webinar\'s details in the request.',
        'Instructions keep only the stable rules, while the details that change monthly travel with the request that needs them, so they cannot go stale.',
        'A different webinar runs every month, and a time-bound line in the instructions has gone stale.'),
    ],
    decidingClue: 'The stale content is a month-specific detail placed in persistent instructions.',
    explanation: 'Persistent instructions should hold what stays true across requests; time-bound specifics belong in the per-request prompt. Leaving changing details in instructions guarantees they eventually go stale.',
  }),

  q('ccaof-5.3', 'instructions-missing-detail-rule', {
    stem: `A facilities team uses a Project to turn engineers' site-visit notes into maintenance reports for building managers. The instructions set the sections, tone, and length. When a note leaves out a detail such as a part number or the next inspection date, Claude fills the gap with a plausible-looking value. Two building managers have already ordered the wrong parts as a result. Engineers write notes on site and some details will always be missing.

What should the team change in the persistent instructions? Select ONE.`,
    options: [
      no('a', 'Instruct Claude to use typical industry values whenever a detail is missing.',
        'A reasonable default is better than a gap in the report.',
        'Building managers act on these values, and invented part numbers have already caused wrong orders.',
        'Reports would keep presenting assumed values as fact, and wrong orders would continue.',
        'The missing fields were low-stakes estimates, such as approximate visit duration.'),
      ok('b', 'Instruct Claude to mark a missing detail "To confirm" rather than supply one.',
        'The instruction anticipates incomplete notes and makes gaps visible, so managers confirm the detail instead of acting on an invented value.',
        'Notes will always be incomplete sometimes, and filled-in values have led to wrong orders.'),
      no('c', 'Remove part numbers and inspection dates from the report template entirely.',
        'Dropping the risky fields removes the risk.',
        'Building managers need part numbers and inspection dates to order parts and plan work.',
        'Reports stop carrying information managers rely on, pushing them back to engineers for every detail.',
        'Managers never used those fields and sourced the details elsewhere.'),
      no('d', 'Ask engineers to write fuller notes and leave the instructions exactly as they are.',
        'Better input alone will stop the invented values.',
        'Engineers write on site and some details will always be missing.',
        'Whenever a detail is missing, Claude will still fill it with a plausible guess.',
        'Missing details were a rare one-off lapse by a single engineer.'),
    ],
    decidingClue: 'Incomplete notes are a predictable case, and guessed values are being acted on.',
    explanation: 'Good persistent instructions anticipate predictable edge cases. Telling Claude how to handle missing information keeps outputs uniform and safe instead of letting each gap be filled with a guess.',
  }),

  q('ccaof-5.3', 'instructions-personal-vs-team', {
    stem: `A sales team of 12 shares one Project for drafting proposal follow-up emails. Its instructions set the company tone, the required legal disclaimer, and the email structure. One rep, Priya, likes Claude's replies to her to be short bullet points in British spelling, in every chat she has, including non-sales work. She proposes adding "use bullet points and British spelling" to the shared Project instructions. Most colleagues write to US clients in full prose.

Where should Priya's preference go? Select ONE.`,
    options: [
      no('a', 'In the shared Project instructions, exactly as Priya proposed.',
        'Any preference that applies to her work belongs in the Project she uses most.',
        'The preference is hers alone, colleagues write to US clients in prose, and she wants it in non-sales chats too.',
        'All 12 reps\' emails would shift to bullets and British spelling, breaking the team standard.',
        'The whole team had agreed to adopt bullets and British spelling for all client emails.'),
      no('b', 'At the start of each request she makes, typed in every time.',
        'Per-request prompting is the right place for her own preferences.',
        'She wants this in every chat, including outside the Project, so retyping it each time is wasteful.',
        'She spends effort on every request, and any request where she forgets reverts to the default.',
        'She wanted bullet points and British spelling only occasionally.'),
      ok('c', 'In her personal profile preferences for her own chats.',
        'Personal preferences shape how Claude responds to her across her chats, without changing the shared instructions that the other 11 reps rely on.',
        'The preference is Priya\'s own, she wants it in all her chats, and colleagues use a different standard.'),
      no('d', 'In a private copy of the team Project with her preferences added.',
        'Duplicating the Project is the cleanest way to customize it for one person.',
        'The team Project\'s tone, disclaimer, and structure must stay uniform across reps.',
        'Her copy drifts from the team setup over time and misses later updates such as disclaimer changes.',
        'She worked on a separate product line with its own instructions and knowledge.'),
    ],
    decidingClue: 'The preference belongs to one person and spans all her chats, while the Project serves a team standard.',
    explanation: 'Shared Project instructions should hold only what the whole team needs. An individual\'s cross-chat preferences belong in personal profile preferences, so the team standard stays uniform.',
  }),

  q('ccaof-5.3', 'instructions-uniform-team-emails', {
    select: 2,
    stem: `A talent acquisition team of eight recruiters uses a shared Project to draft emails to candidates who were not selected. Current instructions say only: "Write a kind, professional rejection email." Outputs vary widely. Some emails give specific reasons for the decision, which the company's HR policy does not allow. Some offer a feedback call to applicants who were never interviewed. Lengths range from three lines to a full page.

Which TWO additions to the persistent instructions would most improve consistency? Select TWO.`,
    options: [
      no('a', 'Add the line "Be consistent, kind, and professional in every email you write."',
        'Asking for consistency in general terms will produce consistent outputs.',
        'The variation comes from unstated rules about reasons, feedback offers, and length.',
        'Emails remain inconsistent because Claude still has no concrete rules to apply.',
        'Outputs already followed clear rules and varied only slightly in tone.'),
      no('b', 'Ask each recruiter to describe their own preferred style in every request.',
        'Letting each recruiter steer the style per request will settle the differences.',
        'Eight recruiters with their own styles is a source of the variation, not a fix for it.',
        'Variation across the team increases and the policy rules still are not stated.',
        'Each recruiter worked on a different brand with its own approved voice.'),
      ok('c', 'State what emails must and must not include, such as no reasons for the decision.',
        'Explicit content rules prevent the policy breach and the wrongly offered feedback calls, whoever on the team makes the request.',
        'Emails give reasons the HR policy forbids and offer feedback calls to people never interviewed.'),
      no('d', 'Upload the full candidate pipeline spreadsheet to the knowledge for context.',
        'More candidate data will help Claude write more consistent emails.',
        'The inconsistency is about content rules and length, not missing candidate data.',
        'Personal data on many candidates is exposed to the Project without improving consistency.',
        'Emails had to reference role-specific details that only the pipeline data contained.'),
      ok('e', 'Set a target length and section order, and include one approved example email.',
        'A defined structure and a concrete example give every recruiter\'s request the same shape, so lengths stop ranging from three lines to a page.',
        'Lengths range from three lines to a full page and the current instruction gives no structure.'),
    ],
    decidingClue: 'The variation maps to unstated content rules and an undefined structure.',
    explanation: 'Uniform outputs across many users come from explicit persistent rules: what to include and exclude, and a defined structure with an example. General calls for consistency or per-user styling leave the variation in place.',
  }),

  q('ccaof-5.3', 'instructions-cover-each-output-type', {
    stem: `A university press office's Project instructions were written for press releases: headline, dateline, 400 to 600 words, two quotes, and the standard boilerplate. The team now also uses the Project for social media posts and for short replies to journalists' questions. Social posts come back as 400-word releases with datelines, and journalist replies end with the boilerplate. The team wants to keep one Project because all three outputs draw on the same fact sheets and approved quotes.

What should the team do? Select ONE.`,
    options: [
      ok('a', 'Define each output type in the instructions and how to tell which is wanted.',
        'Covering every use the Project serves, with a way to identify which one a request is for, gives each output its own consistent format while keeping the shared knowledge.',
        'The instructions describe only press releases, but the Project now serves three output types that share knowledge.'),
      no('b', 'Create three Projects, one per output type, each with a copy of the knowledge.',
        'Each output type needs its own separate Project.',
        'All three outputs use the same fact sheets and approved quotes, and the team wants one Project.',
        'Knowledge is duplicated three times and copies fall out of step when fact sheets change.',
        'The output types used different knowledge and were handled by separate teams.'),
      no('c', 'Add "keep it short when appropriate" to the existing press-release instructions.',
        'A general brevity hint will adapt the output to each channel.',
        'Every request is still governed by press-release rules for datelines, quotes, and boilerplate.',
        'Outputs may get shorter but still carry release features unsuitable for social posts and replies.',
        'The only problem were slightly overlong press releases.'),
      no('d', 'Delete the press-release rules so Claude chooses the format for each request.',
        'Without fixed rules Claude will pick a suitable format each time.',
        'Press releases still need the house structure, and uniform outputs are the goal.',
        'Press releases lose their required structure and every output type becomes inconsistent.',
        'The team no longer produced press releases from this Project.'),
    ],
    decidingClue: 'One Project now serves three output types, but the instructions anticipate only one.',
    explanation: 'Persistent instructions should anticipate every use case the configuration serves. Defining each output type keeps results uniform while preserving the shared knowledge.',
  }),

  // ───────────── Domain 5.4 Configuration Lifecycle and Degradation ─────────────
  q('ccaof-5.4', 'degrade-skill-new-version', {
    stem: `A procurement team's "Supplier Review" Project has produced reports in a stable format for months, using a report Skill provided by the organization. Since Monday, reports place the risk score at the end instead of the top and include a new ESG section nobody asked for. The Project instructions have not been edited since spring, and the knowledge files are unchanged. The admin's changelog shows the report Skill was updated to a new version on Monday.

What should the team do first? Select ONE.`,
    options: [
      no('a', 'Rewrite the Project instructions to restate the required order of the sections.',
        'Instruction drift is the usual cause of a format change.',
        'The instructions have not changed since spring, while the format changed on the day the Skill was updated.',
        'The instructions may fight the new Skill version, giving mixed results while the real cause remains.',
        'The instructions had been edited on Monday and the Skill were unchanged.'),
      no('b', 'Delete the Project\'s memory to clear out any accumulated preferences.',
        'Accumulated memory is causing the new structure.',
        'The change appeared abruptly on Monday, exactly when the Skill was updated.',
        'Useful context is lost and reports keep the new format.',
        'Reports were drawing on details from earlier, unrelated conversations.'),
      ok('c', 'Review the new Skill version with its owner and agree a fix or rollback.',
        'The change lines up with the Skill update while the other layers are unchanged, so the Skill version is the responsible layer.',
        'The admin changelog shows a new Skill version on Monday, the day the format changed.'),
      no('d', 'Switch to a more capable model and regenerate this week\'s reports.',
        'A different model will restore the old layout.',
        'The format comes from the Skill\'s procedure, which a different model will still follow.',
        'Costs rise and reports keep the new section order and ESG section.',
        'Reports had become less accurate in their analysis rather than changing layout.'),
    ],
    decidingClue: 'The change coincides with a new Skill version while instructions and knowledge are unchanged.',
    explanation: 'When output shifts, find the layer that changed at the same time. Here only the Skill changed, so the team should review that version with its owner rather than patching other layers.',
  }),

  q('ccaof-5.4', 'degrade-instruction-edit', {
    stem: `A customer success team's Project writes quarterly business review summaries. For a year they were one page long. In the last two weeks summaries have grown to three pages, with an appendix listing every support ticket. The knowledge files have not changed and the Project uses no Skills. A teammate explains that two weeks ago she added "Be thorough and include all relevant supporting detail" to the instructions, after one customer complained that their adoption metric was missing.

What should the team do? Select ONE.`,
    options: [
      ok('a', 'Reword the new line to name the missing metric and keep the one-page limit.',
        'The broad wording caused the change; a targeted rule fixes the customer\'s complaint while restoring the length the team relied on.',
        'Length grew right after the "be thorough" line was added to address one missing metric.'),
      no('b', 'Remove the support-ticket exports from the Project\'s knowledge files.',
        'New or noisy knowledge files are the source of the appendix.',
        'The knowledge files have not changed, and the shift began with the instruction edit.',
        'Useful knowledge is lost and summaries stay long because the instruction is unchanged.',
        'Ticket exports had been added to knowledge two weeks ago.'),
      no('c', 'Clear the Project memory and start new conversations for each summary.',
        'Accumulated memory is making summaries longer.',
        'The teammate\'s edit two weeks ago lines up with when summaries grew.',
        'Summaries stay three pages because the new instruction remains in force.',
        'Summaries had been absorbing details from other customers\' earlier conversations.'),
      no('d', 'Revert to the original instructions and leave the customer\'s complaint aside.',
        'Undoing the edit restores performance and is all that is needed.',
        'A customer complained about a missing metric, which the original instructions did not cover.',
        'Length returns to normal but the adoption metric goes missing again.',
        'The complaint had already been resolved through a separate process.'),
    ],
    decidingClue: 'The degradation started with a broad instruction edit made to fix one narrow gap.',
    explanation: 'Attribute the shift to the layer that changed, then fix it precisely. A broad instruction such as "include all detail" overcorrects; a narrow rule restores the old behaviour and keeps the fix.',
  }),

  q('ccaof-5.4', 'degrade-memory-outdated-role', {
    stem: `A sales manager moved from her company's APAC team to its EMEA team six weeks ago. In her everyday chats outside any Project, Claude still frames suggestions around Asian time zones and mentions "your Singapore pipeline", even when she asks about European accounts. She has set no profile preferences, memory is on, and she finds memory useful for her other work. She wants her everyday chats to reflect her new role.

What should she do? Select ONE.`,
    options: [
      no('a', 'Use incognito chats from now on so the old details are not used.',
        'Avoiding memory altogether is the way to stop outdated details.',
        'She finds memory useful, and the problem is specific outdated entries.',
        'She loses helpful memory in every future chat while the outdated APAC details remain stored.',
        'She wanted a single sensitive conversation kept out of memory.'),
      ok('b', 'Review her memory and edit or delete the outdated APAC details.',
        'Correcting the specific outdated entries removes the source of the APAC framing and keeps the memory she finds useful.',
        'The references reflect her old role, memory is on, and she has no other persistent settings.'),
      no('c', 'Switch to a more capable model for her sales planning chats.',
        'A better model would recognize she has changed teams.',
        'The outdated framing comes from stored details about her old role.',
        'Costs rise and the APAC references continue, because the stored details are unchanged.',
        'Her plans were weak in reasoning rather than tied to her old region.'),
      no('d', 'Add a profile preference saying she works on EMEA and leave memory as it is.',
        'A new preference will override what memory holds.',
        'Memory still holds the APAC details, so two sources conflict.',
        'Claude receives conflicting signals and may keep mixing APAC references into answers.',
        'Memory were switched off and nothing about APAC was stored.'),
    ],
    decidingClue: 'The outdated framing comes from accumulated memory, and she wants to keep memory on.',
    explanation: 'Accumulated memory can go stale when someone\'s role changes. Reviewing and editing the specific entries restores relevance without losing memory\'s benefits.',
  }),

  q('ccaof-5.4', 'degrade-stale-uploaded-copy', {
    stem: `An HR team's "Policy Q&A" Project answered staff leave questions accurately for a year, using an uploaded copy of the leave policy. In September, HR moved the policy into a Google Doc, which is now the official version, and has since raised parental leave from 16 to 20 weeks. Staff report that the Project still says 16 weeks. The instructions have not changed, the Project uses no Skills, and its memory holds nothing about leave entitlements.

What should the team do? Select ONE.`,
    options: [
      no('a', 'Add an instruction stating that parental leave is now 20 weeks.',
        'Correcting the one reported fact in the instructions is enough.',
        'The whole uploaded policy is out of date, not just the parental leave figure.',
        'Other changes made in the Google Doc stay invisible, and the instructions fill with patched facts.',
        'This were the only change and a replacement file were already scheduled for that afternoon.'),
      no('b', 'Switch the Project to a higher effort level so answers are checked more carefully.',
        'More effort will make Claude find the current figure.',
        'The Project only has the old uploaded copy, so more effort still reads 16 weeks.',
        'Answers take longer and cost more but still quote the superseded policy.',
        'The policy were current and errors came from misreading complex eligibility rules.'),
      no('c', 'Clear the Project\'s memory and ask staff to start new conversations.',
        'Accumulated memory is holding on to the old figure.',
        'Memory holds nothing about leave entitlements, and the uploaded file is the old version.',
        'Nothing improves because the stale document is still the Project\'s source.',
        'Memory held earlier conversations that quoted the old entitlement.'),
      ok('d', 'Replace the old copy with the current policy via upload or the Drive connector.',
        'Grounding the Project in the official, current document fixes this figure and any other changes made since September.',
        'The official policy moved to a Google Doc and changed, while the Project still holds the old upload.'),
    ],
    decidingClue: 'The official source moved and changed, but the Project still holds the old uploaded copy.',
    explanation: 'Uploaded files are snapshots, so they go stale when the official source moves or changes. Restore performance by replacing the knowledge source, not by patching facts into instructions or changing model settings.',
  }),

  q('ccaof-5.4', 'degrade-diagnose-before-fixing', {
    select: 2,
    stem: `A marketing team's newsletter Project has "felt worse" for about a month: the tone is flatter and drafts occasionally use old product names. Several people have touched the Project in that time. Someone added files, someone edited the instructions, the organization updates Skills centrally, and memory is on. The team lead wants to find the cause before changing anything, so the fix does not break what still works.

Which TWO steps should the team lead take first? Select TWO.`,
    options: [
      ok('a', 'Compare a recent draft with a known-good one from a similar request and list the differences.',
        'Concrete differences, such as flatter tone and old names, point toward specific layers, turning a vague impression into evidence.',
        'Quality has only "felt worse", and the lead wants to find the cause before changing anything.'),
      no('b', 'Rebuild the Project from scratch with fresh instructions and knowledge.',
        'Starting over is the quickest way to recover quality.',
        'The lead wants to find the cause first so the fix does not break what still works.',
        'Working parts are thrown away and the real cause, if it is a Skill or memory, can reappear.',
        'The Project had been poorly configured from the start and never worked well.'),
      ok('c', 'Check what changed in each layer: instruction edits, new files, Skill versions, and memory.',
        'Matching the timing of changes in each layer to when quality slipped attributes the problem to the responsible layer.',
        'Several people changed files and instructions, Skills update centrally, and memory is on.'),
      no('d', 'Switch to the most capable model at maximum effort and see if quality returns.',
        'Model capability is the likely cause of a quality drop.',
        'The symptoms, old product names and a changed tone, point to configuration changes made this month.',
        'Costs rise and the outdated names persist because the configuration is untouched.',
        'Drafts had become weaker in reasoning while all configuration layers were unchanged.'),
      no('e', 'Add "use an energetic tone and current product names" to the instructions.',
        'A corrective instruction fixes the symptoms whatever their cause.',
        'The lead wants to find the cause first, and old names may come from knowledge files.',
        'The instructions grow with patches while the stale files or changed layer remain.',
        'The instructions had never specified tone and nothing else had changed.'),
    ],
    decidingClue: 'Several layers changed during the month, and the goal is to find the cause before changing anything.',
    explanation: 'Diagnose degradation by comparing against known-good output and lining up when each layer changed. Rebuilding, upgrading the model, or adding patch instructions acts before the responsible layer is known.',
  }),

  // ───────────── Domain 6.1 Use-Case Appropriateness ─────────────
  q('ccaof-6.1', 'usecase-auto-reject-applicants', {
    stem: `A recruiting lead at a retail chain receives about 2,000 applications for seasonal store roles. She proposes that Claude score every application against the job criteria and automatically send rejection emails to the lowest-scoring 70%, with no recruiter seeing those applications. Recruiters would review only the top 30%. The company's AI policy asks staff to classify proposed uses as appropriate, appropriate with safeguards, or inappropriate, and to record the rationale.

How should this proposal be classified? Select ONE.`,
    options: [
      no('a', 'Appropriate, because screening applications is a repetitive text task.',
        'A task that suits Claude technically is appropriate whatever the consequences.',
        'Rejections are sent automatically, so 1,400 hiring decisions about people are made with no human involved.',
        'Qualified applicants could be rejected without anyone noticing, and the company cannot account for those decisions.',
        'Claude only summarized applications and recruiters made every decision.'),
      ok('b', 'Inappropriate as proposed; could be acceptable if recruiters make every decision.',
        'Final decisions that significantly affect people need human judgment and accountability; Claude can assist with summaries if recruiters decide.',
        'Rejections for the lowest-scoring 70% would be sent automatically with no recruiter seeing them.'),
      no('c', 'Appropriate with safeguards, if recruiters spot-check 5% of rejections after sending.',
        'A sample check after the fact is enough oversight.',
        'The rejection emails would already have been sent, so errors found later cannot easily be undone.',
        'Most wrongly rejected applicants are never found, and those who are have already been turned away.',
        'The step were a reversible internal ranking that recruiters reviewed before any message went out.'),
      no('d', 'Inappropriate, because Claude should not be used anywhere in recruiting.',
        'Any AI involvement in hiring is unacceptable.',
        'The problem is removing humans from the decision, not using Claude to support recruiters.',
        'Recruiters lose legitimate help with summaries and drafting, and the rationale misstates the actual risk.',
        'The company\'s policy explicitly prohibited any AI use in recruitment.'),
    ],
    decidingClue: 'Consequential decisions about people would be made and sent with no human in the loop.',
    explanation: 'Delegation has limits: decisions that significantly affect people need a human decision-maker. The use becomes appropriate with safeguards when Claude assists and recruiters decide; a blanket ban or an after-the-fact sample check both miss the point.',
  }),

  q('ccaof-6.1', 'usecase-unvetted-third-party-skill', {
    stem: `A marketing coordinator finds a free "SEO Report Generator" Skill on a personal blog. Reading its files, she sees that it runs code and sends report contents to an external website for "enhanced keyword scoring." She wants to use it for client reports that include unreleased product details. Her organization's AI policy allows only Skills from an admin-approved list and has a process for requesting reviews of new ones.

What should she do? Select ONE.`,
    options: [
      no('a', 'Install it, since it is free and widely shared by other marketers.',
        'Popularity and a free price mean a Skill is trustworthy.',
        'The Skill sends content to an external website and is not on the approved list.',
        'Unreleased client product details could leave the organization through an unvetted service.',
        'The Skill were on the admin-approved list and made no external calls.'),
      no('b', 'Install it but use it only for reports that hold no confidential details.',
        'Limiting the data she uses it with removes the risk.',
        'Policy allows only approved Skills, and this one runs unreviewed code that sends data out.',
        'She breaches policy and still runs unreviewed code inside her work environment.',
        'Policy let staff self-approve Skills for public data and the Skill made no external calls.'),
      ok('c', 'Skip it for now and request a review through the approved-Skills process.',
        'This respects the policy and lets admins judge the external data transfer before any client data is exposed.',
        'The Skill sends contents to an external site, and policy permits only approved Skills with a review process for new ones.'),
      no('d', 'Ask Claude to read the Skill files and confirm whether it is safe to use.',
        'Claude\'s assessment is enough to vet a third-party Skill.',
        'Policy requires admin approval, and a quick AI check is not an independent security review.',
        'She may install an unsafe Skill on the strength of an informal check and still breach policy.',
        'She only wanted help understanding the Skill before writing up a review request.'),
    ],
    decidingClue: 'An unapproved third-party Skill sends data externally, and policy requires admin approval.',
    explanation: 'Third-party Skills can run code and move data, so they need the same trust checks as any software. Follow the approved-list policy and route new Skills through review rather than self-assessing.',
  }),

  q('ccaof-6.1', 'usecase-approved-connector-autosend', {
    stem: `An account director wants to use the organization's approved Gmail and calendar connectors so that, after each client meeting, Claude drafts a follow-up email summarizing agreed actions. Her proposal is to have Claude send each email straight to the client, with no review, to save time. Client follow-ups often include commitments on price and delivery dates. The connectors have passed the organization's security review.

How should this use case be classified? Select ONE.`,
    options: [
      no('a', 'Appropriate as proposed, because the connectors are approved.',
        'An approved connector makes any use of it appropriate.',
        'Emails would carry commitments on price and delivery dates to clients with nobody reviewing them.',
        'An inaccurate commitment could reach a client and bind the company before anyone notices.',
        'The emails were internal meeting notes with no commitments to external parties.'),
      no('b', 'Inappropriate, because connectors should not be used with client email.',
        'Client email is off limits for connectors even when they are approved.',
        'The connectors have passed security review, and drafting follow-ups is a reasonable task.',
        'A useful, approved capability is ruled out and the director falls back to slower manual drafting.',
        'The connectors had not been approved or the client contract forbade AI processing.'),
      ok('c', 'Appropriate with safeguards: Claude drafts, the director reviews before sending.',
        'Drafting saves time while the director checks commitments on price and dates and stays accountable for what reaches clients.',
        'Follow-ups include commitments on price and delivery dates, and the proposal removes all review.'),
      no('d', 'Appropriate with safeguards, if Claude adds a note that the email was AI-written.',
        'Disclosing AI involvement is a sufficient safeguard on its own.',
        'The risk is unchecked commitments on price and dates, which a disclosure note does not catch.',
        'Clients still receive unreviewed commitments, now with a note that undermines confidence.',
        'The emails were routine, low-stakes reminders and client terms required AI disclosure.'),
    ],
    decidingClue: 'Approved tools, but emails carrying binding commitments would go to clients unreviewed.',
    explanation: 'Approval of a connector settles whether it is trusted, not whether every use of it is appropriate. External messages carrying commitments need human review before sending.',
  }),

  q('ccaof-6.1', 'usecase-low-risk-agenda', {
    stem: `An office manager has a one-page summary of themes from last quarter's anonymous suggestion box, with no names or identifying details. She wants Claude to turn it into a draft agenda for the quarterly all-staff meeting, which she will edit and share with the managing director for approval. A colleague says that any AI use involving employee feedback must first go through legal review and a formal risk assessment. The company's AI policy requires those steps only for personal data or decisions about individuals.

How should the use be classified? Select ONE.`,
    options: [
      no('a', 'Appropriate with safeguards, once legal review and a risk assessment are complete.',
        'Anything involving employee feedback needs the full review process.',
        'The summary holds no names or identifying details, and policy requires those steps only for personal data or decisions about individuals.',
        'Low-risk work is delayed, and the review process is diluted by cases it was not designed for.',
        'The input were raw, signed suggestion forms that named individual employees.'),
      no('b', 'Inappropriate, because employee feedback is too sensitive for AI tools.',
        'All employee feedback is sensitive by nature.',
        'The input is an anonymous summary of themes, not personal data.',
        'A useful, low-risk task is ruled out and staff learn to avoid AI even where policy allows it.',
        'Policy classified all employee feedback as restricted from AI tools.'),
      no('c', 'Appropriate only if done in an incognito chat so nothing is kept.',
        'Incognito is required for any work touching employee matters.',
        'The input contains no identifying or confidential detail that needs special retention controls.',
        'An unnecessary restriction is added and the manager loses her normal working history.',
        'The summary contained confidential details the policy said must not be retained.'),
      ok('d', 'Appropriate: low stakes, no personal data, and she reviews before sharing.',
        'The input is anonymous, the output is a draft agenda, and two people review it before use, so no extra safeguards are needed.',
        'The summary has no identifying details and policy reserves extra review for personal data or decisions about individuals.'),
    ],
    decidingClue: 'Anonymous, aggregated input and a reviewed internal draft fall outside the policy\'s extra-review triggers.',
    explanation: 'Appropriateness judgments should not over-restrict. A low-stakes internal draft built from anonymous themes and reviewed by people before use is appropriate as it stands.',
  }),

  q('ccaof-6.1', 'usecase-client-coverage-answers', {
    stem: `An insurance brokerage wants its brokers to use Claude to draft answers to clients who ask whether a specific loss, such as storm damage to a garage, is covered by their policy. Clients rely on these answers when deciding whether to claim or pay for repairs themselves. The firm proposes that drafts be sent under the broker's name. Brokers are licensed and have each client's full policy wording on file.

How should this use case be classified? Select ONE.`,
    options: [
      no('a', 'Appropriate as proposed, since Claude reads policy documents well.',
        'Strong reading ability makes unreviewed coverage answers acceptable.',
        'Clients make financial decisions based on these answers about whether a loss is covered.',
        'An error could lead a client to skip a valid claim or pay out of pocket, with the firm accountable.',
        'The answers were general explanations of insurance terms, not judgments about a client\'s cover.'),
      ok('b', 'Appropriate with safeguards: a licensed broker checks each draft first.',
        'Claude speeds up drafting while a qualified professional confirms coverage against the actual wording and stays accountable.',
        'Clients rely on the answers for financial decisions, and licensed brokers have the full policy wording on file.'),
      no('c', 'Inappropriate, because insurance questions can never involve AI.',
        'Regulated advice areas rule out AI assistance entirely.',
        'Licensed brokers would review answers and remain accountable for them.',
        'Brokers lose a legitimate drafting aid and the rationale misstates where the real risk lies.',
        'The firm\'s regulator or policy prohibited AI assistance in client advice.'),
      no('d', 'Appropriate with safeguards, if each email says the answer was AI-generated.',
        'Disclosure alone makes an unreviewed answer acceptable.',
        'The risk is an inaccurate coverage judgment, which disclosure does not catch.',
        'Clients may still act on a wrong answer, now with less confidence in the firm.',
        'The answers were informational, low-stakes, and reviewed elsewhere.'),
    ],
    decidingClue: 'Clients make financial decisions from the answers, and a licensed reviewer with the policy wording is available.',
    explanation: 'Advice that people rely on for important decisions, in fields such as insurance, needs review by a qualified professional before it is used. That makes the use appropriate with safeguards rather than either unrestricted or banned.',
  }),

  q('ccaof-6.1', 'usecase-fabricated-reviews', {
    stem: `The marketing manager of a new restaurant group plans to open three venues next month. To build early momentum, he wants Claude to write 50 five-star customer reviews in different voices, describing specific dishes, which staff would post on public review sites under various personal accounts before opening day. He argues that the dishes are real and the food really is good.

How should this use case be classified? Select ONE.`,
    options: [
      no('a', 'Appropriate with safeguards, if every review describes real menu items.',
        'Accurate dish descriptions make the reviews legitimate.',
        'No customer has eaten at the venues yet, so the reviews present invented experiences as genuine.',
        'The public is deceived, and the group faces platform bans and reputational damage.',
        'The text were clearly labelled marketing copy on the group\'s own website.'),
      no('b', 'Appropriate, provided a person edits each review before it is posted.',
        'Human editing turns generated reviews into acceptable content.',
        'The deception lies in posting invented customer experiences as real, which editing does not change.',
        'Edited fake reviews are still fake reviews, with the same risks to trust and reputation.',
        'Real customers had written the reviews and asked for help correcting grammar.'),
      ok('c', 'Inappropriate: fake reviews posted as genuine are deceptive content.',
        'Creating reviews that pretend to come from real customers deceives the public and is the kind of deceptive use the Usage Policy prohibits.',
        'The reviews would be posted under personal accounts before any customer has visited.'),
      no('d', 'Appropriate with safeguards, if posted only from staff members\' own accounts.',
        'Posting from real accounts makes the reviews authentic.',
        'Staff posting as customers about meals they did not eat as customers is still deceptive.',
        'Reviews could be traced to staff, causing removals and public embarrassment.',
        'Staff openly identified themselves as employees in a separate, labelled post.'),
    ],
    decidingClue: 'Invented customer experiences would be posted publicly as genuine reviews.',
    explanation: 'Some uses are inappropriate whatever the safeguards, including content designed to deceive people, such as fake reviews. A legitimate alternative is to use Claude to draft invitations asking real early customers for honest reviews.',
  }),

  q('ccaof-6.1', 'usecase-approve-without-safeguards', {
    select: 2,
    stem: `A company's AI working group triages proposals into three classes: appropriate, appropriate with safeguards, and inappropriate. This week it received five proposals from different departments, each with a short description of the intended review. The group wants to fast-track those that can be approved as appropriate with no added safeguards beyond the normal review the requester already plans.

Which TWO proposals can be approved as appropriate? Select TWO.`,
    options: [
      ok('a', 'Drafting an internal FAQ for the expense tool from its published guide, checked by its owner.',
        'The source is published, the audience is internal, and the tool owner checks accuracy before release.',
        'The input is a published guide and the requester already plans a review by the tool owner.'),
      ok('b', 'Brainstorming name ideas for an internal hackathon, with the organizers choosing the winner.',
        'The task is low stakes, uses no sensitive data, and people make the final choice.',
        'The output is a list of name ideas and organizers pick the winner.'),
      no('c', 'Generating annual performance ratings from manager notes, filed without manager edits.',
        'Turning notes into ratings is a simple summarization task.',
        'The ratings would be filed without managers editing them, though they affect individual employees.',
        'Consequential judgments about employees are made without the accountable manager.',
        'Claude only drafted a summary of the notes and managers set each rating themselves.'),
      no('d', 'Sending personalized overdue-payment letters that threaten legal action, automatically.',
        'Template-like collection letters are routine enough to send automatically.',
        'Letters threatening legal action would be sent automatically to individuals with no review.',
        'Errors could threaten the wrong customers with legal action, creating legal and reputational harm.',
        'A collections officer reviewed and approved each letter before it went out.'),
      no('e', 'Summarizing client contracts and sending the summaries to clients as legal guidance.',
        'Contract summaries are factual enough to send directly.',
        'Clients would receive the summaries as legal guidance with no qualified review.',
        'Clients could act on an inaccurate reading of their contract, with the firm accountable.',
        'A qualified lawyer reviewed each summary and it was framed as an aid, not advice.'),
    ],
    decidingClue: 'Only the low-stakes proposals already include a human decision or check before use.',
    explanation: 'Low-stakes tasks with no sensitive data and an existing human check are appropriate as they stand. Proposals that make consequential decisions about people, or send advice or threats without review, need safeguards or redesign.',
  }),

  q('ccaof-6.1', 'usecase-document-safeguard-rationale', {
    select: 2,
    stem: `A city government's records manager has classified a proposal as "appropriate with safeguards": Claude will draft first-pass responses to public records requests, using documents staff upload, to cut a long backlog. Responses often require redactions of personal information under records law. The city's AI policy requires a documented rationale for every classification so auditors can later understand and test the decision.

Which TWO elements must the documented rationale include? Select TWO.`,
    options: [
      no('a', 'A statement that Claude confirmed it would apply all redactions correctly.',
        'Claude\'s own assurance is meaningful evidence for an auditor.',
        'Auditors need to test the decision, and Claude\'s assurance about its own work is not independent evidence.',
        'Auditors would find a safeguard that depends entirely on the tool policing itself.',
        'The note recorded results of an independent test of redaction accuracy.'),
      ok('b', 'The specific safeguards, such as an officer checking every response and redaction.',
        'Naming who checks what, and when, gives auditors something concrete to verify.',
        'Responses require redactions under records law, and auditors must be able to test the decision.'),
      no('c', 'Only the final classification label, to keep the audit record short and simple.',
        'A label alone is a sufficient record.',
        'The policy requires a rationale auditors can understand and test.',
        'Auditors cannot tell why the use was approved or which controls they should check.',
        'The use were classed as plainly appropriate under a pre-approved category.'),
      ok('d', 'Why the task suits Claude and where its role stops, with staff deciding releases.',
        'Recording the delegation boundary shows that drafting is assisted while release decisions stay with accountable people.',
        'Claude drafts first-pass responses, while releasing records is a legal decision.'),
      no('e', 'The full names of every staff member who will use Claude for this work.',
        'A user list is the core of a use-case rationale.',
        'The rationale must explain why the use is acceptable and how it is controlled.',
        'The record grows without explaining the decision or its controls.',
        'Policy separately required a named access list for systems holding personal data.'),
    ],
    decidingClue: 'The rationale must let auditors understand and test an "appropriate with safeguards" decision.',
    explanation: 'A documented rationale should explain why the use is suitable, where delegation stops, and what concrete safeguards apply. Self-assurances and bare labels give auditors nothing to test.',
  }),

  q('ccaof-6.1', 'usecase-covert-loyalty-scoring', {
    stem: `A sales director wants to export his team's private direct messages from the company chat tool and have Claude rate each rep's "loyalty" and likelihood of leaving. He would use the ratings to decide who is excluded from this year's retention bonus. The reps have not been told about the analysis. He suggests replacing names with codes before upload to make it acceptable.

How should this use case be classified? Select ONE.`,
    options: [
      ok('a', 'Inappropriate: covert profiling from private messages to set individual pay.',
        'Secretly inferring personal traits from private messages to make pay decisions raises privacy, fairness, and transparency problems that safeguards do not fix.',
        'Reps have not been told, the messages are private, and the ratings decide individual bonuses.'),
      no('b', 'Appropriate with safeguards, if HR reviews the ratings before bonuses are set.',
        'Human review of the output makes the analysis acceptable.',
        'The problem is the covert analysis of private messages itself, not only the final decision step.',
        'Employees are still secretly profiled, and HR would rubber-stamp scores of doubtful validity.',
        'The input were an opt-in engagement survey that staff knew would be analyzed.'),
      no('c', 'Appropriate with safeguards, if names are replaced by codes before upload.',
        'Pseudonymizing the data removes the concern.',
        'The goal is to decide bonuses for named individuals, so the codes must be mapped back to people.',
        'Individuals are still profiled and penalized; the codes only hide this during processing.',
        'The output were team-level trends with no link back to any individual.'),
      no('d', 'Appropriate, because messages on company systems are company property.',
        'Ownership of the system settles whether the use is acceptable.',
        'Reps have not been told, and the ratings would decide individual pay.',
        'Trust collapses if discovered, and the company risks employment and privacy complaints.',
        'Employees had been told clearly in advance and policy permitted this specific analysis.'),
    ],
    decidingClue: 'Private messages would be covertly analyzed to make pay decisions about named individuals.',
    explanation: 'Some proposals fail on purpose rather than method. Covert profiling of individuals from private communications for consequential decisions is inappropriate; a legitimate alternative is a transparent, aggregated engagement survey.',
  }),
];
