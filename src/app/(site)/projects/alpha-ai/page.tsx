import { ArrowDown, ArrowUpRight, Award } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More, Pic, WorkPic } from '@/ui/common';
import Modes from './modes';
import './alpha.css';

export const metadata = meta('/projects/alpha-ai', 'Alpha AI Assistant — technical case study');
export default function Alpha() {
  return (
    <article className="alpha">
      <section className="alpha-opener dark">
        <div className="wrap">
          <div className="alpha-text">
            <a href="/showcase" className="mono">
              Showcase Lab &nbsp; / &nbsp; Case study
            </a>
            <h1>
              Alpha <i>AI</i>
            </h1>
            <p>
              A desktop assistant that listens, reads and acts. One conversation can start with a spoken
              question and end with an answer from a document.
            </p>
            <a className="text-link" href="#inputs">
              Trace a request <ArrowDown size={17} />
            </a>
          </div>
          <div className="alpha-orb">
            <Pic id="alpha" alt="Audio waveform in the shape of a metal sphere" eager />
          </div>
          <div className="alpha-credit mono">
            <span>
              <Award size={18} /> 3rd prize · IGNITE
            </span>
            <span>Python &nbsp; / &nbsp; Gemini API &nbsp; / &nbsp; Cloud edge</span>
          </div>
        </div>
      </section>
      <Modes />
      <section className="alpha-build">
        <div className="wrap space">
          <WorkPic id="alpha" title="Alpha AI assistant" />
          <div>
            <span className="mono">Engineering notes</span>
            <h2>While the answer is forming.</h2>
            <p>
              Waiting for the whole reply made a conversation feel like submitting a form. Alpha streams the
              response in small parts so the first words can appear while the model is still working.
            </p>
            <p>
              Python coordinates voice input and local desktop actions. Gemini interprets language and images,
              while the cloud layer delivers the answer back to the interface.
            </p>
            <More href="/ai-development">AI for your business</More>
          </div>
        </div>
      </section>
      <section className="wrap space alpha-papers">
        <h2>Alpha RAG research</h2>
        <a href="/research/architecture">
          <span className="mono">01</span>
          <div>
            <h3>System architecture</h3>
            <p>Embedding search, context assembly and language model orchestration.</p>
          </div>
          <ArrowUpRight />
        </a>
        <a href="/research/projectoverview">
          <span className="mono">02</span>
          <div>
            <h3>Developer manual</h3>
            <p>Module boundaries and a working retrieval API using public studio data.</p>
          </div>
          <ArrowUpRight />
        </a>
      </section>
    </article>
  );
}
