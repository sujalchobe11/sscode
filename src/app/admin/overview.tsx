'use client';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  Clock3,
  Inbox,
  ScanQrCode,
  Sparkles,
  Trophy,
  Wallet,
} from 'lucide-react';
import { currentAdmin, overview, useConsoleVersion } from '@/lib/admin/store';
import { activityLabel, compactRupees, greeting, rupees } from '@/lib/admin/format';
import { stages } from '@/lib/pipeline';
import { DotBoard, QuickQueue, RevenueChart, SampleData } from './widgets';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function ConsoleOverview() {
  useConsoleVersion();
  const admin = currentAdmin();
  const o = overview();
  if (!admin || !o) return null;
  const delta = o.prevPaise > 0 ? Math.round(((o.monthPaise - o.prevPaise) / o.prevPaise) * 100) : null;
  const decided = o.won + o.lost;
  const winRate = decided ? Math.round((o.won / decided) * 100) : null;
  const pipeline = stages.brief.map(([id, label]) => ({ id, label, n: o.stages[id] ?? 0 }));
  const peak = Math.max(1, ...pipeline.map((s) => s.n));
  const eightWeeks = o.weeks.reduce((sum, w) => sum + w.paise, 0);
  const board = [
    `${String(o.pendingCount).padStart(2, '0')} TO VERIFY`,
    `${compactRupees(o.monthPaise).toUpperCase()} THIS MONTH`,
    `${o.briefsWeek} NEW BRIEF${o.briefsWeek === 1 ? '' : 'S'}`,
  ];

  return (
    <div className="c-page">
      <header className="c-head">
        <div>
          <p className="c-kicker">
            {greeting()}, {admin.name.split(/\s+/)[0]}
          </p>
          <h1>Studio overview</h1>
        </div>
        <div className="c-head-actions">
          <Link className="c-btn c-btn-ghost" href="/admin/leads">
            <BriefcaseBusiness size={16} aria-hidden="true" /> Briefs board
          </Link>
          <Link className="c-btn" href="/admin/payments?status=pending">
            <ScanQrCode size={16} aria-hidden="true" /> Review payments
          </Link>
        </div>
      </header>

      {o.records === 0 ? (
        <section className="c-card welcome" aria-labelledby="welcome-title">
          <div>
            <p className="c-kicker">Console ready</p>
            <h2 id="welcome-title">Nothing has arrived yet.</h2>
            <p>
              This console reads from the studio&rsquo;s Supabase database and shares what it saves with every
              administrator. Load a realistic sample to try every control, then clear it in one click.
            </p>
            <SampleData count={0} />
          </div>
          <ol className="flow">
            <li>
              <Wallet size={18} aria-hidden="true" /> A customer confirms a UPI transfer <span>Payments</span>
            </li>
            <li>
              <BadgeCheck size={18} aria-hidden="true" /> You verify it against your bank{' '}
              <span>Client guide</span>
            </li>
            <li>
              <BriefcaseBusiness size={18} aria-hidden="true" /> Briefs and applications arrive{' '}
              <span>Boards</span>
            </li>
          </ol>
        </section>
      ) : (
        o.sampleRecords > 0 && (
          <p className="sample-note">
            <Sparkles size={15} aria-hidden="true" /> Includes {plural(o.sampleRecords, 'sample record')}.{' '}
            <Link href="/admin/settings">Clear sample data in Settings</Link>
          </p>
        )
      )}

      <DotBoard messages={board} label="Studio board" />

      <div className="kpis">
        <Link className="kpi kpi-hot" href="/admin/payments?status=pending">
          <span className="kpi-label">
            <Clock3 size={15} aria-hidden="true" /> Awaiting verification
          </span>
          <strong>{rupees(o.pendingPaise)}</strong>
          <span className="kpi-sub">{plural(o.pendingCount, 'receipt')} in the queue</span>
        </Link>
        <Link className="kpi" href="/admin/payments?status=verified">
          <span className="kpi-label">
            <BadgeCheck size={15} aria-hidden="true" /> Verified this month
          </span>
          <strong>{rupees(o.monthPaise)}</strong>
          <span className="kpi-sub">
            {delta === null ? (
              plural(o.monthCount, 'payment')
            ) : (
              <span data-trend={delta >= 0 ? 'up' : 'down'}>
                {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}% vs last month
              </span>
            )}
          </span>
        </Link>
        <Link className="kpi" href="/admin/leads">
          <span className="kpi-label">
            <Inbox size={15} aria-hidden="true" /> New briefs · 7 days
          </span>
          <strong>{o.briefsWeek}</strong>
          <span className="kpi-sub">{plural(o.appsWeek, 'application')} this week</span>
        </Link>
        <div className="kpi">
          <span className="kpi-label">
            <Trophy size={15} aria-hidden="true" /> Win rate
          </span>
          <strong>{winRate === null ? '—' : `${winRate}%`}</strong>
          <span className="kpi-sub">
            {o.won} won · {o.lost} lost
          </span>
        </div>
      </div>

      <div className="c-grid">
        <section className="c-card" aria-labelledby="revenue-title">
          <div className="c-card-head">
            <div>
              <h2 id="revenue-title">Verified revenue</h2>
              <p className="c-card-sub">{rupees(eightWeeks)} over the last 8 weeks</p>
            </div>
            <Link className="c-link" href="/admin/payments?status=verified">
              Verified payments <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <RevenueChart weeks={o.weeks} />
        </section>

        <section className="c-card" aria-labelledby="pipeline-title">
          <div className="c-card-head">
            <h2 id="pipeline-title">Brief pipeline</h2>
            <Link className="c-link" href="/admin/leads">
              Open board <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <ul className="funnel">
            {pipeline.map((s) => (
              <li key={s.id} data-stage={s.id}>
                <span>{s.label}</span>
                <span className="funnel-track" aria-hidden="true">
                  <i style={{ width: `${(s.n / peak) * 100}%` }} />
                </span>
                <b>{s.n}</b>
              </li>
            ))}
          </ul>
        </section>

        <section className="c-card" aria-labelledby="queue-title">
          <div className="c-card-head">
            <h2 id="queue-title">Needs attention</h2>
            <Link className="c-link" href="/admin/payments?status=pending">
              All pending <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <QuickQueue rows={o.queue} />
        </section>

        <section className="c-card" aria-labelledby="activity-title">
          <div className="c-card-head">
            <h2 id="activity-title">Activity</h2>
          </div>
          {o.activity.length ? (
            <ol className="feed">
              {o.activity.map((a) => (
                <li key={a.id} data-kind={a.action.split('.')[0]}>
                  <i aria-hidden="true" />
                  <div>
                    <p>
                      <strong>{activityLabel(a.action)}</strong>
                      {a.target && <span className="c-mono">{a.target}</span>}
                    </p>
                    <span>
                      {a.detail ? `${a.detail} · ` : ''}
                      {a.admin ?? 'Website'} · {a.age}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="c-empty-line">Actions taken in the console are recorded here.</p>
          )}
        </section>
      </div>
    </div>
  );
}
