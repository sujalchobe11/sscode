'use client';
import { useEffect, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import type { Question } from '@/lib/studio';

export default function Questions({ items }: { items: Question[] }) {
  const [query, set] = useState('');
  const [open, show] = useState(items[0].id);
  useEffect(() => {
    function hash() {
      const id = location.hash.slice(1);
      if (items.some((item) => item.id === id)) {
        set('');
        show(id);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
      }
    }
    hash();
    window.addEventListener('hashchange', hash);
    return () => window.removeEventListener('hashchange', hash);
  }, [items]);
  const found = items.filter((q) =>
    query
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((t) => `${q.question} ${q.answer}`.toLowerCase().includes(t)),
  );
  return (
    <section className="ask-list" aria-label="Frequently asked questions">
      <div className="ask-search">
        <Search size={20} />
        <input
          aria-label="Filter answers"
          placeholder="Search answers"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        {query ? (
          <button aria-label="Clear search" onClick={() => set('')}>
            <X size={19} />
          </button>
        ) : (
          <span className="mono">{items.length} FAQs</span>
        )}
      </div>
      {!found.length && (
        <p role="status">
          No matching answers. Try a shorter question, or <a href="/contact">ask the studio</a>.
        </p>
      )}
      {found.map(({ id, question, answer }) => (
        <div key={id} id={id} className="ask-item">
          <h2>
            <button
              aria-controls={`${id}-answer`}
              aria-expanded={open === id}
              onClick={() => {
                show(open === id ? '' : id);
                history.replaceState(
                  history.state,
                  '',
                  open === id ? location.pathname + location.search : `#${id}`,
                );
              }}
            >
              {question}
              <Plus size={20} />
            </button>
          </h2>
          <p id={`${id}-answer`} hidden={open !== id}>
            {answer}
          </p>
        </div>
      ))}
    </section>
  );
}
