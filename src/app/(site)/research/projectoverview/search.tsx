'use client';
import { useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CopyText } from '@/ui/tools';

type Match = { id: string; title: string; text: string; url: string; score: number };
export default function Search() {
  const [value, set] = useState('browser sandbox');
  const [busy, wait] = useState(false);
  const [result, store] = useState<{ matches: Match[] } | null>(null);
  const [error, fail] = useState('');
  const [raw, toggle] = useState(false);
  async function run(e: FormEvent) {
    e.preventDefault();
    fail('');
    store(null);
    wait(true);
    try {
      const response = await fetch(`/api/research?q=${encodeURIComponent(value)}&limit=3`);
      const json = await response.json();
      if (!response.ok) fail(json.error);
      else store(json);
    } catch {
      fail('Could not reach the retrieval service. Check your connection and try again.');
    } finally {
      wait(false);
    }
  }
  return (
    <div className="retriever">
      <form onSubmit={run}>
        <input
          aria-label="Retrieval query"
          className="control"
          value={value}
          onChange={(e) => {
            set(e.target.value);
            store(null);
            fail('');
          }}
          required
          maxLength={160}
          disabled={busy}
        />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Searching…' : 'Run query'} <ArrowRight size={16} />
        </button>
      </form>
      <div role="status">{error || (result ? `${result.matches.length} passages found` : '')}</div>
      {result && (
        <>
          <div className="spread">
            <button className="text-link" onClick={() => toggle(!raw)}>
              {raw ? 'View passages' : 'View JSON'}
            </button>
            <CopyText value={JSON.stringify(result, null, 2)} label="Copy JSON" />
          </div>
          {raw ? (
            <pre>{JSON.stringify(result, null, 2)}</pre>
          ) : result.matches.length ? (
            result.matches.map((match) => (
              <div className="passage" key={match.id}>
                <span className="mono">Similarity {match.score.toFixed(4)}</span>
                <a href={match.url}>
                  {match.title} <ArrowUpRight size={16} />
                </a>
                <p>{match.text}</p>
              </div>
            ))
          ) : (
            <p>No shared terms. Try “browser sandbox” or “AI workspace”.</p>
          )}
        </>
      )}
    </div>
  );
}
