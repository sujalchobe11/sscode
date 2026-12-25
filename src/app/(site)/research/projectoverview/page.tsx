import { BookOpen, ChevronRight } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More } from '@/ui/common';
import { Print } from '@/ui/tools';
import Search from './search';
import './manual.css';

export const metadata = meta('/research/projectoverview', 'Alpha RAG developer manual & retrieval API');
const topics = [
  ['overview', 'Overview'],
  ['modules', 'Modules'],
  ['api', 'API reference'],
  ['playground', 'Try a query'],
  ['client', 'Integration'],
  ['tests', 'Checks'],
];
export default function Manual() {
  return (
    <div className="wrap docs">
      <aside className="manual-rail">
        <div className="mono">
          <BookOpen size={17} /> Reference
        </div>
        <nav aria-label="Manual contents">
          {topics.map(([id, t]) => (
            <a key={id} href={`#${id}`}>
              {t}
              <ChevronRight size={14} />
            </a>
          ))}
        </nav>
        <Print />
      </aside>
      <article className="manual-copy">
        <section id="overview">
          <a className="manual-back mono" href="/ai-development">
            AI development &nbsp; / &nbsp; Research
          </a>
          <h1>Developer manual</h1>
          <p className="deck">
            Build the retrieval step of a document assistant and inspect the evidence before passing it to a
            language model.
          </p>
          <p>
            This companion uses a small public collection of studio project notes, service descriptions and
            FAQs. It demonstrates retrieval with searchable words rather than calling a model. The endpoint
            below runs on this site, independently of the private Alpha desktop application.
          </p>
          <More href="/research/architecture">View system architecture</More>
        </section>
        <section id="modules">
          <h2>Modules</h2>
          <ol className="rules">
            <li>
              <strong>Collection.</strong> Split the public documents into short passages. Give each one a
              stable ID, a title and a link back to its source.
            </li>
            <li>
              <strong>Normalisation.</strong> An English lexeme normaliser on the edge endpoint reduces
              common inflected words to shared terms and filters stop words. Repeated terms receive a single
              coordinate.
            </li>
            <li>
              <strong>Matching.</strong> For each passage with an overlap, divide the number of shared terms
              by the square root of the product of the two term counts. Sort highest first and break ties by
              ID.
            </li>
            <li>
              <strong>Presentation.</strong> Return the original text, not a generated paraphrase. In a
              generative workflow these passages become the source context for the next module.
            </li>
          </ol>
        </section>
        <section id="api">
          <h2>API reference</h2>
          <div className="endpoint">
            <b>GET</b> /api/research
          </div>
          <p>
            Same-origin JSON, no API key required. Only use public search terms. This endpoint does not accept
            documents or save a search history.
          </p>
          <dl>
            <dt>q</dt>
            <dd>Required. A phrase of 1–160 characters after trimming.</dd>
            <dt>limit</dt>
            <dd>Optional. An integer from 1 to 5; defaults to 3.</dd>
          </dl>
          <p>
            <strong>200</strong> returns a <code>matches</code> array. Each item has a string <code>id</code>,{' '}
            <code>title</code>, <code>text</code>, relative <code>url</code> and numeric <code>score</code>{' '}
            between 0 and 1. An empty array means no shared terms.
          </p>
          <p>
            <strong>400</strong> means invalid parameters. <strong>503</strong> means the search service is
            unavailable. Both return an <code>error</code> string.
          </p>
        </section>
        <section id="playground">
          <h2>Try a query</h2>
          <Search />
        </section>
        <section id="client">
          <h2>Client integration</h2>
          <p>
            Run this example from a page on the same origin. Check the HTTP status before rendering results.
            Treat passages as text and keep the source links with them.
          </p>
          <pre>{`const query = new URLSearchParams({
  q: 'grade credits', limit: '2'
});
const response = await fetch('/api/research?' + query);
const data = await response.json();
if (!response.ok) throw new Error(data.error);
for (const match of data.matches) {
  console.log(match.title, match.text, match.url);
}`}</pre>
        </section>
        <section id="tests">
          <h2>Checks before integration</h2>
          <p>
            Try “browser sandbox” and look for ϑbsi (Obsi AI). Compare “live web search” with the result
            for “downloadable files”. Pass an empty search to check the 400 response.
          </p>
          <p>
            A close word match is not a guarantee of relevance. Inspect the quoted text, return a clear
            no-match state and ask a follow-up rather than manufacturing an answer.
          </p>
          <More href="/ai-development">Discuss an integration</More>
        </section>
      </article>
    </div>
  );
}
