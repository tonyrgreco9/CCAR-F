import { useEffect, useState } from '@rt/index';
import { currentRoute, store } from './ctx';
import { INDEPENDENCE_NOTICE, EXAM_GUIDE } from '../content/blueprint';
import { LearnHome, LessonPage, CasePage, DevPathPage } from './learn';
import { ExamHome, ExamRunner, Results, MissedReview } from './exam';
import { PracticeHome, PracticeSessionPage } from './practice';
import { Dashboard, PlanPage, CoveragePage, AboutPage } from './pages';
import { LinksPage } from './links';
import { ExamOverview, StudyHome, StudyGuidePage, ExamLinksPage, ExamCoveragePage } from './examhub';
import { ALL_EXAMS, isCcarF, examMeta } from './examctx';
import type { ExamId } from '../content/types';

const NAV: [string, string][] = [
  ['#/links', 'Links'], ['#/', 'Dashboard'], ['#/learn', 'Learn'], ['#/practice', 'Practice'], ['#/exam', 'Exam'], ['#/plan', 'Study plan'], ['#/coverage', 'Coverage'], ['#/about', 'About'],
];

export function App() {
  const [, setN] = useState(0);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => { setN((x) => x + 1); setMenu(false); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const r = currentRoute();
  const [p0, p1, p2] = r.path;
  const inExam = p0 === 'exam' && p1 === 'run' && !!store.activeAttempt();

  const ccar = isCcarF();
  let page;
  if (!p0) page = ccar ? <Dashboard /> : <ExamOverview />;
  else if (p0 === 'links') page = ccar ? <LinksPage /> : <ExamLinksPage />;
  else if (p0 === 'learn') page = ccar ? <LearnHome /> : <StudyHome />;
  else if (p0 === 'study') page = <StudyGuidePage id={p1} section={r.query.get('s')} />;
  else if (p0 === 'dev') page = <LessonPage id={p1} section={r.query.get('s')} dev />;
  else if (p0 === 'lesson') page = <LessonPage id={p1} section={r.query.get('s')} />;
  else if (p0 === 'case') page = <CasePage scenario={p1 as any} />;
  else if (p0 === 'devpath') page = <DevPathPage />;
  else if (p0 === 'practice' && p1 === 'session') page = <PracticeSessionPage />;
  else if (p0 === 'practice') page = <PracticeHome query={r.query} />;
  else if (p0 === 'exam' && p1 === 'run') page = <ExamRunner />;
  else if (p0 === 'exam') page = <ExamHome />;
  else if (p0 === 'results' && p2 === 'missed') page = <MissedReview id={p1} index={Number(r.query.get('i') ?? 0)} />;
  else if (p0 === 'results') page = <Results id={p1} query={r.query} />;
  else if (p0 === 'plan') page = <PlanPage />;
  else if (p0 === 'coverage') page = ccar ? <CoveragePage /> : <ExamCoveragePage />;
  else if (p0 === 'about') page = <AboutPage />;
  else page = <div class="page"><h2>Page not found</h2><a href="#/">Dashboard</a></div>;

  const active = '#/' + (p0 ?? '');
  return (
    <div class={`app ${inExam ? 'exam-mode' : ''}`}>
      <a class="skip" href="#main">Skip to content</a>
      {!inExam ? (
        <header class="topbar">
          <a class="brand" href="#/">Claude Cert Prep</a>
          <a class="labs-link" href="labs/">Hands-on labs</a>
          <label class="exam-switch">
            <span class="sr-only">Exam</span>
            <select aria-label="Choose exam" value={store.currentExam} onChange={(e: any) => { store.setExam(e.target.value as ExamId); location.hash = '/'; }}>
              {ALL_EXAMS.map((x) => <option key={x.id} value={x.id}>{x.order}. {x.short} ({x.code})</option>)}
            </select>
          </label>
          <button type="button" class="menu-btn" aria-expanded={menu ? 'true' : 'false'} aria-controls="mainnav" onClick={() => setMenu(!menu)}>Menu</button>
          <nav id="mainnav" class={menu ? 'open' : ''} aria-label="Main">
            {NAV.filter(([href]) => ccar || href !== '#/plan').map(([href, label0]) => {
              const label = !ccar && href === '#/' ? 'Overview' : !ccar && href === '#/learn' ? 'Study' : label0;
              const cur = href === active || (href === '#/learn' && ['lesson', 'case', 'devpath', 'dev', 'study'].includes(p0 ?? '')) || (href === '#/exam' && p0 === 'results');
              return <a key={href} href={href} aria-current={cur ? 'page' : undefined}>{label}</a>;
            })}
          </nav>
        </header>
      ) : null}
      {!inExam && store.activeAttempt() && p0 !== 'exam' ? (
        <div class="banner" role="status">A {examMeta(store.activeAttempt()!.exam ?? 'ccar-f').code} exam is in progress and the timer is running. <a href="#/exam/run" onClick={() => { const ex = store.activeAttempt()?.exam ?? 'ccar-f'; if (ex !== store.currentExam) store.setExam(ex); }}>Resume exam</a></div>
      ) : null}
      <div id="main">{page}</div>
      {!inExam ? (
        <footer class="foot small">
          <p>{INDEPENDENCE_NOTICE}</p>
          {ccar ? <p>Aligned to the official exam guide version {EXAM_GUIDE.version}, effective {EXAM_GUIDE.effectiveDate} (<a href={EXAM_GUIDE.url} target="_blank" rel="noopener noreferrer">PDF</a>). See <a href="#/coverage">Coverage</a>.</p>
            : <p>{examMeta().code}: aligned to the official exam guide. See <a href="#/coverage">Coverage</a>.</p>}
        </footer>
      ) : null}
    </div>
  );
}
