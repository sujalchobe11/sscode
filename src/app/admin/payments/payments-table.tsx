'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Check, ChevronRight, MessageCircle, RotateCcw, Search, Trash2, X } from 'lucide-react';
import {
  formatMobile,
  gstSplit,
  istDateTime,
  rupees,
  sourceLabel,
  type PaymentView,
} from '@/lib/admin/format';
import { refreshConsole } from '@/lib/admin/store';
import { paymentStatuses, type PaymentStatus } from '@/lib/pipeline';
import { CopyText } from '@/ui/tools';
import { api, errorText, useToast } from '../shell';
import { SidePanel } from '../widgets';

type Tally = { pending: number; verified: number; rejected: number; all: number };
const tabs = [
  ['pending', 'Pending'],
  ['verified', 'Verified'],
  ['rejected', 'Rejected'],
  ['all', 'All'],
] as const;
const done: Record<PaymentStatus, string> = {
  pending: 'reopened',
  verified: 'verified',
  rejected: 'rejected',
};
const statusName = (status: string) => paymentStatuses.find(([s]) => s === status)?.[1] ?? status;

export default function PaymentsTable({
  rows,
  status,
  q,
  tally,
}: {
  rows: PaymentView[];
  status: string;
  q: string;
  tally: Tally;
}) {
  const router = useRouter();
  const notify = useToast();
  // Local copy for instant feedback; replaced whenever fresh console data arrives.
  const [local, setLocal] = useState(rows);
  const [source, setSource] = useState(rows);
  if (source !== rows) {
    setSource(rows);
    setLocal(rows);
  }
  const [picked, setPicked] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState(q);
  const open = local.find((row) => row.id === openId) ?? null;
  const pendingIds = local.filter((row) => row.status === 'pending').map((row) => row.id);
  const allPicked = pendingIds.length > 0 && pendingIds.every((id) => picked.includes(id));

  useEffect(() => {
    if (query.trim() === q) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ status });
      if (query.trim()) params.set('q', query.trim());
      router.replace(`/admin/payments?${params}`);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [query, q, status, router]);

  async function setStatus(ids: string[], next: PaymentStatus) {
    const before = local;
    setLocal((list) => list.map((row) => (ids.includes(row.id) ? { ...row, status: next } : row)));
    setPicked((list) => list.filter((id) => !ids.includes(id)));
    try {
      await api('/api/admin/records', 'PATCH', { type: 'payment', ids, status: next });
      notify(ids.length === 1 ? `${ids[0]} ${done[next]}` : `${ids.length} payments ${done[next]}`);
      refreshConsole();
    } catch (error) {
      setLocal(before);
      notify(errorText(error), 'error');
    }
  }

  async function saveNote(id: string, note: string) {
    try {
      await api('/api/admin/records', 'PATCH', { type: 'payment', ids: [id], note });
      setLocal((list) => list.map((row) => (row.id === id ? { ...row, note } : row)));
      notify('Note saved');
      refreshConsole();
    } catch (error) {
      notify(errorText(error), 'error');
    }
  }

  async function remove(id: string) {
    try {
      await api('/api/admin/records', 'DELETE', { type: 'payment', id });
      setOpenId(null);
      notify(`${id} deleted`);
      refreshConsole();
    } catch (error) {
      notify(errorText(error), 'error');
    }
  }

  return (
    <>
      <div className="ptools">
        <nav className="tabs" aria-label="Payment status">
          {tabs.map(([key, label]) => (
            <Link
              key={key}
              href={`/admin/payments?status=${key}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              aria-current={status === key ? 'page' : undefined}
            >
              {label} <span className="tab-count">{tally[key]}</span>
            </Link>
          ))}
        </nav>
        <label className="c-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order ID, number, UTR or plan"
            aria-label="Search payments"
          />
        </label>
      </div>

      {local.length === 0 ? (
        <div className="c-empty">
          <strong>
            {q ? 'No payments match that search.' : `No ${status === 'all' ? '' : `${status} `}payments.`}
          </strong>
          <p>
            {status === 'pending' && !q
              ? 'You’re all caught up. Receipts appear here when customers confirm a UPI transfer.'
              : 'Try another tab or clear the search.'}
          </p>
        </div>
      ) : (
        <div className="ptable-wrap">
          <table className="ptable">
            <caption className="c-sr">Payments, {status}</caption>
            <thead>
              <tr>
                <th scope="col" className="col-pick">
                  <input
                    type="checkbox"
                    aria-label="Select all pending payments"
                    checked={allPicked}
                    disabled={!pendingIds.length}
                    onChange={(event) => setPicked(event.target.checked ? pendingIds : [])}
                  />
                </th>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Plan</th>
                <th scope="col" className="num">
                  Amount
                </th>
                <th scope="col">UTR</th>
                <th scope="col">Received</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="c-sr">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {local.map((p) => (
                <tr key={p.id} data-order={p.id} data-status={p.status} data-picked={picked.includes(p.id)}>
                  <td className="col-pick">
                    {p.status === 'pending' && (
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.id}`}
                        checked={picked.includes(p.id)}
                        onChange={(event) =>
                          setPicked((list) =>
                            event.target.checked ? [...list, p.id] : list.filter((id) => id !== p.id),
                          )
                        }
                      />
                    )}
                  </td>
                  <td data-label="Order">
                    <span>
                      <button type="button" className="order-id" onClick={() => setOpenId(p.id)}>
                        {p.id}
                      </button>
                      {p.sample && <span className="c-badge">Sample</span>}
                    </span>
                  </td>
                  <td data-label="Customer">{formatMobile(p.mobile)}</td>
                  <td data-label="Plan">{p.product}</td>
                  <td data-label="Amount" className="num">
                    {rupees(p.paise)}
                  </td>
                  <td data-label="UTR" className="mono-cell">
                    {p.utr || '—'}
                  </td>
                  <td data-label="Received" title={istDateTime(p.createdAt)}>
                    {p.age}
                  </td>
                  <td data-label="Status">
                    <span className="pill" data-status={p.status}>
                      {statusName(p.status)}
                    </span>
                  </td>
                  <td className="row-actions">
                    <span>
                      {p.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            className="c-icon ok"
                            aria-label={`Verify ${p.id}`}
                            title="Verify"
                            onClick={() => setStatus([p.id], 'verified')}
                          >
                            <Check size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="c-icon bad"
                            aria-label={`Reject ${p.id}`}
                            title="Reject"
                            onClick={() => setStatus([p.id], 'rejected')}
                          >
                            <X size={16} aria-hidden="true" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="c-icon"
                        aria-label={`Open ${p.id}`}
                        title="Details"
                        onClick={() => setOpenId(p.id)}
                      >
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {picked.length > 0 && (
        <div className="bulk" role="region" aria-label="Bulk actions">
          <span>{picked.length} selected</span>
          <button
            type="button"
            className="c-btn c-btn-sm bulk-main"
            onClick={() => setStatus(picked, 'verified')}
          >
            <Check size={15} aria-hidden="true" /> Verify {picked.length}
          </button>
          <button
            type="button"
            className="c-btn c-btn-sm bulk-alt"
            onClick={() => setStatus(picked, 'rejected')}
          >
            <X size={15} aria-hidden="true" /> Reject {picked.length}
          </button>
          <button type="button" className="bulk-clear" onClick={() => setPicked([])}>
            Clear
          </button>
        </div>
      )}

      <SidePanel
        open={!!open}
        onClose={() => setOpenId(null)}
        label={open ? `Payment ${open.id}` : 'Payment'}
      >
        {open && (
          <PaymentDetail
            key={open.id}
            row={open}
            onStatus={(next) => setStatus([open.id], next)}
            onSave={(note) => saveNote(open.id, note)}
            onDelete={() => remove(open.id)}
          />
        )}
      </SidePanel>
    </>
  );
}

function PaymentDetail({
  row,
  onStatus,
  onSave,
  onDelete,
}: {
  row: PaymentView;
  onStatus: (next: PaymentStatus) => void;
  onSave: (note: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [note, setNote] = useState(row.note);
  const [saving, setSaving] = useState(false);
  const { base, gst } = gstSplit(row.paise);
  const text =
    row.status === 'verified'
      ? `Hello, your SS Code Hub payment ${row.id} of ${rupees(row.paise, 2)} is verified. Thank you!`
      : row.status === 'rejected'
        ? `Hello, we couldn’t match your SS Code Hub payment ${row.id}. Please send a screenshot of the completed UPI transfer.`
        : `Hello, we received your SS Code Hub receipt ${row.id} and are verifying the transfer now.`;
  return (
    <div className="detail">
      <p className="detail-kicker c-mono">
        {row.id}
        {row.sample && <span className="c-badge">Sample</span>}
      </p>
      <h2 className="detail-title">{rupees(row.paise, 2)}</h2>
      <p className="detail-sub">
        {row.product} · {row.mode}
      </p>
      <div>
        <span className="pill" data-status={row.status}>
          {statusName(row.status)}
        </span>
      </div>
      <div className="detail-actions">
        {row.status !== 'verified' && (
          <button type="button" className="c-btn c-btn-ok" onClick={() => onStatus('verified')}>
            <Check size={16} aria-hidden="true" /> Verify payment
          </button>
        )}
        {row.status !== 'rejected' && (
          <button type="button" className="c-btn c-btn-ghost" onClick={() => onStatus('rejected')}>
            <X size={16} aria-hidden="true" /> Reject
          </button>
        )}
        {row.status !== 'pending' && (
          <button type="button" className="c-btn c-btn-ghost" onClick={() => onStatus('pending')}>
            <RotateCcw size={16} aria-hidden="true" /> Reopen
          </button>
        )}
      </div>
      <dl className="detail-list">
        <div>
          <dt>WhatsApp</dt>
          <dd>
            {formatMobile(row.mobile)}
            <a
              className="c-link"
              href={`https://wa.me/91${row.mobile}?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={14} aria-hidden="true" /> Message customer
            </a>
          </dd>
        </div>
        <div>
          <dt>UTR</dt>
          <dd className="mono-cell">
            {row.utr || 'Not provided'}
            {row.utr && <CopyText icon value={row.utr} label="Copy UTR" />}
          </dd>
        </div>
        <div>
          <dt>Received</dt>
          <dd>{istDateTime(row.createdAt)}</dd>
        </div>
        <div>
          <dt>Reviewed</dt>
          <dd>{row.reviewedAt ? istDateTime(row.reviewedAt) : 'Not yet'}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{sourceLabel(row.source)}</dd>
        </div>
        <div>
          <dt>Base amount</dt>
          <dd>{rupees(base, 2)}</dd>
        </div>
        <div>
          <dt>GST (18% incl.)</dt>
          <dd>{rupees(gst, 2)}</dd>
        </div>
      </dl>
      <div className="c-field">
        <label htmlFor="payment-note">Private note</label>
        <textarea
          id="payment-note"
          value={note}
          rows={3}
          maxLength={1000}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Bank reference, follow-up or anything the team should know"
        />
      </div>
      <div className="detail-row">
        <button
          type="button"
          className="c-btn c-btn-sm"
          disabled={saving || note.trim() === row.note}
          onClick={async () => {
            setSaving(true);
            await onSave(note.trim());
            setSaving(false);
          }}
        >
          {saving ? 'Saving…' : 'Save note'}
        </button>
        <CopyText value={row.id} label="Copy order ID" />
      </div>
      <button
        type="button"
        className="c-danger"
        onClick={() => {
          if (window.confirm(`Delete ${row.id}? This can’t be undone.`)) onDelete();
        }}
      >
        <Trash2 size={15} aria-hidden="true" /> Delete payment
      </button>
    </div>
  );
}
