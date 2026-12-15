import { meta } from '@/lib/directory';
import { questions, studio } from '@/lib/studio';
import { More } from '@/ui/common';
import Questions from './questions';
import './questions.css';

export const metadata = meta('/faq', 'Frequently asked questions');
const additional = [
  {
    id: 'stores',
    question: 'Will you submit my app to both stores?',
    answer:
      'We can handle signing, listing details and submission for Google Play and the Apple App Store as part of the agreed scope. Both platforms run their own reviews.',
  },
  {
    id: 'handover',
    question: 'Who owns the finished code and design?',
    answer:
      'Full ownership of the agreed custom website, code and designs transfers after final payment. Account access and the source handover are part of delivery.',
  },
  {
    id: 'receipt',
    question: 'Does my receipt mean a payment is confirmed?',
    answer:
      'No. A direct UPI receipt records a transfer you reported. The studio verifies it against payment evidence. If the bank has debited your account, contact support before trying again.',
  },
  {
    id: 'support',
    question: 'How long does support last?',
    answer:
      'Basic and Standard packages include one month of support. The Premium scope lists two months. Your signed agreement defines the coverage and any further maintenance.',
  },
];
export default function FAQ() {
  const all = [...questions, ...additional];
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: all.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
  return (
    <div className="wrap faq-room">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <div className="ask-block">
        <div className="mono">Client desk / FAQ</div>
        <h1>
          Good
          <br />
          question<span>?</span>
        </h1>
        <p>Need a hand with something specific?</p>
        <div className="row">
          <More href="/guide">Client guide</More>
          <More href={studio.whatsapp} external>
            WhatsApp
          </More>
        </div>
      </div>
      <Questions items={all} />
    </div>
  );
}
