'use client';
import { useState } from 'react';
import { AudioLines, Braces, Database, FileSearch, Radio, ChevronRight } from 'lucide-react';
import { pad } from '@/lib/studio';

const sequence = [
  [
    AudioLines,
    'Intake',
    'A question and a file',
    'A spoken request becomes a transcript. A multimodal model can interpret an image or a document. Keep the original file reference next to its extracted text.',
  ],
  [
    Braces,
    'Embedding',
    'A shared representation',
    'Encode the question with the same embedding model and version as the indexed passages. Compare vectors only when they share dimensions and meaning.',
  ],
  [
    Database,
    'Retrieval',
    'Ranked candidate passages',
    'Search the available index for nearby vectors. Retain the source ID and score for each match, filter duplicates and discard unrelated passages.',
  ],
  [
    FileSearch,
    'Context',
    'A bounded evidence set',
    'Combine the question and selected passages within the model’s context window. Ask for a source reference for each claim and a clear response when evidence is missing.',
  ],
  [
    Radio,
    'Response',
    'An answer with references',
    'Return the response incrementally to the desktop interface. A reader can follow the attached references and check the answer against the document.',
  ],
] as const;
export default function Pipeline() {
  const [active, set] = useState(0);
  return (
    <div className="spec-board">
      <div className="spec-steps" role="group" aria-label="Request stages">
        {sequence.map(([Icon, name], i) => (
          <button key={name} onClick={() => set(i)} aria-pressed={i === active}>
            <span className="mono">{pad(i + 1)}</span>
            <Icon size={30} />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="stage-explain" aria-live="polite">
        <div>
          <span className="mono">Output / {pad(active + 1)}</span>
          <h2>{sequence[active][2]}</h2>
        </div>
        <p>{sequence[active][3]}</p>
        <button
          className="round-btn"
          aria-label="Next request stage"
          onClick={() => set((active + 1) % sequence.length)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
