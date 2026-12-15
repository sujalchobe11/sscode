// Shared by the studio console, its API and the public forms. Safe in client code.
export const paymentStatuses = [
  ['pending', 'Pending'],
  ['verified', 'Verified'],
  ['rejected', 'Rejected'],
] as const;
export type PaymentStatus = (typeof paymentStatuses)[number][0];

export type InquiryKind = 'brief' | 'application';
export type Stage = readonly [id: string, label: string];

export const stages: Record<InquiryKind, readonly Stage[]> = {
  brief: [
    ['new', 'New'],
    ['contacted', 'Contacted'],
    ['proposal', 'Proposal sent'],
    ['won', 'Won'],
    ['lost', 'Lost'],
  ],
  application: [
    ['new', 'New'],
    ['reviewing', 'Reviewing'],
    ['interview', 'Interview'],
    ['offer', 'Offer'],
    ['declined', 'Declined'],
  ],
};

export const isStage = (kind: InquiryKind, stage: string) => stages[kind].some(([id]) => id === stage);
export const stageLabel = (kind: InquiryKind, stage: string) =>
  stages[kind].find(([id]) => id === stage)?.[1] ?? stage;
export const reference = (id: number) => `INQ-${String(id).padStart(5, '0')}`;

// Matches orderNumber() in src/lib/billing.ts and the homepage checkout.
export const orderPattern = /^SSC-\d{4}-[0-9A-F]{10}$/;
export const mobilePattern = /^[6-9]\d{9}$/;
