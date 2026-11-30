// CCAR-P study guides: one per domain, covering every objective of the domain in registry order.
// Original teaching material written against the official CCAR-P Exam Guide v1.1 (effective December 7, 2026),
// sections 1–7. Sample questions in the guide are not reproduced or paraphrased here.
import type { StudyGuide } from '../../types';

const NOTE_DATE = '2026-11-30';

export const studyGuides: StudyGuide[] = [
  // ───────────────────────────── Domain 1 ─────────────────────────────
  {
    id: 'ccarp-d1',
    exam: 'ccar-p',
    domain: 1,
    title: 'Solution Design and Architecture',
    intro: `Domain 1 (18% of scored items) tests whether you can turn a business process into a Claude architecture and defend it. Every objective is a judgement under constraints: which steps Claude owns, which component breaks first, which pattern fits the governance and reuse needs, where an orchestrator decomposition will fail, which option earns the most measurable value under a ceiling, and which deployment surface and agent runtime the residency, compliance and ownership constraints leave standing.

The Professional exam assumes the CCAR-F scope (agent loops, subagents, hooks, task decomposition). Here you are the architect reviewing a proposal someone else drew, so practise reading diagrams and decision records and asking: *what is binding, what fails first, and what trade-off does this choice force?*`,
    sources: ['guide-ccarp', 'eng-building-agents', 'eng-multi-agent', 'sdk-overview', 'cloud-bedrock', 'cloud-vertex', 'cc-skills'],
    notes: [
      { date: NOTE_DATE, text: 'Feature availability on Amazon Bedrock, Google Vertex AI and Microsoft Foundry, and which agent runtimes (including Claude Managed Agents) each surface supports, change often. Treat any statement here about a specific feature on a specific surface as something to verify against current Anthropic and cloud-provider documentation.' },
    ],
    objectives: [
      {
        id: 'ccarp-1.1',
        explanation: `Delegation is decided step by step, not for the process as a whole. Break the business process into its components and score each on three axes the exam names explicitly.

**Reversibility.** Can the effect be undone completely and cheaply by the system itself? Drafting, classifying, summarising and proposing are fully reversible: nothing has happened yet. Sending an external message, moving money, deleting data or filing with a regulator are not.

**Stakes.** What does one error cost, multiplied by volume? A wrong tag on a support ticket costs seconds; a wrong denial of an insurance claim costs a customer, a complaint and possibly a regulatory finding. Low per-error stakes can still add up at high volume, which is an argument for measurement, not necessarily for a human on every item.

**Accountability.** Who must answer for the decision? Regulation, professional licensing, contracts or internal policy often require a named person to own certain decisions (credit decisions, clinical judgements, legal sign-off, terminations). Accountability cannot be delegated to a model even when the model is accurate.

These give three assignments. **Delegate to Claude** where the step is reversible, the stakes are bounded and the output can be checked automatically or by sampling. **Collaborate** where Claude does the heavy lifting (gathering, drafting, recommending with evidence) and a human makes the final call, or where a human sets parameters and Claude executes within them. **Retain** where accountability must sit with a person or the decision is mainly about values or relationships.

Two architect-level refinements. First, check the *verification cost*: if a reviewer must redo the work to check it, collaboration saves little, so redesign the output (citations, structured evidence, highlighted deltas) so review is fast. Second, enforce the boundary in the architecture, not the prompt: a retained decision should be impossible for the agent to execute because the tool does not exist in its configuration or requires a human-issued approval token. Self-reported confidence is not a basis for moving a step across the boundary.`,
        example: `**Scenario: commercial insurance claims intake (12,000 claims/month).**

\`\`\`text
Step                               Rev.  Stakes  Accountable   Assignment
1 Read FNOL email + attachments    yes   low     ops           Claude
2 Extract policy no., loss facts   yes   med     ops           Claude (schema + validation)
3 Check coverage against policy    yes   high    adjuster      Collaborate: Claude cites clauses,
                                                               adjuster confirms
4 Fraud indicators                 yes   high    SIU           Collaborate: Claude flags with evidence,
                                                               never auto-refers
5 Reserve amount                   no*   high    adjuster      Retain (licensed adjuster sets reserve)
6 Denial letter                    no    high    adjuster      Collaborate: Claude drafts, adjuster sends
7 Acknowledgement email            no    low     ops           Claude, from fixed template + facts only
* booked to the ledger and reported
\`\`\`

The architecture follows the table: the agent has no tool that books reserves or sends denial letters. Step 6 produces a draft in the adjuster's queue with the cited clauses beside each statement, so review takes two minutes instead of fifteen. Step 7 is irreversible but low-stakes and template-constrained, so it stays automated.`,
        mistake: `**Mistake:** assigning steps by how hard they look for AI ("Claude is good at reading policies, so let it decide coverage").

**Why it is tempting:** capability is the most visible variable in a demo, and accuracy figures look convincing.

**How to recognise it:** the justification for a step mentions accuracy or confidence but never says who is accountable or whether the action can be undone. A related smell is the opposite extreme: a human gate on every step, including reversible reads, which creates queues and rubber-stamping.

**Fix:** score each step on reversibility, stakes and accountability first; use capability only to decide *how much* Claude contributes inside the collaborative steps, and enforce retained steps by removing the tool, not by instruction.`,
        keyPoints: [
          'Decide delegation per step, using reversibility, stakes (per error and at volume) and accountability.',
          'Accountability fixed by law, licence or policy stays with a named human however accurate the model is.',
          'Collaboration only pays off when review is cheaper than doing the work: design outputs for fast verification.',
          'Enforce the delegation boundary architecturally (no tool, approval token), never by prompt or model confidence.',
        ],
        check: {
          id: 'ccarp-1.1-check',
          stem: 'A lender automates small-business loan processing. Which step should stay with a human even if Claude reaches 99% agreement with past decisions on it?',
          options: [
            { id: 'a', text: 'Extracting revenue figures from uploaded bank statements into the application record.' },
            { id: 'b', text: 'The final credit decision, which regulation requires a named officer to own.' },
            { id: 'c', text: 'Drafting a checklist of missing documents to send back to the applicant for completion.' },
            { id: 'd', text: 'Summarising the applicant’s business plan for the credit officer to read before review.' },
          ],
          correct: 'b',
          why: 'Accountability for the credit decision is assigned to a person by regulation, so accuracy does not move it across the boundary. The document checklist is the tempting distractor because it goes to the applicant, but it is low-stakes and correctable; extraction and summaries are reversible inputs to a human decision.',
        },
        related: { architectLessons: ['5.2', '5.5', '1.4'], devLessons: ['dev-evals'] },
      },
      {
        id: 'ccarp-1.2',
        explanation: `An end-to-end architecture has four stages: **input** (channels, ingestion, identity), **processing** (prompting, retrieval, tools, agents), **output** (delivery, downstream systems, humans) and **feedback** (logging, evaluation, corrections flowing back into prompts, data or models). Evaluating a proposal means checking each stated requirement against each stage, then finding the component that fails *first* when load or trust changes.

**Scalability.** Translate the load into demand per component. One user request may become three model calls, two retrieval queries and one tool call. Compare that with each component's ceiling: organisation rate limits on requests and input/output tokens per minute, vector-store query capacity, the throughput of a synchronous back-end API, and (often forgotten) the capacity of any human review queue. The component with the lowest capacity relative to its demand fails first, and it is frequently not the model.

**Maintainability.** Are prompts, tool definitions and model identifiers versioned and deployed like code? Is configuration separated from logic? Is there an evaluation suite that can be rerun when something changes? An architecture with prompts embedded in five services fails maintainability even if it scales.

**Access control.** Follow identity from the input to every data access. The classic failure is a retrieval index or tool that runs under a shared service account, so the model can surface documents the requesting user is not allowed to see. Under a *trust* condition (an untrusted user, a new external channel, a third-party document source), the first component to fail is usually the one where untrusted input meets a privileged capability without an authorisation check bound to the real user.

The feedback stage is where many proposals are silent. Without captured outcomes (accepted, edited, escalated) there is no way to detect drift or justify changes, which is a maintainability failure that surfaces months later. Exam items reward you for naming the specific component and the specific condition, not for listing generic risks.`,
        example: `**Proposal under review: internal policy assistant, expanding from 500 to 8,000 employees.**

\`\`\`text
[Teams bot] -> [API gateway, SSO] -> [Orchestrator svc]
                                       |-> retrieval: vector DB (service account, all HR + legal docs)
                                       |-> Claude: 2 calls/request (rewrite query, answer)
                                       |-> HR system API (sync, 20 req/s max)
                                    -> [answer to user] -> [thumbs up/down, not stored]
Peak today: 3 req/s.  Expected peak after rollout: 45 req/s.
\`\`\`

Walkthrough:

- *Load:* 45 req/s means 90 model calls/s, which fits the negotiated rate limits, but every request also calls the HR API, capped at 20 req/s. **The HR API fails first under load**; fix with caching of non-personal data and a queue with backpressure.
- *Trust:* the vector DB uses one service account over all HR and legal documents. Once 8,000 users (not just HR staff) can ask, **retrieval is where access control fails first**: filter by the caller's group claims at query time.
- *Feedback:* ratings are not stored, so no regression can be detected. Persist them with the trace ID.`,
        mistake: `**Mistake:** treating the model call as the bottleneck and the security boundary by default, and answering every scale question with "upgrade the rate limit" or "add a stronger system prompt".

**Why it is tempting:** the model is the new, unfamiliar component, so attention goes there.

**How to recognise it:** the analysis never computes demand per component, never traces the user's identity into retrieval or tools, and never mentions the human queue or the feedback store.

**Fix:** walk input → processing → output → feedback, convert load into per-component demand, follow identity to every data access, and name the single component whose ceiling or trust check is breached first.`,
        keyPoints: [
          'Convert stated load into demand per component; the first failure is the lowest capacity-to-demand ratio, often a back end or human queue.',
          'Under a trust change, the first failure is where untrusted input reaches a privileged capability without user-bound authorisation.',
          'Shared service accounts on retrieval indexes are the most common access-control failure.',
          'A missing feedback stage is a maintainability failure: drift cannot be detected or acted on.',
        ],
        check: {
          id: 'ccarp-1.2-check',
          stem: 'A support assistant will open to external customers. Retrieval runs under one service account over all tickets, including other customers’ tickets. What fails first under the new trust condition?',
          options: [
            { id: 'a', text: 'The model’s rate limit, because external traffic will be much larger than internal traffic.' },
            { id: 'b', text: 'The system prompt, because customers will try to persuade the model to break its rules.' },
            { id: 'c', text: 'Answer quality, because customers phrase questions differently from support agents.' },
            { id: 'd', text: 'Retrieval, since nothing scopes results to the asking customer.' },
          ],
          correct: 'd',
          why: 'The trust change makes an unscoped service-account index a direct data-leak path, whatever the prompt says. Prompt manipulation is the tempting answer, but a prompt is not an authorisation control; the fix is filtering retrieval by the authenticated customer.',
        },
        related: { architectLessons: ['1.6', '2.3'], devLessons: ['dev-security', 'dev-api-access'] },
      },
      {
        id: 'ccarp-1.3',
        explanation: `The four patterns differ in **where control passes from your code to the model** — the delegation boundary.

**Augmented LLM.** A single model call enhanced with retrieval, tools or memory. Your code decides when to call; the model decides only what to say or which tool to request inside that call. It is the building block of everything else and the right answer when one well-scoped call solves the task.

**Workflow.** Several model calls connected by code paths you define: prompt chaining, routing, parallel sections, evaluator-optimiser loops. The steps are predictable, so the workflow is easy to test, cost-bound and audit. Governance-heavy settings (fixed approval steps, required checks in a set order) favour workflows because the order of operations is guaranteed by code.

**Agentic.** The model decides its own sequence of tool calls in a loop until the goal is met. Use it when the steps cannot be predicted in advance (open-ended investigation, multi-file code changes, research across unknown sources). You gain flexibility and pay with variable cost and latency, compounding errors and the need for sandboxing, tool limits and stopping conditions.

**Skills-based.** Expertise is packaged as Skills: folders of instructions, scripts and resources that Claude loads on demand when their description matches the task. Skills address **reuse and governance of know-how**: one reviewed, versioned package can be used by many agents and teams, and only the short description sits in context until needed. Skills sit on top of an agentic or augmented runtime; they change how capabilities are packaged and governed rather than who controls the flow.

To choose, read the constraints. High risk with a regulated sequence → workflow, with the model inside well-defined steps. Unpredictable steps, tolerant of variable cost → agentic, with a narrow tool set. The same procedure needed across many teams with central review → Skills. Simple question answering over known data → augmented LLM. Always justify the boundary: say what the model is allowed to decide and what the code guarantees.`,
        example: `**ADR excerpt: vendor due-diligence assistant (bank procurement).**

\`\`\`text
Context:  14 business units run vendor checks. The risk office requires the same
          sanctions screen, financial check and data-protection questionnaire,
          in that order, with evidence retained. Business units want to add
          their own extra checks.
Decision: Workflow for the mandated sequence (code calls Claude for each step,
          stores evidence, blocks on failures). Extra checks are delivered as
          Skills from a reviewed internal catalogue, loaded by an agentic step
          that runs only after the mandated steps pass.
Boundary: Code owns order, gating and evidence storage. The model owns
          extraction, summarisation and choosing which optional Skill applies.
Rejected: Fully agentic (cannot guarantee mandated order to auditors);
          single augmented call (cannot hold the step evidence or
          the 14 unit-specific procedures).
\`\`\``,
        mistake: `**Mistake:** choosing the agentic pattern because it is the most capable, then trying to make it follow a mandated sequence with prompt instructions.

**Why it is tempting:** an agent demo handles every path and looks future-proof.

**How to recognise it:** the requirements contain a fixed order, an audit obligation or a hard cost ceiling, yet the design relies on "the system prompt tells the agent to always run the sanctions check first".

**Fix:** put guaranteed ordering and gating in code (workflow), let the model act autonomously only inside the steps where flexibility adds value, and package repeated expertise as Skills when reuse and central review are stated constraints.`,
        keyPoints: [
          'The pattern choice is a choice of delegation boundary: what the model decides versus what code guarantees.',
          'Workflows suit predictable, governed sequences; agents suit steps that cannot be predicted in advance.',
          'Skills package reusable, reviewable expertise loaded on demand; they address reuse and governance, not control flow.',
          'Start with the simplest pattern that meets the constraints and add autonomy only where it earns its cost and risk.',
        ],
        check: {
          id: 'ccarp-1.3-check',
          stem: 'Twenty teams need the same contract-review procedure, maintained centrally by legal, used inside different internal agents. Which pattern best fits the stated reuse and governance constraints?',
          options: [
            { id: 'a', text: 'A versioned Skill in a reviewed catalogue.' },
            { id: 'b', text: 'A fully agentic reviewer that each team prompts with its own copy of the procedure text.' },
            { id: 'c', text: 'A fixed workflow service that each team must call instead of using its own agent.' },
            { id: 'd', text: 'An augmented LLM call with the full procedure pasted into every team’s system prompt.' },
          ],
          correct: 'a',
          why: 'Skills give one reviewed, versioned package that many agents load on demand, which matches central maintenance plus reuse. The workflow service is the tempting distractor: it centralises control but forces teams off their own agents, which the scenario does not require; copied prompts lose central governance.',
        },
        related: { architectLessons: ['1.6', '1.4', '3.2'], devLessons: ['dev-claude-code-extensions'] },
      },
      {
        id: 'ccarp-1.4',
        explanation: `An orchestrator/subagent design splits a multi-step workload into delegated tasks. The exam asks you to find where it will break against **observability** and **error-recovery** requirements, and the failures cluster in three places.

**Task boundaries.** Subagents start with a fresh context: they know only what the orchestrator puts in their prompt. Boundaries fail when tasks overlap (two subagents research the same thing and contradict each other), leave gaps (no one owns a sub-question), or depend on each other's intermediate results while running in parallel. A good boundary is self-contained: explicit inputs, a defined output schema, a clear scope and a stopping condition.

**Control flow.** Who decides what happens when a subagent fails, times out or returns something unusable? Failures here include the orchestrator deciding completion by reading free text, retrying a whole multi-hour run because one branch failed, or subagents that write to shared state (files, tickets) so a retry duplicates effects. Recovery requirements usually demand that a single subagent can be re-run in isolation, which needs idempotent tasks and persisted intermediate results.

**Result synthesis.** The orchestrator must merge outputs. It fails when subagents return long prose that floods the orchestrator's context, drop provenance so conflicting claims cannot be traced, or return an empty result on failure so "nothing found" and "search crashed" look the same.

Observability requirements translate into concrete design features: a trace ID propagated to every subagent, a span per subagent and per tool call, a structured status per task (succeeded, failed with error type, partial with what is missing) and logged prompts and outputs. Error-recovery requirements translate into checkpointed task state, structured failure reports with what was attempted and any partial results, and a bounded retry policy owned by the orchestrator, not improvised by the model.

When evaluating a proposal, name the exact point: "the synthesis step cannot distinguish a failed subagent from an empty one" is the kind of answer the exam rewards.`,
        example: `**Proposed decomposition: quarterly competitor report.**

\`\`\`text
Orchestrator (Opus)
  ├─ news_agent     x5 in parallel, one per competitor -> returns markdown prose
  ├─ filings_agent  x5 in parallel -> writes findings to shared /notes/report.md
  └─ writer_agent   reads /notes/report.md, writes final report
Requirements: per-competitor progress visible to analysts; a failed competitor
              must be re-runnable without repeating the others.
\`\`\`

Findings:

1. *Synthesis:* news agents return free prose with no sources, so the writer cannot attribute or reconcile conflicts. Require a schema: claims with source URL, date and quote.
2. *Control flow / recovery:* filings agents append to one shared file; re-running one competitor duplicates or interleaves content. Give each task its own output object keyed by competitor and run ID.
3. *Observability:* no per-task status exists. Return a status of \`ok\`, \`partial\` or \`failed\` (with error type and attempted queries) and emit a span per subagent under the run's trace ID.`,
        mistake: `**Mistake:** assuming subagents share the orchestrator's knowledge and that the orchestrator will "notice" failures from what subagents write.

**Why it is tempting:** in a single conversation the model does remember everything, so it feels natural to delegate with a one-line instruction.

**How to recognise it:** subagent prompts reference "the client" or "the earlier findings" without including them; outputs are prose; there is no failure status; retries rerun the whole job.

**Fix:** pass complete, explicit inputs; return structured results with provenance and an explicit status; persist per-task outputs so one task can be retried; give the orchestrator a code-defined retry and escalation policy.`,
        keyPoints: [
          'Subagents see only what they are given: boundaries need explicit inputs, scope, output schema and stopping condition.',
          'Recovery requires per-task persisted results and idempotent tasks so one branch can be re-run alone.',
          'Synthesis needs structured outputs with provenance and an explicit status separating "empty" from "failed".',
          'Observability means a propagated trace ID, a span per subagent and tool call, and logged inputs and outputs.',
        ],
        check: {
          id: 'ccarp-1.4-check',
          stem: 'In a research system, a subagent whose search API timed out returned "No relevant sources found." The orchestrator reported that the topic had no coverage. Where did the decomposition fail?',
          options: [
            { id: 'a', text: 'Task boundaries, because the subagent should have been given a broader research topic.' },
            { id: 'b', text: 'Model choice, because a stronger subagent model would have tried other search tools.' },
            { id: 'c', text: 'Synthesis contract: failure was indistinguishable from an empty result.' },
            { id: 'd', text: 'Parallelism, because the orchestrator launched too many subagents at once.' },
          ],
          correct: 'c',
          why: 'The orchestrator could not tell an access failure from a valid empty result, so it synthesised a false conclusion. A stronger model is tempting but does not create a status field; the fix is a structured return with error type, attempted queries and partial results.',
        },
        related: { architectLessons: ['1.2', '1.3', '5.3', '5.6'], devLessons: ['dev-evals'] },
      },
      {
        id: 'ccarp-1.5',
        explanation: `Architecture choices are business choices. The exam gives you competing proposals, a set of **value pillars** and a **ceiling** (a cost budget or a performance SLA), and asks which option maximises measurable outcome without breaching the ceiling.

The pillars named in the guide are a useful checklist:

- **Efficiency:** the same work done with less time or cost (handle time, cost per case).
- **Productivity:** more output per person (cases per agent per day, reviews per engineer).
- **Transformation:** new capabilities or revenue that were not possible before.
- **Solution cost:** total cost of ownership: tokens, infrastructure, integration, evaluation, monitoring and the people who maintain it.
- **Performance SLAs:** latency, availability and throughput commitments.

Treat the ceiling as a constraint, not an objective. First discard every option that breaches it; an option that delivers great value at 140% of the budget is not a candidate. Then compare the survivors on *measured* value: value per unit × volume × realistic adoption, minus solution cost. Prefer options whose value can be measured against a baseline you already have, because unmeasurable value cannot be defended or improved.

Several traps recur. Transformation proposals sound largest but often have the least certain adoption and the longest path to measurable value. Cost-cutting proposals are attractive when cost is not the binding constraint, but saving tokens on a workload whose value comes from accuracy can destroy value. Latency improvements only matter if latency is in the SLA or demonstrably affects the business outcome (abandonment, conversion). And solution cost includes ongoing work: an option needing a custom fine-grained evaluation pipeline and a dedicated on-call rotation has costs that per-token pricing hides.

The strongest answer usually names the binding ceiling, removes options that breach it, quantifies the remaining options with the scenario's numbers and states which pillar the winning option moves and how it will be measured.`,
        example: `**Scenario: retail customer-service platform. Ceiling: added run cost of at most $40k/month; p95 chat latency must stay under 3 s.**

\`\`\`text
Proposal                         Pillar          Est. value/month        Run cost   p95
A Auto-resolve order-status      efficiency      18k chats x $2.10       $9k        1.8 s
  chats end to end                               = $37.8k saved
B Agent-assist drafts for        productivity    +22% cases/agent        $14k       n/a (async)
  human agents                                   ~ $31k capacity
C Proactive personalised         transformation  "new revenue",          $46k       2.6 s
  styling advice in chat                         no baseline
D Upgrade all chats to the       quality         CSAT +0.5 (est.)        $28k       3.4 s
  largest model tier
\`\`\`

C breaches the cost ceiling and D breaches the latency SLA, so both are out regardless of their appeal. A and B together cost $23k, fit the ceiling and are measurable against existing baselines (containment rate, cases per agent). Recommend A first (largest measured value per dollar), then B, and propose a small, budget-capped pilot of C with a defined revenue metric.`,
        mistake: `**Mistake:** recommending the option with the largest headline value or the newest capability without first applying the stated ceiling.

**Why it is tempting:** stakeholders are excited by transformation, and the numbers attached to it are big.

**How to recognise it:** the recommendation does not mention the budget or SLA at all, or its value estimate has no baseline ("could unlock new revenue").

**Fix:** filter by the ceiling first, quantify survivors with the scenario's numbers, include ongoing solution cost, and pick the option whose value is both largest and measurable; propose pilots for uncertain, high-upside ideas.`,
        keyPoints: [
          'Apply the cost or SLA ceiling as a hard filter before comparing value.',
          'Quantify value as per-unit value × volume × realistic adoption minus total solution cost.',
          'Prefer value that can be measured against an existing baseline; uncertain upside belongs in a capped pilot.',
          'Solution cost includes evaluation, monitoring and maintenance, not only tokens.',
        ],
        check: {
          id: 'ccarp-1.5-check',
          stem: 'An insurer has a hard $25k/month run-cost ceiling. Option P saves $60k/month at $31k cost; option Q saves $35k/month at $12k cost; option R saves $20k/month at $4k cost. Which should the architect recommend first?',
          options: [
            { id: 'a', text: 'Option P, since its net value of $29k a month is the largest of the three options.' },
            { id: 'b', text: 'Option Q, the best value that fits the ceiling.' },
            { id: 'c', text: 'Option R, because it has the highest ratio of savings to cost of any option.' },
            { id: 'd', text: 'Options Q and R together, because their combined cost is still inside the budget ceiling.' },
          ],
          correct: 'b',
          why: 'P breaches the ceiling, so it is not a candidate. Q delivers the most net value ($23k) within budget. Q and R together cost $16k, which does fit, but the question asks what to recommend first; R alone has a better ratio but much less absolute value, which is the tempting trap.',
        },
        related: { architectLessons: ['4.5'], devLessons: ['dev-cost', 'dev-model-selection'] },
      },
      {
        id: 'ccarp-1.6',
        explanation: `Two separate choices are bundled here: the **deployment surface** (where model inference is served and billed) and the **agent runtime** (what runs the agent loop and holds its state).

**Surfaces.** The *Anthropic API* is first-party: new models and features (beta tools, new API capabilities) usually arrive there first, and Anthropic processes the data under its terms. *Amazon Bedrock*, *Google Vertex AI* and *Microsoft Foundry* serve Claude inside a cloud provider's boundary: existing cloud contracts, IAM, networking, billing commitments, regional endpoints and data-residency attestations carry over. The trade-offs are that features can arrive later or not at all, model availability varies by region, and some Anthropic-hosted capabilities are not offered.

**Runtimes.** A *Messages API loop* that you write gives maximum control and works on every surface, but you own the loop, tool execution, context management, state and sandboxing. A *self-hosted Agent SDK or headless Claude Code* gives you a production agent harness (built-in tools, context management, hooks, permissions, subagents) while you host the process, its sandbox and its session storage; it can usually be pointed at the cloud surfaces. *Claude Managed Agents* moves the loop, session state and sandboxed execution onto Anthropic-hosted infrastructure: the least operational ownership, but execution and data custody sit with Anthropic, and you depend on the surfaces and features where it is offered.

Decide in order of hardness. Residency or custody obligations backed by contracts or attestations are usually binding: they eliminate options in which inputs or session state leave the required boundary. (Zero-data-retention governs how long data is kept, not where it is processed.) Next come model availability in the required region and compliance requirements on sandboxing and audit. Operational ownership preferences and feature recency are usually the trade-offs you accept, not the deciding constraint. A good justification says explicitly what the choice costs: latency from region placement, features you will not get yet, the hosting and session-state burden you take on, and who holds which data.`,
        example: `**ADR excerpt: engineering-analytics agent for a SaaS scale-up.**

\`\`\`text
Constraints: no residency obligation; customer data excluded (internal
  telemetry only); platform team of two; agents run 20-60 min jobs that
  execute Python against exported CSVs; wants newest tools quickly.
Decision:   Anthropic API + Claude Managed Agents.
Trade-offs accepted:
  - Session state and the code sandbox live on Anthropic infrastructure
    (acceptable: internal, non-customer data; reviewed by security).
  - Less control over the loop internals than a self-hosted harness.
Rejected:
  - Self-hosted Agent SDK on our Kubernetes cluster: meets every need but
    adds sandbox hardening and session storage we cannot staff.
  - Cloud marketplace surface: no binding reason to use it, and some
    tools we want may arrive later there.
Revisit if: customer data enters scope, or a residency requirement appears.
\`\`\`

Contrast: the same team at an EU bank with a binding in-region obligation would serve Claude from an in-region cloud endpoint and self-host the Agent SDK inside its own network, accepting feature lag and owning sessions and sandboxing.`,
        mistake: `**Mistake:** collapsing the two choices, or assuming one combination satisfies every preference ("cloud surface for residency *and* a fully hosted runtime *and* day-one features").

**Why it is tempting:** each preference is reasonable on its own, and vendor slides show each feature in isolation.

**How to recognise it:** the proposal claims no trade-off, or cites zero-data-retention as the answer to a residency obligation.

**Fix:** identify the binding constraint (usually residency or custody), eliminate options that violate it, then state the trade-offs the survivors impose on latency, features, hosting, session state, sandboxing and custody.`,
        keyPoints: [
          'Surface (where inference runs) and runtime (who runs the loop and holds state) are separate decisions.',
          'Residency and custody obligations are usually binding; zero-data-retention does not satisfy residency.',
          'Cloud surfaces keep data in the provider boundary but can lag on features and regional model availability.',
          'Self-hosted SDK or Claude Code: you own hosting, sandbox and sessions. Managed Agents: Anthropic hosts them.',
        ],
        check: {
          id: 'ccarp-1.6-check',
          stem: 'A hospital group must keep patient data and agent session state inside its own network. It wants a ready-made agent harness with hooks and permissions rather than writing its own loop. Which runtime fits?',
          options: [
            { id: 'a', text: 'The Agent SDK, self-hosted inside the hospital network.' },
            { id: 'b', text: 'Claude Managed Agents, so the hospital does not have to operate the agent loop or its sessions.' },
            { id: 'c', text: 'A hand-written Messages API loop, because only custom code can keep session state local.' },
            { id: 'd', text: 'Any runtime, provided a zero-data-retention agreement is in place with every vendor involved.' },
          ],
          correct: 'a',
          why: 'Self-hosting the Agent SDK keeps state and execution inside the network while providing the harness features. A hand-written loop also keeps state local but drops the requested harness; Managed Agents moves session state off-network; zero-data-retention limits retention, not location.',
        },
        related: { architectLessons: ['1.1', '1.7'], devLessons: ['dev-deployment-platforms', 'dev-api-access'] },
      },
    ],
  },
  // @@NEXT_DOMAIN@@
];
