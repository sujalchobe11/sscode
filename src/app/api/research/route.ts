import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { projects, questions } from '@/lib/studio';
import { destinations, sections } from '@/lib/directory';

// A small, public companion corpus for the technical manual. No user-supplied
// documents, accounts, external AI requests or persisted query history.
const passages = [
  ...projects.flatMap((p) =>
    [p.brief, p.architecture, p.impact].map((text, i) => ({
      id: `${p.id}-${i + 1}`,
      title: p.title,
      text,
      url: `/showcase#${p.id}`,
    })),
  ),
  ...questions.map((q) => ({ id: q.id, title: q.question, text: q.answer, url: `/faq#${q.id}` })),
  ...sections.Services.map((path) => ({
    id: path.slice(1),
    title: destinations[path][0],
    text: destinations[path][1],
    url: path,
  })),
];
const corpus = JSON.stringify(passages);
export async function GET(req: Request) {
  const input = new URL(req.url).searchParams;
  const q = input.get('q')?.trim() ?? '';
  const limit = input.get('limit') ?? '3';
  if (!q || q.length > 160 || /[\u0000-\u001f]/.test(q))
    return Response.json({ error: 'Use a search phrase of 1 to 160 characters.' }, { status: 400 });
  if (!/^[1-5]$/.test(limit))
    return Response.json({ error: 'Limit must be an integer from 1 to 5.' }, { status: 400 });
  try {
    // Cosine similarity on binary vectors of English lexemes. The same parser is
    // applied on both sides, so e.g. “credits” and “credit” have one coordinate.
    const result = await db.execute(sql`
      WITH sources AS (
        SELECT id,title,text,url,tsvector_to_array(to_tsvector('english',title || ' ' || text)) AS words
        FROM jsonb_to_recordset(${corpus}::jsonb) AS d(id text,title text,text text,url text)
      ), query AS (
        SELECT tsvector_to_array(to_tsvector('english',${q}::text)) AS terms
      ), scored AS (
        SELECT id,title,text,url,
          (SELECT count(*) FROM unnest(words) word WHERE word=ANY(terms)) /
          sqrt(greatest(1, cardinality(words)*cardinality(terms))::double precision) AS similarity
        FROM sources CROSS JOIN query WHERE words && terms
      ) SELECT id,title,text,url,round(similarity::numeric,4)::float8 AS score FROM scored
        ORDER BY similarity DESC,id LIMIT ${Number(limit)}
    `);
    return Response.json({ matches: result.rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Retrieval is unavailable. Try again shortly.' }, { status: 503 });
  }
}
