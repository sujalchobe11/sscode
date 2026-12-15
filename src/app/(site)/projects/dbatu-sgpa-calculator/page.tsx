import { ArrowUpRight, Calculator } from 'lucide-react';
import { meta } from '@/lib/directory';
import { Fold, Kicker, More } from '@/ui/common';
import CalculatorDesk from './calculator';
import './calculator.css';

export const metadata = meta(
  '/projects/dbatu-sgpa-calculator',
  'DBATU SGPA & CGPA calculator and case study',
);
export default function Dbatu() {
  return (
    <>
      <section className="grade-hero">
        <div className="wrap">
          <div className="grade-head">
            <div>
              <div className="mono">
                <Calculator size={16} /> Student utility &nbsp; / &nbsp; CBCS
              </div>
              <h1>DBATU grade calculator</h1>
              <p>Semester and cumulative grades for Dr. Babasaheb Ambedkar Technological University.</p>
            </div>
            <a
              href="https://dbatu-sgpa-cgpa.sscodehub.in/"
              className="text-link"
              target="_blank"
              rel="noreferrer"
            >
              Open original tool <ArrowUpRight size={18} />
            </a>
          </div>
          <CalculatorDesk />
          <div className="grade-note">
            <p>
              Independent estimate, not a university grade card. Entries stay on this page and clear on
              reload.
            </p>
            <a href="#formula">Guide & formulas ↓</a>
          </div>
        </div>
      </section>
      <section className="wrap grade-method space" id="formula">
        <div>
          <Kicker>Calculation guide</Kicker>
          <h2>Credits, not just grades.</h2>
          <code>SGPA = Σ(credits × grade) / Σ credits</code>
          <code>CGPA = Σ semester EGP / Σ credits</code>
          <code>Percentage = (CGPA − 0.75) × 10</code>
        </div>
        <div>
          <Fold title="How does the worked example add up?" open>
            Five subjects with 3, 4, 3, 3 and 2 credits receive AA, BB, BC, AB and CC. The weighted points are
            27 + 32 + 22.5 + 25.5 + 14 = 121. The semester result is 121 ÷ 15, or 8.07. Cumulative mode can
            use the original 121 points rather than a rounded SGPA.
          </Fold>
          <Fold title="What are the grade values?">
            EX 10, AA 9, AB 8.5, BB 8, BC 7.5, CC 7, CD 6.5, DD 6, DE 5.5, EE 5 and FF or incomplete 0. Audit
            subjects carry no credits, so neither their credits nor their grades enter the total.
          </Fold>
          <Fold title="How do I include a backlog?">
            Keep all registered credits, including failed subjects. An FF contributes zero points until
            cleared. For example, 660 points across 84 credits gives 7.86. Passing a previously failed
            4-credit course with CC adds 28 points, taking the result to 8.19. Use earned grade points (EGP)
            if your grade card withholds the semester SGPA.
          </Fold>
          <Fold title="What changes for direct entry?">
            Regular students include every completed semester from semester 1. Direct second-year students
            (DSY) start at semester 3. Do not include diploma marks in DBATU totals. Choose the last
            applicable year and fill in each completed semester.
          </Fold>
          <Fold title="Why might the result differ by 0.01?">
            Multiplying a printed, rounded SGPA by the total credits can introduce a small rounding
            difference. Use earned grade points for an exact weighted total and consult your university
            transcript for the official result.
          </Fold>
        </div>
      </section>
      <section className="calc-case">
        <div className="wrap space subgrid">
          <div>
            <Kicker>Engineering case study</Kicker>
            <h2>A calculator that stays local.</h2>
          </div>
          <div className="prose">
            <p>
              Students at CSMSS, JNEC, DIEMS, MIT and other affiliated colleges needed a simple way to handle
              audit subjects and different credit loads on a phone. The studio built the original tool with
              HTML, CSS and JavaScript and published it on Firebase Hosting.
            </p>
            <p>
              The browser does the arithmetic, without a server request per conversion. Selecting zero credits
              locks the grade field. The semester handoff keeps the raw points, avoiding another round of
              manual entry. Structured WebApplication and FAQ metadata makes the tool easier to find.
            </p>
            <More href="/showcase">More studio projects</More>
          </div>
        </div>
      </section>
    </>
  );
}
