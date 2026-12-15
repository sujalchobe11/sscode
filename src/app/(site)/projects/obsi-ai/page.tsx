import { ArrowDown, ArrowUpRight, Code2, Sparkles } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More, WorkPic } from '@/ui/common';
import Modes from './modes';
import './obsi.css';

export const metadata = meta('/projects/obsi-ai', 'ϑbsi (Obsi AI) — AI workspace case study');

const stack = [
  ['In-browser compute', 'Python 3 with Pyodide (NumPy, pandas, SciPy, Matplotlib) and a JavaScript sandbox.'],
  ['Native file output', 'Downloadable .pptx decks, formula .xlsx workbooks, .docx documents, PDFs, HTML/SVG apps and FLUX images.'],
  ['Search with citations', 'Live web search that reads clean markdown and pins clickable source citations beside each claim.'],
  ['Model routing', 'Streams across OpenRouter, Kilo and OVHcloud with effort control and prints the exact token cost of every reply.'],
] as const;

export default function Obsi() {
  return (
    <article className="obsi">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'ϑbsi (Obsi AI)',
            alternateName: 'Obsi AI',
            applicationCategory: 'AIApplication',
            operatingSystem: 'Web browser',
            url: 'https://obsi-ai.vercel.app/',
            description:
              'An AI workspace that searches the web with citations, runs Python and JavaScript in a browser sandbox, and generates downloadable PowerPoint, Excel, Word, PDF, HTML and image files.',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: '$5 of monthly usage on the Free plan after email verification.' },
            featureList: [
              'Live web search with source citations',
              'Browser Python (Pyodide) and JavaScript sandbox',
              'Native .pptx, .xlsx, .docx, PDF and HTML file generation',
              'Streamed reasoning with model routing and exact per-reply cost',
              'Two-way folder sync with one-click undo',
            ],
            publisher: { '@type': 'Organization', name: 'SS Code Hub', url: 'https://sscode.pages.dev/' },
          }),
        }}
      />
      <section className="obsi-opener">
        <div className="wrap">
          <div className="obsi-text">
            <a href="/showcase" className="mono">
              Showcase Lab &nbsp; / &nbsp; Case study
            </a>
            <h1>
              ϑbsi <i>AI</i>
            </h1>
            <p>
              An AI workspace that finishes the task in one chat: it searches with citations, runs code in a
              browser sandbox and hands you real, downloadable files.
            </p>
            <a className="text-link" href="#modes">
              Try a task <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="obsi-shot">
            <WorkPic id="obsi" title="ϑbsi workspace" eager />
          </div>
          <div className="obsi-credit mono">
            <span>
              <Sparkles size={18} aria-hidden="true" /> React · Vite · TypeScript
            </span>
            <span>
              <a href="https://obsi-ai.vercel.app/" target="_blank" rel="noreferrer">
                obsi-ai.vercel.app <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </span>
          </div>
        </div>
      </section>
      <Modes />
      <section className="obsi-build">
        <div className="wrap space">
          <WorkPic id="obsi" title="ϑbsi live workspace" />
          <div>
            <span className="mono">Engineering notes</span>
            <h2>Built to finish the work, not just talk about it.</h2>
            <p>
              ϑbsi (pronounced “Obsi”) is a single-page React and Vite workspace. Prompts run through a
              streaming tool loop that can search the web, execute Python or JavaScript, write files and
              preview them side by side with the chat.
            </p>
            <p>
              Python 3 executes in the browser via Pyodide with NumPy, pandas, SciPy and Matplotlib, while
              Office documents are generated natively with PptxGenJS, SheetJS and docx. A connected project
              folder syncs changes two ways, and each reply prints the exact token cost and can be reverted
              in one click.
            </p>
            <More href="https://obsi-ai.vercel.app/" external>
              Open ϑbsi live
            </More>
          </div>
        </div>
      </section>
      <section className="wrap space obsi-papers">
        <span className="mono">Platform capabilities</span>
        <h2>What makes it different.</h2>
        <div className="obsi-stack">
          {stack.map(([title, body]) => (
            <div key={title}>
              <span className="mono">/</span>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap space obsi-papers">
        <span className="mono">Source</span>
        <h2>Open on GitHub.</h2>
        <a className="obsi-source" href="https://github.com/chobesujal24/obsi" target="_blank" rel="noreferrer">
          <div>
            <span className="mono">
              <Code2 size={17} aria-hidden="true" /> chobesujal24/obsi
            </span>
            <p>Read the source code for the ϑbsi workspace clone and run it locally with Vite.</p>
          </div>
          <ArrowUpRight aria-hidden="true" />
        </a>
        <div className="obsi-links">
          <More href="https://obsi-ai.vercel.app/" external>
            Visit obsi-ai.vercel.app
          </More>
          <More href="/ai-development">AI development service</More>
        </div>
      </section>
    </article>
  );
}
