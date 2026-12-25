import { AudioLines, FileText, Image as ImageIcon, MessageSquareText } from 'lucide-react';
import { meta } from '@/lib/directory';
import { Action, Fold, More, Start } from '@/ui/common';
import Wave from './wave';
import './ai.css';

export const metadata = meta('/ai-development', 'AI development & language model integration');
const flows = [
  [
    FileText,
    'Read a document',
    'A résumé arrives as a PDF. Extract the text, compare it to the role and flag missing keywords for a human reviewer.',
    'See ϑbsi (Obsi AI)',
    '/projects/obsi-ai',
  ],
  [
    ImageIcon,
    'Interpret an image',
    'A receipt arrives as a photograph. A vision model extracts the date, supplier and total, with unclear values sent back for review.',
    'Multimodal architecture',
    '/research/architecture',
  ],
  [
    MessageSquareText,
    'Answer from a source',
    'A customer asks a question. Retrieve the relevant part of a policy before answering, and include a way to check the original.',
    'Try document retrieval',
    '/research/projectoverview#playground',
  ],
] as const;
export default function AI() {
  return (
    <>
      <section className="intelligence">
        <div className="ai-copy wrap">
          <a href="/services" className="mono">
            <AudioLines size={18} /> Language & vision
          </a>
          <h1>AI development</h1>
          <p>
            Assistants that can read your documents, understand images and answer questions inside the
            software you already use.
          </p>
          <div className="actions">
            <Start service="AI development" kind="">
              Discuss an AI project
            </Start>
            <More href="/projects/obsi-ai">Meet ϑbsi (Obsi AI)</More>
          </div>
        </div>
        <Wave />
      </section>
      <section className="wrap space ai-routes">
        <div className="section-title">
          <h2>Start with a task.</h2>
          <p className="deck">
            Choose the model and interface around the information people have and the decision they need to
            make.
          </p>
        </div>
        {flows.map(([Icon, title, desc, link, url]) => (
          <div className="ai-route" key={title}>
            <div>
              <Icon size={26} />
              <h3>{title}</h3>
            </div>
            <p>{desc}</p>
            <More href={url}>{link}</More>
          </div>
        ))}
      </section>
      <section className="ai-integrate">
        <div className="wrap space subgrid">
          <div>
            <h2>Inside your app.</h2>
            <Action href="/research/projectoverview">Developer manual</Action>
          </div>
          <div>
            <Fold title="Can we keep our current website?" open>
              Yes. A REST API can connect your own interface to a document search service or assistant. The
              model runs behind that connection, so your team can change providers without rebuilding the
              whole site.
            </Fold>
            <Fold title="Which models can we use?">
              We integrate OpenAI GPT models, Google Gemini and Anthropic Claude. We compare candidates using
              representative inputs, response time, accuracy and running cost before selecting one.
            </Fold>
            <Fold title="What if the assistant can’t find an answer?">
              A retrieval step can return a source passage or flag a missing match. We design a handoff to
              staff for unclear cases. Important decisions should still be checked by a person.
            </Fold>
          </div>
        </div>
      </section>
    </>
  );
}
