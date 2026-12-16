'use client';
import { listInquiries, useConsoleVersion } from '@/lib/admin/store';
import Board from '../board';

export default function LeadsView() {
  useConsoleVersion();
  const rows = listInquiries('brief');
  const open = rows.filter((r) => r.stage !== 'won' && r.stage !== 'lost').length;
  const won = rows.filter((r) => r.stage === 'won').length;
  return (
    <div className="c-page">
      <header className="c-head">
        <div>
          <p className="c-kicker">Pipeline</p>
          <h1>Project briefs</h1>
          <p className="c-lede">
            {open} open · {won} won · drag cards between stages, or use the arrows on each card
          </p>
        </div>
      </header>
      <Board kind="brief" rows={rows} />
    </div>
  );
}
