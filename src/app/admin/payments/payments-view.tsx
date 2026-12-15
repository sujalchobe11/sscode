'use client';
import { Download } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import {
  downloadPaymentsCsv,
  listPayments,
  paymentTally,
  useConsoleVersion,
} from '@/lib/admin/store';
import { rupees } from '@/lib/admin/format';
import PaymentsTable from './payments-table';

const statuses = ['pending', 'verified', 'rejected', 'all'];

export default function PaymentsView() {
  useConsoleVersion();
  const params = useSearchParams();
  const requested = params.get('status');
  const status = requested && statuses.includes(requested) ? requested : 'pending';
  const rawQuery = params.get('q');
  const q = rawQuery ? rawQuery.trim().slice(0, 60) : '';
  const rows = listPayments(status, q);
  const tally = paymentTally();
  const total = rows.reduce((sum, row) => sum + row.paise, 0);
  return (
    <div className="c-page">
      <header className="c-head">
        <div>
          <p className="c-kicker">UPI transfers</p>
          <h1>Payments</h1>
          <p className="c-lede">
            {rows.length} shown · {rupees(total)} {status === 'all' ? 'in total' : status}
          </p>
        </div>
        <div className="c-head-actions">
          <button
            type="button"
            className="c-btn c-btn-ghost"
            onClick={() => downloadPaymentsCsv(status)}
          >
            <Download size={16} aria-hidden="true" /> Export CSV
          </button>
        </div>
      </header>
      <PaymentsTable rows={rows} status={status} q={q} tally={tally} />
    </div>
  );
}
