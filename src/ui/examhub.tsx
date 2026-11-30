// Pages for the additional certifications (CCAO-F, CCDV-F, CCDV-P, CCAR-P).
import { useEffect, useState } from '@rt/index';
import type { ExamDef, StudyGuide } from '../content/types';
import { STUDY_GUIDES, studyGuideById, examQuestions } from '../content/exams';
import { EXAM_LINKS } from '../content/examLinks';
import { lessonById, devLessonById } from '../content';
import { remainingMs } from '../engine/exam';
import { displayShuffle } from '../engine/rng';
import { store, lessonHref, practiceHref, fmtDuration, pct } from './ctx';
import { extraDef, studyHref, examMeta } from './examctx';
import { Md, Inline } from './md';
import { SourceList } from './learn';
import { launchPractice } from './practice';

const guidesFor = (e: ExamDef) => STUDY_GUIDES.filter((g) => g.exam === e.id).sort((a, b) => a.domain - b.domain);
const readKey = (oid: string) => `study:${oid}`;

export function ExamOverview() {
  const e = extraDef()!;
  const d = store.data;
  const qs = examQuestions(e.id);
  const answers = d.answers.filter((a) => a.objective.startsWith(e.key + '-'));
  const active = store.activeAttempt();
  const objs = e.domains.flatMap((x) => x.objectives);
  const read = objs.filter((o) => d.lessons[readKey(o.id)]?.completedAt).length;
  const nextObj = objs.find((o) => !d.lessons[readKey(o.id)]?.completedAt);
  const mistakes = store.practicePool({ kind: 'mistakes' }).length;
  const exams = d.attempts.filter((a) => a.status === 'submitted' && a.exam === e.id);
  return (
    <div class="page">
      <p class="crumb">Exam {e.order} of 5 · {e.level}</p>
      <h2>{e.title} <span class="muted">({e.code})</span></h2>
      <div class="grid2 actions-grid">
        <section class="card"><h3>Study</h3>
          {nextObj ? <p>Next: <strong>{nextObj.title}</strong></p> : <p>All {objs.length} objectives read.</p>}
          <a class="btn" href={nextObj ? studyHref(`${e.key}-d${nextObj.id.split('-')[1].split('.')[0]}`, nextObj.id) : '#/learn'}>Continue studying</a></section>
        <section class="card"><h3>10-question practice</h3><p>Immediate feedback; new questions first.</p>
          <button class="btn" type="button" disabled={!qs.length} onClick={() => launchPractice({ kind: 'all' }, `${e.code} mixed practice`)}>10-question practice</button></section>
        <section class="card"><h3>Full exam</h3>
          {active ? <><p>In progress ({examMeta(active.exam ?? 'ccar-f').code}) · {fmtDuration(remainingMs(active, store.now()))} left</p><a class="btn resume" href="#/exam/run">▶ Resume exam</a></>
            : <><p>{e.items} questions · {e.minutes} minutes</p><a class="btn" href="#/exam">Start full exam</a></>}</section>
        <section class="card"><h3>Review mistakes</h3><p>{mistakes} question{mistakes === 1 ? '' : 's'} last answered incorrectly.</p>
          <button class="btn secondary" type="button" disabled={!mistakes} onClick={() => launchPractice({ kind: 'mistakes' }, `${e.code} past mistakes`)}>Review mistakes</button></section>
      </div>

      <section class="card">
        <h3>Exam details (official guide v{e.guide.version}, effective {e.guide.effective})</h3>
        <dl class="terms">
          <div><dt>Items</dt><dd>{e.items}, of which {e.scored} are scored and {e.items - e.scored} unscored (not identified). Practice exams here use {e.items} scored items so the pacing matches.</dd></div>
          <div><dt>Format</dt><dd>{e.itemFormat}</dd></div>
          <div><dt>Time</dt><dd>{e.minutes} minutes</dd></div>
          <div><dt>Passing score</dt><dd>{e.passing} (guide information only; practice scores are not converted)</dd></div>
          <div><dt>Fee · validity</dt><dd>{e.fee} · {e.validity}</dd></div>
          <div><dt>Prerequisites</dt><dd>{e.prereq}</dd></div>
          <div><dt>Guide</dt><dd><a href={e.guide.url} target="_blank" rel="noopener noreferrer">Official exam guide PDF</a>{e.guide.previousUrl ? <> · <a href={e.guide.previousUrl} target="_blank" rel="noopener noreferrer">{e.guide.previousLabel}</a></> : null}</dd></div>
        </dl>
      </section>

      <section class="card">
        <h3>Blueprint</h3>
        <table class="tbl">
          <thead><tr><th>Domain</th><th>Weight</th><th>Items per form</th><th>Objectives</th><th>Your accuracy</th></tr></thead>
          <tbody>{e.domains.map((dm) => {
            const a = answers.filter((x) => x.objective.startsWith(`${e.key}-${dm.n}.`));
            return <tr key={dm.n}><td><a href={studyHref(`${e.key}-d${dm.n}`)}>D{dm.n} {dm.title}</a></td><td>{dm.weight}%</td><td>{dm.formTarget}</td><td>{dm.objectives.length}</td>
              <td>{a.length ? `${pct(a.filter((x) => x.correct).length, a.length)}% (${a.length})` : '—'}</td></tr>;
          })}</tbody>
        </table>
        <p class="small muted">{objs.length} official objectives · {read} read · {qs.length} practice questions in the bank · {exams.length} full exam{exams.length === 1 ? '' : 's'} completed.</p>
      </section>
    </div>
  );
}

export function StudyHome() {
  const e = extraDef()!;
  const d = store.data;
  return (
    <div class="page">
      <h2>{e.code} study guides</h2>
      <p class="muted">One guide per domain. Each official objective is quoted from the exam guide, then taught with an explanation, a worked example, a common mistake, key points and a quick check.</p>
      {e.domains.map((dm) => {
        const g = studyGuideById(`${e.key}-d${dm.n}`);
        return (
          <section class="card" key={dm.n}>
            <h3><a href={studyHref(`${e.key}-d${dm.n}`)}>Domain {dm.n} — {dm.title}</a> <span class="muted small">({dm.weight}%)</span></h3>
            <ol class="lesson-list">{dm.objectives.map((o) => (
              <li key={o.id} class={d.lessons[readKey(o.id)]?.completedAt ? 'done' : ''}>
                <a href={studyHref(`${e.key}-d${dm.n}`, o.id)}>{o.title}</a>
                {d.lessons[readKey(o.id)]?.completedAt ? <span class="tag ok">Read</span> : null}
                <span class="muted small"> · <a href={practiceHref('objective', o.id)}>practice</a></span>
              </li>))}</ol>
            {!g ? <p class="warn-text small">Study guide not available yet.</p> : null}
          </section>
        );
      })}
    </div>
  );
}

export function StudyGuidePage({ id, section }: { id: string; section?: string | null }) {
  const g = studyGuideById(id);
  const e = g ? extraDef(g.exam) : undefined;
  useEffect(() => {
    if (!section) { window.scrollTo(0, 0); return; }
    const el = document.getElementById(`obj-${section}`);
    if (el) { el.scrollIntoView({ block: 'start' }); (el as HTMLElement).focus({ preventScroll: true }); }
  }, [id, section]);
  if (!g || !e) return <div class="page"><h2>Study guide not found</h2><a href="#/learn">Study guides</a></div>;
  const dom = e.domains.find((x) => x.n === g.domain)!;
  const guides = guidesFor(e);
  const idx = guides.findIndex((x) => x.id === g.id);
  return (
    <article class="page lesson">
      <p class="crumb"><a href="#/learn">{e.code} study guides</a> › Domain {g.domain}</p>
      <h2>{g.title}</h2>
      <p class="muted small">Domain {g.domain} · {dom.weight}% of the exam · about {dom.formTarget} of {e.items} questions</p>
      <nav class="toc" aria-label="Objectives">{dom.objectives.map((o) => <a key={o.id} href={studyHref(g.id, o.id)} class={section === o.id ? 'active' : ''}>{o.title}</a>)}</nav>
      <div class="card"><Md text={g.intro} /></div>
      {g.objectives.map((so) => {
        const o = dom.objectives.find((x) => x.id === so.id)!;
        return <ObjectiveSection key={so.id} g={g} so={so} title={o.title} official={o.description} />;
      })}
      {g.notes?.length ? <section class="card note"><h3>Implementation notes</h3>{g.notes.map((n, i) => <div key={i}><p class="muted small">Noted {n.date}</p><Md text={n.text} /></div>)}</section> : null}
      <section class="card"><h3>Sources</h3><SourceList ids={g.sources} /></section>
      <div class="lesson-foot">
        <span class="spacer" />
        {guides[idx - 1] ? <a class="btn secondary" href={studyHref(guides[idx - 1].id)}>← Domain {guides[idx - 1].domain}</a> : null}
        {guides[idx + 1] ? <a class="btn secondary" href={studyHref(guides[idx + 1].id)}>Domain {guides[idx + 1].domain} →</a> : null}
      </div>
    </article>
  );
}

function ObjectiveSection({ g, so, title, official }: { g: StudyGuide; so: StudyGuide['objectives'][number]; title: string; official: string }) {
  const [pick, setPick] = useState<string | null>(null);
  const done = !!store.data.lessons[readKey(so.id)]?.completedAt;
  const c = so.check;
  const opts = displayShuffle(`${g.id}:${so.id}`, c.options);
  return (
    <section id={`obj-${so.id}`} tabIndex={-1} class="lsec">
      <h3>{title}</h3>
      <blockquote class="callout"><strong>Official objective:</strong> {official}</blockquote>
      <Md text={so.explanation} />
      <h4>Worked example</h4><Md text={so.example} />
      <h4>Common mistake</h4><Md text={so.mistake} />
      <h4>Key points</h4><ul>{so.keyPoints.map((k, i) => <li key={i}><Inline text={k} /></li>)}</ul>
      <div class="card kc">
        <p><strong>Quick check:</strong> <Inline text={c.stem} /></p>
        <div role="radiogroup" aria-label={`Quick check for ${title}`}>
          {opts.map((op, i) => (
            <label key={op.id} class={`kc-opt ${pick ? (op.id === c.correct ? 'right' : pick === op.id ? 'wrong' : '') : ''}`}>
              <input type="radio" name={`sc-${so.id}`} checked={pick === op.id} disabled={!!pick} onClick={() => { if (!pick) setPick(op.id); }} />
              <span>{'ABCD'[i]}. <Inline text={op.text} /></span>
            </label>
          ))}
        </div>
        {pick ? <p class={`small ${pick === c.correct ? 'ok-text' : 'bad-text'}`}>{pick === c.correct ? 'Correct. ' : 'Not quite. '}<Inline text={c.why} /></p> : null}
      </div>
      {so.related ? (
        <p class="small">Related:{' '}
          {(so.related.architectLessons ?? []).map((l) => <a key={l} class="chip" href={lessonHref(l)}>Architect {l} {lessonById(l)?.title}</a>)}
          {(so.related.devLessons ?? []).map((l) => devLessonById(l) ? <a key={l} class="chip" href={`#/dev/${l}`}>{devLessonById(l)!.title}</a> : null)}
          {(so.related.courses ?? []).map((cname) => <span key={cname} class="chip">{cname}</span>)}
        </p>
      ) : null}
      <p>
        <a class="btn secondary small" href={practiceHref('objective', so.id)}>Practice this objective</a>{' '}
        {done ? <span class="tag ok">Read</span> : <button class="btn small" type="button" onClick={() => store.update((d) => { d.lessons[readKey(so.id)] = { checks: {}, completedAt: store.now() }; })}>Mark as read</button>}
      </p>
    </section>
  );
}

export function ExamLinksPage() {
  const e = extraDef()!;
  const groups = EXAM_LINKS[e.id] ?? [];
  return (
    <div class="page links-page">
      <h2>Links — {e.code}</h2>
      <p class="muted">Official resources first, then courses and docs, study guides, practice exams and videos. Compiled 2026-11-30. Third-party resources are unofficial and not endorsed; check their claims against the official guide (some describe an older edition).</p>
      {groups.map((g) => (
        <section class="card" id={`lg-${g.id}`} key={g.id}>
          <h3>{g.title} <span class="muted small">({g.links.length})</span></h3>
          <p class="small muted">{g.intro}</p>
          <ul class="link-list">{g.links.map((l) => (
            <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.title}</a>
              {g.id === 'official' ? <span class="tag ok">Official</span> : ['guides', 'practice', 'videos'].includes(g.id) ? <span class="tag">Unofficial</span> : null}
              {l.note ? <span class="small block muted">{l.note}</span> : null}</li>))}</ul>
        </section>
      ))}
      <p class="small muted">Not listed on purpose: re-uploads of exam guides on document-sharing sites and sites offering "real exam questions" — sharing exam content breaks the exam's confidentiality agreement.</p>
    </div>
  );
}

export function ExamCoveragePage() {
  const e = extraDef()!;
  const qs = examQuestions(e.id);
  const objs = e.domains.flatMap((d) => d.objectives.map((o) => ({ ...o, d: d.n })));
  const guided = objs.filter((o) => studyGuideById(`${e.key}-d${o.d}`)?.objectives.some((x) => x.id === o.id));
  return (
    <div class="page">
      <h2>{e.code} coverage</h2>
      <div class="stats">
        <div class="stat"><span class="big">{guided.length} / {objs.length}</span><span>official objectives taught in study guides</span></div>
        <div class="stat"><span class="big">{objs.filter((o) => qs.some((q) => q.objective === o.id)).length} / {objs.length}</span><span>objectives with practice questions</span></div>
        <div class="stat"><span class="big">{qs.length}</span><span>practice questions</span></div>
        <div class="stat"><span class="big">{new Set(qs.map((q) => q.familyId)).size}</span><span>question families</span></div>
      </div>
      <section class="card">
        <h3>Source</h3>
        <p><a href={e.guide.url} target="_blank" rel="noopener noreferrer">{e.title} Exam Guide v{e.guide.version}, effective {e.guide.effective}</a> — read in full on 2026-11-30. Objectives below are quoted from section 5 of the guide. Sample questions in the guide are not reproduced.</p>
      </section>
      <section class="card">
        <h3>Objectives → study guide → practice</h3>
        <table class="tbl small"><thead><tr><th>Objective</th><th>Study guide</th><th>Questions / families</th></tr></thead><tbody>
          {objs.map((o) => { const q = qs.filter((x) => x.objective === o.id); return (
            <tr key={o.id}><td><strong>{o.title}</strong><span class="block muted">{o.description}</span></td>
              <td>{guided.includes(o) ? <a href={studyHref(`${e.key}-d${o.d}`, o.id)}>Domain {o.d}</a> : <span class="warn-text">pending</span>}</td>
              <td>{q.length} / {new Set(q.map((x) => x.familyId)).size}</td></tr>); })}
        </tbody></table>
      </section>
    </div>
  );
}
