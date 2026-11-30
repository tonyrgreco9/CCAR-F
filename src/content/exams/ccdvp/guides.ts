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
  // ───────────────────────────── Domain 3 ─────────────────────────────
  {
    id: 'ccdvp-d3',
    exam: 'ccdv-p',
    domain: 3,
    title: 'Observability and Production Monitoring',
    intro: `Domain 3 (12% of scored items) asks whether you can see what a live Claude system is doing, define what "healthy" means for it, and find systemic problems in large volumes of traces.

LLM systems break the usual observability assumptions. A request can return HTTP 200 and still be wrong, a quality regression can arrive with a model update and no code change, and the most useful debugging data (prompts and outputs) is often the most sensitive. Expect items that weigh debuggability against privacy, that ask which signal would actually reveal a problem, and that require aggregate analysis (cohorts, rates, distributions) rather than reading one trace and generalising.`,
    sources: ['guide-ccdvp', 'api-prompt-caching', 'api-token-counting', 'eval-tests', 'sdk-hooks'],
    notes: [
      { date: NOTE_DATE, text: 'OpenTelemetry semantic conventions for generative AI (span and attribute names for model calls, token usage, and tool calls) were still marked experimental in recent releases. Use them where they fit, but pin the convention version in your instrumentation and expect renames.' },
      { date: NOTE_DATE, text: 'Zero-data-retention (ZDR) arrangements govern what the provider retains; they do not govern what your own logging, tracing, and analytics vendors keep. Confirm which features are eligible under your ZDR agreement in current documentation, and configure your own content capture separately.' },
    ],
    objectives: [
      {
        id: 'ccdvp-3.1',
        explanation: `Instrumentation for a Claude system should let an on-call engineer answer three questions from data: what happened in this request, what did it cost, and why did the model do that?

**Distributed traces for agent loops.** Model each request as a trace; each model call, tool call, subagent dispatch, and retrieval step as a span with a parent. Record on each model-call span: model ID, prompt version, \`stop_reason\`, input and output tokens, cache read and cache write tokens, latency, and time to first token if streaming. Tool spans record tool name, version, status, error class, and duration. Propagate trace context into MCP servers and downstream services so a slow database query shows up under the tool call that caused it.

**Token and cost metrics.** Emit token counts from the API's usage fields, not estimates, and convert to cost with a versioned price table. Tag every metric with tenant, feature, model, and prompt version so cost can be attributed.

**Cache diagnostics.** Track cache-read share of input per route. A sudden drop to near zero usually means the prefix changed: a timestamp or request ID in the system prompt, reordered tools, or a per-user value placed before the cache breakpoint.

**Grounding and reasoning traceability.** For retrieval systems, log the IDs and scores of retrieved and cited passages so you can later prove which source supported an answer. For agents, log the sequence of decisions (tool chosen, arguments, result status). Treat any model-generated reasoning text as a debugging aid, not an audit record.

**Structured log events.** Emit typed events (\`guardrail.blocked\`, \`tool.error\`, \`fallback.activated\`, \`approval.requested\`) with consistent fields, rather than free-text lines.

**Content capture under privacy constraints.** Prompts and outputs are the most useful and most sensitive data. Make capture a configuration decision per route: metadata only by default; redacted content where allowed; full content only in a restricted store with short retention and access logging. Under zero-data-retention or regulatory constraints, your own traces must not quietly become the place sensitive content is retained.`,
        example: `Span attributes for one model call in a healthcare-scheduling agent (content capture: metadata plus redacted):

\`\`\`json
{
  "span": "llm.call", "parent": "agent.turn#4", "trace_id": "9c1e...",
  "model": "pinned-snapshot", "prompt_version": "sched-v22",
  "stop_reason": "tool_use",
  "usage": {"input": 6120, "output": 214, "cache_read": 5480, "cache_write": 0},
  "latency_ms": 1840, "ttft_ms": 610,
  "tenant": "clinic-044", "feature": "reschedule",
  "content": {"mode": "redacted", "prompt_sha256": "e3b0...", "pii_entities_removed": 3}
}
\`\`\`

Walkthrough: the engineer can see this turn hit the cache (5,480 of 6,120 input tokens), chose a tool, and cost little. If a patient complaint arrives, the redacted content and hashes allow matching without exposing names. Full content for this route is disabled because the deployment runs under a zero-data-retention agreement and a hospital data-handling policy; the team uses synthetic replays to debug content-level issues.`,
        mistake: `**Mistake:** logging full prompts and responses for every request "so we can debug anything later".

**Why it is tempting:** content is the fastest way to understand a bad answer, and storage is cheap.

**How to recognise it:** the log or tracing vendor now holds patient, financial, or customer data with long retention and broad access, even though the provider side runs under zero-data-retention.

**Fix:** default to metadata and token metrics, capture redacted content where permitted, keep any full content in a restricted short-retention store, and debug sensitive routes with synthetic or consented replays.`,
        keyPoints: [
          'Trace each model call, tool call, subagent, and retrieval step as linked spans.',
          'Record model ID, prompt version, stop_reason, token and cache usage, and latency on every model span.',
          'A cache-read share that drops to near zero usually means the prefix changed.',
          'Log retrieved and cited source IDs so grounding can be proven later.',
          'Make content capture a per-route configuration; your own logs must respect privacy and ZDR commitments.',
        ],
        check: {
          id: 'ccdvp-3.1-k',
          stem: 'After a release, the cache-read share of input tokens on a chat route fell from 85% to 2%, with no change in traffic. Which instrumentation detail most quickly points to the cause?',
          options: [
            { id: 'a', text: 'The prompt version on each model span, compared before and after.' },
            { id: 'b', text: 'The p95 latency of the route over the last seven days, plotted per hour.' },
            { id: 'c', text: 'The full text of every user message captured during the release window for comparison.' },
            { id: 'd', text: 'The number of tool calls per turn.' },
          ],
          correct: 'a',
          why: 'A collapse in cache reads with unchanged traffic almost always means the cached prefix changed, and the prompt version attribute shows whether a new system prompt or tool set shipped. Latency confirms the symptom but not the cause, capturing every user message adds privacy risk without revealing a prefix change, and tool-call counts are unrelated to the prefix.',
        },
        related: { devLessons: ['dev-evals', 'dev-cost'] },
      },
      {
        id: 'ccdvp-3.2',
        explanation: `Service level indicators (SLIs) are the measurements; service level objectives (SLOs) are the targets. For LLM-backed services, the classic availability and latency SLIs are necessary but not sufficient, because a fast, successful response can still be wrong.

**Choose SLIs in three layers.**

- *Service health:* success rate (excluding client errors), latency (time to first token and total), fallback activation rate, rate-limit rejections.
- *Quality:* a sampled, automated quality score (judge-scored correctness, groundedness, format validity), task success where you can observe it (ticket resolved without reopening, extraction accepted downstream), refusal rate, and guardrail block rate.
- *Cost and usage:* tokens and cost per request and per successful task, cache-read share, tokens per tenant.

**Write SLOs against user impact.** "99.5% of requests return a schema-valid response within 8 seconds" is better than "the API is up". Track error budgets and alert on burn rate (how fast the budget is being consumed over short and long windows), which catches both sharp outages and slow leaks without paging on every blip.

**Alerting and dashboards.** Page on symptoms users feel (SLO burn, fallback stuck on, cost per minute far above forecast). Send causes (cache hit rate drop, one tool's error rate) to dashboards and tickets. Every page needs an owner and a runbook link.

**Drift and behavioural regression.** Quality can change without a deploy: the input mix shifts, a retrieval index goes stale, or a provider-side model alias moves. Detect drift by watching distributions, not only averages: output length, refusal rate, tool-call rate per run, format-violation rate, judge scores by segment. After any model update (yours or an alias change), compare these distributions against the previous baseline for a defined window.

**Anomalous usage.** Sudden token spikes from one tenant or key, unusual hours, or very long outputs can mean abuse, a looping agent, or leaked credentials. Alert on per-tenant deviations from their own baseline, not only on global totals.`,
        example: `SLO set for a contract-summary API:

\`\`\`yaml
slis:
  availability: success / (total - client_errors)
  ttft_p95: time to first token, streamed responses
  valid_output: share of responses passing schema + citation check
  quality_sampled: judge-scored faithfulness on 2% sample (calibrated judge)
  refusal_rate: stop_reason == refusal / total
  cost_per_success: cost / responses passing valid_output
slos:
  availability: 99.5% / 28d
  valid_output: 99.0% / 28d
  quality_sampled: mean >= 4.2 / 7d
alerts:
  page:   valid_output burn rate > 14x over 1h AND > 6x over 6h
  page:   cost per minute > 3x forecast for 15m
  ticket: refusal_rate > 2x 7d baseline for 2h
  ticket: tenant tokens/hour > 5x own 14d baseline
\`\`\`

After a model alias moved, availability stayed at 99.9% but \`valid_output\` burned budget at 9x for two hours: the new model wrapped JSON in prose on 3% of requests. The burn-rate alert paged; the runbook pinned the previous snapshot.`,
        mistake: `**Mistake:** using availability and latency as the only SLOs for an LLM feature.

**Why it is tempting:** those SLIs are standard, easy to collect, and already wired into existing dashboards.

**How to recognise it:** incidents are first reported by users or support, not alerts; dashboards stay green during quality regressions; nobody notices drift after model updates.

**Fix:** add quality SLIs (validity, sampled judge score, task success, refusal rate), monitor distributions and segments, alert on SLO burn rate, and run a baseline comparison window after every model change.`,
        keyPoints: [
          'LLM SLIs need three layers: service health, quality, and cost/usage.',
          'A successful, fast response can still be wrong; measure validity and sampled quality.',
          'Alert on error-budget burn rate; page on user-visible symptoms, ticket the causes.',
          'Detect drift through distributions and segments, especially after model updates.',
          'Flag anomalous usage against each tenant\'s own baseline.',
        ],
        check: {
          id: 'ccdvp-3.2-k',
          stem: 'A team\'s dashboards stayed green while customers complained for three days that a summariser had started omitting key figures. Which addition would most likely have caught this?',
          options: [
            { id: 'a', text: 'A tighter p95 latency SLO with paging at a lower threshold than before.' },
            { id: 'b', text: 'Alerting on any HTTP 5xx error from the model provider or from the summariser\'s own service.' },
            { id: 'c', text: 'A sampled quality SLI with a burn-rate alert.' },
            { id: 'd', text: 'A weekly cost report per tenant.' },
          ],
          correct: 'c',
          why: 'The responses were successful and presumably fast, so only a quality measurement (for example, a calibrated judge checking that key figures are present) would reveal the regression, and a burn-rate alert turns it into a timely page. Latency and 5xx alerts measure service health, and a weekly cost report is too slow and measures spend rather than quality.',
        },
        related: { architectLessons: ['5.5'], devLessons: ['dev-evals'] },
      },
      {
        id: 'ccdvp-3.3',
        explanation: `A single trace shows one story. Systemic issues, such as a tool that fails for one tenant, a prompt that loops on one input type, or a cost leak on one route, only appear when you look at many traces together.

**Sampling strategies.** Keeping every trace at full detail is expensive. Common approaches: head sampling (decide at the start, simple but blind to outcome), tail sampling (decide after the trace completes, so you can keep all errors, all slow traces, all guardrail events, and a random share of normal ones), and stratified sampling (fixed quotas per tenant, feature, or model so small segments are not drowned out). For LLM systems, tail sampling that always keeps refusals, fallbacks, retries, long agent runs, and low judge scores is usually the most useful. Record the sampling rate on each kept trace so you can re-weight counts.

**Aggregation.** Turn traces into tables: one row per trace with attributes (tenant, model, prompt version, input type, number of turns, tools called, stop reason, tokens, outcome). Then compute rates and distributions by attribute. Percentiles matter more than means for cost and latency, because a few runaway runs dominate the tail.

**Failure-cohort analysis.** Define a failure cohort (for example, runs that ended without resolution, or with more than 20 turns) and compare it with a success cohort. Which attribute values are over-represented? A tool version present in 70% of failures but 10% of successes is a lead. Then check the effect size and confirm with a targeted replay, because correlation in observational data can mislead (a hard input type may drive both the tool choice and the failure).

**Quantify before acting.** Report the share of traffic affected, the cost or quality impact, and the trend. "Turn counts above 30 occur in 4% of runs but account for 31% of token spend, concentrated in one input type" leads to a decision; "some runs loop" does not.

**From cohort to fix.** Each confirmed cohort becomes an eval case set, a dashboard panel, and, if severe, an alert.`,
        example: `An IT-helpdesk agent's escalation rate rose from 12% to 19% over two weeks. One week of tail-sampled traces (all escalations kept, 10% of others, weighted):

\`\`\`text
attribute            escalated cohort   resolved cohort   lift
tool reset_mfa v3          64%               18%          3.6x
input: non-English         22%               20%          1.1x
tenant: acme               15%               14%          1.1x
turns > 15                 41%                9%          4.6x
\`\`\`

Walkthrough:

1. \`reset_mfa v3\` and long runs are strongly over-represented; language and tenant are not.
2. Drilling in: in v3, the tool returns \`{"status":"pending"}\` for slow identity checks, and the agent re-calls it until it escalates. Most long runs are this loop.
3. Impact: 5.8 points of the 7-point escalation increase and 22% of agent tokens.
4. Fix: the tool returns a typed \`pending\` with a poll-after hint, and the harness waits instead of the model looping. A replay of 300 affected traces confirms the escalation rate returns to baseline.
5. The cohort becomes an eval set, and "repeated identical tool call" becomes a tracked metric.`,
        mistake: `**Mistake:** generalising from a few hand-picked traces, or from head-sampled data that rarely contains the failures.

**Why it is tempting:** reading a trace is concrete, and a vivid failure feels representative.

**How to recognise it:** conclusions with no rates or percentages, no comparison cohort, and fixes that do not move the aggregate metric.

**Fix:** tail-sample to keep failures and anomalies, aggregate into per-trace attribute tables, compare failure and success cohorts, quantify the impact, and confirm causes with targeted replays.`,
        keyPoints: [
          'Tail sampling keeps all failures, refusals, fallbacks, and long runs while sampling normal traffic.',
          'Record sampling rates so aggregated counts can be re-weighted.',
          'Compare failure and success cohorts to find over-represented attributes, then confirm with replay.',
          'Use percentiles and shares of spend, not means, for cost and latency tails.',
          'Quantify affected share and impact before acting; turn each confirmed cohort into evals and monitors.',
        ],
        check: {
          id: 'ccdvp-3.3-k',
          stem: 'A team head-samples 1% of traces. Rare agent loops costing a lot of money almost never appear in the sample. What should they change first?',
          options: [
            { id: 'a', text: 'Raise head sampling to 10% across all routes so more of the loops are captured.' },
            { id: 'b', text: 'Review a random set of the most recent traces each morning for long-running sessions.' },
            { id: 'c', text: 'Add a lower iteration cap so loops end sooner and cost less per run.' },
            { id: 'd', text: 'Tail-sample: keep all long or costly traces plus a share of others.' },
          ],
          correct: 'd',
          why: 'Head sampling decides before the outcome is known, so rare expensive runs are mostly discarded. Tail sampling keeps every trace that matches the anomaly criteria while sampling normal traffic. A higher head rate still misses most loops at ten times the cost, manual review sees too few traces, and a tighter cap hides the cause instead of finding it.',
        },
        related: { architectLessons: ['5.5'], devLessons: ['dev-evals'] },
      },
    ],
  },
  // ───────────────────────────── Domain 4 ─────────────────────────────
  {
    id: 'ccdvp-d4',
    exam: 'ccdv-p',
    domain: 4,
    title: 'Advanced Debugging and Incident Response',
    intro: `Domain 4 (10% of scored items) tests how you locate the origin of a failure in a system where the model, the harness, the tools, and the data all interact, and how you run an incident when the problem is quality rather than uptime.

The core skill is **isolation**: holding three of the four parts fixed and varying the fourth until the failure follows one of them. Because model outputs vary between runs, single reproductions prove little; you need repeated runs and rates. Incident items reward mitigation first (stop the harm, often by rolling back a version), then diagnosis, and finally learning loops that make the same failure detectable and testable next time.`,
    sources: ['guide-ccdvp', 'api-stop-reasons', 'eval-tests', 'sdk-hooks', 'guard-hallucinations'],
    notes: [
      { date: NOTE_DATE, text: 'How refusals surface differs by API version and platform: a dedicated `refusal` stop reason, a refusal written as ordinary text, or a platform-side content filter error. Check current documentation for each route you operate so your classifier counts all three.' },
    ],
    objectives: [
      {
        id: 'ccdvp-4.1',
        explanation: `When a Claude-powered system misbehaves, the cause sits in one of four places: **model output** (the model reasoned or formatted badly given good inputs), the **agent harness** (loop logic, context assembly, truncation, retries, state handling), **tools** (wrong data, errors, slow or ambiguous responses), or **data** (stale index, bad source documents, missing records). Professional debugging means proving which one, not guessing.

**Isolate by replay.** Capture the exact request the model saw (the assembled context, tool definitions, and parameters). Replay it several times. If the failure reproduces at a high rate, the model is responding to what it received, so inspect that input: was something missing, contradictory, or truncated? If the assembled context differs from what you expected, the harness is the origin.

**Non-determinism.** One good rerun proves nothing. Run the same input 20 or more times and compare failure rates before and after a change. A 30% failure rate that drops to 2% is evidence; a single passing run is not.

**Multi-turn failures.** Many failures start turns before they become visible: an early tool result is misread, a summary drops a constraint, or an instruction is overwritten by later content. Walk the trace backwards from the visible error to the first turn where the state became wrong.

**Multi-agent failures.** Check every handoff: did the worker receive the needed inputs, did it return a typed result, did the coordinator interpret it correctly? Silent empty results are a common origin.

**Refusals as a failure class.** Track refusal rate by route and input type. A spike after a prompt or model change often comes from wording that now reads as risky, or from context the harness injected (for example, untrusted retrieved text). Diagnose the trigger, adjust legitimate prompts, and route true refusals to a safe path; do not retry them elsewhere.

**Retrieval-grounding failures.** Separate "the source was not retrieved" from "the model ignored or misused a retrieved source". The first is a retrieval problem; the second is a generation or prompt problem.`,
        example: `A procurement agent occasionally approves purchase orders over the department's limit. Investigation log:

\`\`\`text
1. Replay failing request #4471 x30 with captured context    -> approves 28/30
2. Inspect captured context: limits tool result present?      -> yes, turn 3
   ...but context at turn 9 shows tool result replaced by "[cleared]"
3. Harness config: clear tool results older than 5 turns      -> limit cleared before decision
4. Replay with limit carried in case-facts block x30          -> approves 0/30
5. Check other routes using same context policy                -> 2 more affected
\`\`\`

Walkthrough: the visible failure was a model decision, but the model was reasoning correctly on what it had. The origin was the harness context policy, which cleared the limits tool result before the approval step. The fix moved the department limit into a persistent case-facts block and added a deterministic check in the approval tool that rejects amounts above the limit regardless of the model's decision. Thirty-run replays established both the failure rate and the fix.`,
        mistake: `**Mistake:** blaming the model and patching the prompt after one reproduction, then declaring it fixed after one passing rerun.

**Why it is tempting:** the bad output came from the model, and a single rerun that passes feels like confirmation.

**How to recognise it:** no captured context, no repeated runs, no failure rate before and after; the bug "comes back" a week later.

**Fix:** capture and replay the exact input many times, compare rates, check whether the harness, a tool, or the data changed what the model saw, and fix at the origin. For rules that must always hold, add deterministic enforcement in code.`,
        keyPoints: [
          'Locate the origin among model output, harness, tools, and data by replaying the exact captured input.',
          'Use repeated runs and failure rates; one passing rerun is not evidence.',
          'Walk multi-turn traces backwards to the first turn where state went wrong.',
          'Treat refusals as a tracked failure class with their own triggers and safe path.',
          'Separate "not retrieved" from "retrieved but misused" in grounding failures.',
        ],
        check: {
          id: 'ccdvp-4.1-k',
          stem: 'A replay of a failing request with the exact captured context reproduces the bad answer 29 times in 30. The context, however, lacks a policy document the retrieval logs show was retrieved. Where is the origin most likely?',
          options: [
            { id: 'a', text: 'In the model, which is ignoring the policy document it received in context.' },
            { id: 'b', text: 'In the harness step that assembles retrieved passages into the context.' },
            { id: 'c', text: 'In the retrieval index, which has a stale copy of the policy document stored in it.' },
            { id: 'd', text: 'In sampling randomness at the default temperature.' },
          ],
          correct: 'b',
          why: 'Retrieval found the document, but it is absent from the context the model actually saw, so something between retrieval and the model call dropped it, which is the harness. The model cannot ignore what it never received, a stale index would not explain a retrieved document going missing, and a 29-of-30 rate rules out random variation.',
        },
        related: { architectLessons: ['5.3', '1.1', '5.6'], devLessons: ['dev-evals'] },
      },
      {
        id: 'ccdvp-4.2',
        explanation: `LLM incidents come in two kinds: **outages** (errors, timeouts, rate limits, provider incidents) and **quality regressions** (the system is up but answers are wrong, unsafe, or off-format). The second kind is harder because nothing is "down", and detection often comes from users.

**Triage.** Establish scope and severity fast: which routes, tenants, and features; since when; what changed in that window (prompt version, model snapshot or alias, tool deploy, index rebuild, traffic mix, provider status). A change log keyed by time, together with version attributes on traces, makes this a query rather than a hunt.

**Mitigation before diagnosis.** Stop the harm first. Options, from fastest: roll back the prompt or model version through the gateway; disable a feature flag or tool; switch to a tested fallback route; lower autonomy (require approval for actions that normally run unattended); or degrade gracefully to a templated or human path. Roll back when a recent change is the likely cause, even before you can prove it, if rollback is cheap and safe.

**Communication.** Name an incident lead, post status on a fixed cadence, and tell affected users and internal teams what is happening and what they should do (for example, "verify AI-generated summaries manually until further notice"). For quality incidents, say what may be wrong in outputs already delivered, because those outputs may have been acted on.

**Remediate delivered harm.** Identify affected outputs from traces (by version and time window) and decide whether to correct, notify, or re-run them.

**Learning loops.** The incident is not closed until it is harder to repeat:

- *Regression evals:* add the failing cases (and variations) to the suite that gates releases.
- *Monitoring coverage:* add the SLI or alert that would have caught it earlier; record time to detect.
- *Postmortem:* blameless, with timeline, contributing factors (often a missing gate, not one person's error), and owned, dated actions.

Measure the loop: time to detect, time to mitigate, and whether the new eval or alert would have fired on the original incident.`,
        example: `Incident timeline for a quality regression in a bank's dispute-letter generator:

\`\`\`text
09:12  Support reports letters citing wrong regulation section
09:20  Lead assigned; trace query: bad letters all prompt v31 (shipped 08:05)
09:24  Mitigate: gateway pointer letters.prompt -> v30 (no deploy)
09:30  Status to ops + compliance: letters 08:05–09:24 may cite wrong section
09:55  Root cause: v31 example used outdated section; model copied it
10:40  412 affected letters identified from traces; re-generated with v30, held for review
next   Eval: 40 cases checking citations against the regulation table (v31 fails 37)
next   Monitor: citation validator SLI, page at 2% invalid over 30 min
next   Postmortem: prompt changes lacked a citation-accuracy gate; owner + date set
\`\`\`

The rollback happened 12 minutes after triage began, before root cause was confirmed, because it was a low-risk pointer switch and v31 was the only change in the window.`,
        mistake: `**Mistake:** investigating root cause while a quality regression keeps reaching users, and closing the incident once the fix ships.

**Why it is tempting:** engineers want to understand before acting, and a deployed fix feels like the end.

**How to recognise it:** long time-to-mitigate with an obvious recent change; no list of affected outputs; no new eval or alert; the same failure class recurs.

**Fix:** mitigate first (roll back when cheap and plausible), communicate impact on delivered outputs, remediate affected results, then convert the incident into regression evals, monitoring, and a postmortem with owned actions.`,
        keyPoints: [
          'Quality regressions are incidents even when every request succeeds.',
          'Triage against a time-keyed change log: prompt, model, tool, index, traffic, provider.',
          'Mitigate before diagnosing; a cheap rollback is justified by a plausible recent change.',
          'Communicate impact on outputs already delivered and remediate them.',
          'Close the loop with regression evals, new monitoring, and a blameless postmortem with owned actions.',
        ],
        check: {
          id: 'ccdvp-4.2-k',
          stem: 'Thirty minutes after a prompt change, users report wrong answers. Rolling back is a one-line gateway switch, but the team has not yet proven the prompt is the cause. What should the incident lead do?',
          options: [
            { id: 'a', text: 'Roll back now, then continue diagnosis.' },
            { id: 'b', text: 'Keep the new prompt live until a replay of the reported cases confirms the prompt is responsible.' },
            { id: 'c', text: 'Switch all traffic to the fallback model, since it was not affected by the prompt change at all.' },
            { id: 'd', text: 'Post a status update and wait for the postmortem.' },
          ],
          correct: 'a',
          why: 'A recent change is the most plausible cause and the rollback is cheap and safe, so mitigating first limits harm while diagnosis continues. Waiting for proof lets wrong answers keep reaching users, a fallback model still uses the same new prompt, and a status update without mitigation does not reduce harm.',
        },
        related: { architectLessons: ['5.5'], devLessons: ['dev-evals'] },
      },
    ],
  },
  // ───────────────────────────── Domain 5 ─────────────────────────────
  {
    id: 'ccdvp-d5',
    exam: 'ccdv-p',
    domain: 5,
    title: 'Evaluation Engineering and Quality Assurance',
    intro: `Domain 5 (12% of scored items) treats evaluation as an engineering system in its own right: suites that gate releases, judges that must be shown to agree with people, and online measurement that tells you whether production quality is actually moving.

The Professional emphasis is on **validity**. An eval that every candidate passes, a judge that agrees with humans barely more than chance, or an A/B metric that does not reflect the task can all produce confident, wrong release decisions. Expect items where the tempting answer makes the gate stricter, the judge bigger, or the metric simpler, and the right answer first establishes that the measurement can be trusted.`,
    sources: ['guide-ccdvp', 'eval-tests', 'guard-consistency', 'api-batch'],
    notes: [
      { date: NOTE_DATE, text: 'When a judge model is upgraded or a model alias moves, judge behaviour can shift. Pin judge model snapshots and treat a judge change like any other release: re-measure agreement on the human-labelled set before it gates anything.' },
    ],
    objectives: [
      {
        id: 'ccdvp-5.1',
        explanation: `An offline evaluation system answers one question before each release: is this change at least as good as what is in production, on the cases that matter?

**Golden sets** are curated inputs with expected outputs or grading criteria, drawn from real traffic and covering important segments (input types, tenants, languages, edge cases). They should be versioned and owned.

**Regression suites** hold every case that has failed before, especially from incidents. A regression case that once failed must keep passing.

**Behavioural checks** test properties rather than exact answers: the output parses against the schema, cites a source for each claim, refuses a clearly disallowed request, does not call a destructive tool without approval, stays under a length limit. Many are deterministic code checks; they are cheap and should run on every change.

**Retrieval metrics.** For grounded systems, measure retrieval separately from generation: recall@k (was the needed passage retrieved), precision@k (how much of what was retrieved is relevant), and groundedness or faithfulness (is every claim supported by a cited passage). A generation score alone hides which stage regressed.

**CI/CD gates and release criteria.** Define pass criteria per change type before you look at results: for prompt changes, no regression-suite failures and no segment dropping more than a set margin; for model migrations, add behaviour diffs (length, refusal rate, tool-call rate); for agent changes, add task success and cost per task. Because outputs vary, run each case several times or use enough cases that differences are statistically meaningful, and compare against the production baseline on the same run.

**Suite validity over time.**

- *Contamination:* cases leak into prompts or few-shot examples, so the suite measures memorisation. Keep a held-out set that is never used for prompt development.
- *Saturation:* every candidate scores near 100%, so the suite no longer distinguishes good from better. Add harder cases from recent failures.
- *Coverage gaps:* production traffic shifts to inputs the suite does not represent. Compare the suite's segment mix with live traffic regularly and refresh it.`,
        example: `Release gate for a claims-extraction prompt change, run in CI on every pull request that touches \`prompts/claims/\`:

\`\`\`yaml
suite: claims-extract v9  (golden 800, regression 140, held-out 200)
runs_per_case: 3
checks:
  schema_valid:          must be 100%
  regression_suite:      0 new failures
  field_accuracy:        >= baseline - 0.5 pt overall, and per segment
  segments: [handwritten, multi-page, non-English, amended]
  abstain_on_missing:    >= 97% (field absent in source -> null, not invented)
report: diff vs production baseline, same run
validity:
  held_out_never_in_prompts: enforced by fixture hash check
  saturation_alert: candidate and baseline both >= 99% on 3 releases in a row
  coverage_review: monthly, compare segment mix with last 30 days of traffic
\`\`\`

A candidate improved overall accuracy by 1.2 points but dropped 3.1 points on handwritten forms. The per-segment criterion blocked the merge.`,
        mistake: `**Mistake:** treating a high and stable eval score as proof of quality, without checking whether the suite is still valid.

**Why it is tempting:** a green gate on every release looks like success.

**How to recognise it:** every candidate passes; production incidents involve input types not in the suite; suite cases appear in prompt examples; scores are near the ceiling.

**Fix:** keep a held-out set, add incident cases to the regression suite, refresh the golden set against live traffic mix, replace saturated cases with harder ones, and set per-segment release criteria in advance.`,
        keyPoints: [
          'Combine golden sets, regression suites, and deterministic behavioural checks.',
          'Measure retrieval (recall, precision) separately from groundedness and answer quality.',
          'Set release criteria per change type and per segment before looking at results.',
          'Account for output variance with repeated runs and same-run baseline comparisons.',
          'Defend suite validity against contamination, saturation, and coverage gaps.',
        ],
        check: {
          id: 'ccdvp-5.1-k',
          stem: 'For six releases, every prompt candidate has scored 99–100% on the golden set, yet production complaints about one document type keep rising. What is the most likely problem?',
          options: [
            { id: 'a', text: 'The CI gate threshold is too strict, so the suite cannot detect small quality improvements.' },
            { id: 'b', text: 'Production traffic has more output variance than the CI runs because of different temperatures.' },
            { id: 'c', text: 'The team needs a larger judge model to score golden-set outputs more strictly.' },
            { id: 'd', text: 'The suite is saturated and under-covers that document type.' },
          ],
          correct: 'd',
          why: 'Near-perfect scores on every candidate, while one document type degrades in production, is the pattern of a saturated suite with a coverage gap. The fix is harder cases and better segment coverage. A strict threshold would fail candidates, not pass them all, variance would not concentrate on one type, and a bigger judge cannot score cases that are missing.',
        },
        related: { architectLessons: ['4.4', '5.5'], devLessons: ['dev-evals'] },
      },
      {
        id: 'ccdvp-5.2',
        explanation: `An LLM-as-judge evaluator is a model that scores or compares outputs. It makes evaluation scalable, but it is a measuring instrument, and an instrument must be calibrated before you trust its readings.

**Calibrate against human labels.** Build a set of outputs labelled by qualified people (a few hundred items across segments, including hard cases). Run the judge on the same items and measure agreement: percentage agreement, and a chance-corrected statistic such as Cohen's kappa for categorical labels or a rank correlation for scores. Compare with **inter-rater reliability** between the humans themselves; a judge cannot be held to a higher standard than people achieve, and low human agreement means the rubric is unclear.

**Rubric design.** Specific, observable criteria beat general ones. "Does every numeric claim match the source table?" is judgeable; "Is the answer high quality?" is not. Prefer small scales or binary checks per criterion, require the judge to cite evidence before its verdict, and include anchored examples for each score level.

**Bias and position effects.** Known judge biases include favouring the first (or second) response in a pair, favouring longer or more confident answers, and favouring output in its own style. Controls: randomise or swap order and average, normalise or cap length where length is not the criterion, and test for self-preference when the judge and the generator share a model family.

**Judge drift across model versions.** Upgrading the judge model, or an alias silently moving, changes its verdicts. Pin the judge snapshot, keep the human-labelled set as a fixed reference, and re-measure agreement whenever the judge, rubric, or prompt changes. Treat a judge change as a release.

**Gating authority.** Only a judge with acceptable measured agreement (set the bar in advance, per segment) should gate releases. Until then, run it in reporting mode. Periodically sample production verdicts for fresh human labelling to catch slow drift.`,
        example: `A team upgraded the judge model behind its faithfulness gate. Agreement on the 400-item human-labelled set:

\`\`\`text
                     old judge   new judge   human-human
agreement               88%         79%          91%
Cohen's kappa           0.74        0.55         0.81
'faithful' rate (all)   61%         74%           --
by segment:
  tables                0.71        0.38
  short answers         0.77        0.72
\`\`\`

Walkthrough:

1. The new judge marks far more outputs as faithful, and agreement fell, worst on tables. It became more lenient, not more accurate.
2. Gating authority returns to the old pinned judge while the new one runs in report-only mode.
3. Errors on tables show the new judge accepts rounded figures as matches. The rubric adds an explicit criterion: "Numbers must match the source to the stated precision", with an anchored example.
4. Re-measured kappa on tables rises to 0.70; overall 0.76. The new judge takes over gating only after meeting the pre-set bar (kappa >= 0.70 per segment).`,
        mistake: `**Mistake:** assuming a newer or larger judge model is automatically a better judge, and letting it gate releases immediately.

**Why it is tempting:** stronger models usually perform better on general tasks.

**How to recognise it:** no agreement measurement against human labels after the switch; pass rates jump without any product change; disagreements cluster in one segment.

**Fix:** pin the judge, measure agreement and chance-corrected statistics against a fixed human-labelled set (with human-human reliability as the ceiling), fix rubric gaps, control for position and length bias, and grant gating authority only after the bar is met.`,
        keyPoints: [
          'A judge is a measuring instrument; calibrate it against human labels before trusting it.',
          'Use chance-corrected agreement and compare with human-human reliability.',
          'Write specific, observable rubric criteria with anchored examples and evidence-first verdicts.',
          'Control position, length, and self-preference bias.',
          'Pin judge snapshots; re-measure agreement on any judge, rubric, or prompt change before it gates.',
        ],
        check: {
          id: 'ccdvp-5.2-k',
          stem: 'Human raters agree with each other 68% of the time on a "helpfulness" rubric. The judge agrees with them 64% of the time. What should the team do first?',
          options: [
            { id: 'a', text: 'Swap in a larger judge model so that its agreement with the human raters exceeds 68%.' },
            { id: 'b', text: 'Give the judge gating authority, because it is close to the human ceiling.' },
            { id: 'c', text: 'Rewrite the rubric into specific, observable criteria and relabel.' },
            { id: 'd', text: 'Average three judge runs per item.' },
          ],
          correct: 'c',
          why: 'Low human-human agreement shows the rubric itself is ambiguous, so neither people nor the judge can measure it reliably. Making criteria specific and relabelling raises the ceiling. A larger judge cannot exceed an unclear standard meaningfully, near-ceiling agreement on a weak rubric does not justify gating, and averaging runs reduces noise but not ambiguity.',
        },
        related: { architectLessons: ['5.5'], devLessons: ['dev-evals'] },
      },
      {
        id: 'ccdvp-5.3',
        explanation: `Offline evals predict quality; online measurement observes it. Production traffic contains inputs no golden set anticipated, and users react to outputs in ways that reveal value.

**Live-traffic sampling.** Score a sample of production outputs continuously with calibrated judges and deterministic checks. Stratify by segment so small but important groups (a regulated product line, a low-volume language) get enough samples. Respect privacy rules: sampling for evaluation is still processing user content, so apply the same redaction and retention policy as your traces.

**A/B testing.** Randomly assign users or sessions (not individual requests, if conversations span turns) to control and treatment. Decide the primary metric, guardrail metrics (cost, latency, refusal rate, complaint rate), sample size, and duration in advance. Run long enough to cover weekly patterns, and do not stop early because a dashboard looks good on day two. Shadow mode (run the candidate on real inputs without showing users) is a cheaper first step that measures behaviour diffs and cost but not user response.

**Feedback loops.** Explicit feedback (thumbs, ratings) is sparse and biased toward strong reactions. Implicit signals (edit distance between the draft and what the user sent, copy or accept actions, retries, escalation to a human, ticket reopen) are denser. Route negative feedback into a review queue whose labels feed the golden set and judge calibration.

**Match the metric to the task.**

- *Extraction:* field-level accuracy against downstream-confirmed values, null-when-absent rate, schema validity.
- *Generation:* acceptance or edit distance, judge-scored rubric criteria, complaint rate.
- *Agentic:* task completion verified by the end state (ticket resolved, PR merged and not reverted), turns and cost per completed task, escalation rate.
- *Retrieval-grounded:* citation validity, groundedness on sampled outputs, "answer not found" rate, and user follow-up questions that indicate a miss.

A single global satisfaction score averages away the signal; pick the metric that would move if the task got better.`,
        example: `A/B plan for a new reply-drafting prompt in a support tool:

\`\`\`text
unit:        agent (support staff member), 50/50, stratified by team
primary:     median edit distance between draft and sent reply (lower is better)
secondary:   draft acceptance rate; time to send
guardrails:  refusal rate, cost per draft, customer reopen rate within 7 days
power:       detect 8% change in primary at 80% power -> 14 days, ~42k drafts
stop rules:  stop early only if a guardrail breaches its limit
\`\`\`

Results at day 14: edit distance down 11% (confidence interval excludes zero), acceptance up 4 points, cost per draft up 6% (within limit), reopen rate unchanged. Segment check: the billing team improved most; the technical team showed no change, so their cases are added to the golden set for the next iteration.`,
        mistake: `**Mistake:** using thumbs-up rate as the single online metric for every feature, and calling A/B tests early when the line looks good.

**Why it is tempting:** thumbs are easy to collect and easy to chart, and early wins feel decisive.

**How to recognise it:** very low feedback volume, results that reverse after more data, and metrics that would not change if the task got better (for example, satisfaction on an extraction pipeline nobody sees).

**Fix:** choose task-matched metrics, including implicit signals, pre-register primary and guardrail metrics and duration, randomise at the right unit, and stratify samples so key segments are measurable.`,
        keyPoints: [
          'Sample live outputs continuously with calibrated judges and checks, stratified by segment.',
          'Pre-register primary metric, guardrails, unit of randomisation, sample size, and duration for A/B tests.',
          'Implicit feedback (edits, retries, escalations) is denser than explicit ratings.',
          'Match the metric to the task: extraction, generation, agentic, or retrieval-grounded.',
          'Shadow mode measures behaviour and cost without user exposure, but not user response.',
        ],
        check: {
          id: 'ccdvp-5.3-k',
          stem: 'A team wants an online quality metric for an agent that resolves IT tickets by running tools. Which metric best reflects whether the agent is doing its job?',
          options: [
            { id: 'a', text: 'Average thumbs-up rating on the agent\'s final message, collected from requesters.' },
            { id: 'b', text: 'Share of tickets resolved and not reopened within seven days.' },
            { id: 'c', text: 'Judge-scored fluency of the closing message.' },
            { id: 'd', text: 'Average number of tool calls the agent makes per ticket, with fewer calls counted as better.' },
          ],
          correct: 'b',
          why: 'For an agentic task, the end state is what matters: a ticket that stays resolved shows the agent actually fixed the problem. Thumbs ratings are sparse and biased, fluency measures the message rather than the outcome, and fewer tool calls can mean the agent gave up early.',
        },
        related: { architectLessons: ['5.5'], devLessons: ['dev-evals'] },
      },
    ],
  },
  // ───────────────────────────── Domain 6 ─────────────────────────────
  {
    id: 'ccdvp-d6',
    exam: 'ccdv-p',
    domain: 6,
    title: 'Cost and Latency Optimization at Scale',
    intro: `Domain 6 (8% of scored items) is about spending and waiting less without losing quality, across a fleet of applications and tenants.

Cost and latency items are decided by data in the stem: token breakdowns, cache read and write counts, the share of traffic that needs real-time answers, where time goes in a request. The tempting answer is often "use a smaller model everywhere" or "turn on streaming"; the right answer usually targets the specific component that dominates, and protects quality with an evaluation step. Know the difference between time to first token and total latency, and between cost per request and cost per successful task.`,
    sources: ['guide-ccdvp', 'api-prompt-caching', 'api-batch', 'api-models', 'api-streaming', 'api-extended-thinking', 'api-token-counting'],
    notes: [
      { date: NOTE_DATE, text: 'Pricing details move: cache writes have cost more than base input and cache reads much less, with a short default cache lifetime and an optional longer one at a higher write price; batch processing has been priced at about half of standard. Check current pricing for each model and platform before building a cost model, and keep prices in a versioned table rather than in code.' },
      { date: NOTE_DATE, text: 'The effort parameter and extended thinking budgets differ by model generation (some newer models use adaptive thinking). Confirm which controls your model supports and how they affect output tokens before tuning latency with them.' },
    ],
    objectives: [
      {
        id: 'ccdvp-6.1',
        explanation: `At fleet scale, cost is driven by a few levers: which model handles each request, how many tokens go in and out, how many input tokens are served from cache, and whether work runs in real time or in batches.

**Cost modelling and forecasting.** Build cost from usage data: requests per segment times tokens per request (input, cached input, cache writes, output) times price per token, for each model. Forecast from expected traffic growth and planned changes (a longer system prompt, a new agentic feature with more turns). Track cost per successful task, not only per request; a cheaper model that fails more often can cost more per success once retries and human handling are included.

**Model routing and cascades.** Not every request needs the most capable model. A **router** classifies requests (by type, complexity, or tenant tier) and sends each to an appropriate model. A **cascade** tries a smaller, faster model first and escalates to a larger one when a check fails (low confidence derived from validation, schema failure, a judge flag). Cascades pay off when most requests succeed at the first tier and the escalation check is reliable; they cost more when escalation is frequent, because escalated requests pay twice. Validate each routing change against the eval suite per segment.

**Caching strategy and diagnostics.** Put stable content (tools, system prompt, reference documents, few-shot examples) first and variable content last, with cache breakpoints after the stable part. Diagnose with usage fields: high cache writes and low reads mean the prefix is changing or traffic is too sparse for the cache lifetime. Look for timestamps, per-user IDs, or reordered tools in the prefix.

**Batch versus real-time economics.** Work that can wait hours belongs in batch processing at a discount. Moving even 30% of volume from real-time to batch can change both cost and peak capacity needs.

**Per-tenant budget enforcement.** Attribute usage to tenants and enforce budgets in the gateway: soft limits that alert, hard limits that throttle, route to a cheaper tier, or require approval. Without enforcement, one tenant's runaway agent becomes everyone's bill.`,
        example: `Monthly cost review for a document-processing platform:

\`\`\`text
route            req/mo   in_tok   cache_read  out_tok  model   cost share  success
classify         2.1M      1.2k       0%        20     large      34%       99.2%
extract          0.9M      6.5k      71%       600     large      41%       96.5%
weekly-digest    0.2M     18.0k       0%      1,500    large      22%       99.0%
other               --       --        --        --      --        3%         --
\`\`\`

Walkthrough:

1. \`classify\` is a simple task on the largest model and a third of spend. An eval shows the smallest model scores 98.9% on it; route it there, cutting that line by most of its cost.
2. \`weekly-digest\` is not time-sensitive: move it to batch processing.
3. \`extract\` is already well cached; a cascade (small model first, escalate on schema or cross-field validation failure) is tested. Escalation rate is 41%, so the cascade would cost more per success; the team keeps the large model here.
4. Per-tenant budgets are added after one tenant's reprocessing job produced 18% of last month's extract volume.`,
        mistake: `**Mistake:** applying one cost tactic everywhere, such as moving all traffic to the smallest model or putting a cascade in front of every route.

**Why it is tempting:** smaller models and cascades are well-known ways to cut cost, and a single policy is easy to roll out.

**How to recognise it:** no per-route breakdown, no cost per successful task, cascades with high escalation rates, and quality drops on complex segments.

**Fix:** break cost down by route and token type, target the routes that dominate spend, validate each routing change on evals per segment, use cascades only where first-tier success is high, and move non-urgent work to batch.`,
        keyPoints: [
          'Model cost by route and token type (input, cache read, cache write, output), and track cost per successful task.',
          'Route simple tasks to smaller models after eval confirms quality per segment.',
          'Cascades pay off only when most requests succeed at the first tier and escalation checks are reliable.',
          'High cache writes with low reads mean the prefix is changing or traffic is too sparse.',
          'Enforce per-tenant budgets in the gateway with alerting and throttling.',
        ],
        check: {
          id: 'ccdvp-6.1-k',
          stem: 'A route shows cache-write tokens on nearly every request and almost no cache reads, although every request uses the same 12,000-token system prompt. What is the most likely cause?',
          options: [
            { id: 'a', text: 'Something before the breakpoint changes each request.' },
            { id: 'b', text: 'The system prompt is too long to be cached by the API, so every request pays to write it again.' },
            { id: 'c', text: 'The route uses streaming, which disables caching on the response tokens of each request.' },
            { id: 'd', text: 'Traffic is too heavy for the cache.' },
          ],
          correct: 'a',
          why: 'Writes on every request with no reads means the cached prefix is never identical twice, typically because a timestamp, request ID, or user value sits before the cache breakpoint, or tools are reordered. A long prompt is cacheable, streaming does not prevent prompt caching, and heavy traffic increases cache hits rather than preventing them.',
        },
        related: { architectLessons: ['4.5'], devLessons: ['dev-cost', 'dev-model-selection'] },
      },
      {
        id: 'ccdvp-6.2',
        explanation: `Latency work starts with a profile: where does the time go between the user's action and a usable result? Without it, teams tune the wrong component.

**Time to first token versus total latency.** Time to first token (TTFT) is how long before output starts; it is driven by input processing (prompt length, cache hits), queueing, and any thinking before visible output. Total latency adds output generation, roughly proportional to output tokens, plus every tool round trip in an agent loop. A chat interface cares most about TTFT; a backend pipeline that needs the whole JSON result cares about total latency.

**Streaming** improves perceived latency for people reading output as it appears. It does not reduce total latency and does nothing for a caller that must wait for the complete response (a parser, a downstream service).

**Cache checkpointing.** Caching long, stable prefixes reduces TTFT because cached input is processed faster. Place breakpoints after the stable part (tools, system prompt, documents), and in multi-turn conversations move the breakpoint forward so earlier turns are reused.

**Parallel tool execution.** When the model requests several independent tools in one turn, run them concurrently in the harness and return all results in one message. A turn with three 800 ms tool calls takes about 800 ms instead of 2.4 seconds. Designing tools so the model can request independent lookups together helps.

**Output length.** Output tokens usually dominate total latency. Ask for shorter formats, cap \`max_tokens\` sensibly, and avoid restating input.

**Effort and thinking.** Higher effort or larger thinking budgets improve hard reasoning but add tokens, which adds time (often before the first visible token). Tune effort per route on evals: lower it where quality holds, keep it where accuracy needs it.

**Model choice and agent turns.** Smaller models are faster per token. In agents, the number of turns matters most: fewer, better-designed tools that return exactly what is needed cut round trips.

Always state the target ("p95 TTFT under 1.5 s for chat"; "p95 total under 10 s for extraction") and verify that a change moves the targeted metric without hurting quality.`,
        example: `An extraction API must return complete JSON in under 6 seconds at p95. Current profile (p95, ms):

\`\`\`text
queue wait           120
input processing   1,400   (14k-token prompt, cache_read 0%)
thinking           1,900   (effort: high)
output generation  4,100   (~900 output tokens, includes restated input text)
tool round trips   2,600   (3 lookups run sequentially)
total             10,120
\`\`\`

Walkthrough:

1. Streaming would not help; the caller parses the full JSON.
2. Output: remove restated text from the schema, cutting output to about 350 tokens (-2,500 ms).
3. Tools: run the three independent lookups in parallel (-1,700 ms).
4. Input: the 12k-token instructions and schema are stable; cache them (-1,000 ms on TTFT).
5. Effort: evals show medium effort keeps accuracy within 0.3 points (-1,100 ms).
6. New p95 is about 3.8 s. Each change was checked on the eval suite before rollout.`,
        mistake: `**Mistake:** enabling streaming to meet a latency target for a backend consumer that needs the complete response.

**Why it is tempting:** streaming is the best-known latency feature, and first tokens arrive sooner.

**How to recognise it:** the consumer still waits for the end of the stream; total latency is unchanged; the profile shows output generation or sequential tool calls dominate.

**Fix:** profile first, then cut what dominates: output length, sequential tool calls, uncached long prefixes, or unnecessary effort. Use streaming where a person reads output as it arrives.`,
        keyPoints: [
          'Profile first: queueing, input processing, thinking, output generation, and tool round trips.',
          'TTFT and total latency are different targets; streaming helps perceived TTFT, not total time.',
          'Output tokens usually dominate total latency; shorten formats and cap length.',
          'Run independent tool calls in parallel; cache long stable prefixes to cut TTFT.',
          'Tune effort per route on evals: lower it where quality holds.',
        ],
        check: {
          id: 'ccdvp-6.2-k',
          stem: 'A chat assistant meets its total-latency target, but users complain it feels slow before any text appears. The 20,000-token system prompt never hits the cache. What should the team do first?',
          options: [
            { id: 'a', text: 'Lower max_tokens so replies are shorter.' },
            { id: 'b', text: 'Switch to a smaller model for every request to speed up generation, regardless of quality.' },
            { id: 'c', text: 'Run the assistant\'s tool calls in parallel within each turn of the conversation.' },
            { id: 'd', text: 'Make the system prompt a stable, cached prefix.' },
          ],
          correct: 'd',
          why: 'The complaint is about time before the first token, and an uncached 20,000-token prefix is processed in full on every request. Caching it cuts that time directly. Shorter replies reduce total time but not the wait before text appears, a blanket model switch risks quality, and parallel tools help only if tool calls are the delay.',
        },
        related: { devLessons: ['dev-api-access', 'dev-prompts-thinking', 'dev-cost'] },
      },
    ],
  },
  // @@NEXT_DOMAIN@@
];
