// CCAO-F study guides: one per domain, one entry per official objective (registry order).
// Original teaching material written against the official exam guide v1.1 (effective December 7, 2026).
// Product details that may change between releases are flagged in dated notes rather than taught as fixed facts.
import type { StudyGuide } from '../../types';

const NOTE_DATE = '2026-11-30';

export const studyGuides: StudyGuide[] = [
  // ---------------------------------------------------------------- Domain 1
  {
    id: 'ccaof-d1',
    exam: 'ccao-f',
    domain: 1,
    title: 'Task Definition and Prompting',
    intro: `This domain is about **Description** in the AI Fluency sense: turning a business objective into a request Claude can succeed at. You will learn what a fit-for-purpose prompt contains, how to split work that is too large for one request into stages with checkpoints, and how to read a disappointing output as evidence of a specific gap in the request rather than a reason to give up or to keep rewording at random. Domain weight: 15% of scored items.`,
    objectives: [
      {
        id: 'ccaof-1.1',
        explanation: `A prompt is a work brief. Claude starts each new conversation knowing a great deal about the world in general and nothing about your situation in particular. It does not know your organization, your audience, what was decided in last week's meeting, the house style your team uses, or what "good" looks like for this deliverable. Anything that matters and is not in the prompt, an attached file, a Project, a connector or memory is simply absent, and Claude fills the gap with plausible, generic defaults. That is why a vague request produces a vague first draft.

A fit-for-purpose prompt usually carries five elements:

- **Role or perspective**: who Claude should think or write as, for example "an internal communications lead writing for frontline staff".
- **Context**: the business objective, the background, and the facts Claude cannot know by default, such as product names, policy details, prior decisions and the reason the work exists.
- **Task**: the specific action and the deliverable, stated plainly ("draft", "compare", "summarize for a decision").
- **Constraints**: length, tone, reading level, what to include or avoid, compliance rules, and deadlines that shape the content.
- **Output format**: the shape of the result, such as a one-page memo, a table with named columns, or five bullet points with a recommendation first.

Source material needs its own handling. When the answer must come from particular documents, attach them or point Claude to them, say that it should rely on them, and ask it to say plainly when something is not covered instead of filling the gap. Keep your instructions visibly separate from pasted material, for example under headings, so a forwarded email is not mistaken for part of the request.

Two habits lift first-response quality further. Describe the audience and what they will do with the output, because "for a CFO deciding whether to fund a pilot" changes emphasis far more than "make it professional". And when format or tone is hard to describe, include a short example of what you want. For ambiguous work you can also ask Claude to list its questions before it starts.

The test of a good prompt is not length. It is whether a capable new colleague, given the same words and nothing else, could produce what you need.`,
        example: `### Example: a policy update for store managers

**Weak prompt:** "Write an email about the new returns policy."

**Fit-for-purpose prompt:**

> You are an internal communications lead at a 40-store home-goods retailer. Store managers need to brief their teams on a returns policy change before it takes effect on the 1st of next month. The attached policy document is the only source of truth; do not add rules that are not in it, and tell me if anything managers will obviously ask about is not covered. Draft an email of no more than 250 words: a two-sentence summary of what changes, a bulleted list of the three rules that affect till staff, and a closing line on where to send questions. Tone: plain, practical, no marketing language.

**Walkthrough:** the role sets the voice; the context supplies what Claude could not know (audience, timing, the fact that managers will cascade it); the task and format define the deliverable; the constraints (word limit, tone, source-only rule) remove guesswork; and the request to flag gaps protects accuracy. The first draft is now close to usable instead of a generic announcement.`,
        mistake: `**Mistake:** writing a short, topic-only request ("summarize this report") and expecting Claude to infer the audience, purpose and format.

**Why it is tempting:** Claude writes fluently, so a thin request still returns something that looks finished, and it feels faster to start typing than to think through the brief.

**How to recognize it:** the output is accurate but generic, pitched at the wrong level, the wrong length, or focused on the wrong points, and you find yourself thinking "that is not what I meant" without being able to say what Claude got wrong.

**Fix:** before sending, add the missing elements: who it is for and what they will do with it, the facts Claude cannot know, the constraints, and the exact output shape. If you cannot state them, decide them first; Claude cannot decide them for you.`,
        keyPoints: [
          'Claude does not know your organization, audience, prior decisions or standards unless you supply them.',
          'A strong prompt states role, context, task, constraints and output format.',
          'Tell Claude which source material to rely on and to flag what the sources do not cover.',
          'Describing the audience and their purpose shapes emphasis more than adjectives like "professional".',
        ],
        check: {
          id: 'ccaof-1.1-c',
          stem: 'A project manager asks Claude to "write a status update on the CRM migration" and gets a polished but generic summary. Which addition to the prompt would most improve the first response?',
          options: [
            { id: 'a', text: 'Asking Claude to make the update more detailed, polished and comprehensive than before' },
            { id: 'b', text: 'The audience, the current facts and blockers, and the required format' },
            { id: 'c', text: 'Asking for three alternative versions to pick from' },
            { id: 'd', text: 'Switching to a more capable model and resending the same request' },
          ],
          correct: 'b',
          why: 'The output is generic because Claude was never given the facts, the audience or the shape of the deliverable, all of which it cannot know by default. Asking for "more detail" is tempting, but without the real status and blockers Claude can only add plausible filler; more versions or a stronger model inherit the same missing context.',
        },
        related: { architectLessons: ['4.1'], courses: ['Claude 101', 'AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-1.2',
        explanation: `Some deliverables are too large or too varied to ask for in one request: a market-entry plan, a training curriculum, a quarterly board pack, a policy rewrite with stakeholder input. Asking for the whole thing at once tends to produce something shallow everywhere, with errors from early reasoning silently carried into later sections. **Task decomposition** means splitting the deliverable into stages that each have a clear input, a clear output and a point where you check the result before moving on.

A useful decomposition follows the natural shape of the work. A typical sequence is: clarify requirements and the audience, gather and organize source material, analyze, draft, then review and adapt for delivery. Each stage gets its own prompt, and the output of one becomes the input of the next. Between stages sits a **validation checkpoint**: you confirm the outline before drafting, check the figures before they feed the narrative, and approve the structure before formatting. Errors caught at a checkpoint cost a follow-up message; errors found at the end cost a rewrite.

Different stages call for different **prompting strategies**. Brainstorming benefits from asking for many options and withholding judgment. Analysis benefits from precise instructions, the exact data, and calculations done with code execution when numbers must be exact. Drafting benefits from audience, tone and format guidance plus examples. Critique benefits from explicit criteria ("check against these five requirements"). Using one generic style of prompt for every stage is a common reason multi-part work disappoints.

**Follow-ups** are how you steer within a stage: ask Claude to expand one section, tighten another, or redo a step with a corrected assumption, rather than regenerating everything. For work that spans days or involves several people, a **Project** keeps the brief, reference documents and instructions in one place, so each new conversation for a stage starts with the shared context already loaded rather than re-pasted.

Decomposition is not about making more prompts for their own sake. Small, self-contained tasks are better done in one well-specified request. Decompose when the deliverable has distinct phases, when later parts depend on earlier decisions, or when you need to check something before building on it.`,
        example: `### Example: a new-hire onboarding programme

An HR lead needs a four-week onboarding programme for customer-success hires.

1. **Requirements:** in a Project holding the role profile and current induction slides, she asks Claude to list the competencies a new hire needs by the end of week four and to flag anything the documents leave unclear. *Checkpoint:* she corrects two competencies with the team manager.
2. **Structure:** she asks for a week-by-week outline mapped to those competencies. *Checkpoint:* she moves product training earlier and confirms the outline.
3. **Content:** in separate follow-ups she asks for session plans for each week, giving format instructions (objective, activity, materials, 45-minute limit).
4. **Review:** she asks Claude to check the full programme against the competency list and report any competency with no session covering it.

**Walkthrough:** each step has a defined output and a human decision before the next step builds on it. The corrected competency list in step 1 flows into every later step, which a single all-in-one request could not have achieved.`,
        mistake: `**Mistake:** asking for a large, multi-part deliverable in one prompt and then trying to fix the result by rewording the same giant request.

**Why it is tempting:** a single request feels efficient, and Claude does return a complete-looking document.

**How to recognize it:** every section is thin; an early assumption (wrong audience, wrong scope, a bad figure) runs through the whole document; and each regeneration changes everything at once, so you cannot tell whether things improved.

**Fix:** break the work into stages with a defined output for each, review at the boundaries where later work depends on earlier decisions, and use follow-ups to change one part at a time. Keep shared context in a Project when the work spans sessions.`,
        keyPoints: [
          'Decompose deliverables that have distinct phases or where later parts depend on earlier decisions.',
          'Put a validation checkpoint between stages so errors are caught before they propagate.',
          'Match the prompting strategy to the stage: brainstorming, analysis, drafting and critique need different instructions.',
          'Use follow-ups to change one part at a time, and a Project to carry shared context across sessions.',
        ],
        check: {
          id: 'ccaof-1.2-c',
          stem: 'An analyst is producing a pricing recommendation that depends on a cost analysis, which depends on cleaned sales data. Where is a human checkpoint most valuable?',
          options: [
            { id: 'a', text: 'Only at the end, once the final recommendation has been fully drafted and formatted' },
            { id: 'b', text: 'Before every single follow-up message in each stage' },
            { id: 'c', text: 'Only after the formatting stage' },
            { id: 'd', text: 'After the data cleaning and after the cost analysis' },
          ],
          correct: 'd',
          why: 'Checkpoints belong where later stages build on earlier outputs; an error in cleaned data or cost figures would flow into the recommendation. Reviewing only at the end is tempting because it is one review, but by then a bad figure is embedded in the reasoning; checking every message wastes effort without targeting dependencies.',
        },
        related: { architectLessons: ['1.6'], courses: ['Claude 101', 'AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-1.3',
        explanation: `When an output disappoints, the most useful question is not "how do I reword this?" but "what did my request fail to specify?" Most underperformance traces to one of four **specification gaps**:

- **Missing context**: Claude lacked facts it needed, such as the audience, the product details, last quarter's numbers or the reason for the work. Symptom: generic, plausible content that ignores your situation, or invented specifics where real ones were needed.
- **Ambiguous instruction**: the request could reasonably be read more than one way. "Summarize the feedback" could mean themes, counts, quotes or recommendations. Symptom: a competent answer to a different question.
- **Absent constraint**: you had a requirement in your head that never reached the prompt, such as a word limit, a reading level, a banned claim, or a required source. Symptom: the output is reasonable but breaks a rule you did not state.
- **Wrong strategy for the task type**: the approach does not suit the work, for example asking for a complex plan in one shot, asking for exact calculations in prose instead of code execution, or asking a brainstorm to be "accurate". Symptom: shallow, inconsistent or numerically unreliable results however you phrase things.

Once you have named the gap, decide how to respond:

- **Iterate** in the same conversation when the output is mostly right and the gap is small: add the missing constraint or clarify the instruction in a follow-up.
- **Restart** in a fresh conversation with a revised prompt when the conversation has drifted, is cluttered with abandoned attempts, or carries a wrong assumption that keeps reappearing. A clean start with a better brief often beats many corrective follow-ups.
- **Change approach** when the strategy itself is wrong: decompose the task, use research instead of chat for current facts, use code execution for exact numbers, add an example, or move recurring work into a Project.

Diagnosis also tells you when the problem is not the prompt at all: if the source document is out of date, or the task needs judgment only a person can supply, no rewording will fix it. Change one thing at a time so you can see what made the difference.`,
        example: `### Example: a customer-feedback summary that missed the point

A product marketer pasted 120 survey comments and asked, "Summarize this feedback." Claude returned five tidy paragraphs of general themes.

**Diagnosis:**
- The marketer actually needed the top complaints about onboarding, with counts, to decide which fix to prioritize. Claude was never told the purpose (*missing context*).
- "Summarize" did not say themes versus counts versus quotes (*ambiguous instruction*).
- No limit was set on scope; billing complaints filled two paragraphs (*absent constraint*).

**Response:** the output was not wrong, just aimed elsewhere, and the conversation was short, so iterating was fine: "I need to decide which onboarding problem to fix first. Group only the onboarding comments into problems, count how many comments mention each, and give one representative quote per problem in a table."

**Walkthrough:** each element of the follow-up closes one named gap. Had Claude also been asked to compute percentages across several files, a change of approach to code-executed analysis would have been the better move.`,
        mistake: `**Mistake:** rewording the same prompt over and over, or adding emphasis such as "be more specific" or capital letters, without identifying what was missing.

**Why it is tempting:** small rewordings sometimes produce a slightly better answer, which feels like progress, and it avoids the harder work of deciding what you actually need.

**How to recognize it:** several attempts in, the outputs vary but none is right; your follow-ups describe dissatisfaction ("not quite") rather than requirements; or a wrong assumption keeps coming back from earlier in the conversation.

**Fix:** name the gap (context, instruction, constraint or strategy), add the specific missing element, and change one thing at a time. If the conversation is cluttered or anchored on a bad assumption, restart with a revised brief; if the approach is wrong, change the approach.`,
        keyPoints: [
          'Attribute a weak output to a gap: missing context, ambiguous instruction, absent constraint or wrong strategy.',
          'Iterate when the output is mostly right and the gap is small.',
          'Restart with a revised brief when the conversation has drifted or keeps reusing a wrong assumption.',
          'Change approach when the method is wrong, for example code execution for exact figures or research for current facts.',
        ],
        check: {
          id: 'ccaof-1.3-c',
          stem: 'After eight follow-ups, Claude keeps reusing an incorrect launch date that was mentioned and later corrected early in a long conversation. What is the best next step?',
          options: [
            { id: 'a', text: 'Start a new conversation with a revised brief that states the correct date' },
            { id: 'b', text: 'Add a ninth follow-up repeating the correct launch date in capital letters' },
            { id: 'c', text: 'Ask Claude to explain why it keeps making the same mistake about the date' },
            { id: 'd', text: 'Switch to the fastest model so that each regeneration of the output is quicker' },
          ],
          correct: 'a',
          why: 'A cluttered conversation anchored on an earlier wrong fact is a signal to restart with a clean, corrected brief. Another emphatic follow-up is tempting but adds to the same cluttered context that keeps resurfacing the error; asking for an explanation or a faster model does not remove the conflicting information.',
        },
        related: { architectLessons: ['3.5'], courses: ['Claude 101', 'AI Fluency: Framework & Foundations'] },
      },
    ],
    sources: ['guide-ccaof', 'pe-overview', 'pe-clear-direct', 'pe-chain', 'pe-multishot', 'claude-help-center'],
  },
  // ---------------------------------------------------------------- Domain 2
  {
    id: 'ccaof-d2',
    exam: 'ccao-f',
    domain: 2,
    title: 'Output Evaluation and Quality Control',
    intro: `This is the heaviest domain (20% of scored items) and maps to **Discernment** and **Diligence** in the AI Fluency framework. You remain accountable for anything you use or send, so you need a repeatable way to judge whether an output is fit for purpose, to spot unsupported content before it travels, to scale review effort to the stakes, and to reshape a raw output into the right format for its audience and channel.`,
    objectives: [
      {
        id: 'ccaof-2.1',
        explanation: `Fluent writing is not the same as fit for purpose. Claude's outputs are usually well organized and confident in tone whether or not they are correct, complete or relevant, so evaluation has to be deliberate. Judge each output against three reference points: the **requirements** you set (what was asked, for whom, in what format), the **source material** it should reflect (the documents, data or facts it was given), and the **professional standards** of the field (what a competent colleague in that role would accept).

Four questions cover most evaluations:

- **Accurate?** Are facts, figures, names and dates correct and consistent with the sources? Are calculations right?
- **Complete?** Does it cover everything the requirements asked for, including the awkward parts? Are important caveats or exceptions missing?
- **Relevant?** Does it answer the actual question for the actual audience, or drift into general material?
- **Fit for purpose?** Could it be used for its intended job — sent, presented, filed, acted on — at the standard that job requires?

Then classify the output, because the classification determines the next step:

- **Ready to use**: meets requirements and standards; at most trivial edits. Use it, still owning it.
- **Requires revision**: the substance is sound but something is missing, mis-pitched or mis-formatted. Fix it through targeted follow-ups or light editing.
- **Requires human correction**: the problem needs knowledge, judgment or verification Claude cannot supply, such as an error you can only spot with expertise, a figure that must be checked against a system of record, or a judgment call about people. A person must correct or decide it.

The classification depends on the use. A brainstorm list with one weak idea is ready to use; the same level of error in a contract summary is not. Write your criteria down before you read the output when the stakes are meaningful; reading first and deciding afterwards makes it easy to be persuaded by polish. A simple checklist built from the original requirements is often enough, and you can ask Claude to check its draft against that checklist as a first pass, provided you still make the final judgment yourself.`,
        example: `### Example: a supplier comparison

A procurement officer asks Claude to compare three supplier proposals (attached) on price, delivery time and warranty, for a recommendation to her manager.

She evaluates the output against her requirements and sources:
- **Accuracy:** two of three prices match the proposals; the third quotes a list price instead of the discounted price on page 4.
- **Completeness:** warranty terms are covered for two suppliers; the third is described as "standard" although its proposal has a shorter term.
- **Relevance:** a paragraph on general procurement best practice is not needed.
- **Fitness:** the table format suits the manager.

**Classification:** *requires revision*, not ready to use. The problems are fixable from the source documents, so she asks Claude to re-read pages 4 and 7 of the third proposal, correct the price and warranty, and drop the general paragraph. She then checks the corrected figures herself before sending. If the recommendation had depended on whether a supplier's financial position was sound, which the proposals do not show, it would have needed *human correction* from someone with that knowledge.`,
        mistake: `**Mistake:** judging an output by how it reads rather than against requirements and sources.

**Why it is tempting:** Claude's prose is clear, confident and well structured, which is how competent human work usually looks, so polish feels like evidence of quality.

**How to recognize it:** you approved something after reading it once, without opening the sources or comparing it to what was asked; or problems are found later by the recipient rather than by you.

**Fix:** decide your criteria before reading, check the output against the original requirements and the source material, and classify it explicitly as ready to use, requiring revision, or requiring human correction, with the next action that classification implies.`,
        keyPoints: [
          'Evaluate against requirements, source material and professional standards, not against how fluent the text sounds.',
          'Check accuracy, completeness, relevance and fitness for the intended use.',
          'Classify as ready to use, requires revision, or requires human correction; each implies a different next step.',
          'The same flaw can be acceptable in a brainstorm and unacceptable in a client deliverable.',
        ],
        check: {
          id: 'ccaof-2.1-c',
          stem: 'A Claude summary of an employment contract is well written but omits the notice-period clause, and a paralegal must confirm how a non-standard bonus clause should be interpreted. How should the summary be classified?',
          options: [
            { id: 'a', text: 'Ready to use, because the summary is accurate in what it says' },
            { id: 'b', text: 'Requires revision only, since a follow-up prompt can add the missing notice-period clause and resolve the bonus question' },
            { id: 'c', text: 'Requires human correction, since a qualified person must interpret one clause' },
            { id: 'd', text: 'Discard it and write the summary entirely by hand' },
          ],
          correct: 'c',
          why: 'The missing clause could be fixed by revision, but interpreting a non-standard clause needs professional judgment Claude cannot supply, so a person must correct or confirm it. Treating it as revision only is tempting because a follow-up can restore the omission, yet no prompt makes Claude accountable for the legal interpretation.',
        },
        related: { architectLessons: ['5.5'], courses: ['AI Fluency: Framework & Foundations', 'AI Capabilities and Limitations'] },
      },
      {
        id: 'ccaof-2.2',
        explanation: `Claude generates text by predicting what plausibly comes next. Most of the time that produces accurate content, but it can also produce statements that sound right and are not supported by anything: a **hallucination**. Hallucinations are hardest to spot exactly where they are most damaging, because they look like the specific, authoritative detail a good document contains.

Patterns that deserve suspicion:

- **Fabricated or mismatched citations**: a reference to a report, article, case or page that does not exist, or that exists but does not say what is claimed.
- **Confident invented specifics**: precise percentages, dates, names, quotations, prices or statistics that did not come from your sources.
- **Inconsistencies**: a figure that differs between the summary and the body, or a claim that contradicts an attached document.
- **Bias**: one-sided framing, stereotyped assumptions about groups, or a selection of evidence that favours one conclusion without saying so.

Risk rises when you ask about obscure or very recent topics, when you ask for specifics the sources do not contain, and when you push for an answer instead of allowing "I don't know".

**Verification techniques** separate supported from unsupported content before use:

- **Source checking**: compare each important claim with the document it should come from. Ask Claude to quote the passage that supports a claim, then confirm the quote is really there.
- **Citation review**: open the cited sources from a Research report or web search and confirm they exist, are credible and actually say what is claimed.
- **Independent confirmation**: check key facts against an authoritative source outside the conversation, such as a system of record, an official publication or a subject-matter expert.

Asking Claude "are you sure?" or "is everything accurate?" is not independent confirmation: the same process that produced the claim is grading it. It can help locate claims worth checking, but the check itself must come from outside. Prevention also helps: instruct Claude to rely only on supplied sources, to cite them, and to say when information is not available. Verification effort should scale with stakes; a figure going into a board paper deserves more than a brainstorm.`,
        example: `### Example: verifying a research-based briefing

A communications manager uses Research to prepare a briefing on new accessibility regulations for websites. The report cites eight sources and includes a compliance deadline, a fine amount and a quotation from a regulator.

Verification steps:
1. She opens each cited link. Six support the claims attributed to them; one is a vendor blog; one does not mention the deadline it is cited for.
2. She checks the deadline and fine amount against the regulator's official publication. The deadline is correct; the fine figure is from a draft that was later changed.
3. She searches the regulator's site for the quotation and cannot find it, so she removes it.
4. She reviews the framing: the report leans on vendor sources that sell compliance services, so she adds the official guidance as the primary reference.

**Walkthrough:** the precise figure, the quotation and the citations were exactly the places to look. Each was confirmed or corrected against an independent, authoritative source before the briefing went to leadership.`,
        mistake: `**Mistake:** treating the presence of a citation, a precise number or a confident tone as evidence of accuracy, or asking Claude to confirm its own output and accepting the answer.

**Why it is tempting:** citations and specifics look like rigor, and checking them takes time; asking Claude to verify feels like a check.

**How to recognize it:** you have not opened the sources; a figure appears nowhere in your documents; a quotation cannot be found; or the only "verification" was another prompt.

**Fix:** list the claims that matter, check each against its source or an authoritative independent reference, remove or flag what cannot be confirmed, and instruct Claude up front to stay within supplied sources and say when it does not know.`,
        keyPoints: [
          'Fabricated citations, precise invented figures, inconsistencies and one-sided framing are the main warning signs.',
          'Verify through source checking, citation review and independent confirmation outside the conversation.',
          'Asking Claude to confirm its own output is not independent verification.',
          'Reduce risk up front: restrict Claude to supplied sources and allow it to say information is not available.',
        ],
        check: {
          id: 'ccaof-2.2-c',
          stem: 'A Claude draft for a sales deck states that "68% of mid-sized retailers plan to adopt self-checkout by 2027 (Retail Insights Survey)". The salesperson supplied no sources. What should happen before the slide is used?',
          options: [
            { id: 'a', text: 'Find and read the survey, or remove the statistic if it cannot be confirmed' },
            { id: 'b', text: 'Ask Claude in a follow-up to double-check the figure and confirm the citation is accurate' },
            { id: 'c', text: 'Keep it, because a named survey indicates the number came from a source' },
            { id: 'd', text: 'Round the figure to "about two-thirds" so it is less precise' },
          ],
          correct: 'a',
          why: 'A precise statistic with a named source that the user never supplied is a classic hallucination pattern, so it must be confirmed against the actual survey or dropped. Asking Claude to double-check is tempting, but it is the same process grading itself; rounding hides the problem without verifying anything.',
        },
        related: { architectLessons: ['5.6'], courses: ['AI Capabilities and Limitations', 'AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-2.3',
        explanation: `Not every output deserves the same scrutiny. Reviewing a brainstorm as if it were a regulatory filing wastes time; reviewing a regulatory filing as if it were a brainstorm is negligent. **Review depth** should follow the risk and accountability profile of the work product and how it will be used.

Weigh these factors:

- **Consequence of error**: what happens if something is wrong? A clumsy sentence in an internal note costs little; a wrong figure in an investor update, a misstatement of policy to an employee, or incorrect advice to a customer can cause financial, legal or reputational harm.
- **Reversibility**: can a mistake be quietly corrected later, or is it published, sent, signed or acted on irreversibly?
- **Audience and channel**: an **internal draft** for colleagues who know it is a draft can tolerate rough edges; an **external delivery** to clients, regulators, the public or senior leadership must meet professional standards because it represents the organization.
- **Accountability**: whose name is on it, and who answers for it? Using Claude does not move accountability; the person or team delivering the work owns it.

From that profile, decide three things. What must be **independently verified**: figures, citations, legal or policy statements, anything a decision will rest on. What must be **corrected** before use: errors, omissions, tone problems. And what must be **escalated** for human review by someone with the right authority or expertise: legal interpretations, financial commitments, medical or safety content, decisions affecting individuals' employment or rights, or anything outside your own competence.

Escalation is not a sign the tool failed. It reflects that some judgments belong to qualified, accountable people. A useful habit is to label drafts clearly ("internal draft, figures unverified") so that a lightly reviewed document is not mistaken for a finished one, and to record what was verified and by whom when the stakes are high. As the stakes of a deliverable rise, both the depth of review and the seniority or expertise of the reviewer should rise with them.`,
        example: `### Example: one analysis, two uses

An operations analyst uses Claude to analyze delivery delays and draft findings.

**Use 1: internal team discussion.** The draft goes to her own team as a starting point for a workshop. She checks the headline figures against the dashboard, marks the document "draft for discussion", and leaves the wording rough. Light review fits: the audience knows it is preliminary and mistakes are easy to correct.

**Use 2: a letter to a major customer explaining delays and offering service credits.** Now the content is external, commits the company financially and is hard to retract. She verifies every figure against the system of record, has the account manager check tone and relationship context, and escalates the service-credit wording to the commercial lead and legal team, who own those commitments.

**Walkthrough:** the analysis is the same; the consequence of error, reversibility, audience and accountability differ, so the review depth and escalation differ.`,
        mistake: `**Mistake:** applying one fixed level of review to everything, usually a quick read, or assuming that because Claude produced the content, responsibility for errors is shared with the tool.

**Why it is tempting:** a uniform habit is simpler, and the output looks equally finished whether it is a brainstorm or a client letter.

**How to recognize it:** external or high-stakes documents get the same skim as internal notes; nobody can say who verified the figures; legal, financial or people-affecting statements go out without the owner of that area seeing them.

**Fix:** before review, assess consequence of error, reversibility, audience and accountability; scale verification to match; and escalate statements outside your authority or expertise to the person accountable for them.`,
        keyPoints: [
          'Scale review depth to consequence of error, reversibility, audience and accountability.',
          'Internal drafts can tolerate rough edges; external deliveries must meet professional standards.',
          'Decide explicitly what must be verified, what must be corrected and what must be escalated.',
          'Using Claude never transfers accountability; escalate to the person who owns the decision or expertise.',
        ],
        check: {
          id: 'ccaof-2.3-c',
          stem: 'An HR coordinator uses Claude to draft two documents: an internal FAQ for the HR team about a new leave system, and a letter informing an employee their parental-leave request is denied. Which approach fits?',
          options: [
            { id: 'a', text: 'Review both documents the same way, since Claude drafted both of them' },
            { id: 'b', text: 'Escalate the internal FAQ to legal and send the denial letter after a quick read' },
            { id: 'c', text: 'Ask Claude to rate the risk of each document and follow its rating' },
            { id: 'd', text: 'Light review for the FAQ; specialist review of the denial letter before sending' },
          ],
          correct: 'd',
          why: 'The denial letter affects an individual\'s rights, is external to the HR team and is hard to retract, so it needs review by someone accountable for leave decisions. Treating both the same is tempting for simplicity, but the consequence of error is very different; Claude cannot own the risk judgment.',
        },
        related: { architectLessons: ['5.2', '5.5'], courses: ['AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-2.4',
        explanation: `A raw Claude output is rarely the final form. The same content may need to become a two-line chat reply, a formatted report, a spreadsheet, a slide deck or a figure in a finance pack, and each audience and channel has different needs. **Output adaptation** covers editing for audience (length, reading level, terminology, tone) and choosing the right **format** for delivery.

The main options in Claude apps:

- **Inline response**: text in the chat. Best for quick answers, short drafts you will paste elsewhere, and back-and-forth thinking.
- **Artifact**: a standalone piece of content shown alongside the chat, such as a document, a structured page, a diagram or a small interactive tool, which you can iterate on, copy or share. Best when the output is a self-contained deliverable you will refine over several turns.
- **Structured data**: tables, lists with consistent fields, or CSV-style output that will be sorted, filtered or pasted into another system. Ask for exact column names and one row per item.
- **Code-executed results**: when numbers must be exact (totals, percentages, statistics, reconciliations across rows), have Claude run the calculation with code execution on the actual data instead of estimating in prose. Language models can make arithmetic slips; code computes.
- **Skill-produced documents**: Skills can produce files in professional formats, such as Word documents, spreadsheets, presentations and PDFs, following a defined structure or house style. Best when the deliverable must arrive as a real file that others will open and edit.

Editing still matters after format is chosen. Cut what the audience does not need, put the conclusion where the reader looks first, align terminology with your organization, and remove anything you could not stand behind. For an executive, lead with the decision and the number; for a frontline team, lead with what changes for them. If the output will be pasted into a system (a CRM, a ticketing tool), match that system's structure exactly. The goal is a deliverable the recipient can use without having to translate it.`,
        example: `### Example: one analysis, three deliverables

A marketing operations lead has quarterly campaign data in a spreadsheet.

1. **Exact figures:** she asks Claude to use code execution on the uploaded file to calculate cost per lead and conversion rate by channel. The totals reconcile with the source to the cent, which an estimate in prose could not guarantee.
2. **Team spreadsheet:** she asks for the results as a table with fixed columns (channel, spend, leads, cost per lead, conversion rate), produced as a spreadsheet file so the team can filter it.
3. **Executive summary:** for the CMO, she asks for an inline three-sentence summary leading with the best and worst channel and one recommendation, which she pastes into her weekly email after editing the wording into the company's terms.
4. **Board slide:** she uses an approved presentation Skill so the slide follows the company template.

**Walkthrough:** same data, four channels; each format was chosen for how the recipient will use it.`,
        mistake: `**Mistake:** delivering the raw chat output as is, or accepting calculated figures written in prose when the numbers must be exact.

**Why it is tempting:** the output already looks finished, and the figures in prose look precise.

**How to recognize it:** recipients have to reformat or re-key the content; executives receive long narrative when they needed one number; totals in the text do not add up or do not match the spreadsheet.

**Fix:** decide who will use the output and through which channel, then choose inline, artifact, structured data, code-executed results or a Skill-produced file accordingly, and edit for that audience. Use code execution for any computation that must be exact.`,
        keyPoints: [
          'Choose the format by audience and channel: inline, artifact, structured data, code-executed results or a Skill-produced file.',
          'Use code execution on the actual data when figures must be exact.',
          'Ask for exact column names and one row per item when output will be pasted into another system.',
          'Edit for the reader: lead with what they need and use the organization\'s terminology.',
        ],
        check: {
          id: 'ccaof-2.4-c',
          stem: 'A finance assistant needs exact quarterly variance figures for 400 budget lines from an uploaded spreadsheet, to paste into the month-end pack. Which output approach fits best?',
          options: [
            { id: 'a', text: 'An inline narrative summary describing the largest variances in words' },
            { id: 'b', text: 'Code-executed calculation on the file, returned as a structured table' },
            { id: 'c', text: 'An artifact that lists Claude\'s estimated variance for each line, formatted neatly for the pack' },
            { id: 'd', text: 'A slide deck created with a presentation Skill' },
          ],
          correct: 'b',
          why: 'The figures must be exact across 400 lines and pasted into a pack, so they should be computed with code on the actual data and returned in a structured table. A neat artifact is tempting because it looks ready, but estimated figures in any wrapper can contain arithmetic slips.',
        },
        related: { architectLessons: ['4.3'], courses: ['Claude 101', 'AI Capabilities and Limitations'] },
      },
    ],
    sources: ['guide-ccaof', 'guard-hallucinations', 'pe-overview', 'claude-help-center'],
    notes: [
      { date: NOTE_DATE, text: 'Artifacts, code execution (file creation and analysis) and Skills are named in the exam guide, but their exact names, availability by plan, and file types supported change between releases. Confirm current behavior in the Claude Help Center before relying on a specific feature detail.' },
      { date: NOTE_DATE, text: 'Research reports in Claude apps include citations to the sources consulted. Whether a citation exists and whether it supports the claim are different questions; the guide treats citation review as a verification step either way.' },
    ],
  },
  // ---------------------------------------------------------------- Domain 3
  {
    id: 'ccaof-d3',
    exam: 'ccao-f',
    domain: 3,
    title: 'Capability, Model, and Context Selection',
    intro: `This domain (15% of scored items) is **Delegation** at the level of tools: given a task, which Claude capabilities should carry it, which model and effort level are worth the cost, and how should context and memory be managed when work runs long or across sessions. The exam tests judgment in scenarios, not recall of figures such as prices, limits or context-window sizes, so focus on the reasons each choice fits.`,
    objectives: [
      {
        id: 'ccaof-3.1',
        explanation: `Claude apps offer several capabilities, and good results often come from combining two or three of them rather than doing everything in a single chat. Know what each one is for:

- **Chat**: open-ended conversation for drafting, thinking through problems and quick questions. Lowest setup; nothing persists beyond the conversation unless memory is on.
- **Projects**: a workspace with its own instructions, knowledge files and conversations, for recurring or long-running work on one topic, so the same context applies every time.
- **Artifacts**: standalone outputs shown beside the chat (documents, structured pages, diagrams, small interactive tools) that you refine over several turns and share or reuse.
- **Research**: Claude searches the web and, where enabled, connected sources across many steps, then produces a cited report. For questions needing current, external or broad information that you want sourced.
- **Code-executed analysis**: Claude writes and runs code on uploaded files to calculate, clean data, build charts and create files. For exact numbers, larger datasets and transformations.
- **Skills**: packaged instructions and resources that teach Claude a specific procedure or format, such as a house-style report or a branded presentation, and load when relevant. For consistent, repeatable output.
- **Connectors**: links to workplace tools such as Google Drive, Gmail or a calendar so Claude can find and read current information there instead of you copying it in.
- **Memory**: lets Claude carry relevant context about you and your work across conversations.

To select, read the task for its signals. Does it need **current or external facts**? Research. **Exact numbers or a dataset**? Code-executed analysis. **Information that lives in workplace tools and changes**? A connector. **A recurring task with stable context**? A Project. **A fixed format or procedure**? A Skill. **A deliverable you will iterate on and share**? An artifact. **Continuity about you across chats**? Memory.

Then combine: a monthly competitor brief might use a Project (instructions and past briefs), Research (current news with citations), and a Skill (the house template). Avoid capability overkill, though: a one-off email does not need a Project, and a question answerable from a document you already have does not need Research. The best combination is the smallest set that covers every signal in the task.`,
        example: `### Example: a quarterly customer-health review

A customer-success manager prepares a quarterly review for 30 key accounts. The task has several signals:

- Account notes and renewal dates live in shared Drive folders that change weekly → **Google Drive connector**.
- Usage figures come as a CSV export and must be exact → **code-executed analysis** on the upload.
- Each account needs current public news (funding, layoffs, acquisitions) with sources → **Research**.
- The review repeats every quarter with the same instructions and scoring rubric → a **Project** holding the rubric and instructions.
- Leadership expects the company's slide format → an approved presentation **Skill**.

**Walkthrough:** no single capability covers all five signals. Chat alone would mean pasting data, estimating figures and relying on Claude's training knowledge for news. The combination maps each requirement to the capability designed for it, and nothing extra (memory adds little here because the Project already holds the stable context).`,
        mistake: `**Mistake:** doing every task in a plain chat by pasting content in, or reaching for every capability at once.

**Why it is tempting:** chat is familiar and always available; at the other extreme, adding more features feels more thorough.

**How to recognize it:** you repeatedly paste the same background into new chats; numbers are estimated in prose; current facts come from Claude's general knowledge without sources; or a simple one-off task has been wrapped in a Project, a Skill and a connector it does not need.

**Fix:** list the task's signals (current facts, exact numbers, live workplace data, recurrence, fixed format, shareable deliverable, continuity) and map each to the capability built for it. Use the smallest combination that covers them all.`,
        keyPoints: [
          'Research for current, external, cited information; code-executed analysis for exact numbers and datasets.',
          'Connectors for information that lives and changes in workplace tools; Projects for recurring work with stable context.',
          'Skills for a repeatable procedure or format; artifacts for deliverables you iterate on and share; memory for continuity across chats.',
          'Choose the smallest combination that covers every requirement of the task.',
        ],
        check: {
          id: 'ccaof-3.1-c',
          stem: 'Each Monday a team lead writes a summary of the previous week\'s client emails and calendar meetings using the same structure. Which combination fits best?',
          options: [
            { id: 'a', text: 'A new chat each week with the emails and meeting notes copied and pasted in by hand' },
            { id: 'b', text: 'Research, so Claude can search the web for the week\'s client activity' },
            { id: 'c', text: 'Code-executed analysis on an exported CSV of the inbox and calendar' },
            { id: 'd', text: 'A Project with the summary instructions, plus Gmail and calendar connectors' },
          ],
          correct: 'd',
          why: 'The task recurs with a stable structure (a Project) and depends on live information in workplace tools (connectors). Copying content into a new chat each week is tempting because it works, but it repeats setup and risks missing items; Research searches the web, not private mail and calendars.',
        },
        related: { courses: ['Claude 101', 'AI Capabilities and Limitations'] },
      },
      {
        id: 'ccaof-3.2',
        explanation: `Claude is offered in several **model tiers**. Larger, more capable models handle complex reasoning, subtle writing and multi-step analysis better; smaller, faster models respond more quickly and use fewer resources, which on most plans means they consume usage allowances more slowly or cost less. Many tasks also let you choose how much **effort** or extended thinking Claude applies: more effort means more reasoning before answering, which can improve quality on hard problems at the cost of time and usage.

Selection is a trade-off among **quality, speed and cost**, matched to the task:

- **Complexity**: does the task require careful reasoning across many constraints, synthesis of conflicting sources, or nuanced judgment? Or is it a well-defined transformation such as reformatting, extracting fields, classifying short items or drafting a routine reply?
- **Stakes**: how costly is a subtle error? A strategy recommendation for the board warrants the most capable option; a first-pass tag on support tickets that a person reviews does not.
- **Volume and speed**: many repetitive items, or work where quick turnaround matters, favour a faster tier and lower effort.

Recognizing when the **faster, lower-cost option is the right choice** is part of the skill. For simple, high-volume, well-specified work, a smaller model at low effort often produces results that are just as good, faster and more cheaply. Using the most powerful setting for everything is not "safe"; it wastes time and allowance and can slow a workflow down for no gain. Equally, choosing the cheapest option for a high-stakes analytical task to save a little time is false economy.

Be ready to **defend the selection** against alternatives in a sentence: "a faster model is enough because the task is extraction with a fixed format and every output is reviewed" or "the most capable model with higher effort because the recommendation weighs conflicting evidence and goes to the executive team." Note that a stronger model does not fix missing context or stale sources; if output is poor because the prompt or knowledge is wrong, change those first.`,
        example: `### Example: three tasks in one afternoon

An operations manager has three jobs:

1. **Tag 600 short facilities requests** by category and urgency using a fixed list. Well defined, repetitive, reviewed by a coordinator. → A **faster, lower-cost model**, low effort. Quality is equivalent for this kind of classification, and turnaround matters.
2. **Draft a weekly update to the team** from bullet notes. Routine writing, low stakes. → The **default, balanced model** is fine.
3. **Recommend whether to consolidate two warehouses**, weighing cost data, lease terms, staffing impact and service risk, for an executive decision. → The **most capable model with higher effort**, because the reasoning is complex, sources conflict and an error would be expensive.

**Walkthrough:** the manager can justify each choice against the alternatives. Using the top tier for the tagging would be slower and use more allowance with no quality gain; using the fastest tier for the consolidation analysis would risk shallow reasoning on a high-stakes decision.`,
        mistake: `**Mistake:** always choosing the most capable model and highest effort "to be safe", or always choosing the fastest to save time, regardless of the task.

**Why it is tempting:** one default removes a decision, and "best model" sounds like the responsible choice.

**How to recognize it:** routine, high-volume tasks run slowly and exhaust usage allowances; or complex, high-stakes analyses come back shallow; or a team responds to poor output by upgrading the model when the real problem is a missing instruction or a stale document.

**Fix:** match tier and effort to complexity, stakes and volume, and be able to state why the alternatives are worse for this task. Fix context and instructions before reaching for a bigger model.`,
        keyPoints: [
          'Trade off quality, speed and cost against task complexity, stakes and volume.',
          'Faster, lower-cost models at low effort are often the right choice for simple, well-defined, reviewed work.',
          'Reserve the most capable model and higher effort for complex reasoning and high-stakes outputs.',
          'A stronger model does not fix missing context or stale knowledge; fix those first.',
        ],
        check: {
          id: 'ccaof-3.2-c',
          stem: 'A recruiter needs to pull name, current title and years of experience from 300 CVs into a table that a colleague then reviews. Which model choice is easiest to defend?',
          options: [
            { id: 'a', text: 'The most capable model at maximum effort, since accuracy always matters most for every task' },
            { id: 'b', text: 'A faster, lower-cost model, because extraction is simple and reviewed' },
            { id: 'c', text: 'Whichever model is newest, since newer releases are always better' },
            { id: 'd', text: 'The most capable model, because the CVs contain personal data' },
          ],
          correct: 'b',
          why: 'Field extraction into a fixed table is a well-defined, repetitive task with human review, so a faster tier delivers equivalent quality more quickly and cheaply. Maximum capability is tempting as a "safe" default, but it adds time and usage without improving simple extraction; personal data is a data-protection question, not a model-tier one.',
        },
        related: { courses: ['AI Capabilities and Limitations', 'Claude 101'] },
      },
      {
        id: 'ccaof-3.3',
        explanation: `Claude works from its **context**: the instructions, conversation so far, files and tool results available in the current chat, plus anything a Project or memory supplies. Context is large but finite, and long conversations bring problems: early details can be given less weight, abandoned attempts and corrected mistakes linger, and very long chats may be shortened or summarized by the app as they approach limits. Managing context means choosing the right home for information so the right things are present at the right time.

Four moves cover most long or multi-session work:

- **Restart** when a conversation has drifted, is cluttered with failed attempts, or keeps repeating a corrected error. Start fresh with a clean brief.
- **Summarize** before restarting when the conversation holds decisions worth keeping. Ask Claude for a concise summary of agreed facts, decisions and open questions, check it, and paste it into the new chat.
- **Persist to a Project** when the context is needed again and again: the brief, reference documents, style rules and decisions. Project knowledge and instructions apply to every chat in that Project without being re-pasted.
- **Rely on memory** for lighter, personal continuity: your role, preferences and ongoing work that Claude can recall across conversations. Memory is convenient but less controlled than a Project; it is not the place for authoritative reference material.

Memory needs **maintenance**. Review what Claude remembers periodically and **edit** entries that are outdated (you changed roles, a project ended) or inaccurate, and **delete** entries that should not influence future work, such as details from a different client or a one-off sensitive topic. Where available, memory within a Project is kept separate from other Projects, which helps keep work streams apart.

**Incognito chats** are for conversations that should not be saved to your chat history or feed into memory, such as a one-off sensitive question or a task you do not want to influence future suggestions. Incognito controls what is remembered and kept in history; it does not make inappropriate data safe to share in the first place.

Choose deliberately: a fact needed once goes in the prompt; a fact needed every time for one work stream goes in the Project; a personal preference may go in memory.`,
        example: `### Example: a three-week vendor evaluation

A procurement lead runs a vendor evaluation over three weeks.

- **Week 1:** one long chat to define criteria. By the end it contains several abandoned scoring schemes. She asks Claude to *summarize* the final criteria, weights and open questions, checks the summary, and creates a **Project** with the summary, the RFP and the vendor proposals as knowledge.
- **Week 2:** each vendor gets its own chat inside the Project, so every chat starts with the same criteria without re-pasting and without the clutter from week 1.
- **Week 3:** she notices Claude suggesting a criterion from a different, older evaluation. She opens her **memory**, finds an outdated entry about that earlier project, and **deletes** it.
- She uses an **incognito chat** to ask a one-off question about a vendor's legal dispute that she does not want to influence later suggestions.

**Walkthrough:** each piece of information is placed where it belongs, and memory is reviewed when it starts to interfere.`,
        mistake: `**Mistake:** keeping one conversation going for weeks, or relying on memory to hold the reference material a recurring task depends on.

**Why it is tempting:** a single long chat feels like it "knows everything", and memory seems to make Projects unnecessary.

**How to recognize it:** Claude forgets or mixes up early decisions; corrected errors resurface; outputs reflect details from unrelated work; nobody is sure what Claude is remembering.

**Fix:** summarize and restart when a chat becomes cluttered, put recurring reference material and instructions in a Project, keep memory for light personal continuity, review and edit or delete memories periodically, and use incognito chats for conversations that should not be retained.`,
        keyPoints: [
          'Restart cluttered or drifting chats; summarize decisions first when they need to carry over.',
          'Persist recurring reference material and instructions in a Project rather than in memory or repeated pastes.',
          'Review, edit and delete memories so outdated or cross-client details do not leak into new work.',
          'Incognito chats keep a conversation out of history and memory; they do not make sensitive data safe to share.',
        ],
        check: {
          id: 'ccaof-3.3-c',
          stem: 'A consultant finishes work for one client and starts with a new client in the same industry. Claude begins suggesting terminology from the first client\'s engagement. What should she do first?',
          options: [
            { id: 'a', text: 'Turn on incognito mode for all future work with the new client' },
            { id: 'b', text: 'Switch to a more capable model so it better separates the two clients' },
            { id: 'c', text: 'Review her memories and delete or edit the entries about the first client' },
            { id: 'd', text: 'Add a sentence to each prompt asking Claude to ignore anything it may have learned before' },
          ],
          correct: 'c',
          why: 'Terminology carried across clients is a sign of accumulated memory, so the fix is to review and remove the entries that no longer apply. Repeating "ignore prior knowledge" in every prompt is tempting but leaves the stale memories in place; incognito for everything throws away useful continuity, and a model change does not alter what is remembered.',
        },
        related: { architectLessons: ['5.1'], courses: ['Claude 101'] },
      },
    ],
    sources: ['guide-ccaof', 'claude-help-center', 'api-models', 'api-context-windows'],
    notes: [
      { date: NOTE_DATE, text: 'Model names, the tiers offered on each plan, how effort or extended thinking is exposed in the model selector, and how usage allowances are counted change between releases. Learn the decision logic; check the current selector and Help Center for specifics.' },
      { date: NOTE_DATE, text: 'Memory features (what is remembered, per-Project separation, how to view and edit memories) and incognito chat behavior have changed over time and can differ by plan or organization settings. Verify the current controls in claude.ai settings.' },
    ],
  },
];
