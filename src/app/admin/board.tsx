'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Mail, Search, Trash2 } from 'lucide-react';
import { istDateTime, sourceLabel, type InquiryView } from '@/lib/admin/format';
import { refreshConsole } from '@/lib/admin/store';
import { stageLabel, stages, type InquiryKind } from '@/lib/pipeline';
import { CopyText } from '@/ui/tools';
import { api, errorText, useToast } from './shell';
import { SidePanel } from './widgets';

export default function Board({ kind, rows }: { kind: InquiryKind; rows: InquiryView[] }) {
  const notify = useToast();
  // Local copy for instant moves; replaced whenever fresh server data arrives.
  const [local, setLocal] = useState(rows);
  const [source, setSource] = useState(rows);
  if (source !== rows) {
    setSource(rows);
    setLocal(rows);
  }
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const columns = stages[kind];
  const terms = filter.trim().toLowerCase();
  const visible = terms
    ? local.filter((r) =>
        `${r.ref} ${r.name} ${r.email} ${r.topic} ${r.details} ${r.extra}`.toLowerCase().includes(terms),
      )
    : local;
  const open = local.find((r) => r.id === openId) ?? null;
  const noun = kind === 'brief' ? 'brief' : 'application';

  async function move(id: number, stage: string) {
    const row = local.find((r) => r.id === id);
    if (!row || row.stage === stage) return;
    const before = local;
    setLocal((list) => list.map((r) => (r.id === id ? { ...r, stage } : r)));
    try {
      await api('/api/admin/records', 'PATCH', { type: 'inquiry', id, stage });
      notify(`${row.name} moved to ${stageLabel(kind, stage)}`);
      refreshConsole();
    } catch (error) {
      setLocal(before);
      notify(errorText(error), 'error');
    }
  }

  async function saveNote(id: number, note: string) {
    try {
      await api('/api/admin/records', 'PATCH', { type: 'inquiry', id, note });
      setLocal((list) => list.map((r) => (r.id === id ? { ...r, note } : r)));
      notify('Note saved');
      refreshConsole();
    } catch (error) {
      notify(errorText(error), 'error');
    }
  }

  async function remove(id: number) {
    try {
      await api('/api/admin/records', 'DELETE', { type: 'inquiry', id });
      setOpenId(null);
      notify(`${noun[0].toUpperCase()}${noun.slice(1)} deleted`);
      refreshConsole();
    } catch (error) {
      notify(errorText(error), 'error');
    }
  }

  return (
    <>
      <div className="board-tools">
        <label className="c-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter by name, topic or reference"
            aria-label={`Filter ${noun}s`}
          />
        </label>
        <span className="c-mono board-count" role="status">
          {visible.length} of {local.length}
        </span>
      </div>
      {local.length === 0 && (
        <p className="c-empty-line">
          {kind === 'brief'
            ? 'No briefs yet. Load sample data in Settings to try the board.'
            : 'No applications yet. Load sample data in Settings to try the board.'}
        </p>
      )}
      <div className="board" data-dragging={dragId !== null}>
        {columns.map(([stage, label], ci) => {
          const items = visible.filter((r) => r.stage === stage);
          return (
            <section
              key={stage}
              className="lane"
              data-stage={stage}
              data-over={over === stage}
              aria-labelledby={`lane-${stage}`}
              onDragOver={(event) => {
                if (dragId === null) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                if (over !== stage) setOver(stage);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                const id = Number(event.dataTransfer.getData('text/plain'));
                setOver(null);
                setDragId(null);
                if (id) move(id, stage);
              }}
            >
              <header>
                <h2 id={`lane-${stage}`}>{label}</h2>
                <span className="lane-count">{items.length}</span>
              </header>
              <ol className="lane-cards">
                {items.map((r) => (
                  <li
                    key={r.id}
                    className="card"
                    draggable
                    data-dragging={dragId === r.id}
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', String(r.id));
                      event.dataTransfer.effectAllowed = 'move';
                      setDragId(r.id);
                    }}
                    onDragEnd={() => {
                      setDragId(null);
                      setOver(null);
                    }}
                  >
                    <button type="button" className="card-open" onClick={() => setOpenId(r.id)}>
                      <span className="card-ref">
                        {r.ref}
                        {r.sample && <span className="c-badge">Sample</span>}
                      </span>
                      <strong>{r.name}</strong>
                      <span className="card-topic">{r.topic}</span>
                      {r.extra && <span className="card-chip">{r.extra}</span>}
                      <span className="card-age">{r.age}</span>
                    </button>
                    <div className="card-move">
                      {ci > 0 && (
                        <button
                          type="button"
                          aria-label={`Move ${r.name} to ${columns[ci - 1][1]}`}
                          onClick={() => move(r.id, columns[ci - 1][0])}
                        >
                          <ChevronLeft size={15} aria-hidden="true" />
                        </button>
                      )}
                      {ci < columns.length - 1 && (
                        <button
                          type="button"
                          aria-label={`Move ${r.name} to ${columns[ci + 1][1]}`}
                          onClick={() => move(r.id, columns[ci + 1][0])}
                        >
                          <ChevronRight size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
                {!items.length && (
                  <li className="lane-empty">{dragId !== null ? 'Drop here' : 'No cards'}</li>
                )}
              </ol>
            </section>
          );
        })}
      </div>
      <SidePanel
        open={!!open}
        onClose={() => setOpenId(null)}
        label={open ? `${open.ref} ${open.name}` : 'Details'}
      >
        {open && (
          <InquiryDetail
            key={open.id}
            row={open}
            kind={kind}
            onMove={(stage) => move(open.id, stage)}
            onSave={(note) => saveNote(open.id, note)}
            onDelete={() => remove(open.id)}
          />
        )}
      </SidePanel>
    </>
  );
}

function InquiryDetail({
  row,
  kind,
  onMove,
  onSave,
  onDelete,
}: {
  row: InquiryView;
  kind: InquiryKind;
  onMove: (stage: string) => void;
  onSave: (note: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [note, setNote] = useState(row.note);
  const [saving, setSaving] = useState(false);
  const subject =
    kind === 'brief'
      ? `Re: your ${row.topic} brief (${row.ref})`
      : `Your SS Code Hub application (${row.ref})`;
  const link = kind === 'application' && /^https?:\/\//i.test(row.extra);
  return (
    <div className="detail">
      <p className="detail-kicker c-mono">
        {row.ref}
        {row.sample && <span className="c-badge">Sample</span>}
      </p>
      <h2 className="detail-title">{row.name}</h2>
      <p className="detail-sub">
        {row.topic} · received {row.age}
      </p>
      <div className="stage-pick" role="group" aria-label="Stage">
        {stages[kind].map(([stage, label]) => (
          <button key={stage} type="button" aria-pressed={row.stage === stage} onClick={() => onMove(stage)}>
            {label}
          </button>
        ))}
      </div>
      <dl className="detail-list">
        <div>
          <dt>Email</dt>
          <dd>
            <a className="c-link" href={`mailto:${row.email}`}>
              {row.email}
            </a>
            <CopyText icon value={row.email} label="Copy email address" />
          </dd>
        </div>
        {row.extra && (
          <div>
            <dt>{kind === 'brief' ? 'Budget' : 'Portfolio'}</dt>
            <dd>
              {link ? (
                <a className="c-link" href={row.extra} target="_blank" rel="noreferrer noopener">
                  {row.extra}
                </a>
              ) : (
                row.extra
              )}
            </dd>
          </div>
        )}
        <div>
          <dt>Received</dt>
          <dd>{istDateTime(row.createdAt)}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{sourceLabel(row.source)}</dd>
        </div>
      </dl>
      <blockquote className="detail-body">{row.details}</blockquote>
      <div className="c-field">
        <label htmlFor="inquiry-note">Private note</label>
        <textarea
          id="inquiry-note"
          value={note}
          rows={4}
          maxLength={2000}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Call notes, next steps, follow-up date"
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
        <a
          className="c-btn c-btn-sm c-btn-ghost"
          href={`mailto:${row.email}?subject=${encodeURIComponent(subject)}`}
        >
          <Mail size={15} aria-hidden="true" /> Reply by email
        </a>
      </div>
      <button
        type="button"
        className="c-danger"
        onClick={() => {
          if (window.confirm(`Delete ${row.ref} from ${row.name}? This can’t be undone.`)) onDelete();
        }}
      >
        <Trash2 size={15} aria-hidden="true" /> Delete {kind === 'brief' ? 'brief' : 'application'}
      </button>
    </div>
  );
}
