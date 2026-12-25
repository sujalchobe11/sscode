import { projects, questions } from './studio';
import { destinations, sections } from './directory';

export interface ResearchMatch {
  id: string;
  title: string;
  text: string;
  url: string;
  score: number;
}

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'do', 'for',
  'from', 'has', 'have', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its',
  'no', 'not', 'of', 'on', 'or', 'our', 's', 'so', 'such', 't', 'that', 'the',
  'their', 'then', 'there', 'these', 'they', 'this', 'to', 'was', 'we', 'were',
  'what', 'when', 'where', 'which', 'who', 'why', 'will', 'with', 'you', 'your',
]);

function stemToken(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('ing') && word.length > 5) {
    const base = word.slice(0, -3);
    return base.length >= 3 && base.at(-1) === base.at(-2) ? base.slice(0, -1) : base;
  }
  if (word.endsWith('ed') && word.length > 4) {
    const base = word.slice(0, -2);
    return base.length >= 3 && base.at(-1) === base.at(-2) ? base.slice(0, -1) : base;
  }
  if (word.endsWith('es') && word.length > 4 && /(ch|sh|ss|x|z)es$/.test(word)) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) {
    return word.slice(0, -1);
  }
  return word;
}

function tokenize(text: string): Set<string> {
  const out = new Set<string>();
  const matches = text.toLowerCase().match(/[a-z0-9]+/g);
  if (!matches) return out;
  for (const raw of matches) {
    if (STOP_WORDS.has(raw)) continue;
    const stemmed = stemToken(raw);
    if (stemmed && !STOP_WORDS.has(stemmed)) out.add(stemmed);
  }
  return out;
}

const corpus = [
  ...projects
    .filter((p) => p.id === 'obsi')
    .flatMap((p) =>
    [p.brief, p.architecture, p.impact].map((text, i) => ({
      id: `${p.id}-${i + 1}`,
      title: p.title,
      text,
      url: `/showcase#${p.id}`,
      terms: tokenize(`${p.title} ${text}`),
    })),
  ),
  ...questions.map((q) => ({
    id: q.id,
    title: q.question,
    text: q.answer,
    url: `/faq#${q.id}`,
    terms: tokenize(`${q.question} ${q.answer}`),
  })),
  ...sections.Services.map((path) => ({
    id: path.slice(1),
    title: destinations[path][0],
    text: destinations[path][1],
    url: path,
    terms: tokenize(`${destinations[path][0]} ${destinations[path][1]}`),
  })),
];

export function handleResearchRequest(request: Request): Response {
  const input = new URL(request.url).searchParams;
  const q = input.get('q')?.trim() ?? '';
  const limitRaw = input.get('limit') ?? '3';

  if (!q || q.length > 160 || /[\u0000-\u001f]/.test(q)) {
    return Response.json(
      { error: 'Use a search phrase of 1 to 160 characters.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (!/^[1-5]$/.test(limitRaw)) {
    return Response.json(
      { error: 'Limit must be an integer from 1 to 5.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const queryTerms = tokenize(q);
  const limit = Number(limitRaw);
  const matches: ResearchMatch[] = [];

  if (queryTerms.size > 0) {
    for (const doc of corpus) {
      let shared = 0;
      for (const term of queryTerms) {
        if (doc.terms.has(term)) shared += 1;
      }
      if (!shared) continue;
      const denom = Math.sqrt(Math.max(1, doc.terms.size * queryTerms.size));
      const score = Math.round((shared / denom) * 10000) / 10000;
      matches.push({ id: doc.id, title: doc.title, text: doc.text, url: doc.url, score });
    }
    matches.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }

  return Response.json(
    { matches: matches.slice(0, limit) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
