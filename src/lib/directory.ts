import type { Metadata } from 'next';

export const origin =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://sscode.pages.dev';
export const local = '/web-development-chhatrapati-sambhajinagar';
export const destinations = {
  '/explore': [
    'Explore',
    'Find studio projects, technical references, services, price breakdowns and contacts in the SS Code Hub directory.',
  ],
  '/showcase': [
    'Showcase Lab',
    'See real websites and applications from the studio, from Tech Vortex 2K26 to Smiley Bakers. Read the build notes and try the live projects.',
  ],
  '/plans': [
    'Plans & pricing',
    'Compare Basic, Standard and Premium web and Flutter app plans, see included support and choose a scope for your project.',
  ],
  '/web-breakdown': [
    'Web breakdown',
    'See the feature allocations of each web development plan from responsive design through technical support, with the official downloadable document.',
  ],
  '/app-breakdown': [
    'App breakdown',
    'Explore how app development value is divided across screens, mobile design, backend, app store setup and support. Download the full PDF.',
  ],
  '/projects/dbatu-sgpa-calculator': [
    'DBATU calculator',
    'Calculate DBATU SGPA, CGPA and percentage with the CBCS grade scale. Learn how the studio handles credits, audit courses, DSY entry and backlogs.',
  ],
  '/projects/alpha-ai': [
    'Alpha AI assistant',
    'Inside a multimodal desktop assistant built with Python and Gemini. Trace voice, vision and document inputs through to a streamed response.',
  ],
  '/projects/obsi-ai': [
    'ϑbsi (Obsi AI)',
    'Inside an AI workspace built with React, Vite and Pyodide that searches with citations, runs code in a browser sandbox and generates real PowerPoint, Excel, Word and PDF files.',
  ],
  '/research/architecture': [
    'Alpha RAG architecture',
    'An interactive system guide to multi-modal intake, embedding search, grounding and generation in a retrieval-augmented AI assistant.',
  ],
  '/research/projectoverview': [
    'Developer manual',
    'Follow the retrieval modules, test a live search against public studio sources and integrate the companion JSON API.',
  ],
  '/studio': [
    'Studio process',
    'Follow the five stages of an SS Code Hub engagement, from the first requirements call to deployment and source handover.',
  ],
  '/about': [
    'About us',
    'Meet founders Kaicen Filler and Kirki Charls and learn why SS Code Hub builds custom software in Chhatrapati Sambhajinagar.',
  ],
  '/careers': [
    'Careers & internships',
    'Work with the founders on client software. Explore internships and freelance opportunities in development, design and content.',
  ],
  '/contact': [
    'Contact',
    'Write a project brief or contact the SS Code Hub founders directly by WhatsApp, email or phone in Chhatrapati Sambhajinagar, Maharashtra.',
  ],
  '/guide': [
    'Client guide',
    'How to choose a service, scope a project, book a plan, verify a UPI transfer and check an order with SS Code Hub.',
  ],
  '/faq': [
    'FAQ',
    'Get answers to common questions about project timelines, technologies, custom quotes, UPI verification and cancellations.',
  ],
  '/services': [
    'Services',
    'Explore the studio’s six disciplines: fast websites, mobile apps, custom stores, internal software, AI and workflow automation.',
  ],
  '/web-development': [
    'Web development',
    'Hand-coded, mobile-first websites built with React or HTML, CSS and JavaScript. Edge delivery, structured search data and custom integrations.',
  ],
  '/mobile-app-development': [
    'Mobile app development',
    'Cross-platform Flutter apps for iOS and Android, from wireframing and Firestore sync through payments, signing and store submission.',
  ],
  '/ecommerce-development': [
    'E-commerce websites',
    'Custom ecommerce catalogs, mobile carts, Razorpay checkout and real-time order tracking for independent shops and retail businesses.',
  ],
  '/custom-software-development': [
    'Custom software',
    'Build administrative software around your operation. See role-based views, shared records, reporting and document generation in practice.',
  ],
  '/ai-development': [
    'AI development',
    'Custom AI assistants, document parsing, image understanding and API integration with GPT, Gemini and Claude for your existing systems.',
  ],
  '/business-automation': [
    'Business automation',
    'Connect forms, CRM updates, transactional notifications and recurring tasks. Estimate the staff hours used by a recurring manual process.',
  ],
  [local]: [
    'Web development in Chhatrapati Sambhajinagar',
    'Local web and mobile development for Chhatrapati Sambhajinagar (Aurangabad), Waluj, Shendra and across Maharashtra. Talk directly to the founders.',
  ],
  '/privacy': [
    'Privacy policy',
    'Our personal data practices, data retention, rights under the DPDP Act and how to contact the SS Code Hub grievance team.',
  ],
  '/terms': [
    'Terms & conditions',
    'Project scope, design revisions, client responsibilities, payments, ownership, support, authorization and written approvals.',
  ],
  '/refund-policy': [
    'Refund policy',
    'Read the deposit cancellation window, eligibility, refund amount and expected processing time before starting a project.',
  ],
  '/pay': [
    'Pay by UPI',
    'Submit an agreed advance or plan payment and prepare a pending-verification acknowledgement for the studio.',
  ],
  '/intern-login': [
    'Intern access',
    'Use your private onboarding invitation to enter the intern workspace or ask the studio to reissue an invite.',
  ],
  '/admin': [
    'Studio console',
    'SS Code Hub staff console for verifying payments and managing project briefs and applications.',
  ],
} as const;

export type Route = keyof typeof destinations;
export const sections = {
  Explore: [
    '/explore',
    '/showcase',
    '/plans',
    '/web-breakdown',
    '/app-breakdown',
    '/projects/dbatu-sgpa-calculator',
    '/projects/alpha-ai',
    '/projects/obsi-ai',
  ],
  Studio: ['/about', '/studio', '/careers', '/guide', '/faq', '/contact'],
  Services: [
    '/web-development',
    '/mobile-app-development',
    '/ecommerce-development',
    '/custom-software-development',
    '/ai-development',
    '/business-automation',
    local,
  ],
  Research: ['/research/architecture', '/research/projectoverview'],
  Access: ['/pay', '/intern-login', '/admin'],
  Policies: ['/privacy', '/terms', '/refund-policy'],
} as const satisfies Record<string, readonly Route[]>;
export const allPaths = Object.keys(destinations) as Route[];
export const menuGroups = ['Explore', 'Studio', 'Services'] as const;
export const noIndex: Route[] = ['/pay', '/admin', '/intern-login'];
export function label(path: Route) {
  return path === local ? 'Chh. Sambhajinagar' : destinations[path][0];
}
export function meta(path: Route, title?: string): Metadata {
  const [name, description] = destinations[path];
  const heading = title ?? name;
  const fullUrl = `${origin}${path}`;
  const blocked = noIndex.includes(path);
  return {
    title: heading,
    description,
    alternates: {
      canonical: fullUrl,
      languages: {
        'en-IN': fullUrl,
        'x-default': fullUrl,
      },
    },
    robots: blocked
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: {
      type: 'website',
      title: `${heading} | SS Code Hub`,
      description,
      url: fullUrl,
      siteName: 'SS Code Hub',
      locale: 'en_IN',
      images: [{ url: `${origin}/og.jpg`, width: 1200, height: 630, alt: 'SS Code Hub' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: heading,
      description,
      images: [`${origin}/og.jpg`],
    },
  };
}

export const collections: readonly (readonly [string, string, readonly Route[]])[] = [
  ['services', 'Services', ['/services', ...sections.Services]],
  [
    'work',
    'Work & research',
    [
      '/showcase',
      '/projects/dbatu-sgpa-calculator',
      '/projects/alpha-ai',
      '/projects/obsi-ai',
      ...sections.Research,
    ],
  ],
  ['studio', 'Studio', ['/about', '/studio', '/careers', '/contact', '/intern-login', '/admin']],
  [
    'client',
    'Client resources',
    ['/plans', '/web-breakdown', '/app-breakdown', '/guide', '/faq', '/pay', ...sections.Policies],
  ],
];
