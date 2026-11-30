// CCDV-F practice questions — Domains 3 (Claude Code), 4 (Eval, Testing, and Debugging) and
// 5 (Model Selection and Optimization). Original items written 2026-11-30 against the CCDV-F exam guide v1.1.
// Version-sensitive product details (CLI flags, output fields, pricing multipliers, model options) are kept out of
// the deciding facts where possible; verify against current docs before relying on them.
import type { Question, QuestionOption } from '../../types';

const ok = (id: string, text: string, whyItWorks: string, supportingClue: string): QuestionOption =>
  ({ id, text, correct: true, whyItWorks, supportingClue });
const no = (id: string, text: string, assumption: string, refutingFact: string, consequence: string, wouldBeRightIf: string): QuestionOption =>
  ({ id, text, correct: false, assumption, refutingFact, consequence, wouldBeRightIf });

function q(slug: string, objective: string, stem: string, options: QuestionOption[], decidingClue: string, explanation: string, sources: string[] = []): Question {
  const n = options.filter((o) => o.correct).length as 1 | 2 | 3;
  const familyId = `ccdvf-${slug}`;
  const domain = objective.replace(/^.*-/, '').split('.')[0];
  return {
    id: `${familyId}-v1`, familyId, exam: 'ccdv-f', scenario: 'standalone', objective,
    type: n === 1 ? 'single' : 'multi', selectCount: n, stem, options, decidingClue, explanation,
    remediation: { lesson: `ccdvf-d${domain}`, section: objective },
    sources: ['guide-ccdvf', ...sources],
  };
}

export const questions: Question[] = [
  // ======================= Domain 3: Claude Code — 3.1 Operation =======================
  q('cc-local-permission-rule', 'ccdvf-3.1',
    `Priya works in a repository whose committed \`.claude/settings.json\` holds the team's permission rules. She benchmarks locally all day and wants Claude Code to run \`make bench\` targets without prompting her. Her teammates have asked that benchmark commands keep prompting for them, because the targets hit a shared staging database. Priya also uses Claude Code in several other repositories where \`make bench\` does something unrelated and destructive.

\`\`\`json
{ "permissions": { "allow": ["Bash(make bench:*)"] } }
\`\`\`

Where should Priya put this rule? Select ONE.`,
    [
      no('a', 'In the committed .claude/settings.json, so the rule is reviewed in a pull request like other team rules.',
        'Assumes the shared project settings file is the right home for any permission rule that concerns this repository.',
        'Her teammates explicitly want benchmark commands to keep prompting for them, and the committed file applies to everyone.',
        'Every teammate would silently run benchmarks against the shared staging database without being asked.',
        'The whole team had agreed that benchmark targets are safe to run without a prompt.'),
      no('b', 'In ~/.claude/settings.json, so the rule follows her into every repository she opens with Claude Code.',
        'Assumes a personal preference belongs in user-level settings regardless of which projects it reaches.',
        'In her other repositories `make bench` is unrelated and destructive, and user settings apply to all of them.',
        'Claude could run a destructive benchmark target in another repository without asking her first.',
        'The rule were a safe command she wanted auto-approved in every project she works on.'),
      ok('c', 'In .claude/settings.local.json in this repository, which applies only to her and is not committed.',
        'Local project settings apply to one developer in one repository and stay out of version control, so the rule reaches exactly the scope she needs.',
        'The rule must apply to Priya only, only in this repository, while teammates keep prompting and other repos stay untouched.'),
      no('d', 'In the project CLAUDE.md, as an instruction telling Claude it may run benchmark targets without asking.',
        'Assumes that memory instructions can grant tool permissions the way settings rules do.',
        'Permission prompts are controlled by settings rules; CLAUDE.md text is context for the model and does not change what is auto-approved.',
        'She would still be prompted, and teammates would read an instruction that does not apply to them.',
        'The goal were to tell Claude when benchmarking is appropriate rather than to change permission prompts.'),
    ],
    'The rule must reach one developer in one repository, while teammates and her other repositories are unaffected.',
    'Claude Code layers settings by scope. User settings follow a developer everywhere, the committed project file reaches the whole team, and `.claude/settings.local.json` is personal and repository-specific. Only the local project file matches a "me, here, only" requirement, and CLAUDE.md never grants permissions.',
    ['cc-settings']),

  q('cc-managed-deny-precedence', 'ccdvf-3.1',
    `Your company's IT team deploys a managed settings file to every developer laptop:

\`\`\`json
{ "permissions": {
    "deny": ["Read(./.env)", "Read(./secrets/**)"],
    "disableBypassPermissionsMode": "disable" } }
\`\`\`

A developer keeps test fixtures under \`secrets/fixtures/\` and wants Claude Code to read them. They add \`"allow": ["Read(./secrets/fixtures/**)"]\` to the repository's \`.claude/settings.local.json\` and restart, but Claude Code is still blocked from reading the fixtures. What explains this, and what should the developer do? Select ONE.`,
    [
      ok('a', 'Managed settings outrank project and user settings and deny wins, so move the fixtures or ask IT for a change.',
        'Enterprise-managed settings sit at the top of the precedence order and a matching deny rule beats an allow rule, so no lower-scope file can reopen the path; the fix is to change where the data lives or the policy itself.',
        'The deny rule comes from the IT-managed file, and the developer only edited a project-local settings file.'),
      no('b', 'Allow rules need a narrower path than the deny; a more specific fixtures pattern will override the policy.',
        'Assumes the most specific matching rule wins, as in some firewall or routing configurations.',
        'The developer already used the narrower `secrets/fixtures/**` pattern and was still blocked, because deny rules take precedence over allow rules.',
        'Time is spent tuning glob patterns that can never win against the managed deny rule.',
        'Claude Code resolved conflicting rules by specificity rather than giving deny rules precedence.'),
      no('c', 'Start the session in bypassPermissions mode, which skips permission checks for the length of the session.',
        'Assumes the developer can always opt into a mode that skips permission prompts.',
        'The managed file sets `disableBypassPermissionsMode` to `"disable"`, so that mode is not available on these laptops.',
        'The attempt fails, and trying to sidestep a security policy is likely to be flagged by IT.',
        'The work ran in a disposable, isolated container where no organizational policy restricted the mode.'),
      no('d', 'Move the allow rule into ~/.claude/settings.json, since user settings take precedence over local project files.',
        'Assumes user-level settings sit above project-local settings in the precedence order.',
        'Project-local settings already outrank user settings, and neither can override the managed deny rule IT deployed.',
        'The rule moves to a weaker scope and the fixtures remain blocked.',
        'The conflict were between two lower scopes and the only blocking rule lived in a shared project file.'),
    ],
    'The deny rule lives in the IT-managed settings file, which no developer-controlled file can override.',
    'Managed (policy) settings sit above command-line, local project, shared project and user settings, and deny rules take precedence over allow rules. No developer-side file or mode change can reopen the path, so the practical options are to relocate non-secret fixtures or request a policy exception.',
    ['cc-settings', 'cc-iam']),

  q('cc-headless-json-output', 'ccdvf-3.1',
    `A GitHub Actions job runs Claude Code headlessly to summarize the database migrations in each pull request. A later step posts the summary as a PR comment and records the run's cost for a monthly report. The current step is:

\`\`\`bash
claude -p "Summarize the migrations in this PR" > out.txt
\`\`\`

A script then scrapes \`out.txt\` with regular expressions. It breaks whenever Claude phrases the summary differently, and the cost is not in the text at all. The step does not need progress updates while it runs. Which change fixes this? Select ONE.`,
    [
      no('a', 'Use --output-format stream-json and print each event to the job log as the run progresses.',
        'Assumes the richest event stream is always the best machine-readable option for automation.',
        'The step does not need progress updates; it needs one final summary and the run cost, which a single JSON result provides.',
        'The script must reassemble the final result from many events, adding parsing work for no benefit.',
        'The job had to show each tool call live, for example to stream progress to an operator.'),
      no('b', 'Run interactive claude under an expect script that waits for the prompt and captures the reply.',
        'Assumes interactive mode is required to get a complete answer from Claude Code.',
        'Print mode (`-p`) already runs non-interactively; the problem is scraping free text, which an expect script still does.',
        'The pipeline becomes more brittle, since it now depends on terminal prompts as well as wording.',
        'The task needed an interactive feature with no headless equivalent.'),
      no('c', 'Add "reply only with JSON containing summary and cost_usd" to the prompt and parse the reply text.',
        'Assumes the model can report its own run cost and will always follow a format instruction.',
        'The cost is metadata the harness tracks, not something the model knows, and prompt-only formatting can still drift.',
        'The script gets invented cost figures and occasional unparseable replies.',
        'Only the summary were needed and a schema-constrained output option was not available.'),
      ok('d', 'Add --output-format json and read the result and cost fields from the JSON object with jq.',
        'JSON output wraps the final answer and run metadata such as cost and session ID in one object, so the next step reads named fields instead of scraping prose.',
        'The step needs the final summary plus the run cost, and does not need progress while it runs.'),
    ],
    'The consumer needs one final answer plus harness metadata (cost), with no live progress.',
    'Headless `claude -p` with `--output-format json` returns a single structured object containing the result and run metadata, which a pipeline can parse reliably. Streaming JSON suits live progress; prompt-only JSON cannot supply cost and may drift. Field names are version-sensitive; check them against the current CLI reference.',
    ['cc-headless', 'cc-cli-reference']),

  q('cc-stream-json-progress', 'ccdvf-3.1',
    `Your platform team built an internal web dashboard that launches Claude Code refactoring runs headlessly on a build server. Each run takes 10–20 minutes. Operators complained that the dashboard shows a spinner for the whole run and only then displays the final answer, so they cannot tell whether a run is progressing or stuck in a loop. They want to see each tool call and assistant message as it happens. The launcher currently runs:

\`\`\`bash
claude -p "$TASK" --output-format json
\`\`\`

What should the launcher change? Select ONE.`,
    [
      no('a', 'Keep json output and add --max-turns 1, relaunching the run after each turn to report progress.',
        'Assumes progress can be produced by slicing the run into one-turn invocations.',
        'Operators want a single long run they can watch; relaunching per turn fragments the run and loses in-flight context unless sessions are resumed manually.',
        'Runs become slower and more complex while still showing nothing during each turn.',
        'The goal were to cap runaway runs rather than to display live progress.'),
      ok('b', 'Switch to --output-format stream-json and render each newline-delimited event as it arrives.',
        'Streaming JSON emits one event per line as the run proceeds, so the dashboard can show tool calls and messages live and spot loops early.',
        'Operators need to see each tool call and assistant message as it happens during a 10–20 minute run.'),
      no('c', 'Switch to --output-format text and tail the process output to show lines as they are printed.',
        'Assumes plain text output streams intermediate tool activity.',
        'Text output in print mode gives the final response, not structured per-tool-call events the dashboard can render.',
        'The dashboard still waits for the final text and cannot reliably distinguish tool calls from messages.',
        'Operators only needed to read the final answer in a terminal.'),
      no('d', 'Keep json output and poll the build server every 30 seconds to check whether the process is alive.',
        'Assumes that knowing the process is alive tells operators whether the run is progressing.',
        'A process stuck in a tool loop is still alive; operators asked to see the tool calls themselves.',
        'Stuck runs look healthy on the dashboard until they time out.',
        'The only concern were crashed processes, not whether the agent was making progress.'),
    ],
    'Operators need per-event visibility (each tool call and message) during a long headless run.',
    'Use streaming JSON when a consumer must observe a headless run while it happens; use single JSON output when only the final result matters. Some CLI versions require `--verbose` alongside `stream-json` in print mode; verify against the current CLI reference (note dated 2026-11-30).',
    ['cc-headless', 'cc-cli-reference']),

  q('cc-resume-earlier-session', 'ccdvf-3.1',
    `On Monday, Marco spent two hours in Claude Code debugging a flaky payment-reconciliation test. Claude had read a dozen files, ruled out three hypotheses and was midway through instrumenting a fourth. On Tuesday he opened a separate short session in the same repository to fix a typo in the README. It is now Wednesday and he wants to continue Monday's debugging conversation exactly where it stopped, with all of its context, rather than re-explaining what was ruled out. What should he run? Select ONE.`,
    [
      no('a', 'claude --continue, which reopens the most recent conversation in this directory with its full history.',
        'Assumes the debugging conversation is the most recent one in the repository.',
        'Tuesday\'s README typo session is more recent, so continuing the latest conversation reopens the wrong one.',
        'Marco lands in the typo-fix conversation and has to start over or hunt for the right session.',
        'Monday\'s debugging session had been the last conversation he ran in this directory.'),
      no('b', 'claude, then /init, so Claude rebuilds its understanding of the repository before debugging.',
        'Assumes /init restores prior working context.',
        '/init generates or updates a CLAUDE.md for the project; it does not bring back Monday\'s conversation or the ruled-out hypotheses.',
        'He gets a refreshed project memory file but loses the debugging history.',
        'He were starting work on a new repository that had no CLAUDE.md yet.'),
      ok('c', 'claude --resume, then pick Monday\'s debugging session from the list of past conversations.',
        'Resume lets him choose any earlier session (or pass its ID), restoring that conversation with its history so the work continues where it stopped.',
        'A different, more recent session exists, and he wants Monday\'s specific conversation with all its context.'),
      no('d', 'claude, then paste a short summary of Monday\'s findings so the new session starts lighter.',
        'Assumes a fresh session with a summary is equivalent to resuming the original conversation.',
        'Marco wants to continue exactly where it stopped with all of its context, not a condensed restatement.',
        'Details such as which files were read and why hypotheses failed are lost, and work is repeated.',
        'Monday\'s session had become bloated and drifting, so a clean restart with key facts were preferable.'),
    ],
    'A more recent, unrelated session exists, so "most recent" is not the conversation he wants.',
    'Claude Code stores conversations locally. `--continue` reopens the most recent one; `--resume` lets you pick a specific earlier one. Because Tuesday\'s session is newer, only an explicit resume reaches Monday\'s debugging context.',
    ['cc-cli-reference', 'cc-workflows']),

  q('cc-claude-md-placement', 'ccdvf-3.1',
    `A team works in a monorepo with \`services/payments/\` and \`services/web/\`. They want Claude Code to follow three kinds of guidance:

1. Repo-wide conventions every engineer must get: use pnpm, write Conventional Commits, never edit generated files under \`gen/\`.
2. Payments rules that matter only when working in \`services/payments/\`: store money as integer minor units, never floats, and use the shared \`Money\` type.
3. Dana's personal preference for very terse explanations, which her teammates do not want.

Which THREE placements meet these needs? Select THREE.`,
    [
      ok('a', 'Repo-wide conventions in the committed root CLAUDE.md, so every engineer\'s session loads them.',
        'The project-root CLAUDE.md is version-controlled and loaded for everyone working in the repository.',
        'Item 1 must reach every engineer.'),
      no('b', 'Dana\'s terse preference in the root CLAUDE.md, under a heading saying it applies to Dana only.',
        'Assumes a label inside shared memory can scope an instruction to one person.',
        'Her teammates do not want terse explanations, and the root file is loaded into every engineer\'s sessions.',
        'Everyone\'s sessions carry an instruction that may leak into their explanations.',
        'The whole team had agreed to adopt terse explanations as a shared convention.'),
      ok('c', 'Payments rules in services/payments/CLAUDE.md, which loads when Claude works in that directory.',
        'A subdirectory CLAUDE.md is pulled in when Claude reads or edits files there, so the rules apply in payments without costing context elsewhere.',
        'Item 2 matters only when working in services/payments/.'),
      no('d', 'Repo-wide conventions in each engineer\'s ~/.claude/CLAUDE.md, so nothing has to be committed.',
        'Assumes user-level memory is a reliable way to distribute team standards.',
        'Item 1 must reach every engineer; user memory is per person and drifts as people copy or forget it.',
        'New hires and CI sessions miss the conventions entirely.',
        'The conventions were one engineer\'s personal habits rather than team standards.'),
      ok('e', 'Dana\'s terse preference in her own ~/.claude/CLAUDE.md, which applies only to her sessions.',
        'User-level memory loads in every project for that user only, which matches a personal style preference.',
        'Item 3 is personal to Dana and unwanted by teammates.'),
      no('f', 'Payments rules in the root CLAUDE.md, with a note that they apply only to files under payments.',
        'Assumes conditional wording in an always-loaded file is equivalent to scoped loading.',
        'The rules matter only in services/payments/, yet the root file loads in every session, including web work.',
        'Every session pays context for payments rules and may misapply them outside payments.',
        'The repository were small and the payments rules were a couple of lines relevant almost everywhere.'),
    ],
    'Each kind of guidance has a different audience: everyone, only payments work, or only Dana.',
    'Match each instruction to the memory scope whose audience it serves: committed root CLAUDE.md for team-wide rules, a subdirectory CLAUDE.md for directory-specific rules, and the user-level file for personal preferences.',
    ['cc-memory']),

  q('cc-plan-mode-review', 'ccdvf-3.1',
    `A tech lead asks Claude Code to migrate the API's authentication from server-side sessions to signed JWTs. Roughly 35 files are involved, and nobody is sure which modules depend on the session middleware. Team policy says that for any change of this size, the approach must be reviewed and approved before a single file is modified. The lead wants Claude to investigate the codebase itself and propose the change set. Which way of working fits? Select ONE.`,
    [
      ok('a', 'Start in plan mode so Claude explores read-only and proposes a plan the lead approves before edits.',
        'Plan mode limits Claude to reading and analysis and ends with a proposed plan, so the dependency investigation happens and nothing changes until the approach is approved.',
        'Policy requires approval of the approach before any file is modified, and the dependencies are unknown.'),
      no('b', 'Use acceptEdits mode so Claude can apply the migration quickly, then review the full diff afterwards.',
        'Assumes reviewing a finished diff satisfies a requirement to review the approach.',
        'Policy requires approval before a single file is modified, and acceptEdits applies edits without asking.',
        'Files change before approval, violating policy and possibly leaving a half-migrated codebase.',
        'The change were small, well specified and already agreed, so speed mattered more than prior review.'),
      no('c', 'Use bypassPermissions in a container so the investigation is not slowed by permission prompts.',
        'Assumes the main obstacle is the number of permission prompts.',
        'The requirement is an approval gate before edits; bypassing permissions removes every gate.',
        'Claude may edit files and run commands with no checkpoint, the opposite of what policy demands.',
        'The task were unattended work in a disposable sandbox with no review requirement.'),
      no('d', 'Use default mode and reject each edit prompt until Claude stops and writes up its approach.',
        'Assumes rejecting individual edit prompts is an efficient way to force a design review.',
        'Default mode lets Claude start editing; the lead wants exploration and a proposal first, not a stream of refused edits.',
        'The session fills with rejected edits and partial plans, wasting time and context.',
        'Only one or two files were involved and the lead wanted to approve each change individually.'),
    ],
    'The approach must be approved before any file is modified, and the dependencies still need investigating.',
    'Plan mode is for multi-file or uncertain changes where you want read-only exploration and a reviewable plan first. acceptEdits and bypass modes suit well-specified or sandboxed work where prior approval is not required.',
    ['cc-workflows', 'cc-iam']),

  // ============ Domain 3: Claude Code — 3.2 Customization and Extension ============
  q('cc-ext-posttooluse-format', 'ccdvf-3.2',
    `A team's CI rejects any commit whose TypeScript files are not formatted with Prettier. Their CLAUDE.md says "Always run \`pnpm prettier --write <file>\` after editing a file." Reviewing a week of Claude Code sessions, they find the instruction was skipped after about one edit in eight, usually in long sessions, and CI failed each time. The lead wants formatting to happen after every file Claude writes or edits, with no reliance on Claude remembering. Which extension should they add? Select ONE.`,
    [
      no('a', 'A Skill named format-code whose description tells Claude to run Prettier after it edits files.',
        'Assumes a well-described Skill will be invoked every time it is relevant.',
        'Skills are chosen at the model\'s discretion, and the team needs formatting after every edit with no reliance on Claude remembering.',
        'Formatting is still skipped occasionally, so CI keeps failing on some commits.',
        'The procedure were long guidance Claude should consult when relevant, not an action that must always run.'),
      ok('b', 'A PostToolUse hook on Edit and Write tools that runs Prettier on the file path Claude just changed.',
        'A hook is executed by the harness every time a matching tool call completes, so formatting is deterministic rather than a model decision.',
        'The instruction was skipped about one edit in eight, and the lead wants no reliance on Claude remembering.'),
      no('c', 'A /format slash command that engineers run before committing to format all changed files.',
        'Assumes a manual command closes the gap left by the model forgetting.',
        'A slash command depends on a person remembering instead of the model; the requirement is formatting after every edit.',
        'Unformatted files still reach CI whenever an engineer forgets the command.',
        'Formatting only needed to happen occasionally on demand rather than after every edit.'),
      no('d', 'A PreToolUse hook on Edit and Write tools that runs Prettier on the target file before Claude changes it.',
        'Assumes any hook on file tools enforces formatting.',
        'A PreToolUse hook fires before the edit, so it formats the old content and the new edit lands unformatted.',
        'Files remain unformatted after Claude\'s changes and CI still fails.',
        'The goal were to inspect or block edits, for example to protected paths, before they happen.'),
    ],
    'The action must run after every edit, and prompt instructions were skipped one time in eight.',
    'Instructions in CLAUDE.md are probabilistic. When an action must happen every time a tool runs, attach it to the harness with a hook; PostToolUse fits actions that act on a tool\'s result, PreToolUse fits gating before the tool runs.',
    ['cc-hooks']),

  q('cc-ext-skill-vs-rules', 'ccdvf-3.2',
    `A data team's procedure for authoring dbt models is an 1,800-line guide, three SQL templates and a Python script that validates model naming. It is needed roughly once a week. Today the root CLAUDE.md pulls the whole guide in with an \`@docs/dbt-guide.md\` import, so every session starts with a large context, including the many sessions that never touch dbt. The team wants Claude to find and use the guide, templates and validator on its own whenever a task involves building a dbt model. What should they do? Select ONE.`,
    [
      no('a', 'Keep the @import but move it to the end of CLAUDE.md so it is weighted less heavily in sessions.',
        'Assumes the problem is where the guide sits in memory rather than the fact that it always loads.',
        'Every session still starts with the full 1,800-line guide, including the many sessions that never touch dbt.',
        'Context cost is unchanged, and the templates and validator are still not packaged with the guide.',
        'The guide were short and relevant to nearly every session in the repository.'),
      no('b', 'Create a Rules file with a paths pattern for models/**/*.sql that contains the full guide text.',
        'Assumes path-scoped rules are the right container for any guidance tied to certain files.',
        'The material includes templates and a validation script, and a rule would load all 1,800 lines whenever any model file is touched.',
        'The large guide still floods context on small edits, and the templates and script stay separate.',
        'The guidance were a short list of conventions that applied whenever those files were edited.'),
      no('c', 'Create a /dbt-model slash command containing the guide, which engineers run when starting dbt work.',
        'Assumes explicit invocation is acceptable to the team.',
        'The team wants Claude to find and use the guide on its own when a task involves a dbt model.',
        'Engineers forget to run it, so Claude works without the guide in exactly the sessions that need it.',
        'The team preferred to trigger the procedure explicitly rather than have Claude decide.'),
      ok('d', 'Package it as a Skill in .claude/skills/dbt-model/ with a description of when to use it, plus files.',
        'A Skill loads only its short description up front and pulls in the guide, templates and script when Claude judges the task relevant, so ordinary sessions stay lean.',
        'The material is large, bundles templates and a script, is needed about once a week, and Claude should pick it up on its own.'),
    ],
    'Large, occasional procedure with bundled files that Claude should discover by itself when relevant.',
    'Skills use progressive disclosure: only the description is always visible, and the body and supporting files load on demand. CLAUDE.md and its imports are always loaded; path-scoped rules suit short conventions; slash commands suit workflows a person triggers deliberately.',
    ['cc-skills', 'cc-memory']),

  q('cc-ext-command-arguments', 'ccdvf-3.2',
    `Lena, a release engineer, follows the same steps every release: take the new version number, collect merged pull requests since the previous tag, group them by label and draft release notes in the house format. She wants to start this herself, only when she decides a release is ready, by typing something like \`/release-notes 4.2.0\` in Claude Code. Two other release engineers on the team should get the same workflow when they clone the repository. What should she create? Select ONE.`,
    [
      ok('a', 'A project command at .claude/commands/release-notes.md that reads the version from $ARGUMENTS.',
        'A committed project command is invoked explicitly by name, takes the version as an argument, and is shared with anyone who clones the repository.',
        'She wants to trigger it herself with a version argument, and two teammates should get it from the repository.'),
      no('b', 'A Skill whose description tells Claude to draft release notes whenever a release is mentioned.',
        'Assumes automatic, description-based invocation is what she wants.',
        'She wants it to run only when she decides a release is ready, not whenever the topic comes up.',
        'Release notes may be drafted during unrelated discussions about releases.',
        'The team wanted Claude to recognize release work and apply the procedure without being asked.'),
      no('c', 'A personal command at ~/.claude/commands/release-notes.md that reads the version from $ARGUMENTS.',
        'Assumes a command she uses herself belongs in her personal command directory.',
        'Two other release engineers should get the same workflow when they clone the repository.',
        'Teammates do not get the command, and copies drift as each person maintains their own.',
        'Lena were the only person who ever produced release notes.'),
      no('d', 'A UserPromptSubmit hook that detects the word "release" in prompts and injects the procedure text.',
        'Assumes keyword-triggered injection is a reliable way to start a workflow.',
        'She wants to invoke it deliberately with a version number, not have it fire on any prompt containing a keyword.',
        'The procedure is injected into unrelated prompts and still lacks a clean way to pass the version.',
        'Every prompt had to carry certain context, such as a compliance reminder, regardless of intent.'),
    ],
    'The workflow is triggered deliberately by a person, takes an argument, and must be shared through the repository.',
    'Project slash commands live in the repository, run only when invoked, and accept arguments through `$ARGUMENTS`. Skills suit capabilities Claude should pick up on its own; personal commands suit one developer. Recent releases merge commands into Skills, which can also be invoked by name; verify current behavior (note dated 2026-11-30).',
    ['cc-slash-commands', 'cc-skills']),
];
