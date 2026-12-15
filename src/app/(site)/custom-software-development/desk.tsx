'use client';
import { useState } from 'react';
import { Building2, Check, Download, Globe, LayoutDashboard, RotateCcw, User } from 'lucide-react';
import { formatINR } from '@/lib/studio';

const bookings = [
  ['HD-024', 'Terrace suite', '204', '2 nights', '4800'],
  ['HD-025', 'Garden double', '107', '3 nights', '5400'],
  ['HD-026', 'City single', '202', '1 night', '1600'],
  ['HD-027', 'Terrace suite', '205', '2 nights', '4800'],
];
const roles = [
  ['Front desk', 'Check in a guest, then switch roles to see the same change.'],
  ['Manager', 'Review occupancy and download a report from these records.'],
  ['Guest', 'A guest sees only their own reservation and its current status.'],
];
const initial = [false, true, false, false];
export default function Desk() {
  const [role, view] = useState(0);
  const [inside, mark] = useState(initial);
  const count = inside.filter(Boolean).length;
  const csv = [
    'Booking,Room type,Room number,Stay,Amount INR,Checked in',
    ...bookings.map((b, i) => [...b, inside[i] ? 'Yes' : 'No'].join(',')),
  ].join('\r\n');
  return (
    <div className="desk-demo">
      <div className="roles-bar">
        <span className="mono">Interactive example</span>
        <div aria-label="View hotel as" role="group">
          {roles.map(([name], i) => {
            const Icon = [LayoutDashboard, Globe, User][i];
            return (
              <button key={name} aria-pressed={role === i} onClick={() => view(i)}>
                <Icon size={16} />
                {name}
              </button>
            );
          })}
        </div>
      </div>
      <div className="booking-app">
        <div className="booking-id">
          <div>
            <Building2 size={21} />
            Hotel desk
          </div>
          <span className="mono">{roles[role][0]} view</span>
        </div>
        <div className="booking-space">
          <div className="spread">
            <h2>{['Reservations', 'Booking report', 'My stay'][role]}</h2>
            {role === 1 ? (
              <a
                className="text-link"
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
                download="hotel-example.csv"
              >
                <Download size={16} />
                CSV report
              </a>
            ) : (
              <button className="text-link" onClick={() => mark(initial)}>
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>
          <div className="booking-row column-label">
            <span>Booking</span>
            <span>Room</span>
            <span>Length</span>
            <span>Status</span>
            <span>{role === 0 ? 'Action' : 'Total'}</span>
          </div>
          {bookings.slice(0, role === 2 ? 1 : 4).map(([id, name, no, nights, price], i) => (
            <div key={id} className="booking-row">
              <span>{id}</span>
              <strong>
                {name} · {no}
              </strong>
              <span>{nights}</span>
              <span className={inside[i] ? 'occupied' : ''}>{inside[i] ? 'Checked in' : 'Reserved'}</span>
              {role === 0 ? (
                <button disabled={inside[i]} onClick={() => mark(inside.map((v, j) => j === i || v))}>
                  {inside[i] ? (
                    <>
                      <Check size={14} /> Done
                    </>
                  ) : (
                    'Check in'
                  )}
                </button>
              ) : (
                <b>{formatINR(+price)}</b>
              )}
            </div>
          ))}
          <div className="desk-totals" aria-live="polite">
            {role === 2
              ? inside[0]
                ? 'Your room is ready. Enjoy your stay.'
                : 'Your reservation is confirmed. Visit the front desk for check-in.'
              : `${count} of 4 rooms checked in${role === 1 ? ' · ' + formatINR(bookings.reduce((s, b) => s + Number(b[4]), 0)) + ' booked' : ''}`}
          </div>
        </div>
      </div>
      <p className="desk-help" aria-live="polite">
        {roles[role][1]}
      </p>
    </div>
  );
}
