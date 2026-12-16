'use client';
import { listInquiries, useConsoleVersion } from '@/lib/admin/store';
import Board from '../board';

export default function ApplicationsView() {
  useConsoleVersion();
  const rows = listInquiries('application');
  const open = rows.filter((r) => r.stage !== 'offer' && r.stage !== 'declined').length;
  const offers = rows.filter((r) => r.stage === 'offer').length;
  return (
    <div className="c-page">
      <header className="c-head">
        <div>
          <p className="c-kicker">Hiring</p>
          <h1>Applications</h1>
          <p className="c-lede">
            {open} in review · {offers} offer{offers === 1 ? '' : 's'} · move candidates as you hear back
          </p>
        </div>
      </header>
      <Board kind="application" rows={rows} />
    </div>
  );
}
