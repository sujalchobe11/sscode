'use client';
import { useState } from 'react';
import { ArrowRight, Minus, Plus, RotateCcw } from 'lucide-react';
import { pad } from '@/lib/studio';

const scale: Record<string, number> = {
  EX: 10,
  AA: 9,
  AB: 8.5,
  BB: 8,
  BC: 7.5,
  CC: 7,
  CD: 6.5,
  DD: 6,
  DE: 5.5,
  EE: 5,
  FF: 0,
  I: 0,
};
type Course = { credits: number; grade: string };
const example: Course[] = [
  { credits: 3, grade: 'AA' },
  { credits: 4, grade: 'BB' },
  { credits: 3, grade: 'BC' },
  { credits: 3, grade: 'AB' },
  { credits: 2, grade: 'CC' },
];
const empty = () => ({ credits: 3, grade: '' });
type Semester = { credits: string; value: string; egp: boolean };
const blankYears = (): Semester[] => Array.from({ length: 8 }, () => ({ credits: '', value: '', egp: true }));
const round = (n: number) => Math.round((n + 1e-10) * 100) / 100;
const years = ['1st year', '2nd year', '3rd year', '4th year'];
function classify(score: number) {
  return score >= 7.5
    ? 'First class with distinction'
    : score >= 6
      ? 'First class'
      : score >= 5.5
        ? 'Second class'
        : score >= 4
          ? 'Pass class'
          : 'Below pass threshold';
}
function validSemester(item: Semester) {
  return (
    /^\d{1,2}$/.test(item.credits) &&
    +item.credits > 0 &&
    /^\d{1,3}(\.\d{1,3})?$/.test(item.value) &&
    +item.value <= (item.egp ? +item.credits * 10 : 10)
  );
}
function Picker({
  choices,
  active,
  set,
  label,
}: {
  choices: string[];
  active: number;
  set: (n: number) => void;
  label: string;
}) {
  return (
    <div className="switch" role="group" aria-label={label}>
      {choices.map((v, i) => (
        <button type="button" key={v} aria-pressed={i === active} onClick={() => set(i)}>
          {v}
        </button>
      ))}
    </div>
  );
}
export default function CalculatorDesk() {
  const [mode, select] = useState(0);
  const [courses, set] = useState(example);
  const [target, choose] = useState(1);
  const [semesters, replace] = useState(blankYears);
  const [dsy, start] = useState(0);
  const [year, until] = useState(1);
  const [isExample, demo] = useState(true);
  const [notice, notify] = useState('');
  function setCourse(index: number, patch: Partial<Course>) {
    set(courses.map((c, i) => (i === index ? { ...c, ...patch } : c)));
    demo(false);
  }
  function count(n: number) {
    set(Array.from({ length: n }, (_, i) => courses[i] ?? empty()));
    demo(false);
  }
  function updateSem(index: number, patch: Partial<Semester>) {
    replace(semesters.map((c, i) => (i === index ? { ...c, ...patch } : c)));
    notify('');
  }
  const visible = semesters.slice(dsy * 2, year * 2);
  const included = visible.filter((item) => item.credits || item.value);
  const coursePoints = courses.reduce((n, c) => n + c.credits * (scale[c.grade] || 0), 0);
  const courseCredits = courses.reduce((n, c) => n + c.credits, 0);
  const invalid = mode
    ? included.some((item) => !validSemester(item))
    : courses.some((c) => c.credits > 0 && c.grade === '');
  const points = mode
    ? included.reduce((n, c) => n + (c.egp ? +c.value : +c.value * +c.credits), 0)
    : coursePoints;
  const credits = mode ? included.reduce((n, c) => n + +c.credits, 0) : courseCredits;
  const grade = invalid || !credits ? null : round(points / credits);
  function save() {
    if (grade === null) return;
    updateSem(target - 1, { credits: String(courseCredits), value: String(coursePoints), egp: true });
    if (target < 3) start(0);
    until(Math.max(year, Math.ceil(target / 2)));
    notify(`Semester ${target} saved with ${coursePoints} earned grade points.`);
    select(1);
  }
  const resultName = mode ? 'CGPA' : 'SGPA';
  return (
    <div className="grade-desk">
      <div className="grade-controls">
        <div className="spread grade-mode">
          <Picker
            label="Calculation"
            choices={['SGPA', 'CGPA']}
            active={mode}
            set={(n) => {
              select(n);
              notify('');
            }}
          />
          <button
            className="text-link"
            onClick={() => {
              if (mode) {
                replace(blankYears());
                notify('');
              } else {
                set(Array.from({ length: 5 }, empty));
                demo(false);
              }
            }}
          >
            <RotateCcw size={15} />
            Clear {mode ? 'years' : 'subjects'}
          </button>
        </div>
        {!mode ? (
          <>
            <div className="spread course-count">
              <div className="row">
                <button
                  disabled={courses.length <= 1}
                  aria-label="Remove last subject"
                  onClick={() => count(courses.length - 1)}
                >
                  <Minus size={16} />
                </button>
                {courses.length} subject{courses.length > 1 ? 's' : ''}
                <button
                  disabled={courses.length >= 20}
                  aria-label="Add subject"
                  onClick={() => count(courses.length + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
              {isExample ? (
                <span className="mono">Worked example</span>
              ) : (
                <button
                  className="load-example"
                  onClick={() => {
                    set(example);
                    demo(true);
                  }}
                >
                  Load example
                </button>
              )}
            </div>
            <div className="grade-row grade-label mono">
              <span>Subject</span>
              <span>Credits</span>
              <span>Grade</span>
              <span>Points</span>
            </div>
            {courses.map((course, i) => (
              <div className="grade-row" key={i}>
                <span>{pad(i + 1)}</span>
                <select
                  aria-label={`Subject ${i + 1} credits`}
                  value={course.credits}
                  onChange={(e) =>
                    setCourse(i, {
                      credits: +e.target.value,
                      grade: +e.target.value === 0 ? '' : course.grade,
                    })
                  }
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>
                      {n || '0 · Audit'}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={`Subject ${i + 1} grade`}
                  disabled={!course.credits}
                  value={course.grade}
                  onChange={(e) => setCourse(i, { grade: e.target.value })}
                >
                  <option value="">–</option>
                  {Object.entries(scale).map(([key, val]) => (
                    <option key={key} value={key}>
                      {key} · {val}
                    </option>
                  ))}
                </select>
                <span>
                  {!course.credits ? '0' : course.grade ? course.credits * scale[course.grade] : '–'}
                </span>
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="grade-year">
              <Picker
                label="Course entry"
                choices={['Regular', 'DSY']}
                set={(v) => {
                  start(v);
                  until(Math.max(v + 1, year));
                  notify('');
                }}
                active={dsy}
              />
              <select
                aria-label="Through year"
                value={year}
                onChange={(e) => {
                  until(+e.target.value);
                  notify('');
                }}
              >
                {years.map((v, i) =>
                  i < dsy ? null : (
                    <option value={i + 1} key={v}>
                      {v}
                    </option>
                  ),
                )}
              </select>
            </div>
            <p className="tiny muted">
              Enter completed semesters only. Choose EGP for raw earned points or SGPA for an average out of
              10. Blank rows are excluded.
            </p>
            <div className="grade-row cgpa grade-label mono">
              <span>Sem.</span>
              <span>Credits</span>
              <span>Type</span>
              <span>Value</span>
            </div>
            {visible.map((item, j) => {
              const i = j + dsy * 2;
              const id = `Semester ${i + 1}`;
              return (
                <div className="grade-row cgpa" key={i}>
                  <span>{pad(i + 1)}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    aria-label={`${id} credits`}
                    value={item.credits}
                    onChange={(e) => updateSem(i, { credits: e.target.value })}
                  />
                  <select
                    aria-label={`${id} input type`}
                    value={item.egp ? 'EGP' : 'SGPA'}
                    onChange={(e) => updateSem(i, { egp: e.target.value === 'EGP', value: '' })}
                  >
                    <option>EGP</option>
                    <option>SGPA</option>
                  </select>
                  <input
                    aria-label={`${id} ${item.egp ? 'points' : 'SGPA'}`}
                    inputMode="decimal"
                    maxLength={7}
                    value={item.value}
                    onChange={(e) => updateSem(i, { value: e.target.value })}
                  />
                </div>
              );
            })}
            {notice && (
              <p role="status" className="semester-notice">
                {notice}
              </p>
            )}
          </>
        )}
      </div>
      <aside className="grade-aside" aria-label="Calculated grade">
        <div className="grade-screen" aria-live="polite">
          <div className="mono">
            {mode ? `Cumulative · ${included.length} semesters` : 'Semester average'}
          </div>
          <div className="grade-value">
            <output>{grade === null ? '–' : grade.toFixed(2)}</output>
            <small>{resultName}</small>
          </div>
          <dl>
            <div>
              <dt>Earned points</dt>
              <dd>{invalid ? '–' : round(points)}</dd>
            </div>
            <div>
              <dt>Credits</dt>
              <dd>{Number.isFinite(credits) ? credits : '–'}</dd>
            </div>
            <div>
              <dt>Approx. %</dt>
              <dd>{grade === null ? '–' : `${Math.max(0, round((grade - 0.75) * 10)).toFixed(2)}%`}</dd>
            </div>
          </dl>
          {mode === 1 && grade !== null && <p className="grade-class">{classify(grade)}</p>}
        </div>
        {grade === null && (
          <p className="grade-help">
            {!mode
              ? invalid
                ? 'Choose a grade for every non-audit course.'
                : 'Add a credit-bearing course to calculate SGPA.'
              : invalid
                ? 'Check each row: enter positive whole credits, then EGP up to 10 × credits or SGPA from 0 to 10.'
                : 'Enter a semester to calculate a weighted CGPA.'}
          </p>
        )}
        {!mode ? (
          <div className="send-grade">
            <label htmlFor="target-semester">Save to cumulative calculation</label>
            <select id="target-semester" value={target} onChange={(e) => choose(+e.target.value)}>
              {semesters.map((item, i) => (
                <option key={i} value={i + 1}>
                  Semester {i + 1}
                  {item.credits || item.value ? ' (replace)' : ''}
                </option>
              ))}
            </select>
            <button className="btn" onClick={save} disabled={grade === null}>
              {semesters[target - 1].value || semesters[target - 1].credits
                ? 'Replace semester'
                : 'Save to CGPA'}
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <button
            className="btn"
            onClick={() => {
              select(0);
              notify('');
              const available = semesters.findIndex((s, i) => i >= 2 * dsy && !s.credits && !s.value);
              if (available !== -1) choose(available + 1);
            }}
          >
            Back to SGPA <ArrowRight size={17} />
          </button>
        )}
      </aside>
    </div>
  );
}
