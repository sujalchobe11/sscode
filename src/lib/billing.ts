// Port of sscode/src/lib/billing.ts; keep the acknowledgement independent of React.
import { studio, formatINR } from './studio';

export interface Receipt {
  order: string;
  created: Date;
  product: string;
  mode: string;
  mobile: string;
  ref: string;
  amount: number;
}

export function orderNumber() {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
  return `SSC-${new Date().getFullYear()}-${random.toUpperCase()}`;
}

export function upiQuery(amount: number, order: string) {
  return Object.entries({
    pa: studio.upi,
    pn: 'SS Code Hub',
    am: amount.toFixed(2),
    cu: 'INR',
    tr: order,
    tn: `SS Code Hub ${order}`,
  })
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
}

export const upiApps = [
  ['GPay', 'tez://upi/pay', 'com.google.android.apps.nbu.paisa.user'],
  ['PhonePe', 'phonepe://pay', 'com.phonepe.app'],
  ['Paytm', 'paytmmp://pay', 'net.one97.paytm'],
  ['CRED', 'credpay://upi/pay', 'com.dreamplug.androidapp'],
  ['Other UPI', 'upi://pay', ''],
];

export function payLink(query: string, app: string[]) {
  const [name, scheme, id] = app;
  if (id && /Android/i.test(navigator.userAgent))
    return `intent://pay?${query}#Intent;scheme=upi;package=${id};end`;
  if (name === 'GPay' && /iPad|iPhone/i.test(navigator.userAgent)) return `gpay://upi/pay?${query}`;
  return `${scheme}?${query}`;
}

export function receiptInfo(r: Receipt) {
  // Work in paise; subtract the rounded taxable value so totals always match.
  const paise = Math.round(r.amount * 100);
  const taxable = Math.round(paise / 1.18);
  const date = r.created.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  });
  const fields = [
    ['Order ID', r.order],
    ['Date & time', `${date} IST`],
    ['Project', r.product],
    ['Payment', r.mode],
    ['UPI ID', studio.upi],
    ['Ref / UTR', r.ref || 'Not provided'],
    ['WhatsApp', `+91 ${r.mobile}`],
  ];
  const values = [
    ['Base amount', formatINR(taxable / 100, 2)],
    ['GST (18% inclusive)', formatINR((paise - taxable) / 100, 2)],
    ['Total reported', formatINR(paise / 100, 2)],
  ];
  return { fields, values };
}

// A one-page, text-selectable PDF with standard PDF fonts. Use ASCII INR
// instead of a rupee glyph not covered by the built-in typefaces.
export function downloadPDF(r: Receipt) {
  const { fields, values } = receiptInfo(r);
  let drawing = '0.08 0.08 0.08 rg\n';
  const text = (label: string, x: number, y: number, size = 12, font = 'F1') => {
    const escaped = label
      .replace(/\u20b9/g, 'INR ')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/[()\\]/g, '\\$&');
    drawing += `BT /${font} ${size} Tf ${x} ${y} Td (${escaped}) Tj ET\n`;
  };
  const rule = (y: number) => {
    drawing += `.76 G .5 w 44 ${y} m 551 ${y} l S\n`;
  };
  text('SS CODE HUB', 44, 774, 20, 'F2');
  text('DIRECT UPI', 468, 776, 11, 'F3');
  rule(750);
  text('Payment receipt', 44, 695, 29, 'F2');
  text('Pending verification by SS Code Hub', 44, 666, 12);
  fields.forEach(([key, value], i) => {
    const baseline = 610 - i * 38;
    text(key, 44, baseline);
    text(value, 258, baseline, 12, 'F3');
    rule(baseline - 13);
  });
  values.forEach(([key, value], i) => {
    const baseline = 303 - i * 36;
    text(key, 44, baseline, i === 2 ? 16 : 12, i === 2 ? 'F2' : 'F1');
    text(value, 396, baseline, i === 2 ? 15 : 12, 'F3');
  });
  rule(207);
  text('This records a customer-reported transfer, not a bank confirmation or tax invoice.', 44, 169, 11);
  text(studio.email, 44, 108, 13, 'F2');
  text(studio.address, 44, 83, 11);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >> >> >>',
    `<< /Length ${drawing.length} >>\nstream\n${drawing}endstream`,
    ...['Helvetica', 'Helvetica-Bold', 'Courier'].map(
      (name) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} >>`,
    ),
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((obj, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${r.order}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
