'use client';
import { useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { collections, destinations } from '@/lib/directory';
import { pad } from '@/lib/studio';

export function Directory() {
  const [query, set] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = collections.map(([, , paths]) =>
    paths.filter((p) =>
      terms.every((term) => `${p} ${destinations[p].join(' ')}`.toLowerCase().includes(term)),
    ),
  );
  const count = matches.flat().length;
  return (
    <section className="archive-index light">
      <div className="wrap">
        <div className="index-search">
          <div className="row">
            <Search size={26} />
            <input
              aria-label="Filter all pages"
              value={query}
              type="search"
              placeholder="Find a page"
              onChange={(e) => set(e.target.value)}
            />
          </div>
          {query && (
            <button className="round-btn" aria-label="Clear page filter" onClick={() => set('')}>
              <X size={18} />
            </button>
          )}
          <span role="status" className="mono">
            {count} {count === 1 ? 'page' : 'pages'}
          </span>
        </div>
        {!count && (
          <p className="index-zero">
            No matching pages.{' '}
            <button className="text-link" onClick={() => set('')}>
              Show the whole directory <ArrowUpRight size={16} />
            </button>
          </p>
        )}
        {collections.map(([key, title], i) => (
          <section key={key} className={`index-shelf${matches[i].length ? '' : ' is-empty'}`} id={key}>
            <h2>
              <span className="mono">{pad(i + 1)}</span>
              {title}
            </h2>
            <div>
              {matches[i].map((path) => (
                <a href={path} key={path}>
                  {destinations[path][0]}
                  <ArrowUpRight size={18} />
                </a>
              ))}
              {!matches[i].length && (
                <button className="text-link" onClick={() => set('')}>
                  Clear filter to see {title.toLowerCase()} <X size={15} />
                </button>
              )}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
