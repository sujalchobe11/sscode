'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Grid2X2, List, X } from 'lucide-react';
import { pad, projects, type Project } from '@/lib/studio';
import { Action, More, WorkPic } from '@/ui/common';
import { CopyText } from '@/ui/tools';

const groups: Record<string, string[]> = {
  All: [],
  Web: ['techvortex', 'navsacha', 'portfolio', 'smiley'],
  Platforms: ['hotel', 'eduportal', 'edustudy', 'vlsilab'],
  AI: ['obsi', 'alpha', 'bytearena', 'resume'],
  Tools: ['dbatu'],
};
const backgrounds = [
  '#b9c0c7',
  '#062A3A',
  '#c9dbd8',
  '#222627',
  '#d2cbc0',
  '#b3b3cd',
  '#e5cdc0',
  '#e0d3b8',
  '#d0dbed',
  '#d4d4d2',
  '#b7cccc',
  '#c5c9db',
  '#b5b7ac',
];
function ProjectDetails({ entry }: { entry: Project }) {
  return (
    <>
      <span className="mono">{entry.category}</span>
      <h2 id="project-name">{entry.title}</h2>
      <p>{entry.brief}</p>
      <h3>The build</h3>
      <p>{entry.architecture}</p>
      <ul className="row">
        {entry.tools.map((tool) => (
          <li className="tag" key={tool}>
            {tool}
          </li>
        ))}
      </ul>
      <h3>The result</h3>
      <p>{entry.impact}</p>
      <div className="actions">
        {entry.id === 'alpha' ? (
          <Action href="/projects/alpha-ai">Alpha case study</Action>
        ) : entry.id === 'dbatu' ? (
          <Action href="/projects/dbatu-sgpa-calculator">Try the calculator</Action>
        ) : entry.url ? (
          <Action href={entry.url} external>
            {entry.linkText ?? 'Visit project'}
          </Action>
        ) : null}
        <More href={`/contact?service=${encodeURIComponent('Project like ' + entry.title)}`}>
          Discuss a similar project
        </More>
      </div>
    </>
  );
}
export default function Gallery() {
  const [group, choose] = useState('All');
  const [list, view] = useState(false);
  const [selected, show] = useState<Project>();
  const modal = useRef<HTMLDialogElement>(null);
  const results = projects.filter((p) => !groups[group].length || groups[group].includes(p.id));
  useEffect(() => {
    const sync = () => {
      const entry = projects.find(({ id }) => id === location.hash.slice(1));
      // A direct project URL owns its own navigation context, not the last filter.
      if (entry) choose('All');
      show(entry);
      if (!entry) modal.current?.close();
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (!selected || !modal.current) return;
    const d = modal.current;
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    d.querySelector('.project-panels')?.scrollTo(0, 0);
  }, [selected]);
    // These hashes represent local dialog state, not a new App Router page.
  // Preserve the current entry so a deferred route update can't overwrite a new link.
  function select(entry: Project) {
    history.replaceState(history.state, '', `#${entry.id}`);
    show(entry);
  }
  function close() {
    if (location.hash === `#${selected?.id}`)
      history.replaceState(history.state, '', location.pathname + location.search);
    modal.current?.close();
    show(undefined);
  }
  const advance = (by: number) => {
    if (selected) select(results[(results.indexOf(selected) + by + results.length) % results.length]);
  };
  return (
    <>
      <div className="portfolio-tools">
        <div className="portfolio-modes" role="group" aria-label="Project filters">
          {Object.keys(groups).map((key) => (
            <button key={key} aria-pressed={key === group} onClick={() => choose(key)}>
              {key}
            </button>
          ))}
        </div>
        <div role="group" aria-label="View">
          <button aria-label="Gallery" aria-pressed={!list} onClick={() => view(false)}>
            <Grid2X2 size={17} />
          </button>
          <button aria-label="List" aria-pressed={list} onClick={() => view(true)}>
            <List size={20} />
          </button>
        </div>
      </div>
      <ul className={list ? 'portfolio-list' : 'portfolio-grid'}>
        {results.map((entry, i) => {
          const order = projects.indexOf(entry);
          return (
            <li key={entry.id}>
              <button onClick={() => select(entry)} aria-haspopup="dialog" aria-label={`View ${entry.title}`}>
                <span className="still" style={{ background: backgrounds[order] }}>
                  <WorkPic title={entry.title} id={entry.id} eager={i < 2} />
                </span>
                <span className="mono">{pad(order + 1)}</span>
                <strong>{entry.title}</strong>
                <span className="project-type">{entry.category}</span>
                <ArrowUpRight size={23} />
              </button>
            </li>
          );
        })}
      </ul>
      <dialog
        className="project-view"
        aria-labelledby="project-name"
        ref={modal}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {selected && (
          <>
            <div className="project-controls">
              <div className="row">
                {results.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="round-btn"
                      aria-label="Previous project"
                      onClick={() => advance(-1)}
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="round-btn"
                      aria-label="Next project"
                      onClick={() => advance(1)}
                    >
                      <ArrowRight size={18} />
                    </button>
                  </>
                )}
                <span className="mono">
                  {pad(results.indexOf(selected) + 1)} / {pad(results.length)}
                </span>
              </div>
              <div className="row">
                <CopyText
                  label="Copy project link"
                  icon
                  value={`${window.location.origin}/showcase#${selected.id}`}
                />
                <button type="button" aria-label="Close project" className="round-btn" onClick={close}>
                  <X size={20} />
                </button>
              </div>
            </div>
            <div key={selected.id} className="project-panels">
              <div>
                <WorkPic id={selected.id} title={selected.title} eager />
              </div>
              <div className="project-notes" aria-live="polite">
                <ProjectDetails entry={selected} />
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
