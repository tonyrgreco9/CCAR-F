// Study guides for Claude Certified Developer – Professional (CCDV-P).
// Scope: official CCDV-P Exam Guide v1.0 (effective November 2026), sections 1–7, read 2026-11-30.
// All teaching text, examples, traces, and checks are original. Product details that move quickly are
// kept in dated notes (2026-11-30) rather than in answer keys.
import type { StudyGuide } from '../../types';

const NOTE_DATE = '2026-11-30';

export const studyGuides: StudyGuide[] = [
  // ───────────────────────────── Domain 1 ─────────────────────────────
  {
    id: 'ccdvp-d1',
    exam: 'ccdv-p',
    domain: 1,
    title: 'Advanced Agent Architecture and Orchestration',
    intro: `Domain 1 (17% of scored items) is about agents that are already in production and must keep working as they grow: several cooperating agents, runs that last hours or days, systems that may need to move between workflow and agentic designs, and context windows that fill up.

The Professional exam assumes you can already build an agent loop and a coordinator with subagents (Developer – Foundations scope). Items here ask you to **choose between designs using evidence**: trace data, cost per task, failure rates, and the risk of each action. Expect distractors that are good practice in a smaller or lower-risk system but wrong at scale. Read every stem for the deciding constraint: who must approve, what must survive a restart, which number actually moved, and what has to stay in the cache prefix.`,
    sources: ['guide-ccdvp', 'sdk-subagents', 'sdk-sessions', 'eng-multi-agent', 'eng-building-agents', 'eng-context', 'api-context-windows', 'api-prompt-caching'],
    notes: [
      { date: NOTE_DATE, text: 'Context editing, server-side compaction, the memory tool, and tool search with deferred tool loading are recent API features whose names, beta headers, and parameters have changed between releases. The exam tests the policy choices; confirm exact parameter names in current Claude documentation before you implement them.' },
      { date: NOTE_DATE, text: 'Claude Managed Agents is named in the exam guide as an assumed tool. Its hosted session and checkpoint behaviour is newer than most published material; verify retention, resume, and model-pinning behaviour in current documentation.' },
    ],
    objectives: [
      {
        id: 'ccdvp-1.1',
        explanation: `A production multi-agent system is a small distributed system whose workers happen to be language models. The orchestration pattern you pick decides where failures appear and how far they spread.

**Supervisor/worker hierarchies.** A coordinator plans, dispatches subtasks, and integrates results. It is the only agent that sees the whole goal, so it is also the single point where bad decomposition happens. Keep the coordinator's job small: decide, delegate, check, merge. If it also does heavy tool work, its context fills with raw output and its planning quality drops.

**Parallel dispatch.** Independent subtasks can run at once (several subagent calls in one coordinator turn). Parallelism cuts wall-clock time but multiplies token spend and rate-limit pressure, and it only helps when subtasks really are independent. Two workers editing the same record, or one needing the other's answer, should run in sequence.

**Context isolation.** Subagents do not inherit the coordinator's conversation. Isolation is a feature: each worker gets a clean, focused context. It is also the most common source of inter-agent failure: the worker never received the constraint, ID, or date range it needed. Treat every delegation as an API call with an explicit contract: goal, inputs, constraints, output schema, and what to return on failure.

**Inter-agent communication.** Workers should return structured results, including partial results and typed failures ("source unreachable" versus "no matching records"). Free-text summaries passed between agents lose numbers and provenance, and errors become invisible.

**Human-in-the-loop and approval flows.** Place approval at the action, not the plan. An approval step that sits before planning cannot see the concrete side effect. Gate irreversible or externally visible actions (payments, deletions, outbound messages) with a deterministic check in the harness that pauses the run, records state, and resumes after a decision. A prompt asking the model to "check with a human first" is not a gate.

At the Professional level, expect to read a trace and decide whether the failure came from decomposition, from a missing handoff field, from a worker's tool, or from the merge step.`,
        example: `A claims-triage system uses one coordinator and three workers (policy lookup, medical-code check, fraud signals). Weekly review shows 6% of claims approved with the wrong coverage tier.

\`\`\`text
trace 7f3a  coordinator  dispatch policy_worker  {"claim_id":"C-1182"}
trace 7f3a  policy_worker  tool search_policies  {"holder":"Ortiz"}  -> 3 matches
trace 7f3a  policy_worker  result  {"tier":"Gold"}          # picked first match
trace 7f3a  coordinator  merge  tier=Gold  -> approve
\`\`\`

Walkthrough:

1. The worker never received the policy number. The coordinator passed only the claim ID, so the worker searched by name and guessed.
2. The fix belongs in the **handoff contract**: the coordinator passes \`policy_number\` and \`service_date\`, and the worker returns \`{"status":"ambiguous","candidates":[...]}\` instead of choosing when there is more than one match.
3. The coordinator treats \`ambiguous\` as a typed outcome: it re-queries with more fields or routes the claim to a human queue.
4. Approval of payouts above a threshold is enforced by the harness, which pauses the run and writes a checkpoint, so a wrong tier can no longer reach payment unreviewed.`,
        mistake: `**Mistake:** fixing an inter-agent failure by adding more instructions to the worker's system prompt ("always pick the correct policy").

**Why it is tempting:** the worker produced the wrong answer, so the worker looks like the problem, and a prompt change is quick.

**How to recognise it:** the trace shows the worker was never given the field that would let it decide, or it had no way to return "ambiguous". No instruction can supply missing input.

**Fix:** repair the delegation contract (explicit inputs, a structured result with typed failure states) and enforce approvals for high-impact actions in the harness rather than in prompts.`,
        keyPoints: [
          'Treat every delegation as an explicit contract: goal, inputs, constraints, output schema, and failure states.',
          'Subagents start with clean context; missing handoff fields are the most common inter-agent failure.',
          'Parallelise only independent subtasks; parallel dispatch multiplies tokens and rate-limit pressure.',
          'Return typed failures and partial results, never silent empties or prose summaries of errors.',
          'Put human approval at the concrete action, enforced by the harness, not by prompt wording.',
        ],
        check: {
          id: 'ccdvp-1.1-k',
          stem: 'A research coordinator dispatches four subagents in parallel. Two of them repeatedly search the wrong date range, although the user stated the range in the first turn. What is the most likely cause?',
          options: [
            { id: 'a', text: 'Parallel dispatch causes subagents to overwrite each other\'s shared memory of the conversation.' },
            { id: 'b', text: 'The coordinator did not pass the date range in the subagent prompts.' },
            { id: 'c', text: 'The subagents need a larger model tier to remember the user\'s first message.' },
            { id: 'd', text: 'The coordinator should run the subagents one at a time.' },
          ],
          correct: 'b',
          why: 'Subagents do not inherit the coordinator\'s conversation, so anything they need, such as the date range, must be passed explicitly in the delegation. There is no shared conversation memory to overwrite, and a larger model or sequential dispatch cannot recover a fact the worker never received.',
        },
        related: { architectLessons: ['1.2', '1.3', '1.4', '5.3'], courses: ['Claude Certified Developer – Foundations: Production-Grade Prompting, Agents & Tool Use'] },
      },
      {
        id: 'ccdvp-1.2',
        explanation: `Long-running agents fail in ordinary ways: a container is rescheduled, a deploy restarts the worker, an upstream API times out for an hour, or the model version behind an alias changes mid-run. **Durable execution** means the run can stop at any point and continue without repeating side effects or losing what it learned.

**Session persistence** keeps the conversation (messages, tool calls, tool results) so a run can be resumed. Resuming a stored session restores context; forking a session lets you branch an experiment without changing the original. Persistence alone is not durability: if the agent crashed after sending an email but before recording the tool result, a naive resume sends the email again.

**Checkpointing** records progress at meaningful boundaries: after each completed step, with the step's outputs and any external IDs (order numbers, ticket IDs, commit SHAs). Good checkpoints are small, structured, and written *before* the agent moves on. Pair them with **idempotency keys** on side-effecting tools, so a retried call with the same key is a no-op at the target system.

**Resumability** is the resume procedure itself: load the last checkpoint, rebuild a compact context (task, case facts, completed steps, next step), and continue. Replaying the full transcript is often wrong: it may exceed the context window and it brings stale tool output back into the prompt.

**Memory architecture** separates three things: the working context (this turn), the session record (what happened), and durable memory (facts the agent should carry across sessions, such as a customer's preferences or a repository's conventions). Durable memory should be written deliberately, scoped (per user, per tenant, per project), and reviewable, because a wrong memory persists.

**Model version change.** A run that started on one model snapshot may resume on another. Pin model IDs for long runs, or make checkpoints model-independent (structured state, not reliance on one model's earlier reasoning). Thinking blocks and provider-specific state should not be assumed portable across versions or platforms.`,
        example: `A data-migration agent moves 40,000 customer records in batches of 500 and posts a summary to the ops channel at the end. It was restarted by a node drain after batch 37.

\`\`\`json
{
  "run_id": "mig-2026-11-03",
  "model": "pinned snapshot id",
  "completed_batches": 37,
  "last_cursor": "cust_018500",
  "idempotency_prefix": "mig-2026-11-03-b",
  "case_facts": {"source": "crm_v1", "target": "crm_v2", "dry_run": false},
  "next_step": "migrate batch 38"
}
\`\`\`

Resume procedure:

1. The harness reads the checkpoint, not the 900-message transcript.
2. It starts a fresh context containing the task, \`case_facts\`, and \`next_step\`.
3. Each batch write uses key \`mig-2026-11-03-b38\`; if batch 38 had partly committed before the crash, the target rejects duplicates.
4. The checkpoint is updated after each batch commits, before the agent continues.
5. The run uses the pinned model ID, so the resumed half behaves like the first half.`,
        mistake: `**Mistake:** treating "we store the session" as durability, and resuming by replaying the full transcript after a crash.

**Why it is tempting:** session resume works in testing, where nothing crashes between a side effect and its recorded result.

**How to recognise it:** duplicate emails, double charges, or repeated writes after restarts; resumed runs that exceed the context window or act on stale tool output.

**Fix:** checkpoint structured progress after each committed step, make side-effecting tools idempotent with stable keys, rebuild a compact context on resume, and pin the model version for the life of a long run.`,
        keyPoints: [
          'Session persistence restores conversation; durability also needs checkpoints and idempotent side effects.',
          'Write checkpoints after each committed step, with external IDs, before moving on.',
          'Resume from structured state plus a compact context, not a full transcript replay.',
          'Scope durable memory (user, tenant, project) and make it reviewable; bad memories persist.',
          'Pin model IDs for long runs, or keep checkpoints model-independent.',
        ],
        check: {
          id: 'ccdvp-1.2-k',
          stem: 'After a worker restart, an invoicing agent resumed from its stored session and sent eleven customers a second invoice. Which change best prevents a repeat?',
          options: [
            { id: 'a', text: 'Add a system prompt line telling the agent to check whether an invoice was already sent before sending.' },
            { id: 'b', text: 'Disable session resume and restart every interrupted run from the first step.' },
            { id: 'c', text: 'Increase worker memory and replica count so that restarts happen less often during billing runs.' },
            { id: 'd', text: 'Checkpoint each send and pass a stable idempotency key to the invoice tool.' },
          ],
          correct: 'd',
          why: 'The duplicate sends happened because the side effect was not recorded durably and was not idempotent. A checkpoint per send plus a stable idempotency key makes a retried send a no-op. A prompt instruction is probabilistic, restarting from scratch causes even more duplicates, and fewer restarts only reduces how often the bug fires.',
        },
        related: { architectLessons: ['1.7', '5.1'] },
      },
      {
        id: 'ccdvp-1.3',
        explanation: `Workflows (fixed code paths that call Claude at defined steps) and agents (the model chooses the next action in a loop) sit on a spectrum. In production the question is rarely "which is better" but "should this running system move, and in which direction, given what the data shows?"

**Evidence for moving toward a workflow.** Traces show the agent follows nearly the same path every time; most of its tool calls are predictable; cost and latency vary widely without quality gains; failures cluster in steps where the agent improvises. Converting the common path into a deterministic pipeline, and keeping a model call only where judgement is needed, usually cuts cost and variance and makes testing easier. The long tail of unusual cases can still route to an agent.

**Evidence for moving toward an agent.** Inputs are diverse enough that the workflow keeps growing new branches; a large share of traffic falls to a "manual" or "other" path; humans spend their time choosing which tool to run next. An agent with good tools can absorb that variety, at the cost of less predictable spend and harder evaluation.

**Read the right numbers.** Compare cost per *successful* task, not cost per request. Compare quality on the same eval set, segmented by input type. A change that improves the average while degrading a regulated segment is not an improvement.

**Harness and framework selection.** Choose the agent harness (Agent SDK, Claude Managed Agents, an internal framework, or a plain loop over the Messages API) on operational criteria: tracing hooks, session persistence, permission and hook controls, support on your deployment platform, and how much of the loop you need to own. A heavier framework is not more production-ready by default; abstraction that hides prompts and tool calls makes debugging harder.

**Reusable-pattern standards.** At team scale, standardise the parts that should not vary: tool-definition conventions, error schema, tracing attributes, approval-gate mechanism, eval harness. Leave prompt content and task decomposition to each team.`,
        example: `A support platform runs an agent that resolves billing tickets. Six weeks of data:

\`\`\`text
segment             share  success  cost/success  p95 latency  path entropy
plan change          58%    96%        $0.041        9 s          low
refund request       27%    91%        $0.087       21 s          low
disputed charge      11%    74%        $0.310       64 s          high
other                 4%    52%        $0.520       80 s          high
\`\`\`

Walkthrough:

1. Plan changes and refunds follow almost the same tool sequence every time (low path entropy) and succeed at high rates. They are good candidates for a workflow: deterministic lookups, one model call to draft the reply, and a deterministic eligibility check.
2. Disputed charges and "other" vary widely and still need judgement. They stay on the agent.
3. A router (a classifier step) sends each ticket to the workflow or the agent. The team re-runs the existing eval set per segment and keeps the agent as a fallback when the workflow cannot complete.
4. Expected result: the 85% of traffic on the workflow drops in cost and latency variance; the agent's budget is spent where it adds value.`,
        mistake: `**Mistake:** deciding the architecture on aggregate metrics alone, for example "the agent costs 3x the old workflow, so revert everything".

**Why it is tempting:** a single cost or success number is easy to present and easy to act on.

**How to recognise it:** the decision ignores segments, ignores cost per successful task, or ignores which inputs the old design could not handle.

**Fix:** segment cost, success, and latency by input type, compare cost per successful task on the same eval set, and move each segment to the pattern its data supports, with a router between them.`,
        keyPoints: [
          'Workflow versus agent is a per-segment decision supported by trace, cost, and quality data.',
          'Predictable tool paths with high success favour a workflow; diverse inputs with growing branches favour an agent.',
          'Compare cost per successful task on the same eval set, segmented by input type.',
          'Choose a harness for tracing, persistence, permission controls, and platform support, not feature count.',
          'Standardise cross-team plumbing (tool conventions, error schema, tracing, gates); leave task content to teams.',
        ],
        check: {
          id: 'ccdvp-1.3-k',
          stem: 'Traces show an agent takes the same five tool calls in the same order on 90% of requests, with high success, while its cost per request varies tenfold. What is the best next step?',
          options: [
            { id: 'a', text: 'Move the common path to a workflow and route the rest to the agent.' },
            { id: 'b', text: 'Switch the whole agent to a cheaper model tier to cut the variance in cost.' },
            { id: 'c', text: 'Add more tools so the agent has better options on the remaining 10% of requests it handles.' },
            { id: 'd', text: 'Lower the iteration cap so runaway runs stop sooner.' },
          ],
          correct: 'a',
          why: 'A fixed, high-success path is the signature of work that a deterministic workflow handles more cheaply and predictably, while the varied 10% can keep the agent. A cheaper model may lower quality without addressing variance, more tools does not affect the common path, and a tighter cap cuts off legitimate long runs.',
        },
        related: { architectLessons: ['1.6', '1.1'], devLessons: ['dev-accelerators', 'dev-model-selection'] },
      },
      {
        id: 'ccdvp-1.4',
        explanation: `Long-running agents hit two ceilings: the context window and the cost ceiling. Every turn re-sends the growing conversation, so input tokens per turn rise steadily, and quality falls as relevant facts are buried in old tool output. A **context policy** decides what stays, what is removed, and what moves elsewhere.

**Context editing** removes or clears stale material, typically old tool results that have already been used, while keeping the record that the call happened. It is cheap and precise, but it breaks the cache prefix from the point of the edit, so edit in batches at thresholds rather than every turn.

**Compaction** replaces older history with a summary. It frees the most space but loses detail: exact numbers, IDs, and dates are the first casualties. Keep a structured **case-facts block** (identifiers, amounts, decisions, constraints) outside the summarised region and carry it forward verbatim.

**Persistent memory** moves knowledge out of the window entirely, into files or a store the agent reads on demand. It suits facts needed across sessions or rarely needed within one. It adds a retrieval step, and a wrong memory persists.

**Cache-safe instruction changes.** Prompt caching works on an exact prefix (tools, then system, then messages). Editing the system prompt or tool list mid-conversation invalidates the cache for everything after it, raising cost and latency for every later turn. When instructions must change mid-run, append them as a new message (for example, a short system-style reminder in the user turn) rather than rewriting the cached prefix.

**Large tool catalogs.** Hundreds of tool definitions can consume tens of thousands of tokens per request and hurt tool selection. Options: tool search or deferred loading (load definitions only when relevant), routing to specialised subagents that each hold a small tool set, or grouping fine-grained tools into fewer, well-described ones. Keep the always-loaded set small and stable so it stays cached.

Choose by the constraint: window pressure with detail-sensitive tasks favours editing plus case facts; cost pressure favours stable prefixes and smaller catalogs; cross-session knowledge favours memory.`,
        example: `An account-reconciliation agent runs for about 120 turns. Turn-level telemetry:

\`\`\`text
turn  input_tok  cache_read  cache_write  note
  10     18,200      17,900          300
 40      71,500      70,800          700
 41      72,100           0       72,100   system prompt edited to add a new rule
 80     141,000     139,200        1,800   accuracy on amounts starts to drop
\`\`\`

Walkthrough:

1. Turn 41: editing the system prompt invalidated the whole cached prefix; that one turn paid full cache-write cost. The new rule should have been appended as a message.
2. Turns 60–80: most input is old ledger tool output already reconciled. Clearing tool results older than 20 turns (in one batch, when input passes 100k tokens) keeps the call record and drops the bulk.
3. Amounts drift because they live only in old tool output. A case-facts block (\`account_id\`, \`open_items\`, \`adjustments\`) is updated each turn and kept at the top of the latest message.
4. The agent's 140 tool definitions (about 30k tokens) are cut to 12 core tools; the rest load through tool search when needed.`,
        mistake: `**Mistake:** solving context growth by summarising the whole history every few turns, and changing the system prompt whenever behaviour needs adjusting.

**Why it is tempting:** summaries shrink the window dramatically, and the system prompt feels like the "right" place for instructions.

**How to recognise it:** exact figures and IDs go wrong after summaries; cache read tokens drop to zero right after a prompt edit; input cost per turn jumps.

**Fix:** clear stale tool results in batches, carry a verbatim case-facts block, append mid-run instructions as messages, and keep tools and system prompt stable so the prefix stays cached.`,
        keyPoints: [
          'Context editing removes stale tool output precisely; compaction frees more space but loses exact detail.',
          'Carry a verbatim case-facts block outside any summarised region.',
          'Changing tools or the system prompt mid-run invalidates the cache for everything after it.',
          'Append mid-conversation instruction changes as messages to keep the cached prefix intact.',
          'Keep large tool catalogs out of the window with tool search, deferred loading, or specialised subagents.',
        ],
        check: {
          id: 'ccdvp-1.4-k',
          stem: 'A support agent\'s cost per conversation doubled after the team began rewriting the system prompt each turn to include the customer\'s latest order status. What should they change?',
          options: [
            { id: 'a', text: 'Compact the conversation every five turns so that the rewritten system prompt is a smaller share of input.' },
            { id: 'b', text: 'Move the order status into a separate tool that the model must call before each reply.' },
            { id: 'c', text: 'Keep the system prompt fixed and add the status in the newest user message.' },
            { id: 'd', text: 'Use a smaller model so each rewritten turn costs less.' },
          ],
          correct: 'c',
          why: 'Rewriting the system prompt every turn invalidates the cached prefix, so each turn pays full input cost. Keeping the prefix stable and putting changing data in the newest message restores cache reads. Compaction loses detail without fixing the invalidation, a forced tool call adds a round trip, and a smaller model trades quality for a problem caching solves.',
        },
        related: { architectLessons: ['5.1', '5.4', '2.3'], devLessons: ['dev-tokens-context', 'dev-cost'] },
      },
    ],
  },
  // ───────────────────────────── Domain 2 ─────────────────────────────
  {
    id: 'ccdvp-d2',
    exam: 'ccdv-p',
    domain: 2,
    title: 'Production Integration, Reliability, and Knowledge Grounding',
    intro: `Domain 2 is the heaviest on the exam (20% of scored items). It covers the integration layer between your application and Claude: how it behaves when calls fail, how it holds up under volume and many tenants, how MCP servers, prompts, and model versions change safely, and how retrieval keeps answers grounded.

The recurring theme is **classification before action**. A rate limit, an overloaded service, a safety refusal, a length stop, and a context-window stop look alike to a generic error handler but need different responses. The same applies to throughput (is the limit requests, tokens, or batch economics?), to change (is the risk in the schema, the model, or the prompt?), and to retrieval (did the failure happen in chunking, retrieval, reranking, or generation?). Items reward answers that identify the class first and then apply the matching control.`,
    sources: ['guide-ccdvp', 'api-stop-reasons', 'api-batch', 'api-prompt-caching', 'mcp-spec-transports', 'mcp-spec-authorization', 'cloud-bedrock', 'cloud-vertex', 'guard-hallucinations'],
    notes: [
      { date: NOTE_DATE, text: 'Stop reasons and error types evolve. Besides `end_turn`, `tool_use`, `max_tokens`, `stop_sequence`, `pause_turn`, and `refusal`, recent API versions document a distinct stop reason for hitting the model context window. Rate-limit dimensions (requests, input tokens, output tokens per minute), how cached input tokens count toward them, and the overloaded status code should all be checked against current documentation for your platform.' },
      { date: NOTE_DATE, text: 'Feature availability differs between the first-party Claude API and cloud platforms (Amazon Bedrock, Google Cloud Vertex AI, Microsoft Foundry), and new features often reach platforms at different times. Check the per-platform feature matrix before designing a cross-platform fallback.' },
      { date: NOTE_DATE, text: 'Remote MCP authorization is based on OAuth 2.1 in the current specification revision; transport and authorization details have changed between spec revisions. Pin the revision you build against.' },
    ],
    objectives: [
      {
        id: 'ccdvp-2.1',
        explanation: `Resilience for a Claude integration starts with **classifying the outcome** of each call, because each class has a different correct response.

- **Rate limited (429).** Your organisation exceeded a quota. Retry with exponential backoff and jitter, honouring any retry-after header. Retrying immediately or from many workers at once makes it worse.
- **Overloaded or server errors (5xx).** Transient capacity problems on the provider side. Retry with backoff a bounded number of times; if errors persist, this is where a circuit breaker and fallback belong.
- **Length stop (\`max_tokens\`).** The response was cut off. Retrying the same request reproduces the truncation. Raise the output budget, ask for a shorter format, or continue the response.
- **Context-window stop.** The input plus output does not fit. Retrying is useless; reduce or restructure the context.
- **Refusal.** The model declined. Retrying on another model or region is usually inappropriate and can look like evasion of safety behaviour. Route to a safety-handling path: a safe user message, human review, or a different, legitimate product flow.
- **Client errors (400-class validation).** Bugs in your request. Do not retry; alert.

**Circuit breakers** stop sending traffic to a dependency that is failing, so you fail fast instead of queueing timeouts, then probe periodically to close the circuit. Scope breakers narrowly (per model and region) so one bad route does not trip everything.

**Graceful degradation** defines what the product does when Claude is unavailable: a cached or templated answer, a smaller feature set, a queue with a promised follow-up, or a hand-off to humans. Decide this in advance per feature.

**Fallbacks** can go to another model, another region, or another platform (first-party API versus a cloud provider). Each has a parity cost: the fallback may lack a feature you use (a beta tool, a caching mode, a structured-output option), have a different context limit, or behave differently on your prompts. A fallback you have never evaluated is an untested release. Keep fallback routes in the eval suite and send them a trickle of real traffic so you know they work.

**Retry budgets** cap retries as a fraction of traffic, so a provider incident does not become a self-inflicted cost spike.`,
        example: `A document-summary service runs on the first-party API with a fallback to the same model family on a cloud platform. Router configuration:

\`\`\`yaml
classify:
  rate_limited:      {retry: backoff_jitter, max_attempts: 4, honor_retry_after: true}
  overloaded_5xx:    {retry: backoff_jitter, max_attempts: 2, then: circuit}
  max_tokens:        {retry: false, action: continue_or_raise_budget}
  context_exceeded:  {retry: false, action: trim_and_resubmit_once}
  refusal:           {retry: false, action: safety_path}
  invalid_request:   {retry: false, action: alert}
circuit:
  scope: [model, region, platform]
  open_when: error_rate > 25% over 60s
  half_open_probe: 5% for 30s
fallback:
  route: cloud_platform_same_family
  requires_features: [prompt_caching, citations]   # verified per platform
retry_budget: 10% of requests per minute
\`\`\`

During an incident, primary error rate hits 40%, the circuit opens, and traffic moves to the fallback route. The fallback lacks one beta feature the primary uses, so those requests degrade to a plain summary without inline citations, a behaviour the team defined and tested beforehand.`,
        mistake: `**Mistake:** one generic retry path ("on any failure, retry up to N times, then try the other model").

**Why it is tempting:** it is simple, it does help with rate limits, and it makes dashboards look greener.

**How to recognise it:** retries on \`max_tokens\` produce the same truncated output; refused requests get re-asked elsewhere; cost rises during incidents; fallback responses lack features no one checked.

**Fix:** classify each outcome and map it to its own action, add per-route circuit breakers and a retry budget, and evaluate every fallback route for feature parity before it carries traffic.`,
        keyPoints: [
          'Classify every outcome first: rate limit, overload, length stop, context stop, refusal, or client error.',
          'Back off with jitter only for transient classes; never blindly retry length stops, context stops, or refusals.',
          'Scope circuit breakers per model, region, and platform, and cap retries with a budget.',
          'Define graceful degradation per feature before an incident.',
          'Every fallback route needs a feature-parity check and evaluation, or it is an untested release.',
        ],
        check: {
          id: 'ccdvp-2.1-k',
          stem: 'A team adds a cloud-platform fallback for its first-party Claude API traffic. Their prompts rely on a beta tool. What must they confirm before the fallback carries production traffic?',
          options: [
            { id: 'a', text: 'That the fallback region is geographically closer to most users, so latency during failover improves.' },
            { id: 'b', text: 'That the fallback uses a different model family, so one model bug cannot affect both routes.' },
            { id: 'c', text: 'That the platform supports the beta tool, and the route passes their evals.' },
            { id: 'd', text: 'That the fallback has a higher rate limit.' },
          ],
          correct: 'c',
          why: 'Platforms do not always offer the same features at the same time, so a fallback that lacks the beta tool will fail or behave differently exactly when it is needed. Feature parity plus an eval run is the gate. Proximity and a higher rate limit are useful but secondary, and switching model family adds behaviour differences rather than removing risk.',
        },
        related: { architectLessons: ['5.3'], devLessons: ['dev-api-access', 'dev-deployment-platforms'] },
      },
      {
        id: 'ccdvp-2.2',
        explanation: `High-volume Claude workloads are limited by one of three things, and the fix depends on which one binds.

**Request rate.** Many small calls hit the requests-per-minute limit before token limits. Fixes: combine work into fewer calls (several items per request where quality allows), smooth bursts with a queue, and request a higher tier.

**Token throughput.** Large prompts or long outputs hit input- or output-tokens-per-minute limits while request counts look modest. Fixes: shrink prompts (trim retrieved context, shorter instructions), cache stable prefixes (cached reads are cheaper and, on some models, count differently against limits), cap output length, and spread load across time.

**Batch economics.** If results are not needed in real time, the Message Batches API processes requests asynchronously at roughly half the price, with results within 24 hours. It is the right tool for backfills, nightly scoring, and evaluation runs; it is wrong for interactive or blocking work. Each request is independent (no multi-turn tool loop inside one batch request) and carries a \`custom_id\` so you can match results and resubmit only failures.

**Queueing and backpressure.** A queue in front of Claude turns bursts into steady load. Backpressure means the queue pushes back when it is full: callers get a fast "busy, try later" or a lower-priority lane, instead of the queue growing until everything times out. Give interactive traffic its own lane and priority over background jobs.

**Multi-tenant quota and isolation.** One shared API key means one noisy tenant can exhaust the limit for everyone. Enforce per-tenant token budgets and concurrency in your gateway, use separate workspaces or keys where the platform supports them, and attribute usage per tenant so budgets are measurable.

**Capacity planning.** Model peak load in requests and tokens per minute (input and output separately), apply expected cache hit rate, add headroom for retries, and compare with your limits. Re-run the model when prompts, models, or traffic mix change, because a longer system prompt or a model with longer outputs moves the binding constraint.`,
        example: `A claims processor receives about 9,000 documents per hour at the 9 a.m. peak. Telemetry during throttling:

\`\`\`text
limit dimension        limit/min   observed peak/min   utilisation
requests                   4,000              310            8%
input tokens           2,000,000        2,140,000          107%
output tokens            400,000          120,000           30%
cache_read share of input: 4%
\`\`\`

Walkthrough:

1. Requests are at 8%: request rate is not the constraint. Input tokens are over 100%: token throughput binds.
2. Each request re-sends a 9,000-token policy manual with almost no cache reads. Restructuring the prompt so the manual is a stable cached prefix raises cache reads and reduces effective input pressure and cost.
3. Only 30% of documents need an answer within the hour; the rest feed a weekly report. Those move to the Batches API, cutting peak load and price.
4. The gateway gives interactive adjuster requests a priority lane and caps any single tenant at 25% of input-token budget, so one large customer's backlog cannot starve the others.`,
        mistake: `**Mistake:** responding to 429 errors by asking for a higher request limit, or adding more workers.

**Why it is tempting:** 429 looks like "too many requests", and more workers look like more capacity.

**How to recognise it:** request utilisation is low while input or output token utilisation is at or above 100%; more workers produce more 429s, not more throughput.

**Fix:** find the binding dimension in telemetry. For token limits, cache stable prefixes, trim context, and move non-urgent work to batches; add a queue with backpressure and per-tenant budgets so one workload cannot starve another.`,
        keyPoints: [
          'Identify the binding constraint: requests, input tokens, output tokens, or the economics of real-time versus batch.',
          'Cache stable prefixes and trim context when token throughput binds.',
          'Use the Batches API for non-urgent volume; never for interactive or blocking work.',
          'Queues need backpressure and priority lanes, or bursts become timeouts.',
          'Enforce per-tenant budgets and attribution so one tenant cannot exhaust shared limits.',
        ],
        check: {
          id: 'ccdvp-2.2-k',
          stem: 'A nightly job scores 300,000 support transcripts for a dashboard viewed the next afternoon. It keeps hitting token-rate limits that also slow the live chat product. What is the best change?',
          options: [
            { id: 'a', text: 'Move the nightly scoring to the Message Batches API.' },
            { id: 'b', text: 'Run the job with more concurrent workers so it finishes before the morning chat peak begins.' },
            { id: 'c', text: 'Switch the live chat product to a separate cloud platform to escape shared limits.' },
            { id: 'd', text: 'Ask for a higher requests-per-minute limit.' },
          ],
          correct: 'a',
          why: 'The work tolerates hours of delay, so batch processing is cheaper and keeps the job off the real-time path that live chat depends on. More workers increases token pressure on the shared limit, moving the live product to another platform is a large change for a scheduling problem, and the binding limit is tokens, not requests.',
        },
        related: { architectLessons: ['4.5'], devLessons: ['dev-api-access', 'dev-cost'] },
      },
      {
        id: 'ccdvp-2.3',
        explanation: `Three kinds of change reach a production Claude system: MCP servers and their tools, model versions, and prompts. Each needs versioning, testing against behaviour change, and a rollout you can reverse.

**Remote MCP deployment and authentication.** A shared MCP server runs as a service (streamable HTTP rather than a local stdio process). It needs real authentication (OAuth-based authorization in the current spec, or a gateway that enforces identity), per-user or per-agent authorization on each tool, rate limiting, and logging. Do not ship a remote server that trusts any caller with the URL.

**Tool and schema versioning.** Tool names, descriptions, and input schemas are an API that a model consumes. Renaming a parameter, tightening an enum, or rewording a description can change model behaviour as much as a code change. Prefer additive changes; version breaking ones (a new tool name or version field), run old and new side by side, and retire the old one after clients migrate.

**Model version migration.** Pin model snapshots in production. A new model can change output length, formatting, tool-call frequency, refusal behaviour, and how literally it follows instructions. Migrate by running the full eval suite and a replay of real traffic on the new model, comparing behaviour diffs (not only scores), and adjusting prompts where needed.

**Platform configuration parity.** If you serve through more than one platform, model IDs, feature flags, and limits differ by platform. Keep one source of truth for configuration and test each route.

**Gateway and routing architecture.** A gateway in front of Claude centralises keys, routing (by model, platform, tenant), quotas, logging, and the switch used for rollout and rollback.

**Prompt versioning and progressive rollout.** Store prompts as versioned artifacts with IDs recorded on every trace. Roll out like code: offline evals, then shadow or a small canary percentage, compare online metrics, expand in steps, and keep a one-step rollback (switch the version pointer, not a redeploy).`,
        example: `Change record for a model and prompt migration on an underwriting assistant:

\`\`\`text
change_id: CR-2291
from: model snapshot A + prompt uw-v14
to:   model snapshot B + prompt uw-v15 (shorter format rules for snapshot B)
offline: 1,200-case eval  pass 94.1% -> 95.0%; refusal rate 0.4% -> 1.9%  <- investigate
replay: 5,000 production requests; mean output tokens +38%; tool calls/run 2.1 -> 2.9
rollout: 1% canary 24h -> 10% 48h -> 50% -> 100%
abort if: refusal > 1.0%, p95 latency > 14s, judge-scored accuracy drop > 1 pt
rollback: gateway route flag uw.model=A, uw.prompt=v14 (takes effect < 1 min)
\`\`\`

Walkthrough: the aggregate score improved, but behaviour diffs show a refusal-rate jump and longer outputs. The team finds the refusals cluster on one medical-history wording, adjusts the prompt in uw-v15, re-runs evals, and only then starts the canary. The rollback is a routing flag, so reverting does not need a deploy.`,
        mistake: `**Mistake:** migrating to a new model by swapping the model ID once the headline eval score is equal or better.

**Why it is tempting:** the eval passed, and new models are usually better overall.

**How to recognise it:** no behaviour-diff review (length, format, tool-call rate, refusals), no canary, and rollback requires a redeploy.

**Fix:** pin snapshots, compare behaviour diffs on eval and replayed traffic, version prompt and model together, roll out progressively with abort criteria, and keep rollback as a gateway switch.`,
        keyPoints: [
          'Remote MCP servers need authentication, per-tool authorization, rate limits, and logs.',
          'Tool names, descriptions, and schemas are a model-facing API; version breaking changes and run old and new side by side.',
          'Pin model snapshots; migrate with evals plus behaviour diffs on replayed traffic.',
          'Record prompt and model versions on every trace; roll out by canary with abort criteria.',
          'Keep rollback a fast routing switch, not a redeploy.',
        ],
        check: {
          id: 'ccdvp-2.3-k',
          stem: 'A team wants to rename a parameter on a widely used MCP tool from `cust` to `customer_id`. Several agents in other teams call this tool. What is the safest approach?',
          options: [
            { id: 'a', text: 'Rename it in place and update the description so models pick up the new name.' },
            { id: 'b', text: 'Keep the old name forever and document the meaning of the new one.' },
            { id: 'c', text: 'Rename it, then ask each consuming team to update their prompts before the next deploy window.' },
            { id: 'd', text: 'Add a versioned tool with the new schema, run both, then retire the old.' },
          ],
          correct: 'd',
          why: 'A schema rename is a breaking change to a model-facing API used by other teams, so the safe path is additive: publish the new version, run both while consumers migrate, then retire the old one. Renaming in place breaks callers at once, coordinating a simultaneous change is fragile, and never changing it leaves the poor name in place.',
        },
        related: { architectLessons: ['2.4', '2.1'], devLessons: ['dev-mcp-server', 'dev-deployment-platforms'] },
      },
      {
        id: 'ccdvp-2.4',
        explanation: `Knowledge-grounded applications answer from your documents rather than from the model's training. Retrieval architecture decides what the model sees; grounding practice decides how it uses and reports it.

**Agentic search versus RAG.** Classic RAG retrieves top-k chunks once and generates. It is fast, cheap, and predictable, and works well when questions map to one or two passages. Agentic search lets the model issue several searches, read documents, and refine queries. It handles multi-hop questions and messy corpora (code, tickets, wikis) better, at higher and more variable cost and latency. Many systems combine them: one retrieval pass, with an agentic path when confidence is low.

**Chunking and embeddings.** Chunks that are too small lose context (a table row without its header); too large dilutes relevance and wastes tokens. Chunk on structure (sections, headings, clauses), keep overlap modest, and attach metadata (document, section, date, version) to every chunk. Choose an embedding model on your own retrieval eval, not on general benchmarks.

**Hybrid search and reranking.** Dense embeddings catch paraphrase; lexical search (BM25) catches exact terms such as product codes and clause numbers. Hybrid search merges both. A reranker then reorders a larger candidate set (say 50) into the few passages the model sees, raising precision at modest latency cost.

**Grounding practices.** Ask for citations to specific passages; tell the model to say when sources do not answer the question; separate quoted evidence from inference; expose a confidence signal derived from evidence (retrieval scores, citation coverage), not the model's self-reported certainty.

**Diagnose by stage.** When answers are wrong, find the stage: was the right document in the index (ingestion), was it chunked intact (chunking), was it retrieved in the candidate set (recall), did it survive reranking (precision), and did the model use it faithfully (generation)? Each stage has its own metric and fix. Changing the prompt cannot fix a document that was never retrieved.`,
        example: `An HR policy assistant answers "How many carry-over vacation days are allowed for staff in Ontario?" with the national default (5) instead of the Ontario rule (10).

\`\`\`text
stage        check                                         result
ingestion    Ontario addendum in index?                    yes (doc hr-212, v2026-03)
chunking     rule text intact in one chunk?                no: table header in chunk 4, row in chunk 5
retrieval    chunk 5 in top-50 candidates (hybrid)?         yes, rank 31
rerank       chunk 5 in final top-5?                       no (row lacks the word "Ontario")
generation   answer cites retrieved passages?              yes, cites national policy correctly
\`\`\`

Walkthrough: generation was faithful to what it received; the failure began at chunking, which split the table from its header, so the row lost the word "Ontario" and the reranker scored it low. Fix: structure-aware chunking that keeps table headers with rows, plus jurisdiction metadata used as a filter. Add this question to the retrieval eval with the expected source \`hr-212\`, and track recall@50 and precision@5 per stage.`,
        mistake: `**Mistake:** tuning the generation prompt ("only answer from the sources, be precise") when grounded answers are wrong.

**Why it is tempting:** the wrong answer appears at generation, and prompt edits are fast.

**How to recognise it:** the needed passage was never in the final context; stage-level checks were not run; quality changes after the edit are small and inconsistent.

**Fix:** trace each failing question through ingestion, chunking, retrieval, reranking, and generation; fix the first failing stage; and measure each stage with its own metric (recall, precision, groundedness).`,
        keyPoints: [
          'RAG is fast and predictable; agentic search handles multi-hop and messy corpora at higher, variable cost.',
          'Chunk on structure, keep headers with their content, and attach source metadata to every chunk.',
          'Hybrid lexical plus dense retrieval catches exact identifiers; a reranker raises precision.',
          'Ground with passage citations, explicit "not in sources" behaviour, and evidence-based confidence.',
          'Diagnose wrong answers stage by stage; fix the first stage that fails.',
        ],
        check: {
          id: 'ccdvp-2.4-k',
          stem: 'A contract assistant often misses clauses referenced by exact codes such as "§ 14.3(b)", though it handles paraphrased questions well. Which change most directly addresses this?',
          options: [
            { id: 'a', text: 'Increase the number of chunks passed to the model from five to twenty on every question.' },
            { id: 'b', text: 'Add lexical (keyword) search alongside the dense embeddings.' },
            { id: 'c', text: 'Ask the model to say when the sources do not contain the clause.' },
            { id: 'd', text: 'Switch to a larger embedding model trained on legal text from a general benchmark leaderboard.' },
          ],
          correct: 'b',
          why: 'Dense embeddings capture meaning but often miss exact identifiers such as clause codes; lexical search matches them, so hybrid retrieval targets the failure. More chunks raises cost without ensuring the clause is retrieved, an uncertainty instruction improves honesty but not recall, and a bigger embedding model chosen on general benchmarks may still miss exact codes.',
        },
        related: { architectLessons: ['5.6'], devLessons: ['dev-evals'] },
      },
    ],
  },
  // @@NEXT_DOMAIN@@
];
