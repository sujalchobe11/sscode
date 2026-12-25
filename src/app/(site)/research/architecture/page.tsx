import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More } from '@/ui/common';
import Pipeline from './pipeline';
import './architecture.css';

export const metadata = meta('/research/architecture', 'Alpha RAG — system architecture');
export default function Architecture() {
  return (
    <article className="blueprint">
      <section className="blueprint-field grid-paper">
        <div className="wrap">
          <div className="spec-head mono">
            <a href="/ai-development">
              <ArrowLeft size={14} /> AI development
            </a>
            <span>Research / Architecture</span>
            <a href="/research/projectoverview">
              Developer manual <ArrowUpRight size={14} />
            </a>
          </div>
          <h1>Alpha RAG</h1>
          <p className="deck">
            A reference architecture for retrieval-augmented generation. Follow a question from a document to
            a response that can point back to the source.
          </p>
          <Pipeline />
        </div>
      </section>
      <section className="wrap space spec-paper">
        <div>
          <div className="mono">01 / Indexing</div>
          <h2>Before a question arrives.</h2>
        </div>
        <div className="prose">
          <p>
            Collect text from the authorised source. Preserve the document ID, section, page and revision
            alongside every passage. Split at paragraph or heading boundaries first, keeping adjacent
            sentences together when one depends on the other.
          </p>
          <p>
            An embedding model represents the meaning of each passage as a numeric vector. Save that vector
            alongside the original text and its access scope. Replace old entries when a source changes;
            deleted passages should stop appearing in results.
          </p>
        </div>
        <div>
          <div className="mono">02 / Retrieval</div>
          <h2>Which passage fits?</h2>
        </div>
        <div className="prose">
          <p>
            Represent the question with the same model. Search only the sources available to the person
            asking, then rank candidates by the angle between the query vector <strong>q</strong> and each
            passage vector <strong>d</strong>.
          </p>
          <div className="equation">cos(q, d) = (q · d) / (‖q‖ × ‖d‖)</div>
          <p>
            For example, if two of three query terms match a four-term passage, a binary word representation
            gives 2 ÷ √12 ≈ 0.577. That is similarity, not a probability that the answer is true. Dense
            embeddings can also connect wording that shares no exact terms.
          </p>
          <More href="/research/projectoverview#playground">Run a lexical comparison</More>
        </div>
        <div>
          <div className="mono">03 / Generation</div>
          <h2>Keep the evidence.</h2>
        </div>
        <div className="prose">
          <p>
            Deduplicate sources, select the informative excerpts that fit the context budget and ask the model
            to distinguish evidence from inference. If passages disagree, identify the conflict and surface
            both references.
          </p>
          <p>
            Track whether expected sources appear among the first results, whether the answer is supported by
            those passages, and how quickly the first part arrives. These are separate measurements.
          </p>
        </div>
      </section>
    </article>
  );
}
