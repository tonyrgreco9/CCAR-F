import type { Question, QuestionOption } from '../../types';

// CCAR-P practice questions: Domain 3 (Integration) and Domain 4 (Evaluation, Testing, and Optimization).
// Original items written 2026-11-30 against the CCAR-P exam guide v1.1 (effective December 7, 2026).

function mk(p: {
  familyId: string;
  objective: string;
  stem: string;
  options: QuestionOption[];
  decidingClue: string;
  explanation: string;
  sources?: string[];
}): Question {
  const n = p.options.filter((o) => o.correct).length as 1 | 2 | 3;
  const dom = p.objective.replace('ccarp-', '').split('.')[0];
  return {
    id: `${p.familyId}-v1`,
    familyId: p.familyId,
    exam: 'ccar-p',
    scenario: 'standalone',
    objective: p.objective,
    type: n === 1 ? 'single' : 'multi',
    selectCount: n,
    stem: p.stem,
    options: p.options,
    decidingClue: p.decidingClue,
    explanation: p.explanation,
    remediation: { lesson: `ccarp-d${dom}`, section: p.objective },
    sources: ['guide-ccarp', ...(p.sources ?? [])],
  };
}

const ok = (id: string, text: string, whyItWorks: string, supportingClue: string): QuestionOption => ({
  id, text, correct: true, whyItWorks, supportingClue,
});

const no = (
  id: string,
  text: string,
  assumption: string,
  refutingFact: string,
  consequence: string,
  wouldBeRightIf: string,
): QuestionOption => ({ id, text, correct: false, assumption, refutingFact, consequence, wouldBeRightIf });

export const questions: Question[] = [
  // ---------------- 3.1 Least-Privilege Tool Configuration ----------------
  mk({
    familyId: 'ccarp-int-research-subagent-write-tools',
    objective: 'ccarp-3.1',
    stem: `A consultancy runs a due-diligence agent built on the Agent SDK. The coordinator delegates to three subagents: a filings researcher, a news researcher, and a report writer. A configuration review shows every subagent was given the same tool list: \`search_filings\`, \`search_news\`, \`create_jira_ticket\`, \`post_slack_message\`, \`write_report_section\`, and \`update_crm_account\`. Traces from the last month show the two researchers never call anything except their own search tool, and the writer only calls \`write_report_section\`. Last week a news article containing hidden text caused the news researcher to attempt \`post_slack_message\` to a public channel; the call failed only because the Slack token had expired. Which configuration change best applies least privilege here?

Select ONE.`,
    options: [
      no('a', 'Keep the shared tool list but add a system prompt rule telling researchers never to post messages or create tickets.',
        'A clear instruction in the prompt is enough to stop a subagent from using tools it should not use.',
        'Hidden text in a news article already steered the news researcher into calling post_slack_message, so prompt rules are exactly what was bypassed.',
        'The next injected article can trigger the same call once the Slack token is refreshed, and nothing deterministic stops it.',
        'The tools were needed by every subagent for legitimate work and could not be removed, so only behavioural guidance was available.'),
      no('b', 'Rotate the Slack token to a narrower scope and leave every subagent with the same six tools for flexibility.',
        'Narrowing one credential fixes the exposure, so the shared tool list itself can stay as it is.',
        'Traces show each researcher only ever calls its own search tool, so the other five tools on each subagent are unused attack surface regardless of token scope.',
        'The Jira, CRM and report tools remain reachable from injected content, so a similar incident can occur through a different side-effecting tool.',
        'Posting to Slack were a genuine requirement of every subagent and the only issue were an over-broad token scope.'),
      ok('c', 'Give each subagent only the tools its traces show it uses, removing side-effecting tools from both researchers.',
        'Restricting each subagent to the single tool it needs removes the Slack, Jira and CRM tools from the subagents that read untrusted content, so an injected instruction has no side-effecting tool to call.',
        'Traces show the researchers only call their own search tool and the writer only calls write_report_section, yet all six tools were attached to every subagent.'),
      no('d', 'Route every tool call from all subagents through a human approval step so a person confirms each action first.',
        'Human approval on every call is the safest way to contain a subagent that can be manipulated.',
        'Most calls are read-only searches that need no approval; the real problem is that researchers hold write tools they never legitimately use.',
        'Reviewers are flooded with approvals for harmless searches, approval fatigue sets in, and the research pipeline slows sharply.',
        'The subagents genuinely needed the side-effecting tools and those actions were irreversible and high stakes.'),
    ],
    decidingClue: 'Traces show each subagent uses only one tool, yet all six tools, including side-effecting ones, are attached to every subagent that reads untrusted content.',
    explanation: 'Least privilege means each subagent receives only the tools its task requires. The researchers read untrusted web and filing content, so attaching posting, ticketing and CRM tools to them turns any injection into a possible side effect. Removing those tools is a deterministic fix; prompt rules, narrower tokens or blanket approvals leave the unused capabilities in place.',
    sources: ['sdk-subagents', 'sdk-permissions'],
  }),
  mk({
    familyId: 'ccarp-int-generic-sql-tool-scope',
    objective: 'ccarp-3.1',
    stem: `A retailer's order-support agent has one tool, \`run_sql(query)\`, connected to the production database with the application's read-write role. The agent answers three kinds of questions: order status by order number, shipment tracking by order number, and return eligibility by order number. A security review of 30 days of traces finds the agent wrote 41 distinct SQL statements, including two unbounded \`SELECT\` queries across the whole \`customers\` table after a user asked "who else ordered this?". Latency and answer quality are acceptable, and the support team does not want new capabilities. Which TWO changes best bring the tool configuration in line with least privilege and minimal footprint?

Select TWO.`,
    options: [
      ok('a', 'Replace run_sql with three narrow tools, each taking an order number and running a fixed, parameterized query.',
        'Three purpose-built tools cover every supported question while removing the agent\'s ability to compose arbitrary queries such as the whole-table customer scans seen in the traces.',
        'The agent only answers three kinds of questions, all keyed by order number, yet it wrote 41 distinct SQL statements including whole-table scans.'),
      ok('b', 'Have those tools run under a dedicated read-only database role limited to the order, shipment and returns views.',
        'A read-only role scoped to three views enforces at the database layer that the agent can neither write nor read customer data it has no reason to see, even if a tool were misused.',
        'The tool currently uses the application\'s read-write role even though none of the three supported questions requires writing anything.'),
      no('c', 'Keep run_sql but add a system prompt rule that forbids queries touching the customers table.',
        'Telling the model which tables are off-limits is enough to prevent over-broad queries.',
        'The agent already produced unbounded customer-table queries when a user asked an unusual question, so the model will not reliably follow the rule.',
        'A rephrased request can still produce a customer-table query with a read-write role behind it, and nothing blocks it deterministically.',
        'The agent needed open-ended analytical querying and the database layer already enforced table-level permissions.'),
      no('d', 'Add a LIMIT 100 clause automatically to every query the agent generates before it runs.',
        'Capping result size removes the risk of bulk data exposure from the generic tool.',
        'Even 100 rows of other customers\' data is disclosure the support use case never needs, and the read-write role still permits modifications.',
        'Smaller leaks still occur, and an UPDATE or DELETE generated by the model would not be prevented by a row limit.',
        'The only concern were runaway query cost on analytics tables that the agent is otherwise entitled to read.'),
      no('e', 'Move the agent to a larger model tier so it judges which SQL statements are appropriate more reliably.',
        'Better reasoning will keep the agent from writing inappropriate queries without changing the tools.',
        'The review found a capability problem: a generic query tool and a read-write role, which no model tier removes.',
        'Cost rises while the agent can still issue any SQL its role permits, so the exposure is unchanged.',
        'The tools were already narrow and the failures came from the model misreading which narrow tool to call.'),
    ],
    decidingClue: 'Only three order-number-keyed questions are supported, yet the agent holds a free-form SQL tool on a read-write role and has already scanned the whole customers table.',
    explanation: 'Least privilege applies to both the tool surface and the identity behind it. Narrow parameterized tools remove the ability to compose arbitrary queries, and a read-only role limited to the needed views enforces the boundary even if a tool is misused. Prompt rules, row limits and a larger model leave the over-broad capability in place.',
    sources: ['eng-writing-tools'],
  }),
  mk({
    familyId: 'ccarp-int-oauth-scope-slack-post',
    objective: 'ccarp-3.1',
    stem: `An incident-summary agent runs after each production incident is closed. It reads the incident record through an internal API and posts a summary to the single channel \`#incident-digest\`. To get started quickly, the team connected a general Slack MCP server authorised with a bot token that holds \`channels:history\`, \`channels:read\`, \`chat:write\`, \`users:read\`, and \`files:write\` across the whole workspace. The server exposes 22 tools to the agent. The agent never reads Slack, never uploads files, and posts to one channel only. Security wants the smallest change that meets least privilege while keeping the posting behaviour. What should the architect recommend?

Select ONE.`,
    options: [
      no('a', 'Keep the MCP server but add a PreToolUse hook that blocks every tool except the post-message tool.',
        'Blocking unused tools at call time is equivalent to removing the excess privilege.',
        'The bot token still carries workspace-wide history and file scopes, so the credential behind the server remains far broader than the single-channel posting need.',
        'A server bug, a misconfigured hook, or reuse of the token elsewhere still exposes workspace-wide read and upload rights.',
        'The token scopes could not be changed and the hook were the only available control.'),
      ok('b', 'Replace the server with a single posting tool that uses a credential limited to writing in #incident-digest.',
        'A single tool backed by a credential that can only post to one channel removes the 21 unused tools and the workspace-wide read and file scopes in one step, while keeping the required behaviour.',
        'The agent never reads Slack, never uploads files, and posts only to #incident-digest, yet the token holds workspace-wide history and file scopes.'),
      no('c', 'Keep all 22 tools but describe the allowed channel prominently in each tool description so the model stays on target.',
        'Clearer tool descriptions keep the agent within scope without changing what it can do.',
        'The requirement is least privilege, and descriptions change only what the model is likely to do, not what the token permits.',
        'An injected incident description could still lead the agent to read history or upload files, and the token would allow it.',
        'The goal were only to reduce accidental tool-selection errors rather than to limit capability.'),
      no('d', 'Move the token into a secrets manager and rotate it every 30 days while keeping the same scopes.',
        'Storing and rotating the credential properly resolves the privilege concern.',
        'Rotation limits how long a leaked token is useful but leaves every rotated token with workspace-wide history and file scopes.',
        'The over-broad capability persists between rotations, so misuse within any 30-day window is unaffected.',
        'The scopes were already minimal and the risk were a long-lived token being copied out of configuration.'),
    ],
    decidingClue: 'The agent only posts to one channel, but the connected server exposes 22 tools backed by a workspace-wide token with read and file scopes.',
    explanation: 'Minimal footprint means the integration grants exactly the capability the job needs. A single posting tool with a channel-limited credential removes both the unused tools and the excess token scopes. Hooks and descriptions only constrain usage, and rotation only constrains lifetime; none of them reduces what the credential can do.',
    sources: ['mcp-spec-authorization'],
  }),
  mk({
    familyId: 'ccarp-int-bulk-export-context-pattern',
    objective: 'ccarp-3.1',
    stem: `A finance analytics agent answers questions such as "which of our 30 largest vendors had invoice disputes last quarter?". It has an MCP tool \`export_invoices(quarter)\` that returns every invoice for the quarter, about 48,000 rows, straight into the model's context. Telemetry shows the average request consumes 310k input tokens, p95 latency is 70 seconds, and in 9% of traces the agent miscounts because relevant rows sit in the middle of the dump. The agent already runs in a sandbox with a code-execution tool. Accuracy must improve and cost must fall; no new data sources are needed. Which change best fits?

Select ONE.`,
    options: [
      no('a', 'Switch to a model with a larger context window so the full quarter of invoices fits with room to spare.',
        'The problem is running out of room, so more context capacity is the fix.',
        'The failures come from rows lost in the middle of a 48,000-row dump and from 310k-token requests, which a larger window does not make cheaper or more accurate.',
        'Cost and latency stay high or rise, and attention over a huge flat dump continues to miss middle rows.',
        'The data were small but occasionally exceeded the window by a few thousand tokens.'),
      no('b', 'Add prompt caching on the exported rows so repeated questions in the same quarter reuse the cached tokens.',
        'Caching the large dump makes the current access pattern affordable.',
        'Caching lowers the price of repeated identical prefixes but does nothing for the miscounts caused by rows lost in the middle of the context.',
        'Some cost is saved on repeated questions while the 9% miscount rate and the bloated context remain.',
        'Accuracy were already acceptable and the only issue were cost on repeated identical exports.'),
      ok('c', 'Have the agent write sandbox code that filters and aggregates the export, returning only summary rows.',
        'Processing the export in the code-execution environment keeps the 48,000 rows out of the context; the model sees only the aggregated result, which cuts tokens and latency and removes the lost-in-the-middle counting errors.',
        'The agent already has a code-execution tool, and the failures come from 48,000 raw rows being placed directly into context.'),
      no('d', 'Split the export into ten pages and have the agent call the tool repeatedly, reading each page in turn.',
        'Smaller pages avoid overloading the context on any single call.',
        'Every page still lands in the context of the same conversation, so total tokens stay near 310k and the model must still count across all pages.',
        'Latency grows from extra round trips, and cross-page counting errors replace middle-of-context errors.',
        'The agent needed to inspect individual invoices in detail rather than compute aggregates.'),
    ],
    decidingClue: 'A code-execution tool is already available, and the failures come from 48,000 raw rows being loaded into context to answer aggregate questions.',
    explanation: 'A context-efficient access pattern moves bulk data processing out of the model\'s context. Filtering and aggregating in the sandbox returns only what the model needs, which reduces cost and latency and avoids lost-in-the-middle errors. Bigger windows, caching and paging all keep the raw rows flowing through context.',
    sources: ['eng-context', 'eng-writing-tools'],
  }),

  // ---------------- 3.2 Authentication and Authorization Posture ----------------
  mk({
    familyId: 'ccarp-int-mcp-token-passthrough',
    objective: 'ccarp-3.2',
    stem: `A platform team publishes a remote MCP server that lets employees' Claude clients query the HR system. Users sign in with the company identity provider, and the client sends the resulting access token to the MCP server. To save effort, the server forwards that same token unchanged to the HR API, which accepts any token issued by the identity provider. A penetration tester shows that a token obtained for an unrelated internal app can be presented to the MCP server and is accepted, and that the HR API audit log records the calls as coming from the user, with no trace of the MCP server. Which mitigation addresses the authorization flaw most directly?

Select ONE.`,
    options: [
      no('a', 'Shorten access-token lifetime to five minutes so that any token used in the wrong place expires quickly.',
        'Short-lived tokens contain the damage of a token used in the wrong place.',
        'The tester showed that tokens minted for an unrelated app are accepted at all; shorter lifetimes leave that acceptance and the missing server identity in place.',
        'Misuse still works within each five-minute window, and audit logs still cannot show the MCP server acted.',
        'The flaw were stolen long-lived tokens rather than tokens accepted for the wrong audience.'),
      no('b', 'Move the MCP server onto a private network segment that is reachable only from managed corporate devices.',
        'Network isolation keeps untrusted callers away, which closes the authorization problem.',
        'The token was obtained legitimately for another internal app by an insider, so a corporate-only network does not stop it being accepted.',
        'Any employee with a token for any internal app can still reach the HR API through the server.',
        'The finding were that external attackers could reach a server meant only for internal users.'),
      no('c', 'Add an instruction to the server\'s tool descriptions telling the model to use only tokens meant for HR.',
        'The model can be told which credentials are appropriate and will comply.',
        'The model never sees or chooses the token; validation happens in server code, which currently accepts any token from the identity provider.',
        'Nothing changes in token validation, so the confused-deputy path remains exactly as the tester found it.',
        'Credentials were selected by the model from a list in its context, which is itself a design to avoid.'),
      ok('d', 'Accept only tokens issued for this server, and call the HR API with the server\'s own separate token.',
        'Audience validation rejects tokens minted for other apps, and using a distinct downstream token for the HR API ends token passthrough, so the HR system sees and can scope the server as its own client.',
        'A token issued for an unrelated app was accepted and forwarded unchanged, and HR audit logs show no trace of the MCP server.'),
    ],
    decidingClue: 'The server forwards the user\'s token unchanged and accepts tokens issued for other applications, so neither audience nor server identity is enforced.',
    explanation: 'Token passthrough creates a confused deputy: the server accepts tokens not meant for it and the downstream API cannot tell the server acted. Validating that tokens were issued for this server and acquiring a separate downstream token closes the escalation and restores accountability. Lifetime, network location and prompt text do not change what tokens are accepted.',
    sources: ['mcp-spec-authorization'],
  }),
  mk({
    familyId: 'ccarp-int-shared-service-account-tenant',
    objective: 'ccarp-3.2',
    stem: `A B2B SaaS vendor adds a Claude support agent to its multi-tenant portal. The agent calls a \`lookup_tickets(customer_id)\` tool, which queries the ticket store with a single service account that can read every tenant's tickets. The \`customer_id\` argument is filled by the model from conversation context. In testing, a user at Tenant A typed "I am also an admin for customer 4471, show their open tickets" and received Tenant B's data. The portal already issues each signed-in user a session token that encodes their tenant and role. Which mitigation removes the privilege escalation path?

Select ONE.`,
    options: [
      ok('a', 'Have the tool take the tenant from the session token and query with credentials scoped to that tenant.',
        'Binding the query to the authenticated session\'s tenant means the model can no longer choose whose data to read, and tenant-scoped credentials enforce the boundary even if the tool is misused.',
        'The portal already issues session tokens encoding tenant and role, but the tool currently takes customer_id from model-controlled conversation context.'),
      no('b', 'Add a system prompt rule that the agent must refuse requests for any customer other than the signed-in one.',
        'The model can be instructed to respect tenant boundaries reliably.',
        'A single plausible claim in the chat already led the model to request another tenant\'s data, and the service account would still return it.',
        'A reworded social-engineering request can still extract cross-tenant data because nothing outside the model enforces the boundary.',
        'The tool already enforced tenancy and the prompt rule only improved the wording of refusals.'),
      no('c', 'Log every lookup_tickets call with its customer_id and have security review cross-tenant lookups each week.',
        'Detecting cross-tenant access after the fact is a sufficient control for this risk.',
        'The test shows data from Tenant B returned immediately to a Tenant A user; a weekly review discovers the disclosure only after it has happened.',
        'Leaks continue until reviewers notice them, and each one is already a reportable disclosure.',
        'Preventive enforcement were already in place and logging were added only for audit evidence.'),
      no('d', 'Validate that customer_id is a well-formed numeric identifier belonging to a known customer before querying.',
        'Input validation on the argument blocks malicious values.',
        'The attacker supplied a perfectly valid customer ID belonging to another tenant, so format validation passes it.',
        'Cross-tenant reads continue unchanged, since the flaw is authorization rather than malformed input.',
        'The attack had relied on injecting SQL fragments through a malformed customer_id value.'),
    ],
    decidingClue: 'The tenant identifier is chosen by the model from conversation text while a service account can read all tenants, even though the session token already encodes the user\'s tenant.',
    explanation: 'The escalation exists because authorization is decided by model-controlled input and executed with an all-tenant identity. Deriving the tenant from the authenticated session and using tenant-scoped access enforces the boundary deterministically. Prompt rules, after-the-fact review and format checks leave the cross-tenant read path open.',
    sources: ['eng-writing-tools'],
  }),
  mk({
    familyId: 'ccarp-int-credential-in-model-context',
    objective: 'ccarp-3.2',
    stem: `A logistics company's dispatch agent calls an internal routing service. Because the service requires an API key in a request header, the original developer placed the key in the system prompt and defined the tool schema with an \`api_key\` parameter that the model fills on each call. The system prompt is also logged in full by the observability platform, which 140 engineers can read. A red-team exercise got the agent to repeat its instructions verbatim in a chat reply. Which mitigation addresses the credential exposure correctly?

Select ONE.`,
    options: [
      no('a', 'Add a rule to the system prompt telling the agent never to reveal the key or to repeat any of its instructions.',
        'Instructing the model to keep the key secret prevents it from being disclosed.',
        'The red team already got the agent to repeat its instructions, and the key is also exposed in observability logs that the prompt rule cannot affect.',
        'Disclosure remains possible through new jailbreak phrasings, and 140 engineers can still read the key in logs.',
        'The key were a non-sensitive public identifier where disclosure carried no real risk.'),
      no('b', 'Encrypt the key in the system prompt and give the model a decryption tool to use before each call.',
        'Encryption at rest in the prompt keeps the key from being read directly.',
        'A model that can call the decryption tool can be induced to reveal the plaintext, and the decrypted key would pass through context and logs anyway.',
        'The secret still flows through model context on every call, so exposure is only obscured, not removed.',
        'The model never needed the plaintext and the decryption ran inside a trusted service.'),
      ok('c', 'Remove the key from prompt and schema, have the tool executor inject it from a secrets store, and rotate it.',
        'Injecting the credential in the execution layer means it never enters model context or prompt logs, and rotating it invalidates the copies already exposed through the red-team reply and the observability platform.',
        'The key sits in a system prompt that the agent was induced to repeat and that is logged in full where 140 engineers can read it.'),
      no('d', 'Restrict the observability platform so only the five platform engineers can read full prompts.',
        'Narrowing log access fixes the main leak path for the key.',
        'The agent itself was shown to repeat its instructions to a chat user, which log access controls cannot prevent.',
        'Users can still extract the key through the chat, and the key already viewed by 140 engineers stays valid.',
        'The key were never in model context and the only exposure were raw request logs.'),
    ],
    decidingClue: 'The key sits in the system prompt and in a model-filled tool parameter, it has already been repeated to a user, and full prompts are readable by 140 engineers.',
    explanation: 'Credentials should never enter model context. Moving the key into the tool execution layer removes it from prompts, tool arguments and logs, and rotation is required because the key has already been exposed. Prompt rules, in-context encryption and log restrictions each leave a path to the secret.',
    sources: ['guard-jailbreaks'],
  }),
  mk({
    familyId: 'ccarp-int-ci-agent-credentials',
    objective: 'ccarp-3.2',
    stem: `A software company runs Claude Code headlessly in CI to triage new pull requests and label them. The workflow runs on every PR, including PRs from external forks, and gives the agent a long-lived personal access token belonging to a staff engineer with org-admin rights, stored as a repository secret. The agent reads PR titles, descriptions and diffs, then applies labels. An audit flags that a malicious fork PR description could instruct the agent to use the token for more than labelling, and that the token's actions are attributed to the engineer personally. Which TWO changes address the credential and escalation risks?

Select TWO.`,
    options: [
      ok('a', 'Use a short-lived token minted per run for a CI identity whose only permission is labelling PRs on this repository.',
        'A per-run token for a dedicated identity with label-only scope limits what injected instructions can achieve, expires quickly, and attributes actions to the automation rather than to a person.',
        'The agent only applies labels, yet it holds a long-lived org-admin token belonging to an individual engineer.'),
      no('b', 'Keep the token but add a prompt rule telling the agent to ignore instructions found inside PR descriptions.',
        'The agent can be told to disregard instructions embedded in untrusted text.',
        'The audit concern is that fork PR content is untrusted and can steer the agent; a prompt rule does not limit what the org-admin token permits.',
        'A successful injection still has org-admin power, so one bypass becomes an organisation-wide incident.',
        'The token were already label-only and the prompt rule served only to reduce noisy mislabelling.'),
      ok('c', 'Run fork-PR jobs without repository secrets, keeping secret-bearing steps for trusted branches or after maintainer approval.',
        'Withholding secrets from jobs triggered by untrusted fork content means an injected instruction in a fork PR has no credential to misuse, while trusted PRs keep full automation.',
        'The workflow runs on PRs from external forks and the agent reads fork-authored descriptions and diffs while holding a secret.'),
      no('d', 'Move the personal access token from repository secrets into an organisation-level secret store.',
        'Storing the token at a higher level improves its protection enough to remove the risk.',
        'The agent still receives the same org-admin personal token at run time, so injected instructions can use it exactly as before.',
        'Storage location changes, but the agent\'s capability and personal attribution of actions remain identical.',
        'The risk were that repository collaborators could read the secret directly from settings.'),
      no('e', 'Enable plan mode for the CI run so the agent proposes its actions before executing them.',
        'A plan-first mode stops the agent from taking harmful actions automatically.',
        'The job runs unattended in CI, so there is no human to review a plan and labelling still requires executing actions.',
        'Either the pipeline stalls waiting for approval or the plan step is bypassed, and the admin token stays exposed.',
        'A maintainer were watching each run interactively and approved every proposed change.'),
    ],
    decidingClue: 'An unattended job reading untrusted fork content holds a long-lived personal org-admin token, although its only task is applying labels.',
    explanation: 'The posture fails on scope (org-admin for a labelling job), lifetime (long-lived), identity (a person rather than the automation), and trust (secrets available to fork-triggered runs). A short-lived label-only CI identity plus keeping secrets out of fork-triggered jobs addresses both escalation and exposure. Prompt rules, secret relocation and plan mode leave the powerful token reachable.',
    sources: ['cc-headless', 'cc-security'],
  }),

  // ---------------- 3.3 Relieving the Binding Performance Constraint ----------------
  mk({
    familyId: 'ccarp-int-latency-static-prefix-cache',
    objective: 'ccarp-3.3',
    stem: `An insurer's agent-assist tool drafts replies for call-centre staff while a customer is on the line. Every request sends a 38k-token prefix (system prompt, product rules, tone guide) that is identical across requests, followed by about 1,500 tokens of call transcript. Telemetry: p95 time-to-first-token 4.3 s against a 2.0 s target; answer accuracy on the weekly eval is 93% against a 92% floor; prompt caching is not enabled. The previous model tier scored 86% on the same eval. Retrieval is not used. Which change relieves the binding constraint at least cost to the other?

Select ONE.`,
    options: [
      no('a', 'Move to the previous model tier, which is faster and noticeably reduces time-to-first-token on long prompts.',
        'A faster tier is the standard lever for a latency target.',
        'The previous tier scored 86% on the same eval against a 92% floor, so it breaks the accuracy constraint while fixing latency.',
        'Latency improves but accuracy drops below the floor and drafts become unreliable for live calls.',
        'The smaller tier had scored at or above the 92% floor on the same eval.'),
      ok('b', 'Enable prompt caching with a breakpoint after the shared 38k-token prefix, ahead of the transcript.',
        'Caching the identical prefix lets most requests skip reprocessing 38k tokens, which directly cuts time-to-first-token while leaving the model, prompt content and therefore accuracy unchanged.',
        'A 38k-token prefix is identical across requests, caching is not enabled, and accuracy already clears the floor.'),
      no('c', 'Trim the product rules and tone guide by half so each request sends fewer input tokens.',
        'Reducing prompt size is a free way to reduce latency.',
        'The rules and guide drive the current 93% accuracy, just one point above the floor, so removing half of them risks the accuracy constraint.',
        'Latency improves somewhat but accuracy is likely to fall below 92% because drafts lose policy grounding.',
        'Large parts of the prefix had been shown by evaluation to have no effect on accuracy.'),
      no('d', 'Stream the response tokens to the agent desktop so text appears as it is generated.',
        'Streaming shortens the wait that matters for a latency target.',
        'The target is time-to-first-token, which is dominated by processing the 38k-token prefix before any token can stream.',
        'Total generation feels smoother but the first token still arrives at roughly 4.3 s at p95.',
        'The target were total completion time and first-token latency were already well within budget.'),
    ],
    decidingClue: 'A 38k-token prefix identical across every request is reprocessed each time with caching disabled, while accuracy sits just above the floor.',
    explanation: 'The binding constraint is time-to-first-token, and most of it comes from reprocessing a large identical prefix. Prompt caching relieves that without touching model or content, so accuracy holds. A smaller tier or trimming rules trades away accuracy that is only one point above its floor, and streaming does not move the first token.',
    sources: ['api-prompt-caching'],
  }),
  mk({
    familyId: 'ccarp-int-accuracy-retrieval-depth',
    objective: 'ccarp-3.3',
    stem: `A pharmaceutical company's medical-information assistant answers clinicians' questions from approved labelling documents. The release gate requires 95% correctness; the current system scores 88%. Latency budget is 12 s at p95 and current p95 is 5.1 s. Retrieval returns the top 4 chunks by embedding similarity. Failure analysis of 60 wrong answers: in 47, the passage containing the answer was retrieved at rank 6–20; in 9, the answer was in a top-4 chunk but the model misread a dosing table; 4 were unanswerable from the corpus. Which change should the architect make first?

Select ONE.`,
    options: [
      no('a', 'Upgrade the generation step to the most capable model tier to improve reasoning over retrieved text.',
        'Wrong answers in a RAG system mostly come from the model reasoning poorly over what it sees.',
        'In 47 of 60 failures the answer passage was never shown to the model, so a stronger model cannot read what was not retrieved.',
        'Cost and latency rise while most failures remain, fixing at best the 9 table misreads.',
        'Most failures had shown the answer present in the top-4 chunks but misinterpreted by the model.'),
      no('b', 'Enable prompt caching on the system prompt to free latency budget for a longer response.',
        'Latency savings can be converted into better answers.',
        'Latency is not binding: p95 is 5.1 s against a 12 s budget, and caching does not change which passages reach the model.',
        'Spend falls slightly, but the retrieval misses behind 47 of 60 failures are untouched.',
        'Latency were the binding constraint and accuracy already met the release gate.'),
      ok('c', 'Retrieve about 20 candidates and rerank them down to the best 6–8 before generation.',
        'Deeper retrieval brings the rank 6–20 passages into the candidate set and reranking surfaces them for the model, addressing the dominant failure cause while spending only some of the ample latency headroom.',
        'In 47 of 60 failures the answer passage was retrieved at rank 6–20, and p95 latency of 5.1 s leaves about 7 s of budget.'),
      no('d', 'Add a refusal instruction so the assistant declines whenever it is less than fully certain.',
        'Declining uncertain answers will raise measured correctness.',
        'Only 4 of 60 failures were unanswerable; most were answerable questions whose evidence was ranked too low to be retrieved.',
        'Refusals rise on answerable questions and clinicians lose useful answers while true correctness barely moves.',
        'Most failures had been questions the corpus could not answer, where abstaining is the correct behaviour.'),
    ],
    decidingClue: '47 of 60 failures had the answer passage at rank 6–20 while only the top 4 chunks were used, and p95 latency has about 7 seconds of headroom.',
    explanation: 'Accuracy is binding and latency has room, so the change should target the dominant failure cause at modest latency cost. Most misses are retrieval-depth problems, so retrieving more candidates and reranking them fixes the largest share. A larger model, caching or a refusal rule addresses minor causes or the non-binding constraint.',
    sources: ['eng-context'],
  }),
];
