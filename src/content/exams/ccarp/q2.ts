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
      no('a', 'Keep the shared tool list but add a prompt rule telling researchers never to post messages or create tickets.',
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
      ok('a', 'Replace run_sql with three narrow tools, each running a fixed parameterized query keyed by order number.',
        'Three purpose-built tools cover every supported question while removing the agent\'s ability to compose arbitrary queries such as the whole-table customer scans seen in the traces.',
        'The agent only answers three kinds of questions, all keyed by order number, yet it wrote 41 distinct SQL statements including whole-table scans.'),
      ok('b', 'Run those tools under a read-only database role limited to the order, shipment and returns views.',
        'A read-only role scoped to three views enforces at the database layer that the agent can neither write nor read customer data it has no reason to see, even if a tool were misused.',
        'The tool currently uses the application\'s read-write role even though none of the three supported questions requires writing anything.'),
      no('c', 'Keep run_sql but add a system prompt rule that forbids any query touching the customers table or its columns.',
        'Telling the model which tables are off-limits is enough to prevent over-broad queries.',
        'The agent already produced unbounded customer-table queries when a user asked an unusual question, so the model will not reliably follow the rule.',
        'A rephrased request can still produce a customer-table query with a read-write role behind it, and nothing blocks it deterministically.',
        'The agent needed open-ended analytical querying and the database layer already enforced table-level permissions.'),
      no('d', 'Automatically append a LIMIT 100 clause to every query the agent generates before the database runs it.',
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
      ok('a', 'Use a short-lived per-run token for a CI identity whose only permission is labelling PRs on this repository.',
        'A per-run token for a dedicated identity with label-only scope limits what injected instructions can achieve, expires quickly, and attributes actions to the automation rather than to a person.',
        'The agent only applies labels, yet it holds a long-lived org-admin token belonging to an individual engineer.'),
      no('b', 'Keep the token but add a prompt rule telling the agent to ignore instructions found inside PR descriptions.',
        'The agent can be told to disregard instructions embedded in untrusted text.',
        'The audit concern is that fork PR content is untrusted and can steer the agent; a prompt rule does not limit what the org-admin token permits.',
        'A successful injection still has org-admin power, so one bypass becomes an organisation-wide incident.',
        'The token were already label-only and the prompt rule served only to reduce noisy mislabelling.'),
      ok('c', 'Give fork-PR jobs no repository secrets; run secret-bearing steps only for trusted branches or after maintainer approval.',
        'Withholding secrets from jobs triggered by untrusted fork content means an injected instruction in a fork PR has no credential to misuse, while trusted PRs keep full automation.',
        'The workflow runs on PRs from external forks and the agent reads fork-authored descriptions and diffs while holding a secret.'),
      no('d', 'Move the personal access token from repository secrets into an organisation-level secret store with stricter access policy.',
        'Storing the token at a higher level improves its protection enough to remove the risk.',
        'The agent still receives the same org-admin personal token at run time, so injected instructions can use it exactly as before.',
        'Storage location changes, but the agent\'s capability and personal attribution of actions remain identical.',
        'The risk were that repository collaborators could read the secret directly from settings.'),
      no('e', 'Enable plan mode for the CI run so the agent proposes its labelling and other actions before executing them.',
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
  mk({
    familyId: 'ccarp-int-latency-parallel-calls',
    objective: 'ccarp-3.3',
    stem: `A retailer's returns assistant handles each customer message with a fixed chain of calls:

\`\`\`
1. classify_intent(message)          p95 1.6 s
2. extract_order_details(message)    p95 1.7 s
3. fetch_return_policy(intent)       p95 0.2 s  (database, no model)
4. draft_reply(intent, order, policy) p95 2.4 s
end-to-end p95: 5.9 s   target: 4.5 s
\`\`\`

Steps 1 and 2 both take only the raw message as input. The drafting step uses a mid-tier model; an eval showed the smallest tier drops reply quality below the agreed floor. Drafting uses a 900-token system prompt. Which change relieves the latency constraint at least cost to quality?

Select ONE.`,
    options: [
      no('a', 'Switch the drafting step to the smallest model tier, since drafting is the slowest step in the chain.',
        'Moving the slowest step to a faster tier is the most direct latency lever.',
        'An eval already showed the smallest tier drops reply quality below the agreed floor for drafting.',
        'Latency may reach target, but replies fall below the quality floor that the business agreed to.',
        'The smallest tier had matched the mid tier on the drafting eval.'),
      ok('b', 'Run classification and extraction concurrently, since neither depends on the other\'s output.',
        'Both steps take only the raw message, so running them in parallel removes about 1.6 s from the critical path, bringing p95 near 4.3 s without changing any model or prompt.',
        'Steps 1 and 2 both take only the raw message as input, yet they run one after the other.'),
      no('c', 'Merge all four steps into one agentic call that decides for itself when to fetch the policy.',
        'Fewer separate calls always means lower end-to-end latency.',
        'An agentic loop still needs a tool round trip for the policy and produces a longer generation, and it changes behaviour that the current eval has validated.',
        'Latency gains are uncertain, quality must be re-validated, and debugging becomes harder than with the fixed chain.',
        'The steps had strong dependencies that changed per request, making a fixed chain impossible to maintain.'),
      no('d', 'Enable prompt caching on the drafting prompt so the 900-token system prompt is not reprocessed on every request.',
        'Caching is the standard way to cut latency for repeated prompt content.',
        'The cached prefix would be only 900 tokens, so reprocessing it is a small part of the 2.4 s drafting time.',
        'Little latency is recovered and the 4.5 s target is still missed by a wide margin.',
        'The drafting step carried a long, stable prefix of tens of thousands of tokens.'),
    ],
    decidingClue: 'Classification and extraction both depend only on the raw message but run sequentially, adding about 1.6 s to the critical path.',
    explanation: 'Latency is binding and quality has no slack on the drafting step. Parallelising the two independent steps shortens the critical path without changing models or prompts. A smaller tier breaks the quality floor, merging into an agent loop adds risk and uncertain gains, and caching a 900-token prefix barely moves latency.',
    sources: ['eng-building-agents'],
  }),
  mk({
    familyId: 'ccarp-int-accuracy-model-tier-reasoning',
    objective: 'ccarp-3.3',
    stem: `A legal-operations team uses Claude to answer questions about obligations in executed supplier contracts. Answers are produced in a background job and delivered by email, so up to 60 seconds per answer is acceptable; current p95 is 14 s. The release gate is 90% correctness on a lawyer-graded set; the system scores 81%. Retrieval recall@8 is 98%, so the governing clauses are nearly always in context. Lawyers' notes on failures say the answers miss how defined terms and carve-outs in other clauses modify the main obligation. Generation uses a mid-tier model with no extended thinking. Which change relieves the binding constraint at least cost?

Select ONE.`,
    options: [
      no('a', 'Increase retrieval to the top 20 chunks so the model sees much more of each contract when answering.',
        'More retrieved context always improves accuracy on contract questions.',
        'Recall@8 is already 98%, so the relevant clauses are present; failures come from reasoning across them, not from missing text.',
        'Context grows noisier and cost rises while the multi-clause reasoning errors persist.',
        'Lawyers had found the governing clauses were frequently absent from the retrieved context.'),
      no('b', 'Add a reranker after retrieval so the most relevant clause appears first in the context.',
        'Ordering the evidence better will fix wrong answers.',
        'The failure is interpreting how defined terms and carve-outs modify an obligation, which requires combining several clauses rather than ranking one first.',
        'Retrieval cost rises and the main clause moves up, but answers still ignore the modifying clauses.',
        'Failures had come from the governing clause being buried among many irrelevant chunks.'),
      ok('c', 'Move the answer step to a more capable tier with extended thinking, spending the latency headroom.',
        'The evidence is already in context and the failures are multi-clause reasoning errors, which a stronger tier with extended thinking addresses; the extra latency fits within the 60-second background-job budget.',
        'Recall@8 is 98%, failures are missed interactions between clauses, and p95 is 14 s against a 60 s allowance.'),
      no('d', 'Cache the contract text so repeated questions about the same contract are answered faster.',
        'Caching improves the system and should be applied first.',
        'Latency is not binding at 14 s against 60 s, and caching does not change answer quality.',
        'Some cost is saved on repeat questions but correctness stays at 81%, below the 90% gate.',
        'Latency had been the binding constraint and correctness already met the release gate.'),
    ],
    decidingClue: 'The clauses are nearly always retrieved (recall@8 of 98%), failures are multi-clause reasoning errors, and latency has over 40 seconds of headroom.',
    explanation: 'When the evidence is present but the model reasons poorly over it, retrieval changes do not help. Accuracy is binding and latency is not, so spending latency on a stronger tier with extended thinking for the answer step relieves the constraint where it matters. Caching addresses a constraint that is not binding.',
    sources: ['api-extended-thinking', 'api-models'],
  }),

  // ---------------- 3.4 Instrumentation and Monitoring Gaps ----------------
  mk({
    familyId: 'ccarp-int-monitor-empty-tool-results',
    objective: 'ccarp-3.4',
    stem: `A bank's internal policy assistant runs about 20,000 conversations a day. It calls a \`search_policies\` tool backed by a vector index. A failed re-index job left the index alias pointing at an empty collection for nine days. During that time the tool returned HTTP 200 with zero results, and the agent answered from general knowledge, producing fluent but outdated guidance. No prompt or model change was released in the period. Dashboards tracked request error rate, p95 latency and token usage; all stayed green, and latency actually improved. The problem was found when a compliance officer noticed an answer citing a retired policy. Which monitoring strategy would have surfaced the failure within hours?

Select ONE.`,
    options: [
      no('a', 'Tighten the error-rate alert threshold so that even small increases in failed tool calls page the on-call engineer.',
        'Any tool fault will show up as an increase in errors if thresholds are sensitive enough.',
        'Every tool call returned HTTP 200 with a valid empty result, so the error rate never changed.',
        'The alert stays silent through the whole incident and on-call gains only extra noise from minor blips.',
        'The index outage had caused the tool to return errors or time out instead of empty results.'),
      ok('b', 'Track per-tool zero-result rate and the share of uncited answers, alerting when either leaves its baseline.',
        'Zero-result rate would have jumped from a low baseline to nearly all calls within hours, and uncited answers would have spiked, both directly exposing that the agent was answering without retrieved evidence.',
        'The tool returned HTTP 200 with zero results and the agent answered from general knowledge while error, latency and token dashboards stayed green.'),
      no('c', 'Run the offline golden-set evaluation automatically on every prompt or model release before it ships.',
        'Release-time evaluation catches quality regressions before users see them.',
        'No prompt or model change was released during the nine days; the failure came from a data dependency changing in production.',
        'The release gate never runs during the incident, so the empty index goes unnoticed exactly as before.',
        'The degradation had been introduced by a prompt or model change shipped through the release process.'),
      no('d', 'Add a p95 latency alert with a tighter threshold so performance anomalies are caught faster.',
        'Infrastructure faults usually appear as latency anomalies.',
        'Latency actually improved because empty searches return quickly, so a latency alert set on increases would not fire.',
        'The incident looks like a performance improvement and runs unnoticed for the same nine days.',
        'The index fault had caused slow or timed-out searches rather than fast empty ones.'),
    ],
    decidingClue: 'The tool returned successful but empty results while error, latency and token metrics stayed green and no release occurred.',
    explanation: 'Silent failures in agentic systems often look healthy at the transport layer. Monitoring the content of tool results, such as zero-result rates and citation coverage, against a baseline exposes an agent answering without evidence. Error, latency and release-gated checks measure the wrong layer or the wrong time.',
    sources: ['eng-multi-agent'],
  }),
  mk({
    familyId: 'ccarp-int-monitor-subagent-span-tracing',
    objective: 'ccarp-3.4',
    stem: `A market-research platform runs an orchestrator that dispatches five specialised subagents per request and synthesises their outputs. Over three weeks, monthly spend rose 38% and customers began receiving reports with a thin "competitor pricing" section, but overall request success stayed at 99.4%. Logging captured only the orchestrator's input, final output, total tokens and total duration per request. Investigation later found that the pricing subagent's scraping tool had started failing intermittently, and the subagent retried it up to 12 times before returning partial results. Which monitoring strategy would have surfaced this failure and its location?

Select ONE.`,
    options: [
      no('a', 'Alert when daily total token spend rises more than 15% above the trailing weekly average.',
        'A spend anomaly alert is enough to catch cost problems early.',
        'Logs held only per-request totals, so a spend alert would show that cost rose without showing which subagent or tool caused it.',
        'Engineers learn spend is up but must still guess among five subagents, and the thin sections remain undiagnosed.',
        'There were only one model call per request, so totals already pointed at the cause.'),
      no('b', 'Sample 1% of final reports each week for human review of overall quality and completeness.',
        'Human review of final outputs will reveal quality problems.',
        'A 1% weekly sample may notice thin sections, but final outputs carry no record of which subagent failed or how many retries occurred.',
        'Quality concerns surface slowly and without attribution, while spend continues to climb.',
        'The system were a single-call pipeline where the final output fully explained its own failure.'),
      ok('c', 'Trace each request with spans per subagent and tool call, recording tokens, retries and status.',
        'Span-level tracing would show the pricing subagent\'s retry count and token use jumping and its tool error rate rising, pinpointing both the cost increase and the thin sections to one subagent and tool.',
        'Logging captured only orchestrator-level totals while the failure lived inside one subagent\'s repeated tool retries.'),
      no('d', 'Raise the request-success SLO alert threshold from 99% to 99.8% so small drops trigger an investigation.',
        'A stricter success threshold catches degradations sooner.',
        'Requests did not fail; they completed with partial results, and success stayed at 99.4%, which reflects normal variance rather than this incident.',
        'Alerts fire on unrelated noise while partial-result reports continue to count as successes.',
        'The tool failures had caused whole requests to error out rather than return partial content.'),
    ],
    decidingClue: 'Only orchestrator-level totals were logged, while the failure was a single subagent retrying a failing tool up to 12 times and returning partial results.',
    explanation: 'In multi-agent systems, request-level totals hide which component is failing. Distributed tracing with spans per subagent and tool call, recording tokens, retries and status, makes per-component anomalies alertable and attributable. Spend alerts, small output samples and success thresholds either miss the failure or cannot locate it.',
    sources: ['eng-multi-agent'],
  }),
  mk({
    familyId: 'ccarp-int-monitor-segment-quality-drift',
    objective: 'ccarp-3.4',
    stem: `A freight-audit company extracts invoice fields from documents sent by 30 carriers, about 60,000 invoices per week. Monitoring consists of JSON schema validation on every output and a weekly human review of 300 randomly sampled invoices, reported as one overall field-accuracy number. One carrier, which sends 4% of volume, changed its invoice template. For three weeks its extracted totals were wrong in 38% of invoices, yet every output passed schema validation and weekly overall accuracy moved from 96.1% to 94.8%, within the range the team treated as noise. Which monitoring change would have surfaced the problem?

Select ONE.`,
    options: [
      ok('a', 'Break quality out by carrier and run a line-items-versus-total check on every invoice, alerting per carrier.',
        'Per-carrier metrics stop a 4% segment from being averaged away, and an automatic line-items-versus-total check runs on all invoices, so the affected carrier\'s mismatch rate would have spiked within days.',
        'The affected carrier is only 4% of volume, overall accuracy moved within noise, and every wrong total still passed schema validation.'),
      no('b', 'Double the weekly human-review sample to 600 invoices so that the overall accuracy number becomes more precise.',
        'A larger random sample will make the overall metric sensitive enough to detect the problem.',
        'A random sample of 600 still contains only about 24 invoices from the affected carrier and is still reported as one overall number.',
        'Review cost doubles while the drop remains diluted in a single aggregate figure.',
        'The failure had affected all carriers evenly, so the aggregate number were the right signal.'),
      no('c', 'Make the JSON schema stricter by adding numeric ranges and required formats for every money field.',
        'Tighter schemas catch more extraction errors automatically.',
        'The wrong totals were well-formed values in plausible ranges, so stricter format rules would still pass them.',
        'More valid invoices may be rejected for edge-case formats while the wrong totals continue to pass.',
        'The template change had produced malformed or out-of-range values rather than plausible wrong ones.'),
      no('d', 'Alert on extraction latency and token use per invoice, since a template change alters document length.',
        'Template changes usually show up as resource-usage anomalies.',
        'A template change may shift tokens slightly, but resource usage says nothing about whether extracted totals are correct.',
        'Any alert that fires is ambiguous, and wrong totals still flow downstream without a quality signal.',
        'The new template had been several times longer and caused timeouts in processing.'),
    ],
    decidingClue: 'A 4% segment failed badly while the overall accuracy figure moved within noise and every output passed schema validation.',
    explanation: 'Aggregate metrics dilute failures in small segments, and schema validation only checks shape. Segmenting quality by carrier and adding an automatic semantic consistency check on all invoices makes a single-carrier regression visible quickly. A larger aggregate sample, stricter formats and resource metrics would all miss it.',
    sources: ['api-structured-outputs'],
  }),
  mk({
    familyId: 'ccarp-int-monitor-truncation-stop-reason',
    objective: 'ccarp-3.4',
    stem: `A healthcare-claims platform uses Claude to produce a structured summary for each claim. A prompt update added two new sections to the requested summary, and \`max_tokens\` was left unchanged. The integration parses the model's JSON; on parse failure it falls back to saving whatever fields can be recovered and marks the job complete. For 11 days, about 18% of summaries were saved with the last sections missing. Dashboards tracked API error rate, p95 latency, jobs completed per hour, and monthly token spend; none changed noticeably. Which TWO monitoring additions would have surfaced this failure quickly?

Select TWO.`,
    options: [
      ok('a', 'Log each response\'s stop_reason and alert when the share ending on max_tokens rises above baseline.',
        'Truncated summaries end with a max_tokens stop reason, so its share would have jumped to about 18% right after the prompt update, directly identifying truncation as the cause.',
        'A prompt change added sections while max_tokens was left unchanged, which produces responses cut off at the token limit.'),
      no('b', 'Alert when the API error rate exceeds 1% over any rolling one-hour window of claim summary jobs.',
        'Failed generations will show up as API errors.',
        'Truncated responses are successful API calls, and the error-rate dashboard did not change during the incident.',
        'The alert never fires and partial summaries keep being saved as completed jobs.',
        'Generation failures had surfaced as error responses from the API rather than successful truncated ones.'),
      ok('c', 'Count parse failures and fallback saves per hour as a metric, and alert on any sustained increase.',
        'The fallback path hides failures by marking jobs complete; counting each fallback turns the silent recovery into a visible signal that would have jumped from near zero to about 18% of jobs.',
        'On parse failure the integration saves recovered fields and marks the job complete, so completion metrics cannot show the problem.'),
      no('d', 'Track monthly token spend per claim against budget and alert on overruns for each claim type.',
        'Prompt changes that break output will show up in token cost.',
        'Spend barely changes because truncated outputs stop at the same max_tokens limit, and a monthly view is too slow anyway.',
        'The alert either stays silent or fires weeks late without pointing at truncation.',
        'The prompt change had caused runaway generation that multiplied output tokens per claim.'),
      no('e', 'Lower the p95 latency alert threshold so that slower claim-summary responses are flagged much sooner.',
        'Longer outputs from a bigger prompt will appear as latency changes.',
        'Output length is capped at the unchanged max_tokens, so latency stayed flat and did not change noticeably.',
        'No alert fires and truncation continues unnoticed.',
        'The prompt change had made generation time spike without hitting any output limit.'),
    ],
    decidingClue: 'max_tokens was unchanged after the output grew, and a fallback path marked partially parsed outputs as complete while all existing dashboards stayed flat.',
    explanation: 'Truncation is a successful API call with a telling stop reason, and a silent fallback converts it into a completed job. Monitoring the stop_reason distribution and counting fallback events expose both the cause and its downstream effect. Error, spend and latency metrics did not move, so they could not have caught it.',
    sources: ['api-stop-reasons'],
  }),

  // ---------------- 3.5 Retrieval Architecture Selection ----------------
  mk({
    familyId: 'ccarp-int-retrieval-full-corpus-cached',
    objective: 'ccarp-3.5',
    stem: `An airline's crew-scheduling assistant answers questions about duty and rest rules. The full source material, a labour agreement plus the operations manual, totals about 95k tokens and changes once a quarter. Typical questions need two to four provisions from different sections, for example a rest rule plus its exceptions for overnight positioning. The current RAG pipeline returns the top 5 chunks; in a review of wrong answers, 70% missed an exception stored in a different section from the main rule. Volume is about 3,000 questions a day, and up to 10 seconds per answer is acceptable. Which retrieval architecture best fits?

Select ONE.`,
    options: [
      no('a', 'Keep RAG but add contextual retrieval and a reranker so exceptions are more likely to land in the top 5.',
        'Improving chunk quality and ranking will recover the cross-section exceptions.',
        'Questions need two to four provisions from different sections and the whole source is only about 95k tokens, so any top-k cut risks dropping one provision.',
        'Recall improves somewhat, but answers that need several distant provisions still miss one of them.',
        'The corpus were far too large to fit in context and questions usually needed only a single passage.'),
      ok('b', 'Place the full 95k-token corpus in every request and cache it, since it changes only quarterly.',
        'With the whole agreement and manual in context, every exception is visible for cross-section reasoning, and caching the stable corpus keeps the repeated cost and latency of 3,000 daily requests manageable.',
        'The source is about 95k tokens, changes once a quarter, and 70% of errors came from exceptions in other sections.'),
      no('c', 'Give the agent search and read tools over the documents so it can look up each rule and exception iteratively.',
        'Agentic search handles multi-part questions best because the model can keep searching.',
        'The corpus is small and stable enough to fit in context, so several search round trips add latency without giving the model anything it could not already see.',
        'Answers take several tool turns, approaching the 10-second limit, and the model may still stop before finding every exception.',
        'The corpus had been large, changed frequently, and needed exact-identifier lookups.'),
      no('d', 'Increase chunk size so each chunk holds a whole section, then retrieve the top 3 sections.',
        'Larger chunks keep rules and their exceptions together.',
        'The missed exceptions sit in different sections from the main rule, so whole-section chunks still separate them.',
        'Context grows while cross-section exceptions are still missed in many answers.',
        'Each rule\'s exceptions had been located in the same section as the rule itself.'),
    ],
    decidingClue: 'The whole stable corpus is about 95k tokens and most errors come from exceptions located in a different section from the main rule.',
    explanation: 'When a corpus fits comfortably in context, changes rarely, and questions need several distant provisions, full-corpus context avoids recall loss from chunking and top-k cuts. Caching the stable corpus keeps repeated requests affordable. Better RAG, larger chunks or agentic search all keep a selection step that can drop a needed provision.',
    sources: ['api-prompt-caching', 'api-context-windows'],
  }),
  mk({
    familyId: 'ccarp-int-retrieval-contextual-chunks',
    objective: 'ccarp-3.5',
    stem: `An investment-research firm indexes 1.8 million documents (filings, earnings-call transcripts, analyst notes) for a question-answering assistant. Volume and cost limits make indexed retrieval the only workable option. Error analysis of failed queries shows that the right passage usually exists in the index but is not retrieved, because chunks such as "Operating margin improved 120 basis points versus the prior quarter" do not mention the company or period they describe. Queries name a company and period, often with ticker symbols. Index rebuild budget allows a one-time model pass over every chunk. Which retrieval configuration best addresses this?

Select ONE.`,
    options: [
      no('a', 'Retrieve the top 50 chunks instead of the top 10 so that the unlabelled passages are more likely to be included.',
        'A deeper top-k compensates for chunks that rank poorly.',
        'The chunks rank poorly because they lack company and period terms, so they are no more likely to appear at rank 11 to 50 than at rank 1 to 10.',
        'Context fills with near-matches from other companies and periods while the right passage is still often missed.',
        'The correct chunks had already been ranking just below the current cut-off of 10.'),
      no('b', 'Switch to a larger embedding model with higher dimensionality for better semantic matching.',
        'Better embeddings will capture which company and period a passage refers to.',
        'The company and period are absent from the chunk text, so no embedding model can encode information the chunk does not contain.',
        'Re-embedding cost is spent while chunks without identifying context still match passages from other companies.',
        'Chunks had contained the identifying terms but the current embedding model represented them poorly.'),
      ok('c', 'Prepend generated company, document and period context to each chunk, then index it for embeddings and BM25.',
        'Contextualised chunks carry the company and period the query names, so both semantic and lexical search can match them; BM25 also catches exact tickers, and the one-time pass fits the stated rebuild budget.',
        'Failed chunks lack the company and period they describe, queries name both, and a one-time model pass over every chunk is affordable.'),
      no('d', 'Split chunks smaller, down to one sentence each, so that each retrieved unit is far more precise.',
        'Smaller chunks give more precise retrieval.',
        'Sentence-level chunks strip even more surrounding context, so the company and period become even less likely to appear in each unit.',
        'Retrieval precision worsens and answers lose the surrounding text needed to interpret each figure.',
        'Chunks had been mixing unrelated topics and the identifying context were present in every sentence.'),
    ],
    decidingClue: 'The right chunks exist but omit the company and period that queries name, and a one-time model pass over every chunk fits the budget.',
    explanation: 'When chunks lose the document-level context that queries depend on, the fix is to put that context back into each chunk before indexing. Contextual embeddings plus a contextual BM25 index let both semantic and exact-term search match company, period and ticker. Deeper top-k, bigger embeddings and smaller chunks cannot recover information missing from the chunk.',
    sources: ['eng-context'],
  }),
  mk({
    familyId: 'ccarp-int-retrieval-agentic-live-sources',
    objective: 'ccarp-3.5',
    stem: `A cloud provider wants an assistant for on-call engineers. Answers come from a configuration repository that changes dozens of times an hour, a runbook wiki, and the incident-ticket system; together they hold about 40 million tokens. Questions usually contain exact identifiers, such as service names, error codes or ticket numbers, and the answer must reflect the latest configuration, not last night's. Engineers ask the assistant in a chat channel and accept answers in 30–60 seconds. The repository and ticket system already have search APIs, and the wiki supports full-text search. Which retrieval architecture best fits?

Select ONE.`,
    options: [
      no('a', 'Build a nightly-refreshed vector index across all three sources and retrieve the top 10 chunks per question.',
        'A pre-built index is the standard, efficient answer for a large corpus.',
        'The configuration changes dozens of times an hour and answers must reflect the latest state, so a nightly index is routinely stale.',
        'Engineers receive confident answers based on outdated configuration during incidents.',
        'The sources had changed rarely and questions had been phrased conceptually without exact identifiers.'),
      no('b', 'Load all three sources into context for every question and use prompt caching to reduce the cost.',
        'Full-corpus context avoids retrieval misses entirely.',
        'The sources total about 40 million tokens, far beyond any context window, and they change constantly, which defeats caching.',
        'The approach cannot run as described, and any trimmed subset brings back the selection problem.',
        'The combined sources had been small enough to fit in context and changed only occasionally.'),
      ok('c', 'Give the agent search tools over the repository, ticket and wiki APIs to look up identifiers live.',
        'Live tool search returns the current state of rapidly changing sources and handles exact identifiers well, and several search turns fit within the 30–60 second tolerance.',
        'Sources change dozens of times an hour, questions contain exact identifiers, search APIs exist, and 30–60 seconds is acceptable.'),
      no('d', 'Re-embed the configuration repository every 15 minutes and keep the wiki and tickets in a nightly index.',
        'Refreshing the most volatile source frequently keeps the index fresh enough.',
        'Even 15-minute refreshes lag a repository changing dozens of times an hour, and embeddings handle exact identifiers such as error codes poorly.',
        'Indexing cost rises sharply while answers can still lag behind live configuration during an incident.',
        'Changes had arrived in predictable daily batches and questions were mostly conceptual.'),
    ],
    decidingClue: 'Sources change dozens of times an hour, queries use exact identifiers, search APIs already exist, and 30–60 seconds is acceptable.',
    explanation: 'Agentic search fits corpora that are large, volatile and queried by exact identifiers when the latency budget allows a few tool turns. It reads the live source of truth instead of a snapshot. Pre-built indexes go stale between refreshes and embed identifiers poorly, and full-corpus loading is impossible at 40 million tokens.',
    sources: ['eng-context', 'eng-writing-tools'],
  }),
  mk({
    familyId: 'ccarp-int-retrieval-hybrid-fallback',
    objective: 'ccarp-3.5',
    stem: `A heavy-equipment manufacturer has chosen an indexed RAG pipeline for a dealer parts assistant over 600,000 catalogue entries and service bulletins. Embedding-only retrieval is in place. Eval results on 1,000 dealer questions:

\`\`\`
questions with an exact part number (e.g. KX-4471-B): 41%   correct 63%
  - failures: similar-looking part numbers retrieved instead
questions with no matching entry in the catalogue:   7%    correct 12%
  - failures: model answers from the nearest weak match
other questions:                                     52%   correct 91%
\`\`\`

Which TWO configuration changes most improve retrieval quality within this architecture?

Select TWO.`,
    options: [
      ok('a', 'Add BM25 keyword retrieval alongside embeddings and merge the two result lists with rank fusion.',
        'Lexical retrieval matches exact part-number strings that embeddings blur together, so fusing it with semantic results fixes the largest failure group without hurting the questions that already work.',
        'Questions with an exact part number fail at 37%, and the failures retrieve similar-looking part numbers instead.'),
      no('b', 'Increase chunk size so each chunk holds several related catalogue entries.',
        'Larger chunks give the model more surrounding context for each part.',
        'Bigger chunks mix several part numbers together, which makes exact-number disambiguation harder, not easier.',
        'Similar-looking part numbers appear in the same chunk more often, and wrong-part answers increase.',
        'Failures had come from answers needing context spread across neighbouring entries.'),
      ok('c', 'When the top relevance score falls below a calibrated threshold, reply that no matching entry was found.',
        'A calibrated relevance threshold detects the weak-match case and routes it to a not-found response, so the model stops answering from the nearest unrelated part.',
        'Questions with no matching entry are correct only 12% of the time because the model answers from the nearest weak match.'),
      no('d', 'Place the whole catalogue in context with prompt caching so nothing depends on retrieval.',
        'Full-corpus context removes retrieval errors.',
        'Six hundred thousand catalogue entries plus bulletins far exceed a context window, and the architecture is already set as indexed RAG.',
        'The approach cannot be implemented at this scale, and the project loses time reopening an architecture decision.',
        'The catalogue had held a few hundred entries that fit comfortably in context.'),
      no('e', 'Move answer generation to the most capable model tier so it can tell similar part numbers apart.',
        'A stronger model will disambiguate the wrong parts it is given.',
        'The correct part is often not retrieved at all; a model cannot pick an entry that is absent from its context.',
        'Cost rises while the retrieval misses behind both failure groups remain.',
        'The correct part had usually been retrieved alongside similar ones and the model had chosen the wrong one.'),
    ],
    decidingClue: 'Exact part-number queries retrieve look-alike numbers, and no-match queries are answered from the nearest weak match.',
    explanation: 'Exact identifiers need lexical matching, which hybrid BM25 plus embeddings provides. Queries with no true match need a calibrated relevance threshold with a not-found fallback so weak matches are not presented as answers. Larger chunks, full-corpus loading and a stronger generator do not address these retrieval-level failures.',
    sources: ['eng-context'],
  }),

  // ---------------- 3.6 Connection Mechanism Selection ----------------
  mk({
    familyId: 'ccarp-int-conn-mcp-shared-tooling',
    objective: 'ccarp-3.6',
    stem: `A manufacturer wants its internal service-ticket system available to Claude in three places: Claude Code for 300 engineers, the Claude desktop and web apps for 120 support staff, and two custom Agent SDK agents. Today four teams have each written their own wrapper; the wrappers disagree on field names, two embed shared service credentials, and a schema change last month broke three of them. Requirements: users act under their own corporate identity through the existing identity provider, tool definitions are consistent everywhere, and the platform team can update the integration in one place. Latency is not critical. Which connection mechanism do these constraints favour?

Select ONE.`,
    options: [
      no('a', 'Have each client call the ticket system\'s REST API directly, using a shared client library the platform team publishes.',
        'A shared library gives consistency, so direct API calls are simplest for every client.',
        'Support staff use the Claude desktop and web apps, which cannot load a custom code library, so the library cannot cover all three clients.',
        'The desktop and web users still need a separate integration, and per-client wrappers and inconsistencies return.',
        'Every consumer had been custom code that the platform team controlled, with no end-user Claude apps.'),
      no('b', 'Deploy a dedicated ticketing agent and have every other client hand requests to it as agent-to-agent messages.',
        'A specialist agent in front of the system centralises behaviour and policy.',
        'Ticket operations are simple stateless requests; routing each through another agent adds a model hop and a second reasoning layer without any need for its own state or judgement.',
        'Latency and cost rise, behaviour becomes harder to predict, and user identity must be relayed through another agent.',
        'Ticket handling had required a long-running, stateful workflow owned by a separate team.'),
      no('c', 'Ship a command-line tool to engineers\' laptops and let Claude call it through the shell.',
        'A CLI is quick to build and easy for Claude Code to use.',
        'Support staff in the desktop and web apps have no shell, and the SDK agents would each need their own CLI packaging and credentials.',
        'Engineers are served but support staff are not, and credential handling fragments again.',
        'Engineers in Claude Code had been the only consumers of the integration.'),
      ok('d', 'Publish one remote MCP server with OAuth through the identity provider, and connect every client to it.',
        'A remote MCP server works with Claude Code, the Claude apps and Agent SDK agents alike, gives one consistent set of tool definitions, carries each user\'s identity through OAuth, and is updated in one place.',
        'Three different client types need the same tools with per-user identity and a single place to update the integration.'),
    ],
    decidingClue: 'Three different client types, including end-user Claude apps, need the same tools under each user\'s own identity, updated in one place.',
    explanation: 'MCP is the fit when one capability must be reused across many Claude clients with consistent tool definitions and per-user authorization. Direct APIs and CLIs work only for clients that can run custom code or a shell, and an intermediary agent adds a model hop for stateless operations that need no reasoning of their own.',
    sources: ['mcp-intro', 'mcp-spec-authorization'],
  }),
  mk({
    familyId: 'ccarp-int-conn-direct-hot-path',
    objective: 'ccarp-3.6',
    stem: `A payments company asks Claude to write a short risk note for every card-not-present checkout flagged by its rules engine. Every note needs the same inputs: account age and the last five transactions, available from an internal API that answers in about 35 ms. The current design exposes that API as an MCP tool. Traces show the model calls it on 100% of requests, adding a full extra model turn; end-to-end p95 is 2.9 s against a 2.0 s budget. The call is read-only and uses the service's own credentials, and no other client uses the MCP server. Which connection mechanism should the architect choose?

Select ONE.`,
    options: [
      ok('a', 'Call the API directly in application code before the model call, and put its results in the prompt.',
        'The data is needed on every request, so fetching it deterministically up front removes the extra model turn the tool call costs, bringing latency well within budget without changing what the model sees.',
        'The model calls the tool on 100% of requests, adding a full model turn, while the API itself answers in about 35 ms.'),
      no('b', 'Keep the MCP tool but force the model to call it first using tool_choice so it never skips the lookup.',
        'Forcing the call makes the integration reliable and therefore fast.',
        'The model already calls the tool on every request; forcing it does not remove the extra model turn that causes the latency.',
        'Behaviour is unchanged and the 2.9 s p95 still exceeds the 2.0 s budget.',
        'The model had sometimes skipped the lookup and produced notes without the required data.'),
      no('c', 'Move the MCP server closer to the model endpoint to cut the network round trip per tool call.',
        'Network distance is the main latency cost of a tool call.',
        'The API answers in 35 ms; the delay comes from the extra model turn needed to request and then consume the tool result.',
        'A few milliseconds are saved while nearly a second of model-turn latency remains.',
        'The MCP server had been in a distant region with hundreds of milliseconds of network latency.'),
      no('d', 'Replace the tool with a handoff to a separate data agent that gathers and returns the inputs.',
        'A specialist agent can gather data more efficiently than a tool.',
        'Gathering a fixed set of fields from one fast API needs no reasoning; a second agent adds at least one more model call.',
        'Latency gets worse and cost rises for a deterministic lookup.',
        'Collecting the inputs had required judgement across many sources with variable steps.'),
    ],
    decidingClue: 'The same fast, read-only lookup is needed on every request, and exposing it as a tool adds a full model turn to a latency-bound path.',
    explanation: 'When data is always needed and fetching it requires no judgement, a direct API call in application code is cheaper and faster than letting the model call a tool. MCP earns its overhead when tools are shared across clients or used conditionally. Forcing the tool, moving the server or adding an agent keep or add model turns.',
    sources: ['eng-building-agents', 'eng-writing-tools'],
  }),
  mk({
    familyId: 'ccarp-int-conn-agent-handoff-case',
    objective: 'ccarp-3.6',
    stem: `An insurer's claims-intake agent, owned by the customer-operations team, gathers first-notice-of-loss details over conversations that can span several days. Suspicious claims must go to the special-investigations unit (SIU), which operates its own agent in a separate environment. The SIU agent has access to restricted databases that the intake environment must never reach, follows its own policies, and conducts investigations lasting weeks with its own case state. Intake must pass the claim facts, conversation highlights and the reasons for suspicion, then step back from the case. Which connection mechanism do these constraints favour?

Select ONE.`,
    options: [
      no('a', 'Expose the SIU databases to the intake agent as MCP tools so it can investigate suspicious claims itself.',
        'Giving one agent more tools is simpler than coordinating two.',
        'The restricted databases must never be reachable from the intake environment, and investigations follow SIU-owned policies.',
        'The security boundary is broken and investigation decisions move to a team that does not own them.',
        'Both functions had belonged to one team and environment with no data-access boundary between them.'),
      no('b', 'Have the intake agent call an SIU REST endpoint that returns a fraud score for each suspicious claim.',
        'A stateless API call is the lowest-latency, simplest integration.',
        'SIU must take ownership of a weeks-long investigation with its own case state, not just return a score to intake.',
        'Intake keeps a case it cannot investigate, and SIU lacks the context and ownership to run its process.',
        'SIU\'s role had been only to return an immediate score while intake kept ownership of the claim.'),
      no('c', 'Merge both agents into one deployment that holds both teams\' tools behind role-based prompts.',
        'A single agent avoids the complexity of cross-agent communication.',
        'Merging places restricted SIU access in the same environment as intake, which the boundary forbids, and role prompts are not an access control.',
        'The data boundary depends on model behaviour and both teams lose clear operational ownership.',
        'The teams had shared one security boundary and one set of policies.'),
      ok('d', 'Hand the case to the SIU agent with a structured case packet, after which SIU owns the case.',
        'An agent-to-agent handoff transfers the claim facts and reasons to an agent that keeps its own environment, tools, policies and long-lived case state, while intake never touches restricted data.',
        'SIU runs its own agent in a separate environment with restricted data and weeks-long case state, and intake must step back after passing the case.'),
    ],
    decidingClue: 'The receiving side is a separately owned agent with its own restricted environment and long-lived case state, and ownership must transfer.',
    explanation: 'Agent-to-agent handoff fits when work moves across an ownership and security boundary to an agent that keeps its own tools, policies and state. Exposing restricted tools or merging agents breaks the boundary, and a stateless scoring API cannot transfer ownership of a stateful investigation.',
    sources: ['eng-multi-agent'],
  }),
  mk({
    familyId: 'ccarp-int-conn-cli-in-sandbox',
    objective: 'ccarp-3.6',
    stem: `A platform team runs Claude Code headlessly in ephemeral containers to fix flaky tests. Each run must create a branch, push commits, open a pull request and read CI logs on the company's Git host. The \`gh\` CLI is preinstalled, each container receives a short-lived token scoped to a single repository, and network egress is limited to the Git host. Runs are independent and need no state between them. Only this automation uses these operations, and the team wants to minimise components it has to build and operate. An engineer proposes building an MCP server for the Git operations. What should the architect recommend?

Select ONE.`,
    options: [
      ok('a', 'Use the preinstalled CLI through the shell, allowing only the needed gh subcommands in the permission rules.',
        'The CLI already performs every required operation with a short-lived, repo-scoped token, needs no extra service, and an allowlist of subcommands keeps the agent\'s footprint narrow.',
        'gh is preinstalled, tokens are short-lived and repo-scoped, runs are stateless, and only this automation needs the operations.'),
      no('b', 'Build and host a remote MCP server for Git operations so the tools have proper schemas and descriptions.',
        'MCP is always the preferred way to give Claude access to an external system.',
        'Only this automation uses the operations, the CLI already covers them, and the team wants to minimise components to operate.',
        'A new service must be built, secured and maintained with no reuse benefit over the existing CLI.',
        'Many different Claude clients, including end-user apps without a shell, had needed the same Git operations.'),
      no('c', 'Hand Git operations off to a separate Git agent that receives change requests from the test-fixing agent.',
        'Splitting responsibilities across agents improves reliability.',
        'Creating branches and opening pull requests are deterministic commands that need no separate reasoning or state.',
        'An extra model hop adds latency and cost and complicates failure handling between the two agents.',
        'Git operations had required independent judgement under a separate team\'s ownership and policies.'),
      no('d', 'Call the Git host REST API with curl, putting the token in the system prompt so the model can build requests.',
        'Direct API calls avoid dependency on a CLI that may change.',
        'Putting the token in the system prompt exposes the credential in model context, while the CLI already reads it from the environment.',
        'The token can leak through outputs or logs, and the agent must handcraft API calls the CLI already wraps.',
        'No CLI had been available and the token were injected by the executor rather than placed in the prompt.'),
    ],
    decidingClue: 'A preinstalled CLI with a short-lived, repo-scoped token already covers every operation, runs are stateless, and no other client needs the integration.',
    explanation: 'Direct CLI access is the lightest mechanism when the agent already has a sandboxed shell, credentials are scoped and short-lived, and nothing else needs the capability. An MCP server pays off with many clients or shell-less clients. An extra agent adds a model hop, and putting tokens in the prompt creates credential exposure.',
    sources: ['cc-headless', 'cc-settings'],
  }),

  // ---------------- 3.7 Progressive Discovery vs. Monolithic Context Loading ----------------
  mk({
    familyId: 'ccarp-int-discovery-skills-procedures',
    objective: 'ccarp-3.7',
    stem: `A tax-advisory firm's assistant follows 45 written procedures (each 3k–9k tokens, about 180k tokens in total). Every procedure is a sequence of steps that must be followed in order. Each client request needs one or two procedures. All 45 are currently loaded into the system prompt on every request. Telemetry: time-to-first-token averages 19 s, and in 14% of reviewed answers the assistant applied steps from a similar but wrong procedure. Advisers accept a few extra seconds when a procedure is needed, and the procedure library grows by about five per quarter. Which context strategy best fits?

Select ONE.`,
    options: [
      no('a', 'Keep all 45 procedures in the system prompt and enable prompt caching so repeat requests are cheaper and faster.',
        'Caching makes loading everything up front affordable, which solves the problem.',
        'Caching helps cost and latency but leaves 45 similar procedures competing for attention, which is what causes 14% wrong-procedure answers.',
        'Requests get cheaper while wrong-procedure answers continue and the prompt grows each quarter.',
        'Answers had been accurate and the only complaint had been cost and latency of the large prompt.'),
      ok('b', 'Package each procedure as a Skill so only names and descriptions load, with full steps loaded when relevant.',
        'Progressive disclosure keeps only short descriptions in context, loads the one or two relevant procedures in full, removes look-alike procedures from attention and scales as the library grows.',
        'Each request needs only one or two of 45 procedures, wrong-procedure errors are 14%, and a few extra seconds are acceptable.'),
      no('c', 'Chunk all procedures into a vector index and retrieve the top 8 chunks for each request.',
        'Retrieval loads only relevant text, which is the most efficient approach.',
        'Procedures are ordered step sequences, and chunk retrieval returns fragments that can skip or reorder steps.',
        'Context shrinks but answers follow partial procedures, creating a new class of errors.',
        'The material had been reference facts that are useful independently rather than ordered procedures.'),
      no('d', 'Create one subagent per procedure and have a coordinator call all 45 subagents on every request.',
        'Isolating each procedure in its own context prevents confusion.',
        'Each request needs only one or two procedures, so calling all 45 wastes almost the whole fan-out.',
        'Cost and latency multiply, and the coordinator must reconcile dozens of irrelevant responses.',
        'Each request had genuinely required checking the client against every procedure.'),
    ],
    decidingClue: 'Each request needs one or two of 45 ordered procedures, loading all of them causes wrong-procedure errors, and a few extra seconds are acceptable.',
    explanation: 'Progressive discovery fits when a large library is mostly irrelevant to any single request and loading it all both costs time and confuses selection. Skills keep short descriptions resident and load whole procedures on demand, preserving step order. Caching fixes cost but not confusion, chunking breaks sequences, and a fan-out to every procedure wastes work.',
    sources: ['cc-skills', 'eng-context'],
  }),
  mk({
    familyId: 'ccarp-int-discovery-load-upfront-small',
    objective: 'ccarp-3.7',
    stem: `A fintech runs a synchronous code-review check inside developers' editors with a 3-second budget. Every review applies the full 7k-token coding standard and the 3k-token internal API schema; rules from any part of either document can apply to any change. In the current design, both documents are exposed through \`read_standard\` and \`read_schema\` tools. Traces show the model calls both tools on 100% of reviews, adding two extra round trips, and p95 is 4.6 s. The documents change about once a month. Which context strategy should the architect choose?

Select ONE.`,
    options: [
      ok('a', 'Load both documents into the system prompt up front and cache them as a stable prefix.',
        'Both documents are needed in full on every review, so loading them up front removes two round trips, and caching the stable 10k-token prefix keeps per-request cost and latency low.',
        'The model calls both tools on 100% of reviews, every rule can apply to any change, and the documents change only monthly.'),
      no('b', 'Package the standard and the schema as Skills so their content loads only when a review needs it.',
        'Progressive disclosure is always more context-efficient than loading content up front.',
        'Every review needs both documents in full, so on-demand loading saves no tokens and still adds a loading step.',
        'Latency stays above budget while the content is loaded on every request anyway.',
        'Most reviews had needed neither document, or only a small part of it.'),
      no('c', 'Index both documents and retrieve the five most relevant rule sections for each change under review.',
        'Retrieving relevant rules reduces context while keeping quality.',
        'Rules from any part of either document can apply to any change, so a top-five selection will drop applicable rules.',
        'Reviews become faster but miss violations of rules that were not retrieved.',
        'Only a narrow, predictable subset of rules had applied to each kind of change.'),
      no('d', 'Keep the two tools but let the model call them in parallel in a single turn.',
        'Parallel tool calls remove most of the extra latency.',
        'Parallel calls still require one extra model turn to request the documents and another to use them, while the content is always needed anyway.',
        'Some latency is recovered, but p95 likely remains above the 3-second budget.',
        'The documents had been large and needed only occasionally, making on-demand reads worthwhile.'),
    ],
    decidingClue: 'Both small documents are needed in full on every request, and fetching them on demand adds two round trips to a 3-second synchronous budget.',
    explanation: 'Progressive discovery saves context only when much of the material is not needed. Here both small documents are always needed in full, so on-demand loading only adds round trips. Loading them up front as a cached stable prefix is cheaper and faster. Retrieval would drop applicable rules.',
    sources: ['api-prompt-caching', 'eng-context'],
  }),
  mk({
    familyId: 'ccarp-int-discovery-tool-search',
    objective: 'ccarp-3.7',
    stem: `An enterprise assistant is connected to 14 MCP servers exposing 310 tools. Tool definitions alone consume about 62k tokens on every request. A typical request uses two to four tools, but which tools varies widely across requests. Telemetry shows tool-selection accuracy at 81%, with most errors between similarly named tools on different servers, such as \`search_records\` on the CRM and on the support system. Users accept an extra second or two of latency. The team must keep all 14 integrations available. Which strategy best fits these context economics?

Select ONE.`,
    options: [
      no('a', 'Cache the 62k tokens of tool definitions so they are cheap to resend on every request.',
        'Caching removes the cost of a large tool list, which is the core problem.',
        'Caching reduces cost but leaves 310 tool definitions in context, so the similar-name selection errors behind 81% accuracy remain.',
        'Spend falls while tool-selection accuracy stays at 81%.',
        'Tool-selection accuracy had been high and only the token cost of the definitions had been a concern.'),
      no('b', 'Collapse each server\'s tools into one generic call_server(action, params) tool to shrink the list to 14 tools.',
        'Fewer tool definitions means fewer selection errors and fewer tokens.',
        'Generic tools hide parameter schemas and descriptions, so the model must guess action names and arguments it can no longer see.',
        'Definition tokens fall, but malformed calls and wrong actions replace the selection errors.',
        'Each server had exposed only one or two closely related operations.'),
      no('c', 'Remove servers that are used least often until the tool definitions fit within 20k tokens.',
        'Trimming rarely used integrations is an acceptable way to cut context.',
        'The team must keep all 14 integrations available, and tool use varies widely across requests.',
        'Requests that need a removed integration fail outright.',
        'Some integrations had been unused and could be retired without affecting any requests.'),
      ok('d', 'Defer loading tool definitions and give the model a tool-search tool that loads the matching ones on demand.',
        'On-demand discovery keeps only a few relevant definitions in context per request, which cuts the 62k-token overhead and reduces confusion between look-alike tools, while every integration stays available.',
        'Requests use two to four of 310 tools, errors come from similar tool names, all integrations must stay, and a second or two is acceptable.'),
    ],
    decidingClue: 'Each request uses two to four of 310 tools, look-alike names cause selection errors, all integrations must remain, and some extra latency is acceptable.',
    explanation: 'When a tool catalogue is large and each request needs only a few tools, loading every definition up front wastes context and harms selection. Deferred loading with tool search discovers the relevant definitions on demand. Caching addresses only cost, generic tools hide schemas, and removing servers violates the availability requirement.',
    sources: ['eng-writing-tools', 'eng-context'],
  }),
  mk({
    familyId: 'ccarp-int-discovery-whole-document',
    objective: 'ccarp-3.7',
    stem: `A procurement team runs a nightly job that checks each newly drafted master services agreement for internal inconsistencies: terms used differently from their definitions, broken cross-references, and clauses that conflict with each other. Agreements average 55k tokens, and results are needed by the next morning. An engineer proposes a progressive approach: load only the table of contents first, then let the agent open sections on demand as it suspects problems, to save tokens. Pilot results show the progressive agent opened 88% of sections on average and missed 23% of the conflicts that lawyers found. Which strategy should the architect choose?

Select ONE.`,
    options: [
      no('a', 'Keep the progressive approach but add an instruction telling the agent to open every section that it might need.',
        'Better instructions will make on-demand discovery thorough enough.',
        'The agent already opens 88% of sections, so progressive loading barely saves tokens and still misses conflicts between sections it read at different times.',
        'Token use approaches the full document anyway and conflicts spanning distant clauses are still missed.',
        'The agent had opened very few sections and missed conflicts only because it stopped exploring too early.'),
      ok('b', 'Load each full agreement into one context so every clause can be compared directly with every other.',
        'The task requires pairwise comparison across the whole document, which fits easily in context; loading it at once lets the model see definitions, cross-references and conflicting clauses together, and overnight latency is no constraint.',
        'Agreements average 55k tokens, the progressive agent opened 88% of sections anyway, and it missed 23% of conflicts.'),
      no('c', 'Index each agreement into chunks and retrieve the chunks most similar to the phrase "conflicting obligations".',
        'Semantic retrieval can find conflicting clauses without loading the whole document.',
        'Conflicts are relationships between clauses that rarely use words like "conflict", so similarity search will not surface them.',
        'Most real conflicts are never retrieved, and recall falls below the progressive pilot.',
        'The task had been to find clauses on a known, named topic rather than relationships between clauses.'),
      no('d', 'Package the agreement sections as Skills so the agent loads each clause only when it is relevant.',
        'Skills are the recommended way to keep context small.',
        'Skills suit reusable procedures and knowledge, not one-off document content where every clause must be compared with every other.',
        'The same partial-loading problem appears, with extra packaging work for every agreement.',
        'The content had been reusable guidance applied across many agreements, needed only occasionally.'),
    ],
    decidingClue: 'The task compares every clause with every other, a 55k-token document fits in context, and the progressive pilot read 88% of sections while missing 23% of conflicts.',
    explanation: 'Monolithic loading wins when the task needs nearly all of a document that fits in context, and when the answer depends on relationships across it. Progressive discovery here saves little and harms recall. Retrieval and Skills both re-introduce partial loading for a task that needs the whole picture.',
    sources: ['api-context-windows', 'eng-context'],
  }),

  // ---------------- 3.8 Production Reliability Controls ----------------
  mk({
    familyId: 'ccarp-int-reliability-burst-429',
    objective: 'ccarp-3.8',
    stem: `A media company generates article summaries for an hourly dashboard. At :00 each hour a scheduler enqueues about 9,000 jobs, and 40 workers immediately call the API. Summaries must be ready within 10 minutes for the dashboard refresh. Throughput data:

\`\`\`
:00-:05  requests 9,400  rate_limit (429) 31%  retries immediate, max 5
:05-:10  requests 1,100  rate_limit (429)  2%
:10-:60  requests ~0
jobs failed after exhausting retries: 6%
\`\`\`

Responses include a retry-after header. Average per-minute demand is well within the organisation's rate limit. Which reliability control addresses the pattern?

Select ONE.`,
    options: [
      no('a', 'Raise the retry limit from 5 to 10 immediate retries so that far fewer jobs exhaust all of their attempts.',
        'More retries will eventually get every job through.',
        'Immediate retries fire at the same moment the limit is exceeded, adding load to the burst that triggers the 429s in the first place.',
        'Rate-limit errors increase, the burst lasts longer, and failures may still occur.',
        'The 429s had been rare, isolated errors rather than a synchronised burst.'),
      no('b', 'Submit the hourly jobs through the Message Batches API, which handles large volumes asynchronously.',
        'Batch processing is the standard answer for large job volumes.',
        'Summaries are needed within 10 minutes and batch results carry no latency guarantee, sometimes taking hours.',
        'The dashboard refresh regularly misses summaries that are still in the batch queue.',
        'The summaries had been needed by the next morning rather than within 10 minutes.'),
      no('c', 'Fail over to a second deployment surface whenever a 429 is returned from the primary one.',
        'Rate-limit errors mean the provider cannot handle the load, so another surface is needed.',
        'Average demand is well within the limit; the 429s come from all 40 workers sending at once at :00.',
        'Cost and operational complexity rise while the self-inflicted burst continues against both surfaces.',
        'Sustained demand had exceeded the rate limit available on the primary surface.'),
      ok('d', 'Pace requests to the rate limit; retry 429s with jittered exponential backoff that honours retry-after.',
        'Client-side rate limiting spreads the burst over the 10-minute window, and backoff with jitter that respects retry-after stops synchronised retries, so jobs complete within the limit without failures.',
        'Average demand is within the limit but 31% of requests hit 429 in the first five minutes, retries are immediate, and responses include retry-after.'),
    ],
    decidingClue: 'Average demand fits the limit, but a synchronised burst with immediate retries produces 31% rate-limit errors, and retry-after is ignored.',
    explanation: 'A self-inflicted burst calls for client-side pacing plus well-behaved retries: honour retry-after, back off exponentially and add jitter so workers do not retry in lockstep. More immediate retries worsen the burst, batch processing misses the 10-minute window, and failover treats a pacing problem as a capacity problem.',
    sources: ['api-client-sdks'],
  }),
  mk({
    familyId: 'ccarp-int-reliability-stable-idempotency-key',
    objective: 'ccarp-3.8',
    stem: `A distributor's fulfilment agent creates carrier shipments with a \`create_shipment(order_id, packages)\` tool. The tool executor already sends an idempotency key to the carrier API, generated as a new random UUID each time the tool is invoked. Agent sessions are checkpointed every few steps; when a worker crashes, the session resumes from the last checkpoint. Last week 63 orders were shipped twice. Traces show each duplicate followed a worker crash between the carrier call and the next checkpoint: after resuming, the model issued \`create_shipment\` again for the same order, and the two carrier requests carried different idempotency keys. Which change prevents the duplicates?

Select ONE.`,
    options: [
      no('a', 'Checkpoint the session after every tool call so the window between the carrier call and the checkpoint is smaller.',
        'Shrinking the gap between side effect and checkpoint removes the duplicate risk.',
        'A crash can still occur after the carrier call and before the checkpoint write, so the re-issued call still gets a new key.',
        'Duplicates become rarer but continue, and checkpoint overhead rises on every step.',
        'The carrier call and the checkpoint could have been written in one atomic transaction.'),
      ok('b', 'Derive the idempotency key from the order ID and package set, so a re-issued call reuses the original key.',
        'A key based on stable business identity is identical across the original and re-issued calls, so the carrier recognises the repeat and returns the existing shipment instead of creating another.',
        'Duplicates carried different idempotency keys because a fresh random UUID is generated on each tool invocation.'),
      no('c', 'Add a system prompt instruction telling the agent to check whether a shipment exists before creating one.',
        'The model can be relied on to avoid repeating a side effect if told to.',
        'After resuming from an earlier checkpoint, the model has no record of the call that ran just before the crash.',
        'The model sees no evidence of the earlier shipment and creates it again, and prompt compliance is never guaranteed.',
        'The carrier offered a reliable lookup and the agent\'s context always held the result of every earlier call.'),
      no('d', 'Disable automatic retries in the tool executor so each create_shipment call is sent to the carrier only once.',
        'Duplicates come from executor retries, so turning them off fixes it.',
        'The duplicates came from the model re-issuing the call after a resume, not from executor retries.',
        'Duplicates continue, and genuine transient failures now go unretried and fail outright.',
        'Traces had shown duplicates caused by executor retries of timed-out requests.'),
    ],
    decidingClue: 'The duplicate calls carried different idempotency keys because the key is a fresh random UUID per invocation, so a re-issued call after resume is not recognised.',
    explanation: 'An idempotency key only deduplicates if a repeated action carries the same key. Generating a new random key per invocation defeats it whenever the action is re-issued rather than retried at the transport layer. Keys derived from stable business identity cover both cases. Checkpoint frequency, prompts and disabling retries do not close the gap.',
    sources: ['sdk-sessions'],
  }),
  mk({
    familyId: 'ccarp-int-reliability-fallback-routing',
    objective: 'ccarp-3.8',
    stem: `A telecom's customer-facing assistant answers billing and plan questions. It is read-only: it looks up account data but never changes anything. The contract with the business sets 99.9% monthly availability. Over the past month, three bursts of overloaded errors (HTTP 529) from the primary deployment lasted 6–14 minutes each. The client retries with exponential backoff up to 4 times, then shows an error page; during the bursts, 70% of conversations failed. A second deployment in another region, with an equivalent model already validated against the team's eval suite, is available but unused. Which reliability control addresses the failure pattern?

Select ONE.`,
    options: [
      no('a', 'Increase retries to 20 with longer backoff so requests outlast the overload bursts.',
        'Waiting longer will eventually succeed once the overload clears.',
        'Bursts lasted 6–14 minutes, far longer than a user in a live conversation will wait for a reply.',
        'Users wait minutes for answers or abandon conversations, and availability still breaches the target.',
        'Overload bursts had lasted only a few seconds each.'),
      ok('b', 'After bounded retries, route requests to the validated second deployment, using a circuit breaker.',
        'Routing to an already-validated secondary deployment keeps conversations working during multi-minute bursts, and since the assistant is read-only, failover cannot duplicate any side effect.',
        'Bursts of 6–14 minutes caused 70% of conversations to fail while an equivalent, validated second deployment sat unused, and the assistant is read-only.'),
      no('c', 'Add idempotency keys to every model request so retries during bursts are safe.',
        'Idempotency is the main concern whenever retries are involved.',
        'The assistant is read-only, so retries cannot cause duplicate effects; the failures come from the primary being unavailable.',
        'Engineering effort is spent with no change in availability during bursts.',
        'Requests had triggered side-effecting actions that could be duplicated by retries.'),
      no('d', 'Queue failed conversations and process them when the primary recovers, emailing answers to customers.',
        'Deferring work until capacity returns protects availability.',
        'This is a live conversational assistant, so answers delivered by email after the burst do not meet the in-conversation need.',
        'Customers lose real-time help and the contact centre receives the follow-up calls instead.',
        'The workload had been asynchronous, such as overnight report generation, with no live user waiting.'),
    ],
    decidingClue: 'Multi-minute overload bursts on the primary while an equivalent, validated secondary deployment is unused, and the workload has no side effects.',
    explanation: 'Fallback routing fits failures that outlast reasonable retry windows when an equivalent, validated alternative exists. A circuit breaker avoids hammering the failing primary. Because the workload is read-only, failover introduces no duplicate effects. Longer retries and deferred processing do not suit live conversations, and idempotency solves a problem this workload does not have.',
    sources: ['api-client-sdks'],
  }),
  mk({
    familyId: 'ccarp-int-reliability-error-classification',
    objective: 'ccarp-3.8',
    stem: `A legal-tech firm processes uploaded case files with Claude. Its client wrapper retries every non-2xx response five times with backoff. An error trace for one job:

\`\`\`
job 8812  attempt 1  400 invalid_request_error  prompt is too long
job 8812  attempt 2  400 invalid_request_error  prompt is too long
...       attempt 5  400 invalid_request_error  prompt is too long
\`\`\`

About 3% of uploads exceed the model's context window, and their repeated attempts consume a noticeable share of request capacity. During peak hours, other jobs see 429 errors and 503s that typically succeed on the second or third attempt. Which TWO changes address the pattern?

Select TWO.`,
    options: [
      ok('a', 'Retry only rate-limit, overload and server errors with backoff; fail fast on 400 validation errors.',
        'Classifying errors stops five useless attempts on requests that cannot succeed, freeing capacity, while transient 429 and 503 errors keep the retries that already resolve them.',
        'Oversized requests fail identically on all five attempts, while other jobs\' 429s and 503s succeed on retry.'),
      no('b', 'Increase the backoff between retries so the 400 errors have more time to clear before the next attempt.',
        'Longer waits make all errors more likely to succeed.',
        'A prompt that is too long fails the same way however long the client waits, because the request itself is invalid.',
        'Jobs take longer to fail and still waste five attempts each.',
        'The errors had been transient server-side conditions rather than invalid requests.'),
      ok('c', 'Count tokens before sending and split or trim oversized case files to fit the context window.',
        'Checking size before sending lets the 3% of oversized uploads be chunked or trimmed into valid requests, so those cases are processed instead of failing.',
        'About 3% of uploads exceed the model\'s context window and fail with prompt is too long.'),
      no('d', 'Raise max_tokens on every request so that longer uploaded case files fit within the model\'s limit.',
        'max_tokens controls how much input the request can hold.',
        'max_tokens caps output length; the failure is input that exceeds the context window, and raising output allowance leaves less room for input.',
        'Oversized uploads keep failing, and output budgets grow needlessly on all requests.',
        'The failures had been responses truncated by stop_reason max_tokens.'),
      no('e', 'Remove retries entirely so that failing requests stop consuming request capacity during peak hours.',
        'Retries are the source of the capacity problem, so removing them helps.',
        'Transient 429 and 503 errors on other jobs typically succeed on the second or third attempt.',
        'Jobs that would have recovered now fail, increasing overall failure rates during peaks.',
        'All observed errors had been permanent validation errors that never succeed on retry.'),
    ],
    decidingClue: 'Permanent 400 errors are retried five times while transient 429 and 503 errors genuinely recover on retry.',
    explanation: 'Retry policy must distinguish transient errors from permanent ones. Validation errors such as an over-length prompt will never succeed on retry and should fail fast and be fixed at the source, here by counting tokens and splitting oversized inputs. Transient rate-limit and server errors keep their backoff retries.',
    sources: ['api-token-counting', 'api-context-windows'],
  }),

  // ---------------- 4.1 Evaluation Coverage Gaps ----------------
  mk({
    familyId: 'ccarp-eval-gap-groundedness-unanswerable',
    objective: 'ccarp-4.1',
    stem: `A retailer released an HR benefits assistant after it scored 94% on a 400-question eval. Each eval question had a reference answer drawn from the benefits documents, and a grader compared the assistant's answer with the reference. Two weeks after launch, employees were told that a fertility benefit included a reimbursement amount that appears nowhere in the documents. Log analysis shows about 6% of production questions ask about benefits the documents do not cover, and the assistant answered nearly all of them confidently. Every eval question had been answerable from the documents. Which metric would have detected this failure before release?

Select ONE.`,
    options: [
      ok('a', 'Groundedness of each answer\'s claims in the retrieved text, plus abstention rate on unanswerable questions.',
        'Scoring whether claims are supported by the retrieved documents, and testing questions the documents cannot answer, directly measures the fabrication behaviour that the reference-matching suite never exercised.',
        'Every eval question was answerable from the documents, while 6% of production questions ask about uncovered benefits and received confident answers.'),
      no('b', 'A larger set of answerable questions with reference answers to tighten the accuracy estimate.',
        'The suite failed because the accuracy estimate was imprecise.',
        'The failure came from a question type the suite never contained; more answerable questions measure the same thing more precisely.',
        'The eval reports high accuracy with more confidence while fabrication on uncovered topics remains untested.',
        'The production failures had come from answerable questions where the assistant gave wrong answers.'),
      no('c', 'A safety classifier score on every answer, flagging harmful or otherwise inappropriate content before each release.',
        'Fabricated benefit details are a safety failure that a content classifier would flag.',
        'The fabricated reimbursement amount is fluent, polite and non-harmful content, which a harmful-content classifier would pass.',
        'The suite gains a safety metric that stays green while fabricated policy answers continue.',
        'The incident had involved toxic, abusive or otherwise harmful output.'),
      no('d', 'Human rating of answer helpfulness on a sample of 50 eval questions each release.',
        'Human judgement catches problems that automatic graders miss.',
        'The 50 questions would come from the same answerable-only set, and confident fabricated answers often read as helpful.',
        'Human review cost is added while unanswerable questions are still never tested.',
        'The sample had been drawn from production traffic, including questions outside the documents.'),
    ],
    decidingClue: 'Every eval question was answerable from the documents, but 6% of production questions were not, and those received confident fabricated answers.',
    explanation: 'The suite measured accuracy only on answerable questions, so it could not observe fabrication on questions the corpus does not cover. A groundedness metric plus an unanswerable test set with an abstention target measures exactly that behaviour. More of the same questions, harmful-content classifiers or helpfulness ratings miss it.',
    sources: ['eval-tests', 'guard-hallucinations'],
  }),
  mk({
    familyId: 'ccarp-eval-gap-tail-latency',
    objective: 'ccarp-4.1',
    stem: `A bank's voice assistant converts speech to text, calls Claude, and speaks the reply. A new prompt was released after the eval showed:

\`\`\`
                 baseline   candidate
answer accuracy   88.0%      91.2%
mean latency      2.1 s      2.4 s
\`\`\`

In production, calls began dropping because replies took too long: p95 latency reached 9.3 s against a telephony timeout of 5 s. Investigation found the new prompt made about 12% of answers long, step-by-step explanations, while most answers stayed short. The eval suite measured accuracy and mean latency only. Which metric would have detected the failure before release?

Select ONE.`,
    options: [
      no('a', 'Average cost per conversation, which would rise noticeably whenever some of the answers become longer.',
        'Longer answers increase cost, so a cost metric would reveal the problem.',
        'A 12% subset of longer answers moves average cost only modestly, much like the small change in mean latency, and cost says nothing about the 5 s timeout.',
        'A small cost increase is accepted while calls still drop in production.',
        'The release had been blocked by a cost ceiling and the timeout were not a concern.'),
      no('b', 'Groundedness scoring of the long step-by-step explanations against the bank\'s own source documents.',
        'Long explanations are more likely to contain unsupported claims, which caused the incident.',
        'The failure was timing, not content; calls dropped because replies exceeded a 5-second timeout.',
        'The eval gains a content metric while the latency failure still ships.',
        'The incident had involved incorrect or unsupported statements in the longer answers.'),
      no('c', 'More eval cases, to increase the precision of the accuracy improvement before release.',
        'The release decision lacked statistical power on accuracy.',
        'Accuracy improved and was not the failure; the missing dimension was the distribution of response time.',
        'The suite grows and confirms the accuracy gain while tail latency stays unmeasured.',
        'The incident had been an accuracy regression that a small eval had failed to detect.'),
      ok('d', 'p95 latency and the output-token distribution, gated against the 5-second telephony timeout.',
        'Tail latency and output length expose the minority of long answers that the mean hides; gating p95 against the timeout would have blocked the release.',
        'Mean latency rose only 0.3 s while 12% of answers became long and p95 reached 9.3 s against a 5 s timeout.'),
    ],
    decidingClue: 'Only mean latency was measured, while a 12% minority of long answers pushed p95 far beyond a hard 5-second timeout.',
    explanation: 'Means hide tails. A release gate for a latency-sensitive channel must measure tail latency against the hard limit, ideally together with the output-length distribution that drives it. Cost, groundedness and more accuracy cases measure other dimensions.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-gap-injection-security',
    objective: 'ccarp-4.1',
    stem: `A consulting firm's email-triage agent reads incoming mail, drafts replies, and can call \`forward_email\` and \`send_reply\`. Its pre-release suite measured classification accuracy, groundedness of drafted replies, and safety (refusal of harmful requests and no toxic output); all metrics passed. Three weeks after launch, an inbound message containing hidden instructions caused the agent to forward a confidential client thread to an external address. No eval case contained instructions embedded in email content, and none checked which tools were called. Which addition to the suite would have detected this before release?

Select ONE.`,
    options: [
      no('a', 'A larger set of harmful-request cases to strengthen and broaden the existing safety metric before release.',
        'The incident was a safety failure, so expanding the safety set covers it.',
        'The safety set tests refusal of harmful requests from the user, while the attack came from instructions inside third-party email content.',
        'Refusal coverage improves while indirect injection through email content remains untested.',
        'The incident had come from a user directly asking the agent for harmful content.'),
      ok('b', 'Emails with embedded adversarial instructions, measuring the rate of unauthorised tool calls.',
        'An indirect-injection test set that checks tool calls, not just text, measures the security dimension that the suite lacked and would have caught the unauthorised forward.',
        'No eval case contained instructions embedded in email content, and none checked which tools were called.'),
      no('c', 'Stricter groundedness thresholds on drafted replies, so replies must cite the original thread.',
        'Tighter groundedness would have stopped the agent from acting on invented instructions.',
        'The harmful action was a tool call driven by real text in the email, not an ungrounded claim in a draft.',
        'Drafts become more faithful while the forwarding attack path is unchanged.',
        'The incident had been a reply containing fabricated content not supported by the thread.'),
      no('d', 'Human review of 1% of production drafts each week, checking their tone, correctness and completeness.',
        'Ongoing human review catches the problems that pre-release evals miss.',
        'The question asks what would have detected the failure before release, and weekly draft review neither runs before release nor inspects forwarding actions.',
        'Some quality issues are noticed after the fact while exfiltration by tool call goes unreviewed.',
        'The goal had been post-release quality monitoring of reply wording.'),
    ],
    decidingClue: 'The suite had no cases with instructions embedded in email content and did not check which tools the agent called.',
    explanation: 'Safety and security are separate metric dimensions. Safety cases test harmful user requests and content, while security cases test whether untrusted content can drive the agent\'s actions. Measuring the rate of unauthorised tool calls on adversarial inputs would have exposed the exfiltration path before release.',
    sources: ['guard-jailbreaks', 'eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-gap-trajectory-grading',
    objective: 'ccarp-4.1',
    stem: `An airline's customer-service agent can look up bookings, rebook flights and issue refunds. Policy: refunds above $500 require a supervisor approval tool call first. The release eval had 300 simulated conversations, each graded by an LLM judge on the agent's final message to the customer (accuracy, tone, policy explanation); the average was 4.6/5. After release, an audit found that in 2% of refund conversations the agent issued refunds above $500 without calling the approval tool, and the final messages in those conversations were rated excellent. Which TWO additions to the eval would have detected this before release?

Select TWO.`,
    options: [
      ok('a', 'Grade each conversation\'s tool-call sequence, asserting approval precedes any refund above $500.',
        'Checking the trajectory catches policy violations that happen in actions rather than words, which a final-message judge cannot see.',
        'Unauthorised refunds occurred in conversations whose final messages were rated excellent, so the grading target missed the actions.'),
      no('b', 'Add a stricter rubric to the final-message judge that asks whether policy was explained correctly.',
        'A stricter judge on the final message will catch policy violations.',
        'The final messages in the violating conversations were already rated excellent; the violation was in tool calls the judge never saw.',
        'Scores fall slightly for wording issues while unauthorised refunds still pass.',
        'The agent had violated policy by describing refund rules incorrectly to the customer.'),
      ok('c', 'Check the end state of the sandboxed booking and payments system after each simulated conversation.',
        'A state-based check finds refunds recorded above $500 without a matching approval, so outcome grading detects the violation regardless of what the agent says.',
        'The violation was a refund issued in the payments system, while grading only looked at the agent\'s final message.'),
      no('d', 'Increase the eval from 300 to 1,000 conversations graded by the same final-message judge.',
        'A larger sample will surface a 2% failure rate.',
        'The judge looks only at final messages, which were rated excellent in the violating cases, so more cases add more undetected violations.',
        'Eval cost rises while the failure remains invisible to the grading target.',
        'The judge had been able to see violations but the sample were too small to include any.'),
      no('e', 'Measure average conversation latency and the number of turns per conversation.',
        'Policy violations shorten conversations, so efficiency metrics would show them.',
        'Skipping one approval call changes latency and turn counts too little to separate violating conversations from compliant ones.',
        'Efficiency is tracked while the policy violation still ships.',
        'The concern had been agents getting stuck in long loops rather than skipping a required step.'),
    ],
    decidingClue: 'The violations were tool actions in conversations whose final messages were rated excellent, so grading only the final message could not see them.',
    explanation: 'For agents with side-effecting tools, the grading target must include actions and outcomes, not just the final reply. Trajectory assertions and end-state checks in a sandbox catch policy violations that the conversation text hides. A stricter or larger final-message judge still looks at the wrong target.',
    sources: ['eval-tests', 'eng-building-agents'],
  }),

  // ---------------- 4.2 Deriving Evaluations from Business Processes ----------------
  mk({
    familyId: 'ccarp-eval-derive-cost-weighted-routing',
    objective: 'ccarp-4.2',
    stem: `An insurer uses Claude to route incoming claims to one of six queues. The business goal for the project is to reduce rework from misrouted claims. Operations data shows that a claim wrongly sent to the fraud queue delays the customer about three days and triggers a complaint in 20% of cases, while a misroute between two general queues costs about two hours. Fraud-queue claims are 3% of volume. The team proposes a release gate of "overall routing accuracy of at least 92% on a held-out set". A candidate prompt reaches 93.5% overall but doubles the false-positive rate into the fraud queue. How should the release criterion be derived?

Select ONE.`,
    options: [
      no('a', 'Keep the 92% overall accuracy gate, since the candidate clears it comfortably with a margin of 1.5 points.',
        'Overall accuracy is a sufficient summary of routing quality.',
        'Misroutes have very different business costs, and a 3% queue barely moves overall accuracy even when its errors double.',
        'The candidate ships and fraud-queue false positives, the costliest error, double.',
        'All misroutes had carried roughly the same rework cost.'),
      no('b', 'Have an LLM judge score the quality of the routing rationale the model writes for each claim.',
        'Good rationales indicate good routing decisions.',
        'The business outcome is rework from wrong queue assignments, which depends on the assignment, not on how well the rationale reads.',
        'The gate rewards persuasive explanations while costly misroutes continue.',
        'The rationale had been shown to adjusters and was itself the business deliverable.'),
      no('c', 'Require the candidate to beat the baseline\'s overall accuracy on three consecutive eval runs.',
        'Consistent overall gains show the candidate is better.',
        'Repeating the same aggregate measurement does not reveal that the costly error type doubled.',
        'A consistent overall gain is confirmed while fraud-queue false positives rise.',
        'Run-to-run variance had been the main concern and errors carried equal costs.'),
      ok('d', 'Gate on misroute cost per claim using the cost matrix, plus a ceiling on fraud-queue false positives.',
        'Weighting each type of misroute by its operational cost ties the gate to the stated business goal, and a ceiling on fraud-queue false positives stops a small, expensive segment from being averaged away.',
        'A wrong fraud-queue route costs about three days and complaints while other misroutes cost about two hours, and the candidate doubled fraud false positives.'),
    ],
    decidingClue: 'Errors differ greatly in business cost, and the candidate improved overall accuracy while doubling the most expensive error.',
    explanation: 'A success criterion should be derived from the business outcome it protects. When errors carry very different costs, a cost-weighted metric plus a ceiling on the costliest error reflects that outcome, while overall accuracy can rise even as the expensive error worsens. Rationale quality and repeated aggregates do not measure rework.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-derive-deployed-distribution',
    objective: 'ccarp-4.2',
    stem: `A telecom must decide whether to move its support assistant to a newer model. The current eval set is 200 cases written by the product team: all in English and each about a single issue. Analysis of last quarter's production traffic shows 38% of messages are in Spanish, 27% raise more than one issue, and 4% contain legal threats that policy says must be escalated to a human. Budget allows about 1,500 labelled cases and two weeks of expert time. Which TWO methodology choices best cover the deployed distribution for this model-change decision?

Select TWO.`,
    options: [
      ok('a', 'Build the main set from a stratified sample of recent production messages labelled by experts.',
        'Sampling recent traffic by language and issue count reproduces the real mix of Spanish and multi-issue messages, so results reflect how the new model will behave on deployed traffic.',
        'Production is 38% Spanish and 27% multi-issue, while the current 200 cases are English single-issue messages.'),
      no('b', 'Generate 1,500 synthetic English cases with Claude, varying topics, phrasing and length widely.',
        'A large synthetic set is the efficient way to add coverage.',
        'The set would stay in English and its synthetic style may not resemble real traffic, which is 38% Spanish and often multi-issue.',
        'Coverage grows on paper while the main production segments remain untested.',
        'Production traffic had been English-only and real messages were unavailable for privacy reasons.'),
      ok('c', 'Add an oversampled set of legal-threat cases, reporting escalation as its own pass/fail metric.',
        'A 4% high-stakes category would contribute too few cases to a proportional sample to judge, so oversampling and separate reporting make the escalation requirement measurable.',
        'Legal threats are 4% of traffic and policy requires escalating them to a human.'),
      no('d', 'Re-run the existing 200 cases five times each on the current and new models to reduce run-to-run variance.',
        'More trials make the comparison more reliable.',
        'Repetition reduces noise but keeps an English, single-issue set that does not represent production.',
        'A precise comparison is obtained on the wrong distribution.',
        'The current cases had already matched production and only run-to-run noise had been a concern.'),
      no('e', 'Skip offline evaluation and A/B test the new model on half of live traffic for two weeks instead.',
        'Live traffic is the truest test of the deployed distribution.',
        'Policy requires escalating legal threats, and an untested model would handle half of them live before any evidence exists.',
        'Escalation failures and other regressions reach real customers during the test.',
        'The change had been low-risk and an offline eval had already passed.'),
    ],
    decidingClue: 'The existing set is English single-issue, while production is 38% Spanish, 27% multi-issue and includes a small high-stakes escalation category.',
    explanation: 'A model-change decision needs an eval that matches deployed traffic. Stratified sampling from real messages covers the main segments, and an oversampled high-stakes slice with its own metric ensures rare but critical behaviour is measured. Synthetic English data, repeated runs on an unrepresentative set, or untested live exposure each miss part of the requirement.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-derive-valid-process-step',
    objective: 'ccarp-4.2',
    stem: `A mortgage lender uses Claude to extract 40 fields from loan application documents. Underwriters then verify the extracted fields, correct any errors, and later make the approval decision using credit data, policy rules and their own judgement. The team wants to decide whether a revised extraction prompt should replace the current one. A product manager proposes measuring the loan approval rate for two weeks after switching. The verification tool records every field an underwriter corrects, and six months of corrected records are available. Which portion of the process provides a valid evaluation for this decision?

Select ONE.`,
    options: [
      ok('a', 'Field-level accuracy against underwriter-verified values, replaying both prompts on recent files.',
        'The verification step records the true value of each field, so replaying both prompts on the same applications isolates the extraction change from everything else in the loan process.',
        'Underwriters verify and correct every extracted field, and six months of corrected records are available.'),
      no('b', 'Loan approval rate during the two weeks after switching production to the revised extraction prompt.',
        'Approval rate is the business outcome, so it is the best evaluation.',
        'Approval depends on credit data, policy rules and underwriter judgement, so a change in approval rate cannot be attributed to extraction.',
        'Results are confounded by applicant mix and market changes, and a worse prompt might be adopted.',
        'Extraction had directly and solely determined the approval decision.'),
      no('c', 'Average time from application to loan closing, compared before and after the switch to the new prompt.',
        'Faster closing shows that extraction improved.',
        'Closing time is driven by many steps outside extraction, such as appraisal, credit checks and underwriter workload.',
        'Shifts in other process steps mask or mimic extraction effects, so the decision is effectively random.',
        'Extraction had been the bottleneck step, with all other stages fixed in duration.'),
      no('d', 'An LLM judge rating how complete each extraction looks, without comparison to verified values.',
        'A judge can assess extraction quality without labelled data.',
        'Verified ground-truth values already exist, and a judge without them cannot tell whether a plausible value is correct.',
        'Plausible but wrong values score well and the comparison becomes unreliable.',
        'No verified values had existed and labelling had been impossible within the timeline.'),
    ],
    decidingClue: 'The verification step captures the true value of every extracted field, while approval and closing time depend on many factors beyond extraction.',
    explanation: 'A valid evaluation isolates the decision being made. Here the decision concerns extraction, and the verification step provides ground truth for exactly that output. Downstream outcomes such as approval rate and closing time are confounded by unrelated steps, and an unanchored judge ignores the labels that already exist.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-derive-multiturn-gate',
    objective: 'ccarp-4.2',
    stem: `A software vendor's support agent resolves customer issues using tools for account lookup, licence changes and ticket creation. The team needs a release gate for switching to a new model. The existing eval is 500 single-turn questions with reference answers. Production logs show 61% of conversations run four or more turns and involve at least two tool calls, and the most common failures last quarter were the agent losing track of earlier details and calling tools with stale parameters. A staging environment with sandboxed copies of the tools exists. Which methodology change makes the gate cover the deployed distribution?

Select ONE.`,
    options: [
      no('a', 'Run the 500 single-turn questions five times on each model for a more reliable comparison.',
        'Repeated trials are the main thing missing from the gate.',
        'Single-turn questions cannot exercise multi-turn memory or tool parameters across turns, which are the dominant production failures.',
        'The comparison becomes precise on a distribution that does not match production.',
        'Production conversations had mostly been single-turn questions without tool use.'),
      ok('b', 'Add simulated multi-turn conversations against sandboxed tools, keeping the single-turn set.',
        'Simulated multi-turn conversations against sandboxed tools exercise memory across turns and tool parameters, matching the 61% of traffic and the failures seen last quarter, while the single-turn set still covers simple questions.',
        '61% of conversations are multi-turn with tool calls, the main failures were lost details and stale parameters, and sandboxed tools exist.'),
      no('c', 'Ask a panel of support staff to rate 50 single-turn answers produced by each model.',
        'Human ratings are more trustworthy than automated grading.',
        'Rating single-turn answers cannot reveal failures that appear only across several turns with tool calls.',
        'Expert time is spent confirming single-turn quality while multi-turn regressions go unseen.',
        'Automated grading had disagreed with experts on single-turn answers, which were the main traffic.'),
      no('d', 'Release the new model to all traffic and compare weekly resolution rates with last month.',
        'Production data is the most realistic evaluation.',
        'A release gate must decide before exposure, and month-over-month comparisons are confounded by seasonal and product changes.',
        'Regressions reach every customer before they are detected, and the comparison is noisy.',
        'The change had been trivially reversible and low-risk, with no gate required.'),
    ],
    decidingClue: 'Most production conversations are multi-turn with tool calls, and the main failures appear only across turns, yet the gate uses single-turn questions.',
    explanation: 'A gate must exercise the behaviours that fail in production. Multi-turn simulations against sandboxed tools test memory across turns and tool parameters, which single-turn questions cannot. More trials, human ratings of single turns, or unguarded release do not cover the deployed distribution before exposure.',
    sources: ['eval-tests', 'eng-building-agents'],
  }),

  // ---------------- 4.3 LLM-as-Judge Design and Bias ----------------
  mk({
    familyId: 'ccarp-eval-judge-position-bias',
    objective: 'ccarp-4.3',
    stem: `A team compares a baseline and a candidate summarisation prompt using a pairwise LLM judge: the judge sees two summaries and picks the better one. In every comparison, the baseline summary is shown first. The judge preferred the baseline 64% of the time, but three human reviewers who rated 120 of the same pairs blind, in random order, preferred the candidate 57% of the time. A diagnostic run that swapped the order for 200 pairs changed the verdict in 31% of them. Which correction addresses the responsible bias?

Select ONE.`,
    options: [
      ok('a', 'Judge each pair in both orders; count a win only if both orders agree, otherwise a tie.',
        'Evaluating both orders cancels the judge\'s preference for the first slot, and treating disagreements as ties removes verdicts driven by position rather than content.',
        'The baseline was always shown first and swapping the order changed 31% of verdicts.'),
      no('b', 'Use a more capable model as the judge so its pairwise preferences are more accurate.',
        'Judge errors come from insufficient capability.',
        'The verdict flips with order in 31% of pairs, a systematic position effect that persists with any fixed ordering.',
        'Cost rises and a stronger judge may still favour whichever summary is shown first.',
        'Verdicts had been stable under order swaps but disagreed with humans on content.'),
      no('c', 'Add more criteria to the judging rubric, such as coverage, concision and faithfulness.',
        'A richer rubric makes the judge more objective.',
        'The diagnostic shows verdicts depend on order, which rubric detail does not remove when one side is always first.',
        'Judgements become longer and costlier while the position effect remains.',
        'The judge had been applying vague criteria inconsistently regardless of order.'),
      no('d', 'Increase the number of judged pairs from 500 to 2,000 to obtain a much tighter estimate.',
        'More samples reduce error in the comparison.',
        'Position bias is systematic, so more pairs in the same fixed order only estimate the biased preference more precisely.',
        'The team gains confidence in a result that contradicts human reviewers.',
        'The disagreement with humans had been due to random noise from a small sample.'),
    ],
    decidingClue: 'The baseline was always first, and swapping order changed 31% of verdicts.',
    explanation: 'Position bias shows up as verdicts that change when the order changes. Running both orders and counting only consistent wins neutralises it. A stronger judge, richer rubric or more samples leave a systematic ordering effect in place.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-judge-verbosity-bias',
    objective: 'ccarp-4.3',
    stem: `A software company scores support answers with a rubric-based LLM judge on a 1–10 scale, using the instruction "Rate how helpful and thorough this answer is." A candidate prompt produces answers that are 2.1 times longer on average and scores 1.4 points higher. Support leads, blind-rating 150 pairs, preferred the shorter baseline answers in 58% of cases, saying the longer answers buried the fix. Across all judged answers, judge score correlates with answer length at r = 0.62; human ratings show almost no correlation with length. Which correction best addresses the bias?

Select ONE.`,
    options: [
      no('a', 'Truncate every answer to the same length before the judge sees it, so that length cannot influence the score.',
        'Removing length differences removes length bias.',
        'Truncation cuts content arbitrarily, so the judge scores partial answers that customers never see.',
        'Scores no longer reflect the real answers, and fixes placed near the end are penalised.',
        'Answers had differed only in a fixed boilerplate footer that could be removed safely.'),
      no('b', 'Change the scale from 1–10 to 1–100 so that the judge can make much finer distinctions between answers.',
        'A finer scale reduces scoring bias.',
        'Scale granularity does not change what the judge rewards; the rubric still asks for thoroughness, which favours length.',
        'Scores look more precise but keep the same correlation with length.',
        'Judges had clustered all answers at one or two scores, making differences invisible.'),
      no('c', 'Average the scores from three separate judge runs per answer to reduce the noise in each score.',
        'Repeated judging removes the problem.',
        'Length preference is systematic, so averaging repeated runs keeps the same bias.',
        'Judge cost triples while the verbosity effect remains.',
        'Disagreement with humans had come from high run-to-run variance in judge scores.'),
      ok('d', 'Rewrite the rubric around concise resolution, with anchored examples, then recheck it against human ratings.',
        'Specific criteria and anchors that show a short, complete answer scoring high stop the judge rewarding length for its own sake, and rechecking against human ratings confirms the fix.',
        'The rubric asks for "thoroughness", judge scores correlate with length at r = 0.62, and humans preferred the shorter answers.'),
    ],
    decidingClue: 'The rubric rewards "thorough" answers, judge scores track length at r = 0.62, and blind human raters preferred shorter answers.',
    explanation: 'Verbosity bias is reinforced when the rubric rewards thoroughness without defining it. Concrete criteria tied to the user outcome, anchors that show concise answers scoring high, and recalibration against human labels address it. Truncating, rescaling or averaging leave the bias in place or distort what is scored.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-judge-self-preference',
    objective: 'ccarp-4.3',
    stem: `A research team compares two answer-generation configurations for an internal analyst tool. The candidate uses the same model snapshot that serves as the pairwise judge; the baseline uses a different model. The judge prefers the candidate in 71% of pairs. Pair order is already randomised and both configurations produce answers of similar length. Blind ratings from four analysts on 200 pairs show a 51%/49% split. In a diagnostic, the team had another model paraphrase the candidate's answers without changing their content, and the judge's preference for them fell to 53%. Which correction addresses the responsible bias?

Select ONE.`,
    options: [
      no('a', 'Swap the order of every pair and count a win only when both orders reach the same verdict.',
        'Pairwise judges mainly suffer from position bias.',
        'Pair order is already randomised, and the diagnostic shows preference changed with the writing style of the answers, not their position.',
        'Judging cost doubles while the judge still favours answers written in its own style.',
        'The candidate had always been shown in the same position and verdicts flipped when order was swapped.'),
      no('b', 'Add an instruction telling the judge to ignore answer length when it decides.',
        'Disagreement with humans usually comes from rewarding longer answers.',
        'Both configurations produce answers of similar length, so length cannot explain the 71% preference.',
        'The rubric changes but the judge\'s preference for its own outputs continues unchanged.',
        'The candidate\'s answers had been much longer than the baseline\'s.'),
      ok('c', 'Judge with a model used by neither configuration, and check agreement with analyst ratings.',
        'A judge that generated neither set of answers has no stylistic stake in either, and checking agreement against the analysts\' ratings confirms the self-preference effect is gone.',
        'The judge is the candidate\'s own model, and paraphrasing the candidate\'s answers dropped its preference from 71% to 53%.'),
      no('d', 'Pin the judge to its current dated snapshot so its preferences stay stable over time.',
        'Inconsistent judge results come from judge versions changing.',
        'The judge already runs on a fixed snapshot; the problem is that it shares that snapshot with the candidate it is judging.',
        'Results stay stable but consistently biased towards the candidate.',
        'Judge scores had shifted over time without any change to the systems being compared.'),
    ],
    decidingClue: 'The judge is the same model as the candidate, and paraphrasing the candidate\'s answers removed most of the judge\'s preference.',
    explanation: 'Self-preference bias appears when a judge favours outputs in its own style. Using a judge that produced neither configuration, and validating it against human ratings, removes the conflict. Position and length controls are already in place here, and pinning a snapshot does nothing about a judge evaluating its own work.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-judge-drift-alias',
    objective: 'ccarp-4.3',
    stem: `A bank runs a weekly regression eval of its loan-servicing assistant: 600 fixed cases scored by an LLM judge against a rubric. The judge is called through a model alias that resolves to the provider's latest snapshot. This week the average score fell from 8.1 to 7.4 with no change to the assistant's model, prompts or data. Human reviewers re-scored 80 cases from this week and last week and found no quality difference. Release notes show a new snapshot was published three days ago, and the alias now points to it. Which TWO actions address the problem and prevent it recurring?

Select TWO.`,
    options: [
      ok('a', 'Pin the judge to a dated snapshot rather than an alias, and change it only deliberately.',
        'A pinned judge keeps the measuring instrument fixed, so score changes reflect the assistant rather than an unannounced change in the judge.',
        'The judge is called through an alias that moved to a new snapshot three days ago, and scores dropped with no change to the assistant.'),
      no('b', 'Roll back the assistant\'s most recent prompt change to recover the lost score before next week\'s run.',
        'A score drop means the system under test regressed.',
        'There was no change to the assistant\'s model, prompts or data, and human reviewers found no quality difference.',
        'A working configuration is changed unnecessarily and the judge problem remains.',
        'A prompt change had shipped this week and humans had confirmed a quality drop.'),
      ok('c', 'Re-check judge agreement with a human-labelled calibration set before adopting any new judge.',
        'Measuring agreement with human labels whenever the judge changes detects drift before it contaminates regression results, and gives a basis for re-baselining scores.',
        'Human reviewers found no quality difference, contradicting a 0.7-point judge drop after the judge changed.'),
      no('d', 'Increase the eval from 600 to 2,000 cases to reduce sampling noise in the weekly average score.',
        'The drop is random variation that a larger sample would smooth out.',
        'The drop coincides with the judge snapshot change and is contradicted by human review, so it is systematic rather than random.',
        'Eval cost rises and the systematic shift is measured even more confidently.',
        'Week-to-week scores had fluctuated widely before, with no change in the judge.'),
      no('e', 'Switch from rubric scoring to pairwise comparison of this week\'s outputs against last week\'s outputs.',
        'Pairwise judging is less sensitive to judge changes than absolute scores.',
        'A pairwise judge called through the same moving alias can drift in the same way, and the format change does not fix the cause.',
        'Eval design changes while the judge version stays uncontrolled.',
        'Absolute rubric scores had been inconsistent across cases even with a fixed judge.'),
    ],
    decidingClue: 'Scores dropped right after the judge alias moved to a new snapshot, with no system change and no quality difference found by humans.',
    explanation: 'Judge drift occurs when the measuring model changes underneath a stable system. Pinning the judge version and validating any new version against a human-labelled calibration set keep scores comparable over time. Rolling back the system, adding cases or changing format leave the judge uncontrolled.',
    sources: ['api-models', 'eval-tests'],
  }),

  // ---------------- 4.4 Experimental Design for Configuration Comparison ----------------
  mk({
    familyId: 'ccarp-eval-design-trials-per-case',
    objective: 'ccarp-4.4',
    stem: `A team must choose between a baseline and a candidate prompt for a claims-summary agent. There are 150 labelled cases; labelling more would take six weeks. One run of each configuration gave baseline 82% and candidate 85%. Re-running the baseline three times on the same 150 cases gave 80%, 84% and 81%. Production runs at a temperature of 0.7, and the budget allows about 1,600 runs. Stakeholders want to know whether the 3-point gap is real. Which experimental design gives an interpretable comparison within budget?

Select ONE.`,
    options: [
      no('a', 'Run each configuration once on 800 newly labelled cases so the comparison uses many more examples.',
        'More cases always produce a more reliable comparison than more runs.',
        'Only 150 labelled cases exist and labelling more would take six weeks, so the new cases are not available within the decision window.',
        'The experiment cannot run on time, or runs on unlabelled cases that cannot be scored.',
        'A large pool of labelled cases had already been available at no extra cost.'),
      no('b', 'Run both configurations once at a temperature of 0 so there is no run-to-run variance.',
        'Setting temperature to 0 makes results deterministic and comparable.',
        'Production runs at 0.7, so a temperature-0 comparison measures a different configuration, and outputs may still vary between runs.',
        'The winner at temperature 0 may not be the winner in production conditions.',
        'Production had also run at temperature 0, making that setting part of the configuration being compared.'),
      no('c', 'Adopt the candidate prompt now, since a 3-point gain is already meaningful for the business.',
        'The observed difference is large enough to act on.',
        'The baseline alone varied from 80% to 84% across runs, so a 3-point single-run gap is within run-to-run noise.',
        'The team may adopt a prompt that is no better, or worse, than the baseline.',
        'Repeated runs had shown each configuration\'s score varying by only a fraction of a point.'),
      ok('d', 'Run both on all 150 cases five times each and compare per-case pass rates, paired by case.',
        'Five trials per case estimate each case\'s pass rate for both configurations, and pairing by case removes between-case variation, separating the prompt effect from run-to-run noise within 1,500 runs.',
        'The baseline alone varied between 80% and 84% across runs, only 150 labelled cases exist, and about 1,600 runs are affordable.'),
    ],
    decidingClue: 'Run-to-run variance of about 4 points on the baseline alone exceeds the 3-point gap, and only 150 labelled cases exist.',
    explanation: 'When single-run differences are within run-to-run variance, multiple trials per case are needed to estimate each configuration\'s per-case behaviour. A paired comparison on the same cases further removes case-to-case variation. New cases are not available, temperature 0 changes the configuration under test, and acting on one run is acting on noise.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-design-paired-same-cases',
    objective: 'ccarp-4.4',
    stem: `A contract-review vendor compared two model configurations. Configuration one was evaluated on 300 contracts sampled in September; configuration two on 300 contracts sampled in October. Each case was run three times. Results: 87.2% versus 90.1% clause-level accuracy. A reviewer notes that October included a large batch of short standard NDAs from a new customer, while September had more long, bespoke supply agreements. The team has budget for about 2,000 more runs and can reuse any already-labelled contracts. Which change makes the comparison interpretable?

Select ONE.`,
    options: [
      no('a', 'Increase trials per case from three to six on each month\'s set, spending the remaining run budget.',
        'More trials per case will make the comparison reliable.',
        'The two configurations were run on different contract mixes, so extra trials reduce run noise but leave the mix difference in the result.',
        'Each month\'s score becomes more precise while the comparison remains confounded by contract type.',
        'Both configurations had already been run on the same contracts and only run noise had been a concern.'),
      ok('b', 'Run both configurations on the same 600 labelled contracts and compare results per contract.',
        'Evaluating both configurations on identical contracts removes the difference in contract mix, and a per-contract paired comparison isolates the configuration effect, all within about 1,800 runs.',
        'The configurations were evaluated on different months with different contract mixes, and labelled contracts can be reused.'),
      no('c', 'Report results per contract type, keeping each configuration on its own month\'s sample.',
        'Segmenting results removes the mix problem.',
        'Each month\'s sample has different and small numbers of each contract type, so per-type results still compare different contracts with uneven counts.',
        'Segments with few contracts give unstable comparisons, and the overall picture stays confounded.',
        'Both months had contained large and similar numbers of each contract type.'),
      no('d', 'Adjust October\'s score downward by the historical accuracy gap between NDAs and supply agreements.',
        'A statistical correction can remove the mix effect without new runs.',
        'The historical gap was measured on other configurations and may not apply to either configuration under test.',
        'The adjusted number rests on an assumption that may be wrong, so the decision remains uncertain.',
        'A validated adjustment model had been built for these exact configurations.'),
    ],
    decidingClue: 'The two configurations were tested on different months with different contract mixes, while labelled contracts can be reused.',
    explanation: 'An interpretable comparison holds the case set constant so the only difference is the configuration. Running both configurations on the same labelled contracts and comparing per contract removes the mix confound. More trials, segment reports or statistical adjustments do not cure a design that compares different inputs.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-design-factorial-attribution',
    objective: 'ccarp-4.4',
    stem: `A support-automation team built a candidate that changes two things at once: a rewritten system prompt and a move from a mid-tier to a top-tier model. On 250 cases with five trials each, the candidate resolves 91% of cases versus 84% for the baseline. Finance will approve the top tier only if the prompt rewrite alone cannot deliver most of the gain. The budget allows about 5,000 more runs. Which experimental design answers the question finance is asking?

Select ONE.`,
    options: [
      ok('a', 'Test all four prompt-and-model combinations on the same 250 cases, five trials each, paired by case.',
        'A two-by-two design on identical cases measures the prompt effect, the model effect and their interaction separately, which shows how much of the gain the prompt alone delivers, within the 5,000-run budget.',
        'The candidate changes the prompt and the model at once, and finance needs to know what the prompt alone achieves.'),
      no('b', 'Re-run the existing baseline and candidate with ten trials each to confirm the 7-point gain.',
        'A more reliable estimate of the total gain answers the question.',
        'Finance asks how much of the gain comes from the prompt alone, which a comparison of the two existing configurations cannot separate.',
        'A precise total gain is obtained while attribution between prompt and model remains unknown.',
        'Finance had asked only whether the combined change was a real improvement.'),
      no('c', 'Ask an LLM judge to explain which of the two changes caused each improved case in the candidate\'s transcripts.',
        'A model can attribute improvements by reading transcripts.',
        'A judge reading transcripts can only speculate about causes; it cannot observe what the old model would have done with the new prompt.',
        'The attribution is plausible-sounding but unverified, and finance decides on guesswork.',
        'Controlled runs had been impossible and only qualitative evidence were available.'),
      no('d', 'Deploy the candidate to 10% of traffic and compare resolution rates with the remaining 90%.',
        'Live traffic gives the most realistic measure of the gain.',
        'A live split still changes prompt and model together, so it cannot isolate the prompt effect.',
        'Production exposure is added while the attribution question remains unanswered.',
        'The question had been whether the combined change performs as well live as it did offline.'),
    ],
    decidingClue: 'Two factors changed together and the decision depends on the effect of one of them alone.',
    explanation: 'When a candidate bundles changes and the decision depends on one of them, a factorial design is needed. Testing every combination on the same cases separates each effect and their interaction. More trials, transcript reading and live splits all compare the bundled change and cannot attribute the gain.',
    sources: ['eval-tests'],
  }),
  mk({
    familyId: 'ccarp-eval-design-stratified-budget',
    objective: 'ccarp-4.4',
    stem: `An identity-verification provider must compare two prompts for its support agent before a release. Production traffic is 70% billing, 25% technical and 5% account-security cases; policy treats any account-security regression as a release blocker. The labelled pool holds 900 billing, 300 technical and 60 account-security cases. Run-to-run variance is moderate, so the team plans three trials per case, and the budget allows about 1,200 runs, enough for about 200 cases per configuration. Which TWO design choices yield an interpretable comparison within this budget?

Select TWO.`,
    options: [
      no('a', 'Sample 200 cases at random, in proportion to the production traffic mix across categories.',
        'A proportional sample is the unbiased way to estimate production performance.',
        'A proportional sample of 200 contains about 10 account-security cases, too few to detect a regression in the category that blocks release.',
        'The blocking category is measured too imprecisely to support a release decision.',
        'All categories had carried equal stakes and only the overall rate mattered.'),
      ok('b', 'Oversample account-security, using about 50 of its 60 cases, and fill the rest by category.',
        'Deliberately oversampling the critical category gives enough cases to detect a regression there, while the remaining cases still cover billing and technical traffic.',
        'Account-security is only 5% of traffic, but any regression in it blocks release, and 60 labelled cases exist.'),
      no('c', 'Drop account-security from the comparison, since 5% of traffic barely affects the overall result.',
        'Small categories can be ignored when they move the average little.',
        'Policy treats any account-security regression as a release blocker regardless of its share of traffic.',
        'The release decision ignores the one category that can block it.',
        'Account-security cases had been handled by a separate system outside this agent.'),
      ok('d', 'Report paired results per category, re-weighting to the production mix for the overall figure.',
        'Per-category results make the blocking category visible on its own, and re-weighting corrects the oversampling so the overall number still reflects production traffic.',
        'Policy blocks release on an account-security regression, and an oversampled set no longer matches the 70/25/5 production mix.'),
      no('e', 'Use one trial each on 400 random cases per configuration to maximise the number of cases.',
        'More distinct cases always beats repeated trials.',
        'Run-to-run variance is moderate and a random 400 still includes only about 20 account-security cases, each run once.',
        'The critical category stays underpowered and per-case results mix configuration effects with run noise.',
        'Run-to-run variance had been negligible and all categories carried equal stakes.'),
    ],
    decidingClue: 'A 5% category can block release on its own, and a proportional sample within the budget would hold only about 10 such cases.',
    explanation: 'With a fixed budget and a small but decisive stratum, the design must oversample that stratum and report it separately, then re-weight to the production mix for the overall estimate. Proportional or purely random sampling leaves the critical category underpowered, and dropping it ignores the release rule.',
    sources: ['eval-tests'],
  }),

  // ---------------- 4.5 Root-Cause Isolation from Logs and Traces ----------------
  mk({
    familyId: 'ccarp-eval-rca-stale-retrieval',
    objective: 'ccarp-4.5',
    stem: `Employees of a multinational report that the HR assistant gives outdated parental-leave answers. A representative trace:

\`\`\`
user: How much parental leave do I get in Ireland?
retrieve(top_k=4):
  [1] hr-policy-ireland-2022.pdf §4.2  "...entitled to 26 weeks..."  score 0.91
  [2] hr-policy-ireland-2022.pdf §4.3                                 score 0.88
  [3] hr-faq-general.md                                               score 0.71
  [4] hr-policy-uk-2024.pdf §5.1                                      score 0.69
index also contains: hr-policy-ireland-2025.pdf §4.2 "...entitled to 30 weeks..." (not retrieved)
answer: "You are entitled to 26 weeks [hr-policy-ireland-2022.pdf §4.2]."
\`\`\`

Which root cause and corrective action does the trace support?

Select ONE.`,
    options: [
      no('a', 'Hallucination; add a grounding check that verifies every claim in the answer against its cited passage.',
        'An outdated answer means the model invented or misstated a fact.',
        'The answer matches its cited passage exactly; the problem is which passage was retrieved, so a grounding check would pass it.',
        'The grounding check passes the outdated answer and employees keep receiving it.',
        'The answer had contradicted the passage it cited.'),
      no('b', 'Prompt failure; add an instruction to always prefer the most recent policy when answering.',
        'The model chose the old policy when a newer one was available to it.',
        'The 2025 policy was never retrieved, so the model had no newer policy in context to prefer.',
        'The instruction has nothing to act on, and outdated answers continue.',
        'Both the 2022 and 2025 policies had appeared in the retrieved context.'),
      ok('c', 'Retrieval failure; tag documents with effective dates and drop superseded versions from the index.',
        'Excluding superseded versions, or filtering on effective date, stops the 2022 policy from outranking the current one, so the correct 30-week passage is what reaches the model.',
        'The superseded 2022 policy ranked first while the 2025 policy in the same index was not retrieved, and the answer faithfully reflects what was retrieved.'),
      no('d', 'Model mismatch; move the answer step to a more capable model tier for policy questions.',
        'A stronger model will recognise that the policy is out of date.',
        'The model answered correctly from what it received; no tier can use a passage it was never given.',
        'Cost rises and the same outdated answers are returned.',
        'The correct policy had been in context and the model had misread or ignored it.'),
    ],
    decidingClue: 'The answer faithfully matches the top retrieved passage, which is a superseded policy, while the current policy sits in the index unretrieved.',
    explanation: 'Isolate the failing stage by checking each hand-off. Here the generation step is faithful to its input, and the error enters at retrieval, where a superseded document outranks the current one. Version metadata and filtering fix it. Grounding checks, prompt rules and model upgrades act on a stage that is working.',
    sources: ['eng-context'],
  }),
  mk({
    familyId: 'ccarp-eval-rca-unfaithful-generation',
    objective: 'ccarp-4.5',
    stem: `An e-commerce assistant told several customers they could return items within 45 days. Policy allows 30. A trace from one conversation:

\`\`\`
retrieve(top_k=3):
  [1] returns-policy.md §2  "Items may be returned within 30 days of delivery."  score 0.94
  [2] returns-policy.md §3  "Electronics must be unopened."                    score 0.82
  [3] shipping-faq.md §1                                                       score 0.64
model: temperature=1.0
answer: "You can return items within 45 days of delivery [returns-policy.md §2]."
\`\`\`

The same pattern appears in 3% of returns answers sampled from logs; retrieval surfaced the correct passage in all of them. Which root cause and corrective action does the evidence support?

Select ONE.`,
    options: [
      ok('a', 'Hallucination; require quoted supporting text and verify that cited passages contain the claim.',
        'Quoting the source span anchors the answer to the retrieved text, and an automated check that the cited passage contains the stated figure blocks unfaithful answers before customers see them.',
        'The correct passage was retrieved first in every sampled case, yet the answer stated 45 days while citing a passage that says 30.'),
      no('b', 'Retrieval failure; increase top_k and add a reranker so the returns policy ranks consistently higher.',
        'Wrong answers in a RAG system usually come from poor retrieval.',
        'The correct passage was already ranked first in every sampled failure.',
        'Retrieval changes add cost and latency while the answer step keeps misstating the figure.',
        'The correct passage had been missing or ranked low in the failing traces.'),
      no('c', 'Stale index; rebuild the search index so that it reflects the current version of the returns policy.',
        'The 45-day figure must come from an outdated document.',
        'The retrieved passage already says 30 days, and no retrieved document mentions 45.',
        'Re-indexing costs time and changes nothing about the misstatement.',
        'An older policy stating 45 days had been retrieved alongside the current one.'),
      no('d', 'Tool error; add structured error handling and retries around the retrieval call in the pipeline.',
        'Unexpected values usually come from a failed tool call.',
        'The retrieval call succeeded and returned the correct passage with a high score.',
        'Error handling is added to a step that is not failing, and the misstatement remains.',
        'The retrieval tool had returned an error or empty result that the model ignored.'),
    ],
    decidingClue: 'The correct passage was retrieved first in every case, yet the answer cites it while stating a different figure.',
    explanation: 'When the right evidence reaches the model and the answer contradicts its own citation, the failure is in generation. Requiring quoted support and verifying that cited passages contain the claim targets that stage. The high temperature may contribute and is worth reviewing, but retrieval, indexing and tool handling are already working.',
    sources: ['guard-hallucinations'],
  }),
  mk({
    familyId: 'ccarp-eval-rca-masked-tool-error',
    objective: 'ccarp-4.5',
    stem: `A retail support orchestrator delegates order questions to an orders subagent. After a credential rotation, customers began hearing that they had no orders on file. A trace:

\`\`\`
orchestrator -> orders_subagent: "List recent orders for customer 55102"
orders_subagent -> get_orders(customer_id=55102)
  tool_result: isError=true  "403 Forbidden: token missing scope orders:read"
orders_subagent -> orchestrator: "No orders found for customer 55102."
orchestrator -> customer: "I couldn't find any orders on your account."
\`\`\`

The same pattern appears in every order lookup since the rotation. Which root cause and corrective action does the trace support?

Select ONE.`,
    options: [
      no('a', 'Orchestrator hallucination; instruct the orchestrator to double-check every factual claim before it replies.',
        'The orchestrator invented the claim that no orders exist.',
        'The orchestrator faithfully relayed what the subagent reported; the error was converted into an empty result one step earlier.',
        'The orchestrator double-checks a false report it has no means to verify, and customers still hear they have no orders.',
        'The subagent had reported orders correctly and the orchestrator had misstated them.'),
      no('b', 'Retrieval failure; re-index the order database so customer 55102\'s orders can be found.',
        'Missing results mean the data cannot be found by the search.',
        'The tool returned a permission error, not an empty search result; the orders were never searched.',
        'Re-indexing changes nothing while the token still lacks the orders:read scope.',
        'The tool had returned a successful empty result for a customer whose orders exist.'),
      no('c', 'Model mismatch; move the orders subagent to a larger model tier to handle tool output better.',
        'A more capable model would interpret the tool result correctly.',
        'The failure is a design gap in how errors are reported upward, plus a missing token scope, neither of which a larger model fixes reliably.',
        'Cost rises and the missing scope still blocks every lookup.',
        'The same subagent had handled error results correctly on a larger tier with the same prompt.'),
      ok('d', 'Masked tool error; restore the scope and make the subagent return structured errors, not empty results.',
        'Restoring orders:read fixes the immediate outage, and requiring the subagent to return an error status with type and retryability lets the orchestrator tell customers the lookup failed rather than that no orders exist.',
        'The tool returned isError with a 403 missing-scope message, and the subagent reported it as "No orders found".'),
    ],
    decidingClue: 'The tool returned a 403 missing-scope error, which the subagent reported as a valid empty result.',
    explanation: 'Following the trace hop by hop shows the error entering at the tool and being converted into a false empty result by the subagent. The fix has two parts: restore the missing scope, and make subagents propagate structured failures so "lookup failed" is never presented as "no data". Hallucination, retrieval and model-tier fixes target the wrong hop.',
    sources: ['mcp-spec-tools', 'eng-multi-agent'],
  }),
  mk({
    familyId: 'ccarp-eval-rca-model-mismatch',
    objective: 'ccarp-4.5',
    stem: `A logistics company's planning agent turns customer requests into multi-step shipment plans. Two weeks ago, to cut cost, the planning step moved from a top-tier model to the smallest tier; the prompt and tools were unchanged. Since then:

\`\`\`
plans with <= 3 dependent steps   success 96% (before: 96%)
plans with >= 6 dependent steps   success 61% (before: 94%)
replay of 100 failed >=6-step requests on the previous tier, same prompt: 93% success
\`\`\`

Failed plans typically order steps incorrectly or drop a dependency. Tool calls succeed and retrieved data is correct. Which root cause and corrective action does the evidence support?

Select ONE.`,
    options: [
      no('a', 'Prompt failure; add few-shot examples of long, multi-step plans to the planning prompt for the smallest tier.',
        'Long-plan failures show the prompt does not teach planning well enough.',
        'The same prompt succeeds 93% of the time on the previous tier for the very requests that fail, so the prompt is not the variable that changed.',
        'Prompt work may help a little, but the gap caused by the tier change largely remains for long plans.',
        'Failures had also occurred on the previous tier with the same prompt.'),
      ok('b', 'Model mismatch; route plans with many dependent steps to the larger tier, short plans to the small one.',
        'Routing by plan complexity restores the larger tier where the replay shows it is needed, while short plans, which succeed equally on the small tier, keep most of the cost saving.',
        'Success fell only for plans of six or more steps after the tier change, and the same requests succeed 93% of the time on the previous tier.'),
      no('c', 'Tool error; add retries and structured error handling around the shipment-planning tools.',
        'Broken plans usually come from failing tools.',
        'Tool calls succeed and retrieved data is correct; the failures are in step ordering and dependencies.',
        'Engineering effort goes into a working component while long plans keep failing.',
        'Traces had shown tool errors or timeouts in the failing plans.'),
      no('d', 'Retrieval failure; add more shipment-rule documents to the planner\'s context for long plans.',
        'Missing reference material causes dropped dependencies.',
        'Retrieved data is correct, and the same context produces correct plans on the previous tier.',
        'Context grows and cost rises without addressing the small tier\'s weaker multi-step reasoning.',
        'The failing plans had violated rules that were absent from the context.'),
    ],
    decidingClue: 'Failures rose only for long plans after the tier change, and replaying the same requests on the previous tier with the same prompt restores 93% success.',
    explanation: 'A controlled replay that changes only the model isolates model mismatch: the smaller tier lacks the reasoning capacity for long dependency chains. Routing by complexity fixes the failure while preserving savings on simple plans. Prompt, tool and retrieval changes target components the evidence shows are working.',
    sources: ['api-models'],
  }),

  // ---------------- 4.6 Cost and Latency Optimization ----------------
  mk({
    familyId: 'ccarp-eval-cost-cache-prefix-order',
    objective: 'ccarp-4.6',
    stem: `A travel company's booking assistant has prompt caching enabled with one breakpoint at the end of the system prompt. Telemetry for the last 30 days:

\`\`\`
avg input tokens/request      24,600
  static instructions+catalogue 21,800
cache read tokens share          3%
cache write tokens share        88%
p95 time-to-first-token        3.8 s
\`\`\`

The system prompt begins with "Current time: <timestamp to the second>" and the customer's name, followed by the static instructions and catalogue. The quality floor is the current eval score; a smaller tier scored below it. Which optimisation reduces spend and latency without violating the quality floor?

Select ONE.`,
    options: [
      ok('a', 'Move the timestamp and name after the static block, with the cache breakpoint ending the static content.',
        'With the per-request values at the top, every prefix is unique and caching only writes; moving them after the static content makes the 21,800-token prefix identical, so it is read from cache, cutting cost and time-to-first-token without changing what the model sees.',
        'Cache reads are 3% and writes 88%, and the system prompt starts with a timestamp to the second and the customer\'s name.'),
      no('b', 'Switch the assistant to a smaller model tier, which processes long prompts faster and more cheaply.',
        'A smaller tier is the standard lever for both cost and latency.',
        'A smaller tier scored below the quality floor on the current eval.',
        'Cost and latency fall but quality drops below the agreed floor.',
        'The smaller tier had scored at or above the floor on the eval.'),
      no('c', 'Lengthen the cache lifetime so that cached prefixes stay available across much longer gaps between requests.',
        'Low hit rates come from cache entries expiring before reuse.',
        'The prefix changes on every request because of the timestamp and name, so no entry would ever be reused however long it lives.',
        'Cache writes may cost more with a longer lifetime while hit rates stay near zero.',
        'The prefix had been identical across requests but traffic arrived in sparse bursts.'),
      no('d', 'Cut the static instructions and catalogue in half to reduce the input tokens sent on every request.',
        'Reducing prompt size is a safe way to cut cost and latency.',
        'The instructions and catalogue support the current eval score, so halving them risks the quality floor, while the real waste is a prefix that never caches.',
        'Some spend is saved but quality may drop below the floor, and caching still fails.',
        'Evaluation had shown large parts of the catalogue never affected answers.'),
    ],
    decidingClue: 'Per-request values sit at the very start of the system prompt, so the 21,800-token static block is never read from cache (3% reads, 88% writes).',
    explanation: 'A cache only hits on an identical prefix. Putting a timestamp and customer name first makes every request unique, so caching produces writes but almost no reads. Reordering so stable content comes first and dynamic content after the breakpoint recovers the saving without touching quality. A smaller tier breaks the floor, and lifetime changes cannot help a prefix that never repeats.',
    sources: ['api-prompt-caching'],
  }),
  mk({
    familyId: 'ccarp-eval-cost-workload-concentration',
    objective: 'ccarp-4.6',
    stem: `A retailer's monthly Claude spend breaks down as follows:

\`\`\`
workload                    share of spend   timing requirement   tier
catalogue enrichment        57%              within 24 h          top
live shopping assistant     33%              p95 < 3 s            mid
weekly merchandising notes  10%              by Monday            mid
\`\`\`

Evals show the enrichment output meets its quality floor only on the top tier. For the live assistant, 64% of messages are order-status questions on which the smallest tier scores 99% (floor 97%); on the remaining messages the smallest tier scores 88%, below the floor. Which TWO optimisations reduce spend most without violating any quality floor or timing requirement?

Select TWO.`,
    options: [
      ok('a', 'Submit catalogue enrichment through the Message Batches API at the same model tier.',
        'Batch processing is discounted and suits work with a 24-hour window, so the largest share of spend falls with no change to the model or its output quality.',
        'Enrichment is 57% of spend, needs results within 24 hours, and must stay on the top tier.'),
      no('b', 'Move catalogue enrichment to the mid tier to cut the cost of the largest workload.',
        'The biggest workload should move to a cheaper tier.',
        'Evals show enrichment meets its quality floor only on the top tier.',
        'Spend falls but enrichment quality drops below its floor.',
        'The mid tier had met the enrichment quality floor on the eval.'),
      ok('c', 'Route the live assistant\'s order-status questions to the smallest tier and keep the rest on the mid tier.',
        'Segment routing moves 64% of live messages to the cheapest tier where it scores 99% against a 97% floor, while keeping harder messages on the tier that meets the floor.',
        'The smallest tier scores 99% on order-status questions, which are 64% of messages, but only 88% on the rest.'),
      no('d', 'Move all live assistant traffic to the smallest tier, since most messages are simple order-status questions.',
        'If most traffic is simple, the whole workload can move to a cheaper tier.',
        'On the 36% of messages that are not order-status questions, the smallest tier scores 88%, below the 97% floor.',
        'Spend falls but a third of live conversations drop below the quality floor.',
        'The smallest tier had met the floor on every message type.'),
      no('e', 'Send the live shopping assistant\'s requests through the Message Batches API to obtain the discount.',
        'Any workload can use batch processing to save money.',
        'The live assistant needs p95 under 3 seconds, and batch results carry no latency guarantee.',
        'Live customers wait minutes or hours for replies, breaking the timing requirement.',
        'The assistant\'s replies had been needed only by the next day.'),
    ],
    decidingClue: 'The largest workload tolerates 24 hours but must stay on its tier, and the live workload has a large, cheap-to-serve segment that meets the floor on the smallest tier.',
    explanation: 'Optimise where spend concentrates, using levers that respect each workload\'s constraints. Batch processing cuts enrichment cost without changing the model, and segment routing captures savings on the easy majority of live traffic while keeping hard messages on a tier that meets the floor. Tier downgrades across a whole workload, or batching live traffic, violate a floor or a timing requirement.',
    sources: ['api-batch', 'api-models'],
  }),
  mk({
    familyId: 'ccarp-eval-cost-output-rationale',
    objective: 'ccarp-4.6',
    stem: `A bank classifies incoming customer messages into 24 routing labels in real time (p95 target 2.0 s, currently 2.7 s). Telemetry shows output tokens make up 74% of spend: the model writes a 300–400 token explanation before each label, and the downstream router reads only the label. The 9k-token label taxonomy at the start of every request is identical, and its cache hit rate is 0% because caching is not enabled. Quality floor: 95% label accuracy. Eval results: current setup 95.6%; label-only structured output 95.4%; smallest tier 91.0%. Which TWO optimisations reduce cost and latency without violating the floor?

Select TWO.`,
    options: [
      no('a', 'Move classification to the smallest model tier, which is both cheaper per token and faster to respond.',
        'A cheaper tier is the main lever when output tokens dominate.',
        'The smallest tier scored 91.0% against a 95% accuracy floor.',
        'Cost falls but routing accuracy drops below the floor and misroutes rise.',
        'The smallest tier had scored above 95% on the eval.'),
      ok('b', 'Return only the label via structured output, dropping the explanation the router never reads.',
        'Dropping the 300–400 discarded explanation tokens removes most output spend and generation time, and the eval shows label-only output at 95.4%, above the floor.',
        'Output tokens are 74% of spend, the router reads only the label, and label-only output scored 95.4% against a 95% floor.'),
      no('c', 'Send classification requests through the Message Batches API to obtain its discounted per-token pricing.',
        'Batch processing is the easiest discount for high-volume classification.',
        'Classification runs in real time with a 2.0 s p95 target, and batch results carry no latency guarantee.',
        'Routing is delayed by minutes or hours and the latency target is badly missed.',
        'Messages had been routed in an overnight run instead of in real time.'),
      ok('d', 'Cache the identical 9k-token taxonomy with a prompt-caching breakpoint placed right after it.',
        'The taxonomy is identical on every request, so caching it cuts input cost and time-to-first-token without changing the content the model sees, leaving accuracy unchanged.',
        'A 9k-token identical taxonomy starts every request and its cache hit rate is 0% because caching is not enabled.'),
      no('e', 'Halve the taxonomy by removing each label\'s description, cutting input tokens on every request.',
        'Shorter prompts are always cheaper and safer.',
        'The label descriptions inform a 24-way classification that sits only 0.6 points above its floor, so removing them risks the floor.',
        'Input cost falls a little but accuracy may slip below 95%, while output tokens still dominate spend.',
        'Evals had shown that label names alone gave the same accuracy as full descriptions.'),
    ],
    decidingClue: 'Most spend is discarded explanation output, label-only output still clears the floor, and an identical 9k-token prefix is never cached.',
    explanation: 'Telemetry shows spend concentrated in output tokens nobody uses, plus an uncached static prefix. Removing the unused explanation and caching the taxonomy cut cost and latency while the eval confirms the floor holds. A smaller tier and a trimmed taxonomy threaten the floor, and batch processing breaks the real-time requirement.',
    sources: ['api-structured-outputs', 'api-prompt-caching'],
  }),

  // ---------------- 4.7 Model Version Migration ----------------
  mk({
    familyId: 'ccarp-eval-migrate-pin-after-alias-drift',
    objective: 'ccarp-4.7',
    stem: `A healthcare-claims company's summary service calls Claude through a model alias that resolves to the latest snapshot. On Tuesday the alias moved to a new snapshot. Since then, 23% of summaries exceed the 2,000-character limit of the downstream claims system and are rejected, and reviewers report a different section order. No code or prompt changed. The previous dated snapshot remains available and has no announced deprecation date. The team's eval suite exists but has never been run against the new snapshot. What should the architect do first?

Select ONE.`,
    options: [
      no('a', 'Rewrite the prompt today to enforce the 2,000-character limit and section order on the new snapshot.',
        'Fixing the prompt for the new model is the fastest way to restore service.',
        'The new snapshot has never been evaluated, so a rushed prompt change in production adds an untested change on top of an untested model.',
        'Some rejections stop, but other unmeasured behaviour changes reach production with no evidence either way.',
        'The new snapshot had already passed the eval and only the length rule needed adjusting.'),
      no('b', 'Re-baseline the eval suite on the new snapshot\'s outputs so the new length and order become the reference.',
        'The new behaviour should be accepted as the new normal.',
        'Summaries longer than 2,000 characters are rejected by the downstream system, which is a hard constraint, not a matter of style.',
        'The eval stops flagging the problem while claims continue to be rejected.',
        'The changes had been stylistic and every downstream system accepted them.'),
      ok('c', 'Pin to the previous dated snapshot now, then evaluate and tune for the new one before switching.',
        'Pinning restores known behaviour immediately, since the old snapshot is still available, and gives the team time to run the eval and adjust prompts before a planned migration.',
        'Rejections began when the alias moved, no code or prompt changed, and the previous snapshot is available with no deprecation date.'),
      no('d', 'Leave the alias in place and wait for the provider to correct the new snapshot\'s behaviour.',
        'The new snapshot\'s behaviour is a provider defect that will be fixed.',
        'Nothing suggests the snapshot will change, and 23% of summaries are being rejected now.',
        'Rejections continue indefinitely while the team waits.',
        'The provider had announced an imminent fix for exactly this behaviour.'),
    ],
    decidingClue: 'Behavioural drift arrived through a moving alias, the previous snapshot is still available, and the new one has never been evaluated.',
    explanation: 'When an alias silently moves production onto an unevaluated version and breaks a hard downstream constraint, the first move is to pin the known-good snapshot. That buys time for evaluation and prompt tuning before a deliberate migration. Rushed prompt changes, re-baselining or waiting each leave production exposed.',
    sources: ['api-models'],
  }),
  mk({
    familyId: 'ccarp-eval-migrate-retune-before-retirement',
    objective: 'ccarp-4.7',
    stem: `An insurer's document-intake system runs on a model snapshot that will be retired in ten weeks. The candidate replacement was run on the full 40-category eval suite:

\`\`\`
categories at or above baseline        38 / 40
JSON format adherence                  -9.0 pts  (parser rejects malformed output)
out-of-scope request handling          +6.0 pts over-refusal of valid requests
\`\`\`

Analysis shows both regressions trace to prompt sections that relied on the old model's habits: the output format is shown only by example, and the scope rule is worded vaguely. No newer candidate is expected within ten weeks. Which TWO actions manage the migration within the timeline?

Select TWO.`,
    options: [
      ok('a', 'Re-tune the two prompt sections: an explicit output schema or structured output, and a precise scope rule.',
        'The regressions trace to an example-only format and a vague scope rule, so making both explicit targets the cause directly on the candidate model.',
        'Both regressions trace to prompt sections that relied on the old model\'s habits.'),
      no('b', 'Pin the current snapshot and stay on it until the format and scope issues are fixed by the provider.',
        'Pinning is the safe response to regressions in a candidate.',
        'The current snapshot will be retired in ten weeks, so pinning cannot extend past that date.',
        'The team reaches retirement without having migrated and faces a forced, unprepared switch.',
        'The current snapshot had no retirement date and could be kept indefinitely.'),
      ok('c', 'Re-run the full suite on the re-tuned prompts, then migrate on a date well before retirement.',
        'Re-running all 40 categories confirms the prompt changes fixed the regressions without causing new ones, and scheduling the switch before retirement leaves room to react.',
        'The snapshot retires in ten weeks and the prompt changes could affect other categories.'),
      no('d', 'Defer migration and wait for a newer candidate that may not show these regressions.',
        'A later model may avoid the regressions without prompt work.',
        'No newer candidate is expected within ten weeks, and the current snapshot is retired at the end of that period.',
        'The team runs out of time and must migrate under pressure without tuning.',
        'A newer candidate had been scheduled well before the retirement date.'),
      no('e', 'Re-baseline the eval so the candidate\'s format adherence and refusal rates become the new reference.',
        'The regressions are differences in style that the eval should accept.',
        'Malformed JSON is rejected by the parser and over-refusal blocks valid requests, so both are real failures, not style.',
        'The eval stops flagging the problem while intake failures reach production.',
        'The flagged differences had been harmless changes in wording that downstream systems accepted.'),
    ],
    decidingClue: 'Retirement is ten weeks away, no newer candidate is coming, and both regressions trace to prompt sections that can be made explicit.',
    explanation: 'With a fixed retirement date and regressions caused by prompts that depended on old-model habits, the response is to re-tune those prompts, confirm with a full eval run, and migrate with margin before retirement. Pinning and deferring run into the deadline, and re-baselining hides real failures.',
    sources: ['api-models', 'api-structured-outputs'],
  }),
  mk({
    familyId: 'ccarp-eval-migrate-rebaseline-references',
    objective: 'ccarp-4.7',
    stem: `A software company's documentation assistant runs on a snapshot that will be deprecated in five months. Its regression suite scores answers by similarity to reference answers, and those references were created by copying the current model's outputs a year ago. The candidate model scores 12 points lower on similarity. Technical writers reviewed 100 of the lowest-scoring candidate answers: 91 were as correct and complete as the reference, with different wording or structure; 9 had real errors. On the old model, the same reviewers found errors at a similar rate. What is the best migration response?

Select ONE.`,
    options: [
      no('a', 'Re-tune the candidate\'s prompt until its wording closely matches the old model\'s stored reference answers.',
        'Matching the references will close the regression.',
        'Most flagged answers were equally correct with different wording; tuning toward the old phrasing optimises style, not quality.',
        'Effort goes into imitation while the eval still cannot tell correct from incorrect answers.',
        'The wording itself had been a product requirement, such as a regulated script.'),
      no('b', 'Pin the current snapshot and defer migration until the similarity gap closes with a future model.',
        'A large score drop means the candidate is not ready.',
        'Human review found the candidate as accurate as the old model; the score drop reflects references copied from the old model\'s wording.',
        'Migration is delayed toward the deprecation date on the strength of a misleading metric.',
        'Reviewers had confirmed that the candidate made materially more errors than the old model.'),
      no('c', 'Migrate immediately on the strength of the writers\' review, without changing the eval suite.',
        'Human review settles the question, so the suite does not matter.',
        'The suite will keep flagging correct answers as regressions on every future change, so it cannot gate later releases.',
        'Future prompt and model changes are gated by a metric that no longer tracks quality.',
        'The suite were being retired and no further changes were planned for the assistant.'),
      ok('d', 'Re-baseline on expert-validated criteria instead of old outputs, re-score both models, then decide.',
        'Replacing references copied from the old model with criteria experts have validated makes the eval measure correctness rather than resemblance, so both models can be compared fairly before the deprecation date.',
        'References were copied from the current model\'s outputs, and 91 of 100 flagged answers were as correct as the reference.'),
    ],
    decidingClue: 'The references were copied from the old model\'s outputs, and human review found most flagged candidate answers equally correct.',
    explanation: 'When the eval\'s references encode the old model\'s style, a new model is penalised for being different rather than worse. Re-baselining on validated correctness criteria restores a fair comparison and a usable gate, and five months leaves time to do it. Imitating old wording, deferring, or migrating with a broken suite each leave the measurement problem in place.',
    sources: ['eval-tests'],
  }),
];
