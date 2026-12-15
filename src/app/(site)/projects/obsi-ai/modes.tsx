'use client';
import { useState } from 'react';
import { FileSpreadsheet, Presentation, TerminalSquare } from 'lucide-react';

const modes = [
  [
    Presentation,
    'Deck',
    '“Turn Q3 revenue numbers into a 10-slide board deck with native charts and speaker notes.”',
    'PptxGenJS builds slides with takeaway titles, big-stat callouts and native chart objects. “Rendered 10 slides · 0 text overlaps · Speaker notes attached to slides 1–10.”',
  ],
  [
    TerminalSquare,
    'Python',
    '“Run a Python cohort retention check on our signup CSV and flag significant drops.”',
    'Pyodide loads pandas and SciPy in the browser, runs a Mann-Whitney U test between v1 and v2, and plots the distribution curves — “Month-3 retention climbed from 61.4% to 74.8% (p = 0.0018)” — without a server.',
  ],
  [
    FileSpreadsheet,
    'Sheet',
    '“Build a 2027 monthly budget workbook with live SUM formulas and an assumptions tab.”',
    'SheetJS writes a multi-sheet .xlsx with cross-sheet formulas. ϑbsi recalculates totals to confirm zero #REF! or #DIV/0! errors before handing over the file.',
  ],
] as const;

export default function Modes() {
  const [mode, set] = useState(0);
  return (
    <section className="wrap space obsi-modes" id="modes">
      <div>
        <span className="mono">Example requests</span>
        <h2>Plain words in. Real files out.</h2>
        <div className="row" role="group" aria-label="Example task">
          {modes.map(([Icon, name], i) => (
            <button key={name} aria-pressed={mode === i} onClick={() => set(i)}>
              <Icon size={18} aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
      </div>
      <div key={mode} aria-live="polite">
        <blockquote>{modes[mode][2]}</blockquote>
        <p>{modes[mode][3]}</p>
      </div>
    </section>
  );
}
