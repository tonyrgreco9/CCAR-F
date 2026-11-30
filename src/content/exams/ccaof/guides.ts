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
        related: { courses: ['Claude 101', 'AI Capabilities and Limitations'] },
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
  // ---------------------------------------------------------------- Domain 4
  {
    id: 'ccaof-d4',
    exam: 'ccao-f',
    domain: 4,
    title: 'Workflow Design and Integration',
    intro: `This domain (18% of scored items) moves from single tasks to whole workflows. You will learn how to carry a research, analysis or planning deliverable from requirements to an actionable plan, how to decide which steps Claude may execute and which a person must keep or review (the **Delegation** competency), how to turn an ad-hoc task into a repeatable workflow a colleague can own, and how to explain what Claude can and cannot do to stakeholders who are new to AI.`,
    objectives: [
      {
        id: 'ccaof-4.1',
        explanation: `Many professional deliverables follow the same lifecycle: understand what is needed, gather evidence, analyze it, and turn the analysis into a plan someone can act on. Claude can contribute at every stage, but each stage uses different capabilities and needs its own check.

**1. Requirements analysis.** Start by pinning down the question, the decision it supports, the audience, the scope and the constraints. Claude is useful here as a thinking partner: ask it to restate the objective, list assumptions, propose the questions the deliverable must answer, and identify information you will need. Confirm the requirements with the stakeholder before investing in research; a well-researched answer to the wrong question is wasted effort.

**2. Research with cited sources.** Use Research or web search for current external information, and connectors or uploads for internal material. Ask for citations and for disagreements between sources to be shown rather than smoothed over. Then review the citations: confirm the important sources exist, are credible and say what is claimed. Keep track of which facts came from where.

**3. Data analysis through code execution.** When the deliverable rests on numbers, upload the data and have Claude analyze it by running code: cleaning, totals, trends, comparisons, charts. Code execution computes exact results from the actual data instead of estimating, and you can ask to see the steps taken. Sanity-check results against known figures (does the total match the finance report?) before building on them.

**4. Synthesis into an actionable plan.** Combine the requirements, verified findings and analysis into recommendations with owners, timing, costs, risks and success measures. Ask Claude to tie each recommendation back to the evidence behind it, and to flag where the evidence is thin. Then apply your own judgment: you know the organization's politics, capacity and appetite for risk in ways Claude does not.

Throughout, carry forward a short record of decisions and verified facts, ideally in a Project, so later stages build on checked material rather than on an earlier draft. The value of the end-to-end approach is not that Claude does everything, but that each stage uses the right capability and each hand-off is checked.`,
        example: `### Example: deciding whether to open a second office

A COO asks an operations analyst whether the company should open a second office in another city within 12 months.

1. **Requirements:** with Claude, the analyst turns this into five questions (talent availability, cost, client proximity, tax and legal factors, transition risk), confirms them with the COO, and records them in a Project.
2. **Research:** she uses Research for public data on salaries, commercial rents and the local talent market, and reviews each citation; one outdated rent figure is replaced with a current listing source. The legal and tax question is noted for the company's advisers rather than answered from web sources.
3. **Analysis:** she uploads the headcount plan and cost data, and has Claude use code execution to model three scenarios with exact costs over three years, then checks the baseline against the finance team's figures.
4. **Synthesis:** Claude drafts a plan with a recommendation, phased steps, owners, budget and risks, each linked to its evidence. She edits it to reflect what she knows about leadership priorities and sends it with the open legal question clearly flagged.`,
        mistake: `**Mistake:** jumping straight to "write me a plan for X" and treating Claude's first draft as the research, analysis and recommendation combined.

**Why it is tempting:** Claude can produce a plausible plan in one step, complete with figures and recommendations.

**How to recognize it:** the plan cites no sources or unverified ones; figures were estimated rather than computed from data; the requirements were never confirmed; recommendations cannot be traced to evidence.

**Fix:** work through the lifecycle explicitly: confirm requirements, research with citations and review them, compute numbers with code execution on real data, then synthesize recommendations that link to verified evidence, adding your own judgment before delivery.`,
        keyPoints: [
          'Confirm requirements and the decision being supported before researching.',
          'Use Research for cited external information and review the citations before relying on them.',
          'Compute figures with code execution on the actual data and sanity-check them against known numbers.',
          'Synthesize into recommendations with owners, timing and risks, each traceable to verified evidence.',
        ],
        check: {
          id: 'ccaof-4.1-c',
          stem: 'A planner has confirmed requirements and gathered cited research for an event-budget recommendation. She now has three years of past event costs in a spreadsheet. What is the best next step?',
          options: [
            { id: 'a', text: 'Use code execution on the spreadsheet to compute cost trends' },
            { id: 'b', text: 'Ask Claude to estimate typical cost trends from its general knowledge of the events industry' },
            { id: 'c', text: 'Skip the data and write the recommendation from the research alone' },
            { id: 'd', text: 'Run Research again to find industry-wide average costs instead' },
          ],
          correct: 'a',
          why: 'The analysis stage should use the organization\'s actual data, computed exactly with code execution, before synthesis. Asking for an estimate from general knowledge is tempting because it is quick, but it ignores the data in hand and can introduce invented figures; industry averages are no substitute for the company\'s own costs.',
        },
        related: { architectLessons: ['5.6'], courses: ['Claude 101', 'AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-4.2',
        explanation: `**Delegation**, the first AI Fluency competency, is deciding what work AI should do, what people should do, and how they work together. Applied to a whole workflow, it means going step by step and assigning each one deliberately instead of handing over "the process".

Evaluate each step against four criteria:

- **Reversibility**: if the step goes wrong, can it be caught and undone cheaply? Drafting is reversible; sending, publishing, paying, deleting or committing usually is not.
- **Stakes**: what is the cost of an error to the organization, customers or individuals? Financial, legal, safety and reputational consequences raise the stakes.
- **Need for human judgment or empathy**: does the step require weighing values, reading a relationship, handling a sensitive conversation, or exercising discretion? Delivering difficult news, resolving a complaint from a distressed customer, or making a call about a person's performance are examples.
- **Accountability**: who must answer for the outcome? If a named person or role is accountable by law, policy or professional duty, that person must retain the decision.

Then assign each step to one of three categories:

- **AI-executed**: low stakes, reversible, well defined, no special judgment. Claude does it and results flow on, with spot checks. Examples: formatting, first-pass categorization, summarizing meeting notes for the team.
- **Human-reviewed**: Claude does the work, and a person checks and approves it before it takes effect. Most drafting of external or consequential content belongs here.
- **Human-retained**: a person does it, possibly informed by Claude's analysis. Final decisions with high stakes, irreversible actions, and empathy-heavy interactions belong here.

**Over-delegation** is assigning a step to AI execution, or to review that is only nominal, when the criteria say a person must decide. Warning signs include an irreversible action triggered without approval, decisions about individuals made from AI output alone, "review" that is a rubber stamp because volume is too high to read, and accountability that is unclear once Claude is involved. Under-delegation is the opposite: keeping people on routine, reversible tasks that Claude could do well, which wastes the gain. Good redesign removes both.`,
        example: `### Example: redesigning supplier-invoice queries

An accounts-payable team handles supplier emails about late payments. Current steps and new assignments:

1. **Read and categorize incoming emails** (missing PO, disputed amount, payment status). Reversible, low stakes → **AI-executed**, with weekly spot checks of categories.
2. **Look up payment status and draft a reply** with the expected payment date. Goes outside the company and states a commitment → **human-reviewed**: a team member checks the date against the finance system and approves before sending.
3. **Decide whether to release a held payment** for a disputed invoice. Financial, irreversible, accountable role → **human-retained** by the AP supervisor, informed by Claude's summary of the dispute history.
4. **Respond to a supplier threatening legal action** or in financial distress. Judgment and empathy, relationship and legal risk → **human-retained**.

**Walkthrough:** an earlier proposal had Claude send replies automatically, which would have over-delegated step 2 by committing payment dates externally without checking.`,
        mistake: `**Mistake:** delegating a whole process to Claude, or adding a "human review" step that cannot realistically be carried out.

**Why it is tempting:** end-to-end automation promises the biggest time saving, and a review step on paper seems to cover the risk.

**How to recognize it:** irreversible actions (sending, paying, deleting, deciding about people) happen without a named person approving them; reviewers approve hundreds of items without reading; nobody can say who is accountable when something goes wrong.

**Fix:** assess each step for reversibility, stakes, need for judgment or empathy, and accountability; assign it as AI-executed, human-reviewed or human-retained; and make review steps realistic in volume and owned by a named role.`,
        keyPoints: [
          'Assess each step separately for reversibility, stakes, need for judgment or empathy, and accountability.',
          'Assign steps as AI-executed, human-reviewed or human-retained.',
          'Over-delegation shows up as unapproved irreversible actions, decisions about people from AI output alone, and rubber-stamp reviews.',
          'Under-delegation wastes value: routine, reversible, low-stakes steps can be AI-executed with spot checks.',
        ],
        check: {
          id: 'ccaof-4.2-c',
          stem: 'A school administrator redesigns how parent complaints are handled. Which step should be human-retained rather than AI-executed or human-reviewed?',
          options: [
            { id: 'a', text: 'Sorting incoming complaints into categories such as transport, catering or curriculum' },
            { id: 'b', text: 'Producing a weekly count of complaints by category for the leadership team' },
            { id: 'c', text: 'Speaking with a parent whose child was hurt during a supervised activity' },
            { id: 'd', text: 'Drafting acknowledgment emails that confirm a complaint has been received and logged' },
          ],
          correct: 'c',
          why: 'A conversation about a child\'s injury requires empathy, judgment and clear accountability, so a person must own it. Drafting acknowledgment emails is tempting to treat as equally sensitive, but it is low stakes and reversible and fits AI drafting with review; sorting and counting are routine AI-executed steps.',
        },
        related: { architectLessons: ['5.5'], courses: ['AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-4.3',
        explanation: `Many teams use Claude for the same task every week through improvised prompts: each person phrases the request differently, pastes in different background, and gets differently shaped results. **Repeatable-workflow design** turns that into a defined process that produces consistent output across runs and across users, and that someone other than its creator can run and maintain.

The building blocks in Claude apps:

- **Projects** hold the stable context: instructions describing the task, audience, format and rules, plus reference knowledge such as templates, style guides and examples of good output. Everyone working in the Project starts from the same base.
- **Skills** package a procedure or format so it is applied the same way every time, for example how to structure a weekly report, apply brand rules to a document, or produce a spreadsheet in a fixed layout. A Skill can be reused across Projects and shared within an organization where permitted.
- **Connectors** pull current inputs from the tools where they live (shared drives, email, calendars), replacing manual copy-and-paste, which is a common source of missing or stale inputs.
- **Code-executed steps** handle calculations, data cleaning and file generation exactly and identically each run.

**Consistency across runs and users** comes from moving decisions out of individual prompts and into the shared configuration: fixed instructions, a defined output structure, examples, and a short standard request each user sends (for example "Run the weekly report for the week ending [date]"). Test the workflow on a few past cases and compare results across two or three people before rolling it out.

**Handing off** to a colleague who will own the workflow requires more than sharing a Project. Write down its purpose, inputs and where they come from, the standard request, what the output should look like, the checks to perform before use, known limitations, and how to update instructions, knowledge files or Skills when something changes. Confirm the new owner has access to the same connectors and Skills. A workflow that only works for its creator, or whose rules live in one person's head, is not repeatable.`,
        example: `### Example: the monthly sales commentary

A regional sales manager writes a monthly commentary on performance. Today she exports a CRM report, pastes it into a chat with a long improvised prompt, and edits heavily.

**Redesign:**
- A **Project** "Monthly sales commentary" with instructions (audience: regional directors; structure: headline, three drivers, risks, actions; tone; length) and knowledge files: last year's approved commentaries as examples and the product glossary.
- A **code-executed step**: upload the CRM export; Claude computes month-on-month and year-on-year figures exactly.
- An approved **Skill** produces the final document in the company report format.
- A **connector** to the shared drive pulls the latest target sheet so targets are always current.
- A one-line **standard request**: "Prepare the commentary for [month] from the attached export."

**Handoff:** when she moves roles, she gives her successor a one-page runbook covering inputs, the standard request, checks (totals match the CRM dashboard), and how to update the glossary. Her successor runs it alone for a month before she leaves.`,
        mistake: `**Mistake:** "standardizing" a recurring task by sharing a long prompt in a document and asking everyone to paste it, or handing over a Project with no explanation.

**Why it is tempting:** it is quick, and the prompt worked for its author.

**How to recognize it:** outputs differ by person; people edit the prompt locally; inputs are pasted inconsistently; when the author is away, nobody knows how to fix the workflow or update its knowledge.

**Fix:** move stable context into Project instructions and knowledge, package fixed procedures as Skills, pull inputs through connectors, compute numbers with code, define a short standard request, test across users, and document the workflow so a new owner can run and maintain it.`,
        keyPoints: [
          'Move stable context and rules out of individual prompts into Project instructions and knowledge.',
          'Use Skills for fixed procedures and formats, connectors for current inputs, and code execution for exact calculations.',
          'Test consistency on past cases and across several users before rollout.',
          'A handoff needs documented purpose, inputs, standard request, checks, limitations and how to maintain each part.',
        ],
        check: {
          id: 'ccaof-4.3-c',
          stem: 'A team\'s weekly risk report, produced in Claude by five people, varies widely in structure and coverage. What change most improves consistency?',
          options: [
            { id: 'a', text: 'Ask each person to write longer and more detailed prompts in their own words each week' },
            { id: 'b', text: 'A shared Project with fixed instructions, examples and a report Skill' },
            { id: 'c', text: 'Have one person run all five reports from their own chats' },
            { id: 'd', text: 'Switch everyone to the most capable model available' },
          ],
          correct: 'b',
          why: 'Variation comes from each person supplying different instructions and context, so moving those into shared configuration produces consistent results across users. Longer individual prompts are tempting but keep the variation; one person running everything creates a bottleneck, and a stronger model does not standardize the request.',
        },
        related: { courses: ['Claude 101', 'AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-4.4',
        explanation: `As the person who knows Claude best on a team, you will often be asked "can AI do this?" by managers, clients or colleagues with little AI experience. **Capability communication** means giving them an accurate picture so they can make sound decisions: neither hype that sets the project up to disappoint or cause harm, nor dismissiveness that throws away real value.

A good explanation for a proposed use case covers three things:

- **What Claude can and cannot reliably do here.** Be specific to the use case. "Claude can draft first responses to routine policy questions from our handbook, and can summarize long case notes well. It cannot guarantee every answer is correct, does not know about policy changes unless the handbook is updated, and should not be the one to decide on exceptions."
- **The human oversight retained.** Say who reviews what, what is checked before anything is sent or decided, and who remains accountable. Stakeholders are often reassured, and appropriately so, by knowing exactly where a person stays in the loop.
- **Realistic expected outcomes.** Describe likely gains in terms they care about ("first drafts in minutes instead of an hour; reviewers still need about ten minutes per case"), the kinds of errors to expect, and what a pilot would measure. Avoid promising precise savings you have not tested.

Calibrate in both directions. **Overstating** sounds like "it will handle all customer queries", "it never makes mistakes with the right prompt", or "it understands our business". **Understating** sounds like "it just makes things up, so it's useless for real work" or "it can only do simple writing". Both lead to bad decisions.

Use plain language and concrete examples from the stakeholder's own work rather than technical terms. Showing a real before-and-after, including one imperfect output and how it was caught, builds more trust than a polished demo. Invite questions about risks, and say "we would need to test that" when you do not know. Honest communication is part of **Diligence**: being transparent about the role AI plays in the work.`,
        example: `### Example: a director asks about AI for grant applications

The director of a charity asks whether Claude can "write our grant applications" to save staff time.

**Overstated answer:** "Yes, it can write them all; we just review and submit."

**Understated answer:** "No, AI makes things up, funders will notice."

**Calibrated answer:** "Claude can draft strong first versions of sections such as the project description and the needs statement from our past applications and programme reports, and can adapt them to each funder's guidelines. It can't verify our outcome figures, and it doesn't know funder relationships or what was said in calls. A programme officer would check every number against our records and rewrite the parts that depend on relationship knowledge, and the director would still approve each submission. Realistically, we might cut drafting time substantially, but reviewing still takes time. I suggest trialling it on two applications and comparing time and quality."

**Walkthrough:** the calibrated answer is specific to the use case, names the oversight and the accountable person, and proposes a test rather than a promise.`,
        mistake: `**Mistake:** describing Claude's capability in sweeping terms, positive or negative, instead of for the specific use case.

**Why it is tempting:** enthusiasm helps win support for a project; caution feels safe; and generic statements are easier than thinking through the specific task.

**How to recognize it:** promises with words like "all", "never" or "fully automate"; dismissals based on a single bad example; no mention of who reviews what; savings figures with no pilot behind them.

**Fix:** for the specific use case, state what Claude does reliably, what it does not, what oversight remains and who is accountable, and what outcomes are realistic. Propose a small pilot when the answer is uncertain.`,
        keyPoints: [
          'Describe what Claude can and cannot reliably do for the specific use case, in plain language.',
          'Name the human oversight retained and who remains accountable.',
          'Give realistic, tested expectations and propose a pilot when unsure.',
          'Avoid both overstating ("fully automate") and understating ("useless for real work").',
        ],
        check: {
          id: 'ccaof-4.4-c',
          stem: 'A finance director with little AI experience asks whether Claude can prepare the monthly management accounts narrative. Which response best communicates capability?',
          options: [
            { id: 'a', text: 'Yes, it can fully automate the narrative, so the team will no longer need to be involved at all' },
            { id: 'b', text: 'No, AI is not reliable enough for anything that involves numbers' },
            { id: 'c', text: 'It can, but only if we choose the most capable model available' },
            { id: 'd', text: 'It can draft the narrative from our figures; an analyst checks it and you approve' },
          ],
          correct: 'd',
          why: 'This answer states what Claude does, the review retained and who is accountable, without overstating. The full-automation answer is tempting because it promises the biggest saving, but it removes oversight from a financial report; the blanket refusal understates a real capability.',
        },
        related: { courses: ['AI Capabilities and Limitations', 'AI Fluency: Framework & Foundations'] },
      },
    ],
    sources: ['guide-ccaof', 'claude-help-center', 'pe-chain'],
    notes: [
      { date: NOTE_DATE, text: 'Which connectors are available, whether custom Skills can be shared organization-wide, and whether Research can search connected workplace sources depend on plan and administrator settings and have changed over time. Confirm in the Help Center and with your administrator before designing a workflow around a specific feature.' },
    ],
  },
  // ---------------------------------------------------------------- Domain 5
  {
    id: 'ccaof-d5',
    exam: 'ccao-f',
    domain: 5,
    title: 'Configuration and Knowledge Management',
    intro: `This domain (15% of scored items) covers setting Claude up for recurring use and keeping it working well. You will learn to configure a Project by placing each requirement in the right layer (instructions, knowledge, Skill or memory), to manage the sources a workflow draws on through uploads and connectors, to write persistent instructions that keep outputs uniform, and to diagnose which layer is responsible when a configuration that used to work starts to drift.`,
    objectives: [
      {
        id: 'ccaof-5.1',
        explanation: `A **Project** is a dedicated workspace for one recurring use case. Configuring it well means deciding, for each requirement, which layer should carry it. The three main layers do different jobs:

- **Instructions** tell Claude how to behave in every conversation in the Project: its role, the audience, tone, rules, what to always or never do, and the default output structure. Instructions are for *behavior and standards* that apply every time. Keep them focused; a page of clear rules beats ten pages of everything.
- **Knowledge sources** give Claude the *facts and reference material* to draw on: policies, product sheets, templates, past examples of good output, glossaries. Knowledge is for content Claude should consult, not for rules about how to work. A rule hidden inside a 40-page reference document is easy to miss.
- **Skills** package a *procedure or format* that should be carried out the same way each time and may be reused beyond this Project: producing a document in house style, following a multi-step checklist, generating a spreadsheet in a set layout. Use a Skill when the requirement is "do it this specific way", especially if other Projects or colleagues need the same procedure.

**Scoped memory** adds continuity inside the Project: Claude can recall decisions and context from earlier conversations in that Project, kept separate from your other work where the feature is available. It is useful for ongoing context, but authoritative material belongs in knowledge, and standing rules belong in instructions, where you can see and edit them directly.

A quick test for each requirement: Is it a rule about how to respond? Instruction. Is it information to look up? Knowledge. Is it a reusable procedure or format? Skill. Is it accumulated context from past sessions? Memory.

**Keep unrelated work streams isolated.** One Project per use case, client or confidential workstream prevents instructions, knowledge and memory from one bleeding into another. A single catch-all Project for "all my work" makes instructions contradictory, fills knowledge with irrelevant files, and lets memory mix contexts, for example terminology from one client appearing in another's deliverable. Isolation also supports access control: a Project can be shared with exactly the people who need it.`,
        example: `### Example: a Project for employee-policy questions

An HR advisor sets up a Project to answer managers' questions about leave and working-time policies.

- **Instructions:** "Answer for line managers in plain language. Quote the relevant policy section. If the policy does not cover the question, say so and suggest contacting HR; never guess. Flag anything involving a disciplinary matter for HR review. Format: answer, policy reference, next step."
- **Knowledge:** the current leave policy, working-time policy, the managers' FAQ, and three examples of well-answered questions.
- **Skill:** the organization's approved "policy letter" Skill, used when a manager needs a formal letter to an employee, so letters follow the legal template.
- **Memory:** scoped to this Project, so it recalls recurring themes from managers' questions without mixing in her unrelated recruitment work, which lives in a separate Project.

**Walkthrough:** each requirement sits in the layer that fits it. The "never guess" rule is an instruction, not buried in the FAQ; the letter template is a Skill because other HR Projects use it too.`,
        mistake: `**Mistake:** putting everything into one layer (usually a huge instruction block or a pile of knowledge files) or running unrelated work streams in one Project.

**Why it is tempting:** one place feels simpler to manage, and adding everything feels thorough.

**How to recognize it:** rules in reference documents are ignored; instructions contradict each other; procedures are re-explained in every chat; outputs for one client mention another.

**Fix:** sort each requirement: behavior rules into instructions, reference material into knowledge, reusable procedures and formats into Skills, and rely on scoped memory only for accumulated context. Create a separate Project for each distinct use case or confidential workstream.`,
        keyPoints: [
          'Instructions carry rules and standards that apply to every response.',
          'Knowledge carries reference facts and examples to consult; Skills carry reusable procedures and formats.',
          'Scoped memory adds continuity within a Project but should not hold authoritative rules or reference material.',
          'Keep unrelated use cases and confidential workstreams in separate Projects.',
        ],
        check: {
          id: 'ccaof-5.1-c',
          stem: 'A marketing lead configures a Project for product launch emails. Requirement: "Every email must be under 150 words and never mention competitor names." Where should this live?',
          options: [
            { id: 'a', text: 'In a knowledge file listing past launch emails' },
            { id: 'b', text: 'In memory, by telling Claude once in an early conversation and trusting it to remember' },
            { id: 'c', text: 'In a new Skill shared with the whole organization' },
            { id: 'd', text: 'In the Project instructions' },
          ],
          correct: 'd',
          why: 'A rule that must apply to every response belongs in instructions, where it is always in force and visible to edit. Memory is tempting because it seems to work after one mention, but it is less controlled and harder to audit; a knowledge file holds reference material, and a Skill is for reusable procedures rather than a simple standing rule.',
        },
        related: { courses: ['Claude 101'] },
      },
      {
        id: 'ccaof-5.2',
        explanation: `A workflow is only as good as the information it draws on. **Connector and knowledge management** is deciding how each source reaches Claude, and keeping those sources current, relevant and free of noise.

There are two main routes:

- **Uploads**: files you add to a chat or to a Project's knowledge. They are a snapshot: Claude sees the file as it was when uploaded. Uploads suit stable reference material (an approved policy, a signed contract, a template), one-off analysis files, and situations where you want precise control over exactly what Claude sees.
- **Connectors**: links to workplace tools such as Google Drive, Gmail or a calendar, so Claude can search and read current content there, within the permissions of your account. Connectors suit information that changes often (shared documents that are edited weekly, recent email threads, upcoming meetings), large collections you cannot practically upload, and workflows where copying is a source of errors.

The trade-off is control versus currency. Uploads give a fixed, curated set but go stale when the original changes. Connectors stay current but can bring in more than you intended, including outdated drafts and irrelevant files, and reach depends on how your organization has configured access.

**Curating uploads** is ongoing work. Add only what the use case needs; remove superseded versions rather than adding the new file alongside the old; name files clearly with dates or versions; and prefer the authoritative version over copies, drafts and email attachments. Two versions of the same policy in a Project's knowledge invite Claude to quote the wrong one.

**Keeping connected knowledge clean** means pointing Claude at the right places: specific folders or documents rather than an entire drive, and clear naming and archiving practices in the source system so old drafts do not surface. When asking Claude to use connected content, say which folder, file or time range matters.

Set a review rhythm. For a Project in regular use, someone should own its knowledge: checking when key documents change, replacing outdated uploads, and pruning files that no longer apply. Stale or noisy knowledge is one of the most common reasons good configurations start producing wrong answers.`,
        example: `### Example: a sales-enablement Project

A sales-enablement manager maintains a Project that drafts answers to prospects' product questions.

- **Uploads:** the approved security overview and the signed data-processing terms, which change rarely and must be the exact approved wording. Each file name includes its version date.
- **Connector:** the Google Drive folder "Product release notes (current)", which product managers update every two weeks. Connecting this folder, rather than uploading release notes, keeps answers current about new features.
- **Not connected:** the whole sales drive, which contains years of old proposals with outdated pricing and features.
- **Curation:** when the security overview was revised, she replaced the old upload instead of adding the new one alongside it. Each quarter she reviews the knowledge list and removes anything superseded.

**Walkthrough:** stable, must-be-exact material is uploaded and versioned; fast-changing material is connected at the folder level; noisy sources are deliberately excluded.`,
        mistake: `**Mistake:** uploading everything that might be relevant once and never revisiting it, or connecting an entire drive or mailbox "so Claude has everything".

**Why it is tempting:** more information feels safer than less, and setup is a one-time effort.

**How to recognize it:** answers quote superseded documents or old drafts; two conflicting versions of the same file sit in knowledge; responses wander into unrelated material; nobody owns the Project's sources.

**Fix:** upload stable, authoritative material and replace rather than add when it changes; connect fast-changing sources at the narrowest useful scope; remove noise; and give the Project's knowledge an owner and a review rhythm.`,
        keyPoints: [
          'Uploads are curated snapshots: good for stable, authoritative material, but they go stale.',
          'Connectors keep information current from workplace tools; scope them narrowly to avoid noise.',
          'Replace superseded files instead of adding new versions alongside old ones.',
          'Give each Project\'s knowledge an owner and a regular review.',
        ],
        check: {
          id: 'ccaof-5.2-c',
          stem: 'A team\'s Project must answer questions from a project plan that is edited several times a week in a shared Google Drive folder. What is the best way to provide it?',
          options: [
            { id: 'a', text: 'Connect that specific Drive folder through the Google Drive connector' },
            { id: 'b', text: 'Upload a copy of the plan to the Project knowledge at the start of each month' },
            { id: 'c', text: 'Connect the team\'s entire Google Drive so nothing relevant is missed' },
            { id: 'd', text: 'Paste the plan into each conversation whenever someone remembers to' },
          ],
          correct: 'a',
          why: 'The plan changes several times a week, so a connector scoped to its folder keeps answers current without noise. A monthly upload is tempting because it is controlled, but it will be out of date within days; connecting the whole drive brings in outdated and irrelevant files.',
        },
        related: { courses: ['Claude 101'] },
      },
      {
        id: 'ccaof-5.3',
        explanation: `When the same kind of interaction happens again and again, such as answering customer emails, writing weekly updates or reviewing contracts against a checklist, outputs should be consistent no matter who asks or when. **Persistent instructions** make that possible by setting behavior once instead of repeating it in every prompt.

Persistent instructions exist at more than one level:

- **Project instructions** apply to every conversation in a Project. This is the main tool for a team use case.
- **Personal preferences** in your profile settings apply across your own conversations (for example your role and preferred level of detail).
- **Styles** let you set a consistent writing style for responses.
- Organization-level settings or approved Skills may add further standing behavior.

**Division of labor** is the core design decision. Persistent instructions should hold what is *the same every time*: role, audience, tone, format, mandatory inclusions and exclusions, how to handle missing information, escalation rules. The **per-request prompt** should hold what *changes each time*: the specific input, the date range, the particular customer, any one-off adjustment. If people keep adding the same sentence to their requests, that sentence belongs in the persistent instructions. If the persistent instructions contain details that only apply to one case, they belong in the request.

Good persistent instructions **anticipate the use cases and constraints** that will come up. Think through the range of requests the Project will receive and the edge cases: What if the input is incomplete? What if the request is outside scope? What if a customer is angry, or asks about something legally sensitive? What format for a short answer versus a long one? Writing these rules in advance is what keeps outputs uniform; instructions that cover only the typical case produce inconsistent handling of everything else.

Write instructions clearly and specifically ("Always end with a single next step for the customer") rather than vaguely ("be helpful"). Explain the reason behind important rules, which helps Claude apply them sensibly. Include a short example of the target output if format matters. Then test with varied requests, including awkward ones, and refine. Keep a record of changes so that when outputs shift, you can see whether an instruction edit is responsible.`,
        example: `### Example: a customer-reply Project for a utility company

A customer-service team lead writes Project instructions for drafting replies:

> You draft email replies for the billing team of a water utility. Audience: residential customers. Tone: courteous, plain English, no jargon. Structure: acknowledge the issue in one sentence, explain the answer, give one clear next step. Maximum 180 words.
> If the customer mentions financial hardship, include the hardship-support paragraph from the knowledge file and flag the draft for a supervisor.
> If the request concerns a disputed meter reading, do not promise a refund; explain the review process.
> If key details (account number, dates) are missing, draft a reply that asks for them instead of guessing.

Each agent's request then contains only what varies: "Reply to this email: [pasted email]. Account notes: [notes]."

**Walkthrough:** the stable behavior, including three anticipated edge cases, sits in persistent instructions; the per-request prompt carries only the case. Replies from ten agents now share structure, tone and handling of hardship and disputes.`,
        mistake: `**Mistake:** writing persistent instructions only for the typical case, or leaving standard requirements in individual prompts that each person phrases differently.

**Why it is tempting:** the typical case is what you picture when writing, and individual prompts feel flexible.

**How to recognize it:** routine requests are consistent but edge cases (missing information, complaints, out-of-scope questions) are handled differently each time; team members keep adding the same sentences to their requests; outputs vary by person.

**Fix:** move everything that should be the same every time into persistent instructions, anticipate edge cases and write rules for them, keep per-request prompts for what varies, and test with deliberately awkward requests.`,
        keyPoints: [
          'Persistent instructions hold what is the same every time; per-request prompts hold what varies.',
          'If people keep adding the same sentence to their requests, move it into the persistent instructions.',
          'Anticipate edge cases such as missing information, out-of-scope requests and sensitive topics.',
          'Write specific rules with reasons, include a short example where format matters, and test with awkward requests.',
        ],
        check: {
          id: 'ccaof-5.3-c',
          stem: 'In a team Project for meeting summaries, most members add "List action items with owners and due dates at the end" to every request. What should the Project owner do?',
          options: [
            { id: 'a', text: 'Leave it to each person to add the line when they need it' },
            { id: 'b', text: 'Save it as a memory in one member\'s personal account' },
            { id: 'c', text: 'Add the action-item rule to the Project instructions' },
            { id: 'd', text: 'Create a separate Project dedicated only to producing action-item lists for every meeting' },
          ],
          correct: 'c',
          why: 'A requirement that nearly every request repeats is stable behavior and belongs in the persistent Project instructions so it applies uniformly. Leaving it to individuals is tempting because it already mostly works, but anyone who forgets gets a different output; one person\'s memory does not apply to the team.',
        },
        related: { courses: ['Claude 101', 'AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-5.4',
        explanation: `A configuration that worked well for months can start producing worse output without anyone touching the prompt. Diagnosing **degradation** means attributing the change to the layer responsible, then fixing that layer rather than patching symptoms elsewhere.

The layers, and the signatures of each:

- **Instructions**: someone edited the Project instructions, or rules have accumulated until they conflict. Signature: a change in behavior that began when instructions were edited; outputs follow one rule while breaking another; new behavior that matches a recently added line.
- **Knowledge freshness**: reference documents are outdated, duplicated or polluted with irrelevant files. Signature: answers cite superseded facts, old prices, retired products or former staff; Claude quotes one version of a policy when a newer one exists; answers drift toward unrelated material that was added to knowledge.
- **Skill versions**: a Skill the workflow depends on was updated, replaced or removed. Signature: format or procedure changes abruptly while content stays sound, for example a report suddenly uses a different layout or skips a step, starting on the date the Skill changed.
- **Accumulated memory**: memory has collected details that no longer apply or belong to another context. Signature: references to old projects, preferences you have changed, or details from a different client or workstream.
- Outside the configuration, a **model change** can shift style or quality, and **inputs** themselves may have changed (a new export format, a connector pointing at a different folder).

Diagnose by asking **what changed and when**. Compare a good recent output with a poor one, identify exactly what differs (facts, format, tone, scope), and match it to the layer whose signature fits. Check change history: instruction edits, knowledge uploads and removals, Skill updates, memory entries. Unchanged layers cannot explain a change in output.

Then fix the responsible layer: revert or clarify the instruction, replace stale knowledge and remove duplicates, pin or roll back to a working Skill version or update the workflow to the new one, edit or delete the stray memories. Retest with the requests that failed. Finally, prevent recurrence with an owner, a change log and a periodic review. Rewriting all the instructions, or switching models, when the cause is elsewhere wastes effort and can introduce new problems.`,
        example: `### Example: a reporting Project that started going wrong

A finance business partner's "Monthly cost report" Project produced consistent reports for a year. This month she notices two problems:

1. The report has lost its variance-commentary section and uses a different table layout.
2. Headcount figures refer to a department that was merged six months ago.

**Diagnosis:**
- Instructions: unchanged since spring, so they cannot explain a change this month.
- Problem 1 is a format and procedure change with sound content, matching the **Skill** signature. The change log shows the shared reporting Skill was updated last week by another team.
- Problem 2 is a stale fact, matching **knowledge freshness**. The Project still holds an org-chart file from last year.

**Fix:** she asks the Skill owner about the update and switches the Project to the version that includes variance commentary; she replaces the org chart with the current one and deletes the old file; she reruns the report and confirms both issues are resolved. She then adds a quarterly knowledge review to her calendar.`,
        mistake: `**Mistake:** responding to degraded output by rewriting the instructions or switching to a bigger model without identifying which layer changed.

**Why it is tempting:** instructions are the most visible part of the configuration, and a stronger model feels like a general fix.

**How to recognize it:** the instructions have not changed, yet they are being rewritten; the symptom is a stale fact or a format change that instructions do not control; quality briefly seems different but the specific problem returns.

**Fix:** compare good and poor outputs, list what differs, match each symptom to the layer whose signature fits (instructions, knowledge, Skill, memory, model or inputs), check what changed and when, fix that layer, and retest.`,
        keyPoints: [
          'Attribute degradation to a layer: instructions, knowledge freshness, Skill version, accumulated memory, model or inputs.',
          'Ask what changed and when; an unchanged layer cannot explain a change in output.',
          'Stale facts point to knowledge, abrupt format or procedure changes to a Skill, cross-context details to memory.',
          'Fix the responsible layer, retest the failing cases, and keep a change log with an owner.',
        ],
        check: {
          id: 'ccaof-5.4-c',
          stem: 'A Project\'s proposals suddenly switched to a new section order and dropped the pricing table last Tuesday. Content quality is unchanged, and the instructions were last edited in January. What is the most likely cause to check first?',
          options: [
            { id: 'a', text: 'Outdated documents in the Project knowledge' },
            { id: 'b', text: 'An update to the proposal Skill around last Tuesday' },
            { id: 'c', text: 'Accumulated memory from earlier conversations in the Project that has gradually built up over the year' },
            { id: 'd', text: 'The Project instructions, since they control format' },
          ],
          correct: 'b',
          why: 'An abrupt format and procedure change on a specific date, with sound content and unchanged instructions, matches the signature of a changed Skill. Blaming the instructions is tempting because they often govern format, but they have not changed since January and so cannot explain a change last week.',
        },
        related: { courses: ['Claude 101'] },
      },
    ],
    sources: ['guide-ccaof', 'claude-help-center', 'guard-consistency', 'pe-system-prompts'],
    notes: [
      { date: NOTE_DATE, text: 'Project features (how knowledge files are searched when a Project holds many documents, Google Drive documents in Project knowledge, Project-scoped memory, sharing) and the names of personal settings such as preferences and Styles vary by plan and release. Check the current Help Center pages before relying on a specific behavior.' },
      { date: NOTE_DATE, text: 'Whether a Project can pin a particular Skill version, and how organization-provisioned Skills are updated, depends on how Skills are managed in your organization. Treat "Skill changed" as a diagnostic category, and confirm the mechanics with your administrator.' },
    ],
  },
  // ---------------------------------------------------------------- Domain 6
  {
    id: 'ccaof-d6',
    exam: 'ccao-f',
    domain: 6,
    title: 'Responsible Use, Data Protection, and Governance',
    intro: `This domain (17% of scored items) covers **Diligence**: taking responsibility for how AI is used. You will learn to classify a proposed use case as appropriate, appropriate with safeguards, or inappropriate; to protect sensitive and regulated information before it reaches Claude; and to analyze how people are actually using Claude against organizational policy, telling a gap in the policy apart from a gap in training and choosing the action that closes it.`,
    objectives: [
      {
        id: 'ccaof-6.1',
        explanation: `Before adopting Claude for a new purpose, evaluate whether the use is appropriate, and record why. A clear, documented rationale protects the organization, helps colleagues apply the same reasoning, and makes later reviews easier.

Consider four lenses:

- **Task suitability**: does the task play to Claude's strengths (drafting, summarizing, analyzing supplied material, structuring information) or depend on things it cannot reliably provide, such as guaranteed factual accuracy without verification, knowledge of private events it was not given, or professional judgment that must come from a qualified person?
- **Delegation limits**: how much of the work would Claude do, and what is the consequence of error? Use the Delegation criteria (reversibility, stakes, need for judgment or empathy, accountability). Decisions that significantly affect people, such as hiring, lending, medical or legal outcomes, call for a qualified human to make the decision.
- **Trust in third-party Skills and connectors**: Skills can contain instructions and code that shape what Claude does, and connectors give Claude access to your data and sometimes the ability to act in other systems. Use those provided or approved by your organization; for anything from a third party, consider who built it, what it can access or do, and whether your organization has reviewed it. An unvetted Skill or connector is a risk even when the task itself is fine.
- **The Anthropic Usage Policy**: certain uses are prohibited outright (for example, deceptive impersonation, harassment, or unlawful surveillance), and some higher-risk uses carry extra requirements, such as qualified human review of outputs and telling people when AI is involved. Organizational policy may add further restrictions.

Then classify:

- **Appropriate**: suitable task, manageable stakes, approved tools, within policy. Proceed with normal review.
- **Appropriate with safeguards**: acceptable if specific controls are in place, such as human review before outputs reach customers, de-identified data, an approved connector only, disclosure of AI involvement, or limits on scope. Name the safeguards explicitly.
- **Inappropriate**: prohibited by policy, or the risk cannot be reduced to an acceptable level, for example fully automated decisions about individuals with no human review, or a use that would deceive people.

The rationale should state which lenses drove the classification. "Appropriate with safeguards" is the most common outcome for meaningful business work, and its value depends on the safeguards actually being specified and followed.`,
        example: `### Example: three proposals reviewed by an AI champion

An operations team's AI champion reviews three proposals and documents each:

1. **Drafting internal meeting agendas from calendar invites** using the approved calendar connector. Low stakes, reversible, approved tool. → **Appropriate.**
2. **Drafting first responses to customer insurance-claim queries.** Suitable drafting task, but replies affect customers' financial outcomes and fall in a higher-risk area. → **Appropriate with safeguards:** a licensed claims handler reviews and sends every reply; Claude never states claim decisions; customers are told AI assists with drafting, per policy.
3. **Installing a free third-party Skill from an unknown website that "auto-approves low-value claims"** by reading claim files and updating the claims system. Unvetted third-party Skill, irreversible decisions affecting customers, no human review. → **Inappropriate**, with the rationale recorded; the champion suggests a reviewed alternative for triage only.

**Walkthrough:** each classification names the lenses that decided it, so others can apply the same reasoning.`,
        mistake: `**Mistake:** treating appropriateness as a yes or no question about the task alone, approving "appropriate with safeguards" without naming the safeguards, or assuming any Skill or connector that is available to install is safe to use.

**Why it is tempting:** a quick yes keeps projects moving, and "with safeguards" sounds responsible even when nothing specific follows.

**How to recognize it:** no written rationale; safeguards described as "be careful" or "review as needed"; third-party tools adopted without anyone checking who built them or what they can access; higher-risk uses without qualified human review.

**Fix:** evaluate task suitability, delegation limits, tool trust and the Usage Policy; classify explicitly; name concrete safeguards with owners; and record the rationale.`,
        keyPoints: [
          'Evaluate task suitability, delegation limits, trust in third-party Skills and connectors, and the Anthropic Usage Policy.',
          'Classify as appropriate, appropriate with safeguards, or inappropriate, and document the rationale.',
          '"With safeguards" is meaningful only when the safeguards are specific, owned and followed.',
          'Prefer approved Skills and connectors; vet any third-party tool for who built it and what it can access or do.',
        ],
        check: {
          id: 'ccaof-6.1-c',
          stem: 'A recruitment team proposes using Claude to summarize candidates\' CVs against the job criteria so hiring managers can review applications faster. Managers will still read the CVs and make every decision. How should the use case be classified?',
          options: [
            { id: 'a', text: 'Appropriate, with no further controls needed, because the summaries are only used internally' },
            { id: 'b', text: 'Appropriate with safeguards, such as checks for bias and managers deciding' },
            { id: 'c', text: 'Inappropriate, because AI must never be used in hiring' },
            { id: 'd', text: 'Appropriate only if Claude also ranks the candidates' },
          ],
          correct: 'b',
          why: 'Summarizing supplied CVs is a suitable task, but hiring affects people and carries bias risk, so it is acceptable with named safeguards and human decisions. Calling it simply appropriate is tempting because the use is internal, but internal use does not remove the risk of biased summaries influencing who is hired.',
        },
        related: { courses: ['AI Fluency: Framework & Foundations', 'AI Capabilities and Limitations'] },
      },
      {
        id: 'ccaof-6.2',
        explanation: `Data protection starts before anything is typed or uploaded. The guiding principle is to share only what the task needs, in the form your organization's policy allows.

**Classification** comes first. Know your organization's data categories, for example public, internal, confidential and restricted, and which kinds of information fall into each: personal data about customers or employees, health or financial records, client confidential material, trade secrets, legally privileged documents. Policy usually says which categories may be used with which tools and under what conditions. If you cannot tell how something is classified, ask before sharing it.

**Redaction and anonymization** reduce what is disclosed:

- **Redaction** removes specific sensitive items, such as names, account numbers, addresses or contract values, when the task does not need them.
- **Pseudonymization** replaces identifiers with consistent codes (Customer A, Employee 0147), keeping the analysis possible while the mapping stays with you, outside Claude.
- **Anonymization** goes further, removing or generalizing details (exact ages to bands, postcodes to regions) so individuals cannot be re-identified even by combining fields.

Watch for **indirect identifiers**: free-text comments, rare job titles, small teams, dates and locations can identify a person even after names are removed. These must be screened too.

**Upload judgment for code-executed analysis** matters because analysis tasks invite uploading whole files. Before uploading a spreadsheet or export, remove columns the analysis does not need, de-identify the rest as policy requires, and check that the file does not contain extra sheets or hidden columns. Transformation must happen *before* upload; asking Claude to anonymize data after it has been shared does not undo the disclosure.

**Memory and incognito controls** affect what persists afterward. Memory can carry details from one conversation into later ones, so sensitive work may call for memory to be turned off, kept within a dedicated Project, or reviewed and cleaned. Incognito chats are not saved to your chat history or used for memory, which is useful for sensitive one-off questions. But incognito controls what is retained, not what is disclosed: it does not make it acceptable to share data that policy says must not be shared.

Always act **consistently with organizational policy**, which may be stricter than what the product allows.`,
        example: `### Example: analyzing support-call transcripts

A customer-experience analyst at a bank wants to use code-executed analysis to find the most common reasons customers call about card problems. The export contains customer names, account numbers, phone numbers, call dates, agent IDs and full transcripts. Policy classifies customer data as confidential and allows AI analysis only on de-identified data.

**Steps before upload:**
1. Drop columns not needed for the question: names, phone numbers, account numbers.
2. Replace agent IDs with codes; keep the mapping in a separate internal file.
3. Generalize call dates to week numbers.
4. Screen transcripts for spoken identifiers (card numbers read aloud, addresses, dates of birth), using the bank's approved redaction process.
5. Spot-check a sample of rows to confirm nothing identifying remains.

**In Claude:** she uses a dedicated Project for this analysis with memory settings that keep it separate from her other work, and uploads only the de-identified file.

**Walkthrough:** protection was applied before disclosure, free text was treated as a source of identifiers, and memory was controlled to match the sensitivity.`,
        mistake: `**Mistake:** relying on product controls (incognito, a restricted Project, deleting the file afterward, asking Claude to anonymize) instead of preparing the data before it is shared.

**Why it is tempting:** these controls feel protective, and preparing data properly takes time.

**How to recognize it:** identifiable data is uploaded with the plan to clean it up later; free-text fields are assumed safe because names were removed from other columns; whole exports are uploaded when two columns were needed; nobody checked the data's classification.

**Fix:** classify the data, share only what the task needs, redact, pseudonymize or anonymize before upload (including free text), and set memory and incognito controls to match, all within organizational policy.`,
        keyPoints: [
          'Classify data first and follow policy on which categories may be used and how.',
          'Redact, pseudonymize or anonymize before upload; afterwards is too late.',
          'Screen free text, rare attributes, dates and locations for indirect identifiers.',
          'Memory and incognito control what is retained, not what is disclosed.',
        ],
        check: {
          id: 'ccaof-6.2-c',
          stem: 'A clinic manager wants Claude to analyze appointment no-show rates from a spreadsheet of patient names, dates of birth, diagnoses and appointment times. Policy allows AI analysis of patient data only after de-identification. What should she do?',
          options: [
            { id: 'a', text: 'Upload the spreadsheet in an incognito chat so nothing is retained' },
            { id: 'b', text: 'Upload it and then ask Claude to remove the names and dates of birth before doing the analysis' },
            { id: 'c', text: 'Upload it to a Project that only the clinic manager can access' },
            { id: 'd', text: 'Remove unneeded fields and de-identify the rest before uploading' },
          ],
          correct: 'd',
          why: 'Policy requires de-identification before AI analysis, and the no-show question needs neither names nor diagnoses, so the data must be minimized and de-identified before upload. Incognito is tempting because it limits retention, but it does not change what is disclosed; cleaning after upload has already shared the data.',
        },
        related: { courses: ['AI Fluency: Framework & Foundations'] },
      },
      {
        id: 'ccaof-6.3',
        explanation: `Organizations adopt AI policies, but what matters is how people actually use the tools. This objective asks you to look at **observed usage patterns**, compare them with policy, identify the gap, and choose the corrective action that will actually close it.

Three kinds of problems show up:

- **Compliance gaps**: usage that breaks a stated rule, such as confidential data in an unapproved tool, unapproved connectors or Skills, AI-generated content sent externally without required review.
- **Ethical risks**: **bias** (outputs that systematically disadvantage groups, for example in job descriptions, performance summaries or customer communications) and **transparency failures** (presenting AI-generated work as wholly human-authored where disclosure is expected, or not telling people that AI was involved in something that affects them).
- **Diligence lapses**: failures of responsible practice even where no explicit rule is broken, such as skipping verification of figures, not reviewing outputs before use, or not owning the result. The AI Fluency framework frames Diligence as responsibility in creating, being transparent about, and deploying AI-assisted work.

The key analytical distinction is between a **policy gap** and a **training gap**:

- A **policy gap** exists when the policy does not address the situation, is ambiguous, or conflicts with how work must be done. People may be acting reasonably given unclear rules. The fix is to **update or clarify the policy**: add the missing rule, define the term, provide an approved route.
- A **training gap** exists when the policy is clear and adequate but people do not know it, do not understand it, or lack the skill to follow it. The fix is **training, guidance, templates or reminders**, not a new rule.

Telling them apart requires evidence. If the policy clearly covers the behavior and those who were trained comply while others do not, it is a training gap. If people across the board are uncertain or interpret the rule differently, or the policy is silent, it is a policy gap. Sometimes both exist, and sometimes a process or tooling fix (an approved connector, a review step built into the workflow) is what makes compliance practical.

Corrective actions should match the cause, be proportionate, and be checked afterward. Adding new rules for a training gap creates bureaucracy without changing behavior; running training for a policy gap teaches people a rule that does not exist.`,
        example: `### Example: AI disclosure in client reports

A consultancy's AI policy says: "AI-assisted deliverables must be reviewed by the engagement lead before release." A quarterly review of usage finds:

1. Several client reports included sections drafted by Claude, reviewed by the engagement lead, with no mention of AI involvement. Some clients' contracts require disclosure of AI use. The policy says nothing about disclosure. → **Policy gap** (and a **transparency** risk). **Action:** update the policy to require disclosure where contracts or client expectations call for it, and add a disclosure line to the report template.
2. Two junior consultants sent Claude-drafted market sizing to clients without engagement-lead review. The policy is clear; both joined after the last training session, and other staff comply. → **Training gap** (and a **Diligence** lapse). **Action:** include the AI policy in onboarding and brief the two consultants; consider a review checkpoint in the delivery workflow.
3. A sampled set of AI-drafted job adverts used gendered language. → **Ethical risk (bias)**. **Action:** add bias review to the advert checklist and give recruiters guidance on prompting and checking for inclusive language.

**Walkthrough:** each finding is traced to its cause, and the corrective action targets that cause.`,
        mistake: `**Mistake:** responding to every observed problem with the same remedy, usually more training or a stricter rule, without asking whether the policy actually covers the situation.

**Why it is tempting:** training and new rules are visible, familiar responses, and they feel decisive.

**How to recognize it:** people who were trained still disagree about what the policy requires; or a new rule is added for something the policy already covers clearly; the same issue reappears after the remedy.

**Fix:** compare observed behavior with the written policy. If the policy is silent, ambiguous or impractical, fix the policy; if it is clear and people lack knowledge or skill, fix the training. Check for bias and transparency issues explicitly, and confirm afterwards that the gap has closed.`,
        keyPoints: [
          'Compare observed usage with the written policy to find compliance gaps, ethical risks and Diligence lapses.',
          'Policy gap: the policy is silent, ambiguous or impractical, so update or clarify it.',
          'Training gap: the policy is clear but not known or followed, so train, guide and remind.',
          'Bias and transparency failures are ethical risks to check for explicitly, even where no rule is broken.',
        ],
        check: {
          id: 'ccaof-6.3-c',
          stem: 'A company policy states clearly that client data may be used only in the approved Claude workspace. An audit finds that staff who joined this year sometimes paste client data into personal AI accounts, while longer-serving staff comply. What is the best corrective action?',
          options: [
            { id: 'a', text: 'Cover the AI policy in onboarding and brief this year\'s new joiners' },
            { id: 'b', text: 'Rewrite the policy with additional detailed rules about which AI tools staff may and may not use' },
            { id: 'c', text: 'Ban all use of AI tools until a new policy is drafted' },
            { id: 'd', text: 'Ask Claude to detect and refuse client data' },
          ],
          correct: 'a',
          why: 'The policy is clear and long-serving staff follow it; the gap is concentrated among new joiners, which points to a training gap fixed through onboarding. Rewriting the policy is tempting because it feels decisive, but the existing rule already covers the behavior; a blanket ban is disproportionate.',
        },
        related: { courses: ['AI Fluency: Framework & Foundations'] },
      },
    ],
    sources: ['guide-ccaof', 'claude-help-center', 'guard-hallucinations'],
    notes: [
      { date: NOTE_DATE, text: 'The Anthropic Usage Policy is revised periodically. Its prohibited uses and its extra requirements for higher-risk uses (such as qualified human review and disclosure of AI involvement in consumer-facing legal, financial, healthcare or employment contexts) should be read in the current published version; this guide does not reproduce it.' },
      { date: NOTE_DATE, text: 'Data retention, whether conversations are used for model training, incognito behavior and memory controls differ between consumer plans and Team or Enterprise plans and can be set by administrators. Organizational policy may be stricter than the product defaults. Check current settings and your policy rather than assuming.' },
    ],
  },
];
