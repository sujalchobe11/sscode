import { guard } from '../../../src/lib/admin/server/guard';
import { istDateTime } from '../../../src/lib/admin/format';
import { reply } from '../../../src/lib/admin/server/http';
import { rpcErrorResponse, rpcRow, SESSION_ENDED } from '../../../src/lib/admin/server/rpc';
import type { ConsoleEnv } from '../../../src/lib/admin/server/supabase';

type Context = { request: Request; env: ConsoleEnv };

type ExportRow = {
  id: string;
  status: string;
  amount_paise: number;
  product: string;
  mode: string;
  mobile: string;
  utr: string;
  created_at: string;
  reviewed_at: string | null;
  note: string;
  sample: boolean;
};

// Quotes cells and neutralises spreadsheet formulas (CSV injection).
function cell(value: unknown) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function onRequestGet({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;

  const requested = new URL(request.url).searchParams.get('status') ?? 'all';
  const status = ['pending', 'verified', 'rejected'].includes(requested) ? requested : 'all';

  const { data, error } = await g.supabase.rpc('console_export_rows', {
    p_session_hash: g.admin.sessionId,
    p_status: status,
  });
  if (error) return rpcErrorResponse(error);
  const result = rpcRow<{ ok?: boolean; rows?: ExportRow[]; code?: string }>(data);
  if (!result?.ok) {
    if (result?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
    return reply({ error: 'The console database request failed. Try again.' }, 502);
  }

  const header = [
    'Order ID',
    'Status',
    'Amount (INR)',
    'Product',
    'Payment mode',
    'WhatsApp',
    'UTR',
    'Received',
    'Reviewed',
    'Note',
    'Sample',
  ];
  const lines = (result.rows ?? []).map((p) =>
    [
      p.id,
      p.status,
      (Number(p.amount_paise) / 100).toFixed(2),
      p.product,
      p.mode,
      `+91${p.mobile}`,
      p.utr,
      istDateTime(p.created_at),
      p.reviewed_at ? istDateTime(p.reviewed_at) : '',
      p.note,
      p.sample ? 'yes' : 'no',
    ]
      .map(cell)
      .join(','),
  );
  // Dated in studio time (IST) so the filename matches the dates inside the file.
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  return new Response(`\uFEFF${[header.join(','), ...lines].join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="ss-code-hub-payments-${status}-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}

