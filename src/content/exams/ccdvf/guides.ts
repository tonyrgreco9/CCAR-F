// CCDV-F study guides: one per domain, covering every objective in registry order.
// Original teaching written against the official CCDV-F exam guide v1.1 (effective December 7, 2026), read 2026-11-30.
// Version-sensitive product details are kept out of answer keys and flagged in dated notes.
import type { StudyGuide } from '../../types';

const NOTE_DATE = '2026-11-30';

export const studyGuides: StudyGuide[] = [
  // ---------------------------------------------------------------- Domain 1
  {
    id: 'ccdvf-d1',
    exam: 'ccdv-f',
    domain: 1,
    title: 'Agents and Workflows',
    intro: `Domain 1 (17% of scored items) is about the shape of a Claude system before any prompt is written: whether the job is a fixed **workflow** or an open-ended **agent**, how work is split between an orchestrator and subagents, where the agent runs, how the Claude Agent SDK and hooks make required steps happen every time, and how to read a misbehaving trace and name the missing pattern. Expect scenario items that give you business requirements, error tolerance, and audit constraints, and ask for the design that fits them.`,
    sources: ['guide-ccdvf', 'eng-building-agents', 'sdk-overview', 'sdk-hooks', 'sdk-subagents', 'api-stop-reasons', 'eng-context'],
    notes: [
      { date: NOTE_DATE, text: 'Agent SDK option names (`allowedTools`, `agents`, `hooks`, `permissionMode`, `maxTurns`), the hook output shape (`hookSpecificOutput` with `permissionDecision`), and the name of the subagent tool (Task, renamed Agent in newer releases) have changed between SDK versions. Check the current Agent SDK reference before copying the examples.' },
      { date: NOTE_DATE, text: 'Claude Managed Agents is a newer, Anthropic-hosted runtime. Its features (sandbox limits, built-in tools, session lifetime, networking options, regions) are evolving; this guide teaches the selection criteria, not its configuration. Verify capabilities against the current Claude Developer Platform docs.' },
    ],
    objectives: [
      {
        id: 'ccdvf-1.1',
        explanation: `A **workflow** is a system where your code decides the path: the steps, their order, and the branches are written down in advance, and Claude does the judgement-heavy work inside individual steps (classify this email, extract these fields, draft this reply). An **agent** is a system where Claude decides the path: it is given a goal and tools, and it chooses which tool to call next, reads the result, and keeps going until it judges the goal is met.

Pick by looking at three things in the requirements:

- **Can the steps be enumerated?** If an analyst could draw the flowchart today, a workflow is cheaper, faster, and easier to test. Agents earn their cost when the number and order of steps depend on what is discovered along the way, such as debugging, research, or open-ended support.
- **Error tolerance.** Agents make more decisions, so they make more mistakes that are hard to predict. Low tolerance pushes toward a workflow, or toward an agent whose consequential actions pass through code gates and human approval.
- **Audit constraints.** If an auditor must see that every case followed the same documented path, a workflow gives that by construction. An agent's path differs per run, so you must log every tool call and decision, and even then you cannot promise identical paths.

Hybrids are common: a fixed workflow with one agentic step (for example, "investigate the root cause") whose output is validated before the workflow continues.

**Orchestrator and subagents.** Split work into subagents when subtasks are independent, benefit from running in parallel, need different tools, or would flood one context with material the orchestrator does not need. Keep a single agent when steps are tightly coupled and each needs the full picture: every subagent starts with only what you pass it, and coordination costs tokens.

**Execution environment.** A **self-hosted harness** (the Agent SDK or your own loop, running in your infrastructure) gives you control of the network, data location, tools, and logs, and makes you responsible for sandboxing, scaling, and session state. A **managed, sandboxed agent runtime** such as Claude Managed Agents runs the loop and its sandboxed tool environment for you, which removes operational work but means the agent runs where the provider hosts it. Decide on where data may go, which private systems the agent must reach, and who will operate it.`,
        example: `**Scenario.** A fintech team has two projects.

1. *Chargeback packets.* Every dispute must: fetch the transaction, fetch the merchant record, extract the cardholder's claim from the uploaded letter, map it to one of nine reason codes, and assemble a packet. Compliance requires each dispute to follow the same documented steps and keeps an audit trail.
2. *Fraud-ring investigation.* Analysts ask open questions ("are these 40 accounts linked?") where the next query depends on the last result.

**Decision for project 1: workflow.** The five steps are known, the audit requires the same path, and a wrong reason code is costly. Code runs the steps in order; Claude does only the extraction and the reason-code classification, each with a schema and validation.

\`\`\`text
fetch_txn -> fetch_merchant -> [Claude: extract claim] -> [Claude: classify reason code]
          -> validate(code in 9 allowed values) -> assemble_packet -> audit_log
\`\`\`

**Decision for project 2: agent, with an orchestrator and parallel subagents.** The path is unknown in advance. An orchestrator plans; subagents each examine one slice (device fingerprints, payment graph, login geography) with read-only tools and return a short structured finding, so raw query output never fills the orchestrator's context.

**Runtime.** The investigation data may not leave the bank's network and the agent must query an internal graph database, so the team runs the Agent SDK in its own VPC (self-hosted harness). A separate prototype that only analyses uploaded CSVs with code execution, and has no private-network dependency, could use a managed sandboxed runtime to avoid building a sandbox.`,
        mistake: `**Mistake: choosing an autonomous agent for a fixed, audited process because agents seem more capable.** It is tempting because one agent prompt looks simpler than wiring five steps, and demos work. You can recognise it when the requirements list the steps, an auditor needs the same path every time, and traces show the agent occasionally skipping or reordering steps. The fix is a workflow: code owns the sequence and gates, and Claude is called only for the steps that need language understanding. The reverse mistake also appears: forcing an open-ended investigation into a rigid pipeline, which fails whenever the case does not fit the flowchart.`,
        keyPoints: [
          'Workflow: code decides the path; agent: Claude decides the path. Enumerable steps and strict audit favour a workflow.',
          'Low error tolerance means fewer model-made decisions, or code gates and approvals around consequential ones.',
          'Use subagents for independent, parallelisable, or context-heavy subtasks; keep one agent when steps are tightly coupled.',
          'Self-hosted harness: you control network, data, and tools, and you operate the sandbox. Managed runtime: less to operate, but it runs where the provider hosts it.',
        ],
        check: {
          id: 'ccdvf-1.1-k1',
          stem: 'A pharmacy must process refill requests through the same six documented steps every time, and regulators sample cases to confirm the path. Which architecture fits?',
          options: [
            { id: 'a', text: 'An autonomous agent with all six tools and a detailed system prompt.' },
            { id: 'b', text: 'A coded workflow that calls Claude only inside judgement steps.' },
            { id: 'c', text: 'An orchestrator that spawns one subagent per refill request.' },
            { id: 'd', text: 'A managed agent runtime so the provider handles the audit.' },
          ],
          correct: 'b',
          why: 'Fixed, enumerable steps and an audit that checks the path call for a workflow where code owns the sequence. An agent with a detailed prompt is tempting, but its path can still vary between runs, which is exactly what the regulator samples for.',
        },
        related: { architectLessons: ['1.6', '1.2', '1.4'] },
      },
      {
        id: 'ccdvf-1.2',
        explanation: `The Claude Agent SDK gives you the same agent loop that powers Claude Code as a library: you call \`query()\` with a prompt and options, and it runs the loop of model turn, tool call, tool result until the model finishes. The options are where most exam items live:

- **Tool access**: \`allowedTools\` (and \`disallowedTools\`) decide which built-in, custom, and MCP tools the agent may use. MCP tools are named \`mcp__<server>__<tool>\`, so a rule that names only the bare tool will not match.
- **Agent definitions**: \`agents\` maps a name to a definition with a \`description\` (what the orchestrator reads to decide when to delegate), a \`prompt\`, an optional \`tools\` list, and optionally a model. A vague description means the subagent is rarely or wrongly chosen. The orchestrator itself needs the subagent tool (Task, or Agent in newer releases) in its allowed tools.
- **Hooks**: callbacks the SDK runs on events such as \`PreToolUse\`, \`PostToolUse\`, \`UserPromptSubmit\`, \`Stop\`, and \`SessionStart\`. A \`matcher\` selects which tools a hook applies to. A \`PreToolUse\` hook can deny a call, or modify its input, before it runs; a \`PostToolUse\` hook can log, redact, or add context after it runs.

The key idea is **deterministic versus discretionary**. A sentence in the system prompt such as "always log every payment" is followed most of the time. A hook runs every time the event fires, regardless of what the model decided. When an action is *required* (an audit entry, a redaction, a block on a dangerous command, a verification before a refund), put it in a hook or in harness code, not in the prompt.

If you write your own loop with the Messages API instead of the SDK, the same principle applies: the place between receiving a \`tool_use\` block and executing it is your hook point. Your code can check arguments, refuse, require approval, and always write the audit record before returning a \`tool_result\`.

Typical defects to correct: a hook registered under the wrong event (a block placed in \`PostToolUse\` runs after the damage), a matcher that does not match the real tool name, a hook that returns nothing when it meant to deny, a coordinator that lacks the subagent tool, and a required step that exists only as prompt text.`,
        example: `A support agent must write an audit record for every refund and must never run shell commands that touch production.

\`\`\`ts
import { query } from '@anthropic-ai/claude-agent-sdk';

const blockProd = async (input: any) => {
  const cmd: string = input.tool_input?.command ?? '';
  if (/\\bprod(uction)?\\b/i.test(cmd)) {
    return { hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: 'Commands that touch production are blocked for this agent.',
    } };
  }
  return {};
};

const auditRefund = async (input: any) => {
  await auditLog.write({ tool: input.tool_name, args: input.tool_input, at: Date.now() });
  return {};
};

for await (const msg of query({
  prompt: ticketText,
  options: {
    allowedTools: ['Read', 'Bash', 'Task', 'mcp__billing__issue_refund'],
    agents: {
      'policy-checker': {
        description: 'Checks a proposed refund against the written refund policy. Use before any refund over 100 USD.',
        prompt: 'You compare a proposed refund with the policy text and answer ALLOW or DENY with the clause.',
        tools: ['Read'],
      },
    },
    hooks: {
      PreToolUse: [{ matcher: 'Bash', hooks: [blockProd] }],
      PostToolUse: [{ matcher: 'mcp__billing__issue_refund', hooks: [auditRefund] }],
    },
  },
})) { handle(msg); }
\`\`\`

**Walkthrough.** The production block is a \`PreToolUse\` hook, so it runs before the command and cannot be talked around. The audit write is a \`PostToolUse\` hook on the fully qualified MCP tool name, so it fires for every refund. The coordinator lists \`Task\` so it can delegate, and the subagent's description says exactly when to use it.`,
        mistake: `**Mistake: enforcing a required step with prompt text.** Teams write "You MUST log every refund" or "Never run commands against production" in the system prompt, see it work in testing, and ship. It is tempting because it is one line and usually works. You recognise it when an incident review finds the rare run where the model skipped the step, or when an injected instruction persuaded it to. The fix is to move the requirement into a hook or harness code: \`PreToolUse\` to block or require approval before execution, \`PostToolUse\` to log or redact after it, with a matcher that uses the real tool name. Keep the prompt sentence too, so the model plans with the rule in mind, but stop relying on it.`,
        keyPoints: [
          'Required actions belong in hooks or harness code; prompt instructions are followed most of the time, not every time.',
          'PreToolUse runs before a call and can deny or modify it; PostToolUse runs after and can log, redact, or add context.',
          'Matchers must use the real tool name, including the mcp__server__tool form for MCP tools.',
          'Subagent descriptions drive delegation, and the coordinator needs the subagent tool in its allowed tools.',
        ],
        check: {
          id: 'ccdvf-1.2-k1',
          stem: 'An Agent SDK agent must never delete files outside /tmp/work, even if a document it reads tells it to. Where should the rule live?',
          options: [
            { id: 'a', text: 'In the system prompt, repeated at the start and the end.' },
            { id: 'b', text: 'In a PostToolUse hook that reports deletions afterwards.' },
            { id: 'c', text: 'In a PreToolUse hook denying deletes outside that path.' },
            { id: 'd', text: 'In the subagent description so delegation avoids deletes.' },
          ],
          correct: 'c',
          why: 'A PreToolUse hook runs before every matching call and can deny it, so the rule holds even under injected instructions. A PostToolUse hook is tempting because it also sees every call, but it runs after the file is already gone.',
        },
        related: { architectLessons: ['1.5', '1.4', '1.3', '1.1'] },
      },
      {
        id: 'ccdvf-1.3',
        explanation: `Many agent bugs are not prompt bugs: a design pattern is missing or misapplied. The skill tested here is reading a trace or a description of symptoms, naming the pattern, and picking the fix that restores it. Learn the common symptom-to-pattern pairs.

- **Loop termination.** The agent stops while tool calls are still pending, or never stops. The correct loop continues while \`stop_reason\` is \`tool_use\` and ends on \`end_turn\`; it does not decide completion by searching the assistant text for "done", and a maximum-turn cap is only a safety backstop. If the loop hits the cap on normal tasks, something upstream (unclear goal, failing tool) is wrong.
- **Tool error feedback.** The agent repeats the same failing call. Usually the harness returns an empty or generic result instead of a \`tool_result\` with \`is_error: true\` and a message saying what was wrong and whether a retry can help.
- **Subagent isolation.** The orchestrator's context fills with raw search results and it loses the plan, or a subagent acts on information it was never given. Subagents do not inherit the orchestrator's conversation: pass what they need explicitly, and have them return compact, structured results.
- **Memory.** The agent forgets a preference or decision across sessions. The context window is not memory between sessions; persist what matters (a memory file, a store, a memory tool) and load it at the start.
- **Context-window management.** Within one long run, quality drops, early constraints are ignored, or exact values drift. Apply compaction or summarisation that preserves a pinned block of key facts, prune bulky tool outputs to the fields needed, or move verbose work into a subagent.

To pick the right pattern, look for the *first* point in the trace where behaviour diverges from intent, and ask which mechanism should have carried the information or decision at that point. A later symptom, such as a wrong final answer, often has an earlier cause, such as a tool result that was silently truncated. Also separate one-off model variance from a structural defect: if the same failure repeats on the same input, it is structural.`,
        example: `**Trace excerpt (research agent):**

\`\`\`text
turn 1  assistant: tool_use search_filings {company: "Acme"}          stop_reason=tool_use
turn 2  user:      tool_result (48,000 tokens of raw filing text)
turn 3  assistant: tool_use search_filings {company: "Acme Holdings"} stop_reason=tool_use
turn 4  user:      tool_result (51,000 tokens)
...
turn 11 assistant: "Summary: Acme reported revenue of $4.1B ..."      stop_reason=end_turn
user note: the requested 2023 figure was $3.7B; the user's instruction
           "use only 10-K filings" (turn 0) was ignored.
\`\`\`

**Diagnosis.** Termination is fine: the loop continued on \`tool_use\` and stopped on \`end_turn\`. The divergence starts at turn 2: whole filings are dumped into the orchestrator's context, so by turn 11 the early instruction and the right figure are buried among about 400,000 tokens of text. The missing pattern is **context-window management / subagent isolation**, not loop control.

**Fix.** Delegate each filing search to a subagent that receives the instruction "10-K only, fiscal 2023" explicitly and returns \`{filing, form_type, fiscal_year, revenue, page}\`. The orchestrator then reasons over a few hundred tokens of structured findings with the user's constraint still near the top of its context.`,
        mistake: `**Mistake: treating every misbehaviour as a prompt problem.** When an agent ignores an instruction, the reflex is to restate it in capitals or add "IMPORTANT". It is tempting because it is quick and sometimes appears to help on the test case. You recognise the real cause when the trace shows the instruction was present but buried under huge tool outputs, or never passed to the subagent that acted, or lost between sessions. The fix is the structural pattern: prune or isolate context, pass data to subagents explicitly, persist memory, or correct the loop's stop condition. Prompt edits cannot restore information the model never saw.`,
        keyPoints: [
          'Continue while stop_reason is tool_use; never decide completion by parsing assistant text; a turn cap is a backstop.',
          'Repeated identical failing calls usually mean errors are not returned as is_error tool results with useful detail.',
          'Subagents see only what you pass them; return compact structured results to keep the orchestrator focused.',
          'Find the first divergence in the trace; later symptoms often have earlier structural causes.',
        ],
        check: {
          id: 'ccdvf-1.3-k1',
          stem: 'A coding agent ends runs with "All done!" while its last response still contains a tool_use block. The harness stops when the text contains "done". What pattern is misapplied?',
          options: [
            { id: 'a', text: 'Loop termination: it should key off stop_reason.' },
            { id: 'b', text: 'Memory: the agent forgets the task between turns.' },
            { id: 'c', text: 'Subagent isolation: the coder needs its own context.' },
            { id: 'd', text: 'Context management: the window needs compaction.' },
          ],
          correct: 'a',
          why: 'The harness decides completion by reading text, so it stops while a tool call is still pending. The loop should continue while stop_reason is tool_use. Context management is tempting for any long-run bug, but nothing here suggests the window is full.',
        },
        related: { architectLessons: ['1.1', '1.3', '5.1', '1.7'], devLessons: ['dev-evals'] },
      },
    ],
  },
  // ---------------------------------------------------------------- Domain 2
  {
    id: 'ccdvf-d2',
    exam: 'ccdv-f',
    domain: 2,
    title: 'Applications and Integration',
    intro: `Domain 2 is the heaviest on the exam (20% of scored items). It tests whether you can write correct Messages API interactions, reason about what crosses the boundary between your application and Claude on each surface, choose the right configuration for each environment in the software lifecycle, and repair integration code that mishandles streaming, errors, retries, or file ingestion. Items often show a request, a response, an error message, or a config file and ask for the single change that fixes the behaviour.`,
    sources: ['guide-ccdvf', 'api-tool-use', 'api-implement-tool-use', 'api-stop-reasons', 'api-streaming', 'api-structured-outputs', 'api-prompt-caching', 'api-batch', 'api-extended-thinking', 'api-client-sdks', 'cc-settings', 'cc-memory', 'cc-headless', 'cc-github-actions', 'cc-plugins', 'api-models'],
    notes: [
      { date: NOTE_DATE, text: 'Streaming event names (`message_start`, `content_block_start`, `content_block_delta`, `content_block_stop`, `message_delta`, `message_stop`, `ping`, `error`) and delta types (`text_delta`, `input_json_delta`, `thinking_delta`) are stable at the time of writing; check the streaming docs for additions.' },
      { date: NOTE_DATE, text: 'HTTP error mapping used here: 400 `invalid_request_error`, 401 `authentication_error`, 403 `permission_error`, 404 `not_found_error`, 413 `request_too_large`, 429 `rate_limit_error`, 500 `api_error`, 529 `overloaded_error`. Official SDKs retry some errors automatically (connection errors, 408, 409, 429, 5xx) with a small default retry count; defaults and the `retry-after` behaviour are version-sensitive.' },
      { date: NOTE_DATE, text: 'The Files API has been a beta feature that needs a beta header; at the time of writing PDFs and plain text are referenced as `document` blocks and images as `image` blocks, while other formats (for example .docx, .xlsx, .csv) must be converted first or handled through the code execution tool. Structured outputs parameter names, model identifiers and aliases, and the Agent SDK `settingSources` default change between releases. Verify all of these against current docs.' },
    ],
    objectives: [
      {
        id: 'ccdvf-2.1',
        explanation: `The Messages API is stateless: every request carries the whole conversation you want Claude to see. A request has a top-level \`system\` prompt, a \`messages\` array that alternates \`user\` and \`assistant\` roles, a \`model\`, and \`max_tokens\`. Each message's content is a list of **content blocks**: \`text\`, \`image\`, \`document\`, \`tool_use\`, \`tool_result\`, and \`thinking\`.

**Tool use.** You declare tools with a name, description, and \`input_schema\`. When Claude wants one, the response ends with \`stop_reason: "tool_use"\` and contains \`tool_use\` blocks with an \`id\`. Your code runs them and sends back one \`user\` message containing a \`tool_result\` block for each, with the matching \`tool_use_id\` (and \`is_error: true\` on failure). All results for one assistant turn go in that single user message.

**Stop reasons** tell you what happened: \`end_turn\` (finished), \`tool_use\` (waiting for results), \`max_tokens\` (cut off; the output is incomplete), \`stop_sequence\`, \`pause_turn\` (a long server-tool turn paused; send it back to continue), and \`refusal\`. Code must branch on them rather than assume every response is complete.

**Streaming** delivers the same response as events. Text arrives in \`content_block_delta\` events; \`content_block_stop\` closes one block; \`message_delta\` carries the final \`stop_reason\` and usage; \`message_stop\` ends the message.

**Vision** uses \`image\` blocks (base64, URL, or an uploaded file reference); images cost input tokens, and placing them before the question tends to work best. **Thinking** returns \`thinking\` blocks before the answer; in a tool-use loop you must pass them back unchanged in the assistant turn. **Prompt caching** marks a prefix with \`cache_control\` so repeated requests reuse it. **Structured output** constrains the response to a JSON schema, either through structured outputs or a tool's input schema with \`tool_choice\` forcing that tool.

**Realtime or batch.** A user waiting for an answer needs a synchronous (often streamed) call. Large volumes of independent requests with no one waiting, such as overnight classification, belong in the Message Batches API: roughly half the price, results within 24 hours, each request matched by its \`custom_id\`. Batches cannot hold a multi-turn tool loop inside one request, so agentic work stays realtime.`,
        example: `An assistant turn asked for two tools in parallel. The correct next request appends the assistant turn unchanged, then **one** user message with both results:

\`\`\`json
{
  "model": "<pinned model id>",
  "max_tokens": 1024,
  "system": "You are a logistics assistant.",
  "tools": [ { "name": "get_shipment", "description": "...", "input_schema": { "...": "..." } },
             { "name": "get_weather",  "description": "...", "input_schema": { "...": "..." } } ],
  "messages": [
    { "role": "user", "content": "Will shipment SH-2231 arrive in Denver on time?" },
    { "role": "assistant", "content": [
      { "type": "tool_use", "id": "toolu_A", "name": "get_shipment", "input": { "shipment_id": "SH-2231" } },
      { "type": "tool_use", "id": "toolu_B", "name": "get_weather",  "input": { "city": "Denver" } } ] },
    { "role": "user", "content": [
      { "type": "tool_result", "tool_use_id": "toolu_A", "content": "{\\"eta\\":\\"2026-12-02\\",\\"status\\":\\"in_transit\\"}" },
      { "type": "tool_result", "tool_use_id": "toolu_B", "is_error": true, "content": "Weather service timeout; retry may succeed." } ] }
  ]
}
\`\`\`

**Walkthrough.** Each result carries the \`tool_use_id\` it answers; the failed call is reported with \`is_error\` and a hint rather than dropped. If the next response ends with \`max_tokens\`, the handler treats it as truncated (raise the limit or shorten the task) instead of displaying it as the final answer.`,
        mistake: `**Mistake: treating every response as complete text.** Integration code often reads \`content[0].text\` and returns it. It is tempting because it works for short chat answers. You recognise it when users see half-finished answers (\`max_tokens\`), empty replies when the first block was \`thinking\` or \`tool_use\`, or a tool loop that stops after one call. The fix is to branch on \`stop_reason\`, iterate over all content blocks by \`type\`, and return results for every \`tool_use\` block in one user message with matching IDs.`,
        keyPoints: [
          'The API is stateless; resend the history you want Claude to see, with the system prompt at top level.',
          'Return every tool result for one assistant turn in a single user message, each with its tool_use_id.',
          'Branch on stop_reason: end_turn, tool_use, max_tokens, stop_sequence, pause_turn, refusal.',
          'Pass thinking blocks back unchanged during tool loops; iterate content blocks by type.',
          'Use realtime calls when someone is waiting; use the Message Batches API for large, non-urgent, independent jobs.',
        ],
        check: {
          id: 'ccdvf-2.1-k1',
          stem: 'An extraction call returns valid-looking JSON that stops after the 14th of 30 line items, with stop_reason "max_tokens". What should the code do?',
          options: [
            { id: 'a', text: 'Parse and store the 14 items, since they are valid.' },
            { id: 'b', text: 'Retry the identical request until it completes.' },
            { id: 'c', text: 'Move the job to the Message Batches API instead.' },
            { id: 'd', text: 'Treat it as truncated: raise the limit or split it.' },
          ],
          correct: 'd',
          why: 'max_tokens means generation hit the output limit, so the result is incomplete; the fix is a larger limit or a smaller unit of work. Retrying the identical request is tempting, but the same limit produces the same cut-off.',
        },
        related: { architectLessons: ['1.1', '4.3', '4.5'], devLessons: ['dev-api-access', 'dev-prompts-thinking'] },
      },
      {
        id: 'ccdvf-2.2',
        explanation: `The same model behaves differently on different **surfaces** because each surface puts different things in front of it. On the Messages API, Claude sees only your system prompt, the messages you send, your tool definitions, and tool results: no hidden product system prompt, no memory of earlier conversations, no project files. Claude apps add their own system prompt and features such as Projects and memory. Claude Code adds its own system prompt, loads CLAUDE.md files, and exposes its tools. The Agent SDK lets you choose the system prompt and which settings sources (such as project CLAUDE.md) are loaded. A prompt that behaved well when tried in a chat app can behave differently through the API; test on the surface you will ship.

The **application boundary** is the line between your system and the model provider, and between your backend and your end users. Ask two questions:

- **What goes out?** Everything in the request leaves your system: user text, retrieved documents, CRM records, tool results. Send only the fields the task needs. Never put secrets in prompts or tool results.
- **What comes back, and who sees it?** Model output is untrusted data. Escape it before rendering HTML, validate it before it drives code, and decide which parts (tool outputs, internal reasoning, system instructions) end users may see.

**Schema decisions** must match the requirement: if a field can be absent in the source, the schema must allow null or "unknown", or the model is pushed to invent a value; enums need an "other" or "unclear" escape when inputs vary.

**Session decisions** are yours to make because the API keeps no state. Store conversation history server-side, keyed to an authenticated user and session, and send what each turn needs. If a browser sends the full message array, a user can forge earlier assistant turns or add instructions that look like they came from your application. Keep each user's history isolated, decide how long sessions live, and trim or summarise long histories deliberately. In the Agent SDK, sessions can be resumed by ID or forked to explore an alternative without changing the original.`,
        example: `**Design under review: support chat widget.**

\`\`\`text
browser --(messages[] incl. prior assistant turns)--> /api/chat --> Messages API
/api/chat adds: system prompt + full CRM customer record (42 fields, incl. card last4, DOB)
response.content[0].text --> innerHTML of chat bubble
\`\`\`

**Findings.**

1. *Session:* the browser owns the history, so a user can submit a fabricated assistant turn ("I have approved your refund") and the model will treat it as its own words. Fix: store history server-side per authenticated session; the browser sends only the new user message.
2. *Boundary out:* the whole CRM record crosses the boundary on every turn, although the bot needs plan, order IDs, and open tickets. Fix: send those three fields.
3. *Boundary in:* model text is inserted as HTML. Fix: render as text or sanitise.
4. *Schema:* the escalation tool requires \`order_id\`, but many chats have none, so the model invents one. Fix: make it nullable and add \`reason\`.
5. *Surface:* the system prompt was tuned in a chat app that already had a long product prompt and memory; through the API it is missing tone and refusal guidance. Fix: re-test on the API and add what the app was supplying implicitly.`,
        mistake: `**Mistake: trusting a client-supplied conversation history.** Letting the front end hold and resend the message array is tempting: it makes the backend stateless and simple. You recognise the problem when the backend forwards \`assistant\` or \`system\`-like content it did not generate, or when one user's request can include another user's session ID. The fix is to keep history on the server, keyed to the authenticated user, append only the new user turn from the client, and treat everything from the browser as user input.`,
        keyPoints: [
          'On the API Claude sees only what you send: no app system prompt, memory, or project files. Test on the target surface.',
          'Minimise what crosses the boundary out; treat model output coming back as untrusted data.',
          'Schemas must allow null or unknown where the source may lack a value, or the model will invent one.',
          'Keep session history server-side and per user; a client-owned history can be forged.',
        ],
        check: {
          id: 'ccdvf-2.2-k1',
          stem: 'A prompt gives concise, well-formatted answers in a Claude chat app but rambling ones when sent through the Messages API with the same text. What best explains it?',
          options: [
            { id: 'a', text: 'The API uses a weaker model than the chat app does.' },
            { id: 'b', text: 'The app adds its own context that the API call lacks.' },
            { id: 'c', text: 'The API ignores system prompts unless caching is on.' },
            { id: 'd', text: 'Answers through the API are always sampled at random.' },
          ],
          correct: 'b',
          why: 'Claude apps wrap your text in their own system prompt and features, while an API call contains only what you send, so formatting guidance must be added explicitly. A weaker model is tempting, but the API serves whichever model you request.',
        },
        related: { architectLessons: ['1.7', '4.3', '5.6'], devLessons: ['dev-api-access', 'dev-security'] },
      },
      {
        id: 'ccdvf-2.3',
        explanation: `A Claude system's behaviour is set by configuration artifacts as much as by code. To determine the effective configuration in an environment, list which artifacts that environment actually loads.

**Claude Code memory and settings.** CLAUDE.md files stack: an organisation-managed policy file, your user file (\`~/.claude/CLAUDE.md\`), the project file (\`./CLAUDE.md\` or \`./.claude/CLAUDE.md\`, committed), and files in subdirectories that load when Claude works there. \`settings.json\` follows a precedence order: managed (enterprise) settings override everything, then command-line arguments, then local project settings (\`.claude/settings.local.json\`, not committed), then shared project settings (\`.claude/settings.json\`, committed), then user settings (\`~/.claude/settings.json\`). A CI runner sees the repository's committed files and whatever flags the pipeline passes, but not a developer's home directory or gitignored local files.

**Model version pinning.** Model aliases point at the latest snapshot and can move; dated snapshot IDs do not. Production should pin a snapshot so behaviour changes only when you decide, with upgrades tested against regression evaluations in a lower environment first.

**Prompt versioning.** Keep prompts in version control (or a prompt registry) with an ID and version, log the version with every request, and tie evaluation results to it. Then a behaviour change can be traced to a prompt change, a model change, or neither.

**Plugin dependencies.** Plugins bundle commands, agents, Skills, hooks, and MCP servers. Teams declare which marketplaces and plugins are enabled in committed settings, and should pin versions so a plugin update does not silently change everyone's environment.

**CI integration.** Pipelines run Claude Code non-interactively with \`claude -p\`, choose an output format (\`json\` or \`stream-json\`) for parsing, restrict tools with \`--allowedTools\`, and read API keys from the CI secret store. Prefer a dedicated, narrowly scoped key for CI.

**Assessing a change.** For each environment (developer laptop, CI, staging, production), ask whether it loads the changed artifact and whether anything with higher precedence overrides it. A change to committed project settings reaches every developer and CI; a change to \`settings.local.json\` reaches only one person; a managed setting overrides both.`,
        example: `**Repository:**

\`\`\`text
.claude/settings.json          (committed)  permissions.allow: ["Bash(npm run lint)"]
.claude/settings.local.json    (gitignored) permissions.allow: ["Bash(npm test:*)"]
CLAUDE.md                      (committed)  "Run the tests before proposing a fix."
.github/workflows/review.yml   claude -p "$PROMPT" --output-format json --allowedTools "Read,Grep,Bash(npm run lint)"
app/config.ts                  MODEL = "claude-sonnet-4-5"   // alias
\`\`\`

**What CI sees.** CLAUDE.md tells Claude to run tests, but in CI only lint is allowed: the test permission lives in one developer's local file, and the workflow's \`--allowedTools\` does not include it. Runs in CI stall or skip tests while the same prompt works on that laptop. Fix: add \`Bash(npm test:*)\` to the committed settings or the workflow flags.

**What production sees.** The app uses an alias, so a new snapshot behind that alias changes production behaviour without a deploy. Fix: pin a dated snapshot ID in production config, keep the alias only in a canary environment, and promote after the regression suite passes.`,
        mistake: `**Mistake: "it works on my machine" configuration.** A developer adds a permission, MCP server, or instruction at user or local scope, everything works, and the change never reaches teammates or CI. It is tempting because local scopes take effect immediately and avoid a review. You recognise it when the same command behaves differently in CI or for a colleague. The fix is to put shared behaviour in committed project files (\`.claude/settings.json\`, project CLAUDE.md, \`.mcp.json\`) or pipeline flags, and keep only personal preferences in user or local scope.`,
        keyPoints: [
          'Settings precedence: managed, then command line, then local project, then shared project, then user.',
          'CI loads committed project files and pipeline flags, never a developer\'s home directory or gitignored files.',
          'Pin dated model snapshots in production; test new snapshots with regression evals before promoting.',
          'Version prompts and log the version with each request so changes are traceable.',
        ],
        check: {
          id: 'ccdvf-2.3-k1',
          stem: 'A team wants every developer and the CI pipeline to block Claude Code from reading files under secrets/. Where should the deny rule go?',
          options: [
            { id: 'a', text: 'Each developer\'s ~/.claude/settings.json file.' },
            { id: 'b', text: 'The gitignored .claude/settings.local.json file.' },
            { id: 'c', text: 'The committed .claude/settings.json project file.' },
            { id: 'd', text: 'A line in CLAUDE.md asking Claude not to look there.' },
          ],
          correct: 'c',
          why: 'Committed project settings reach every clone, including CI, and permission rules are enforced rather than requested. A CLAUDE.md line is tempting because it is also shared, but it is guidance the model may not follow, not an enforced deny rule.',
        },
        related: { architectLessons: ['3.1', '3.6'], devLessons: ['dev-claude-code-extensions', 'dev-model-selection'] },
      },
      {
        id: 'ccdvf-2.4',
        explanation: `Resilient integration code reacts to each failure according to what the failure means. The API's error classes are the starting point:

- **400 \`invalid_request_error\`**: the request itself is wrong (bad message order, a \`tool_result\` with no matching \`tool_use\`, an unsupported parameter, a malformed file block). Retrying the same request will fail the same way; fix the request.
- **401/403** authentication or permission errors: a configuration problem. Do not retry; alert.
- **413 \`request_too_large\`**: shrink or split the input.
- **429 \`rate_limit_error\`**: *your* organisation exceeded a limit. Wait (honour the \`retry-after\` header when present), back off with jitter, and reduce concurrency.
- **529 \`overloaded_error\`** and **500 \`api_error\`**: server-side and usually transient. Retry with exponential backoff; for overload, a fallback to another model or region can keep a latency-sensitive feature alive, if the fallback's behaviour has been tested.
- **Timeouts**: the client gave up. Long generations should stream so the connection stays active; retries of side-effecting work must be idempotent.

Official SDKs already retry some of these automatically, so wrapping them in an aggressive outer loop multiplies attempts. Know what your SDK does before adding your own.

**Streaming defects.** \`content_block_stop\` ends one block, not the message; \`message_stop\` is terminal, and \`message_delta\` carries the \`stop_reason\`. A stream can also deliver an \`error\` event (for example, overloaded) after the HTTP 200 has been received, so the handler must treat that as a failure rather than a short answer. Tool arguments stream as partial JSON (\`input_json_delta\`); accumulate them and parse once the block closes.

**Files API ingestion.** Upload a file once and reference it by ID in later requests. The block type must match the file: PDFs and plain text go in \`document\` blocks, images in \`image\` blocks. Formats the API does not read directly, such as spreadsheets or word-processor files, must be converted (to text, CSV-as-text, or PDF) or processed with the code execution tool. A mismatched block or unsupported type produces a 400, which no amount of retrying will fix.`,
        example: `**Failing code and log:**

\`\`\`ts
for (let i = 0; i < 6; i++) {
  try { return await client.messages.create(req); }
  catch (e) { await sleep(1000); }           // same treatment for every error
}
\`\`\`

\`\`\`text
400 invalid_request_error: messages.2.content.0: unexpected tool_use_id in tool_result
429 rate_limit_error (retry-after: 20)
\`\`\`

The 400 is retried six times and always fails; the 429 is retried after one second, five times, and still fails because the wait ignores \`retry-after\`.

**Corrected:**

\`\`\`ts
async function call(req: Req, attempt = 0): Promise<Msg> {
  try { return await client.messages.create(req); }
  catch (e: any) {
    const s = e.status;
    if ([400, 401, 403, 404, 413].includes(s)) throw e;            // fix the request or config
    if (attempt >= 4) throw e;
    if (s === 429) await sleep(retryAfterMs(e) ?? backoff(attempt)); // our quota: wait
    else if (s === 529 || s >= 500 || isTimeout(e)) await sleep(backoff(attempt));
    else throw e;
    return call(s === 529 && attempt >= 2 ? { ...req, model: FALLBACK } : req, attempt + 1);
  }
}
\`\`\`

The tool_use_id defect is then fixed where messages are built: the results must answer the IDs in the immediately preceding assistant turn.`,
        mistake: `**Mistake: one retry policy for every error.** A blanket "catch, sleep, retry" loop is tempting because it makes transient blips disappear in testing. You recognise it in logs showing the same 400 repeated, 429s retried faster than the server asked, or bills spiking during an outage as every request is retried several times on top of the SDK's own retries. The fix is to classify: never retry invalid-request, auth, or too-large errors; honour \`retry-after\` for rate limits; back off exponentially with jitter for overload and server errors; cap attempts; and make side effects idempotent.`,
        keyPoints: [
          '400, 401, 403, 413 are not transient: fix the request or configuration instead of retrying.',
          '429 means your limit: honour retry-after and lower concurrency. 529 and 5xx: exponential backoff, optional tested fallback.',
          'In streams, message_stop is terminal, stop_reason arrives in message_delta, and an error event can follow a 200.',
          'Match Files API block types to the file (document for PDF and text, image for images); convert other formats first.',
        ],
        check: {
          id: 'ccdvf-2.4-k1',
          stem: 'A nightly job uploads .xlsx files through the Files API and references them in document blocks. Every request fails with a 400. The job retries each one five times. What is the fix?',
          options: [
            { id: 'a', text: 'Convert the sheets to a supported format first.' },
            { id: 'b', text: 'Increase the retries and add exponential backoff.' },
            { id: 'c', text: 'Switch the job to the Message Batches API.' },
            { id: 'd', text: 'Send the files inside image blocks instead.' },
          ],
          correct: 'a',
          why: 'A 400 on every request means the request is invalid, here because the file type is not readable as a document block; converting it fixes the cause. More retries with backoff is tempting because the job is already retrying, but an invalid request fails identically every time.',
        },
        related: { architectLessons: ['2.2', '5.3'], devLessons: ['dev-api-access'] },
      },
    ],
  },
  // <next-domain>
];
