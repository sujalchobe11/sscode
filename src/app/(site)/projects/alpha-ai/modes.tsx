'use client';
import { useState } from 'react';
import { FileText, Mic, Image as ImageIcon } from 'lucide-react';

const modes = [
  [
    Mic,
    'Voice',
    '“Open my project notes.”',
    'Speech becomes text. The assistant interprets the request and Python connects the instruction to a desktop action.',
  ],
  [
    FileText,
    'Document',
    '“What is the delivery date in this brief?”',
    'The document is read into passages. Retrieval brings relevant sections into the conversation before the model drafts the answer.',
  ],
  [
    ImageIcon,
    'Image',
    '“Which parts of this diagram are connected?”',
    'The image and question reach the vision model together. The assistant converts the visual relationships into a text explanation.',
  ],
] as const;
export default function Modes() {
  const [mode, set] = useState(1);
  return (
    <section className="wrap space alpha-modes" id="inputs">
      <div>
        <span className="mono">Example requests</span>
        <h2>Three ways in.</h2>
        <div className="row" role="group" aria-label="Input mode">
          {modes.map(([Icon, name], i) => (
            <button key={name} aria-pressed={mode === i} onClick={() => set(i)}>
              <Icon size={18} />
              {name}
            </button>
          ))}
        </div>
      </div>
      <div key={mode} aria-live="polite">
        <blockquote>{modes[mode][2]}</blockquote>
        <p>{modes[mode][3]}</p>
      </div>
    </section>
  );
}
