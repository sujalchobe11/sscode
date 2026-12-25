'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { pad, projects, type Project } from '@/lib/studio';
import { Action, More, WorkPic } from '@/ui/common';
import { CopyText } from '@/ui/tools';

// The showcase features a single project: ϑbsi (Obsi AI).
const featured = projects.filter((project) => project.id === 'obsi');
const backgrounds = ['#062A3A'];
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
        {entry.url ? (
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
  const [selected, show] = useState<Project>();
  const modal = useRef<HTMLDialogElement>(null);
  const results = featured;
  useEffect(() => {
    const sync = () => {
      const entry = featured.find(({ id }) => id === location.hash.slice(1));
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
  // This hash represents local dialog state, not a new App Router page.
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
  return (
    <>
      <ul className="portfolio-grid">
        {results.map((entry, i) => {
          const order = featured.indexOf(entry);
          return (
            <li key={entry.id}>
              <button onClick={() => select(entry)} aria-haspopup="dialog" aria-label={`View ${entry.title}`}>
                <span className="still" style={{ background: backgrounds[order] ?? backgrounds[0] }}>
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
