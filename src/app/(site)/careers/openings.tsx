'use client';
import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Plus, X } from 'lucide-react';
import { roles, studio } from '@/lib/studio';
import Composer from '@/ui/composer';

const extra = [
  ['Readable code and a willingness to review changes with others'],
  ['Independent delivery against agreed deadlines'],
  ['Interactive prototypes and a user-centred approach to colour and layout'],
  ['Experience with Canva, CapCut or similar tools', 'Familiarity with social media distribution'],
];
export default function Openings() {
  const [track, setTrack] = useState(0);
  const [role, setRole] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section className="wrap vacancies" id="openings">
      <div className="section-title">
        <h2>
          Open roles{' '}
          <sup className="mono" aria-live="polite">
            ({track ? 2 : 4})
          </sup>
        </h2>
        <div className="switch" role="group" aria-label="Role type">
          {['All roles', 'Development', 'Design & content'].map((v, i) => (
            <button aria-pressed={track === i} onClick={() => setTrack(i)} key={v}>
              {v}
            </button>
          ))}
        </div>
      </div>
      {roles.map((job, i) =>
        track !== 0 && track !== (i < 2 ? 1 : 2) ? null : (
          <details name="roles" key={job.title}>
            <summary>
              <span className="vacancy-name">{job.title}</span>
              <span>{job.place}</span>
              <span>{job.type}</span>
              <span className="round-btn">
                <Plus size={21} />
              </span>
            </summary>
            <div className="vacancy-profile">
              <div>
                <h3>What you’ll do</h3>
                <p>{job.mission}</p>
              </div>
              <div>
                <h3>What to bring</h3>
                <ul>
                  {[...job.skills, ...extra[i]].map((skill) => (
                    <li key={skill}>
                      <Check size={16} />
                      {skill}
                    </li>
                  ))}
                </ul>
                <div className="actions">
                  <button
                    className="btn hot"
                    onClick={() => {
                      setRole(i);
                      dialog.current?.showModal();
                    }}
                  >
                    Apply for this role <ArrowUpRight size={16} />
                  </button>
                  <a className="text-link" href={studio.careersForm} target="_blank" rel="noreferrer">
                    Google Form (sign-in) <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </details>
        ),
      )}
      <dialog
        aria-label="Role application"
        className="padded-dialog"
        ref={dialog}
        onClose={() => setRole(null)}
      >
        <button className="round-btn" aria-label="Close application" onClick={() => dialog.current?.close()}>
          <X size={20} />
        </button>
        {role !== null && <Composer role={role} />}
      </dialog>
    </section>
  );
}
