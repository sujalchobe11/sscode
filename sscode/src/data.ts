export const studio = {
  city: 'Chh. Sambhajinagar',
  address: 'Chhatrapati Sambhajinagar, Maharashtra, India',
  location: 'Engineering studio \u2014 Chhatrapati Sambhajinagar, IN',
  available: 'Available for Q1 projects',
  email: 'support@sscodehub.in',
  whatsapp: 'https://wa.me/917507156183',
  upi: '7507156183@axl',
  careersForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSf7txpEt8GwvF0iQjS9JUtB7-AYs4sY8ghTtypew013oncRzg/viewform?usp=dialog',
  refund:
    '50% refund eligible if cancelled within 24 hours of deposit; processed within 5\u20137 business days to original source. Post-24h deposits allocate dedicated engineering capacity and are non-refundable.',
}

export const navigation = [
  ['services', 'Services'],
  ['showcase', 'Showcase Lab'],
  ['plans', 'Plans'],
  ['about', 'About'],
  ['careers', 'Careers'],
] as const

export interface StackLayer {
  code: string
  label: string
  title: string
  metric: string
  stack: string
  proofId: string
  proofName: string
  serviceIndex: number
}

// Ordered back-to-front (left-to-right in the exploded 3D monogram) so each
// selector button aligns spatially with its physical machined slice.
export const stackLayers: StackLayer[] = [
  {
    code: '01',
    label: 'Web',
    title: 'Custom Web Engineering',
    metric: '< 1.0s load',
    stack: 'React · HTML5 · JSON-LD SEO · Razorpay',
    proofId: 'obsi',
    proofName: 'ϑbsi (Obsi AI)',
    serviceIndex: 0,
  },
  {
    code: '02',
    label: 'Mobile',
    title: 'Flutter Mobile Apps',
    metric: 'iOS + Android',
    stack: 'Single codebase · Firestore · UPI & stores',
    proofId: 'obsi',
    proofName: 'ϑbsi (Obsi AI)',
    serviceIndex: 1,
  },
  {
    code: '03',
    label: 'Edge',
    title: 'Cloud Edge & Automation',
    metric: '\u20b90 base hosting',
    stack: 'Firebase CDN · 99.99% · Admin & WhatsApp',
    proofId: 'obsi',
    proofName: 'ϑbsi (Obsi AI)',
    serviceIndex: 3,
  },
  {
    code: '04',
    label: 'AI',
    title: 'AI & LLM Systems',
    metric: 'Live in the browser',
    stack: 'GPT · Gemini · Claude · Vision & agents',
    proofId: 'obsi',
    proofName: 'ϑbsi (Obsi AI)',
    serviceIndex: 2,
  },
]

export const services = [
  {
    name: 'Custom Web Engineering',
    short: 'Web development',
    details: [
      'Hand-coded HTML5, CSS3, JavaScript and React',
      'Firebase Edge CDN deployment',
      'JSON-LD SEO: ProfessionalService and FAQPage schema',
      'Razorpay payments and Google OAuth',
    ],
  },
  {
    name: 'Flutter Mobile Apps',
    short: 'Flutter app development',
    details: [
      'A single Flutter codebase for Android and iOS',
      'Live data sync with Cloud Firestore',
      'Razorpay UPI, GPay, PhonePe and Paytm',
      'Play Store and App Store publishing, reviews and updates',
    ],
  },
  {
    name: 'AI & LLM Systems',
    short: 'AI and LLM systems',
    details: [
      'OpenAI GPT, Google Gemini and Claude orchestration',
      'Vision and document parsing for receipts, resumes and forms',
      'Low-latency agents with streaming responses',
      'Model evaluation against your own sample inputs',
    ],
  },
  {
    name: 'Business Automation',
    short: 'Business automation',
    details: [
      'Custom admin panels with role-based permissions',
      'Order management portals for staff and customers',
      'WhatsApp workflows and order notifications',
      'Internal SaaS tools, reporting and exports',
    ],
  },
]

export interface Project {
  id: string
  service?: number
  title: string
  category: string
  brief: string
  architecture: string
  tools: string[]
  impact: string
  url?: string
  linkText?: string
  source?: string
}

export const work: Project[] = [
  {
    id: 'obsi',
    title: 'ϑbsi (Obsi AI)',
    category: 'AI workspace & agent',
    brief:
      'An AI assistant that finishes the task instead of describing it: live web search with citations, Python and JavaScript in a browser sandbox, and real Office, PDF and web files.',
    architecture:
      'A single-page workspace built with React, Vite and TypeScript. Python runs in-browser through Pyodide (NumPy, pandas, SciPy, Matplotlib) beside a JavaScript sandbox; documents are produced natively with PptxGenJS, SheetJS and docx, with FLUX images and hand-coded SVG. Responses stream across OpenRouter, Kilo and OVHcloud, and every reply prints its exact token cost.',
    tools: ['React', 'Vite', 'TypeScript', 'Pyodide', 'PptxGenJS', 'SheetJS', 'OpenRouter', 'Two-way folder sync'],
    impact:
      'One chat returns a downloadable .pptx deck, .xlsx workbook, .docx file, PDF or a working HTML app, and can edit a connected project folder with one-click undo. Free with $5 of monthly usage after email verification.',
    url: 'https://obsi-ai.vercel.app/',
    linkText: 'Open ϑbsi live',
    source: 'https://github.com/chobesujal24/obsi',
  },
]

// The showcase features a single project (ϑbsi / Obsi AI); there is no archive.

export const archive: Project[] = []

export const projects = [...work, ...archive]

export const tracks = ['Web Development', 'App Development']
export const areas = [
  'UI/UX Architecture',
  'Engineering',
  'Backend/Security',
  'SEO/Performance',
  'QA/Support',
]
export const tiers = [
  { name: 'Basic', price: 9999, audience: 'Small shops, cafes, portfolios' },
  { name: 'Standard', price: 24999, audience: 'Businesses, hotels, startups' },
  { name: 'Premium', price: null, audience: 'Scaling startups & enterprises' },
]

export function offerings(app: boolean) {
  return [
    [
      app ? 'Single Screen App' : '1\u20135 Page Website',
      'Responsive Design',
      'Clean UI',
      'Contact Form Integration',
      '1 Month Support',
    ],
    [
      app ? '1\u201310 Screens' : '1\u201310 Pages',
      'Basic Admin Dashboard',
      'Custom Branding',
      'Inquiry Forms',
      'WhatsApp & Map Integration',
      'SEO / ASO Optimization',
      '1 Month Support',
    ],
    [
      'Fully Custom Architecture',
      'Advanced Admin Panel',
      'Auth System',
      'Firebase Backend',
      app ? 'Play Store & App Store Setup' : 'Hosting & Domain Setup',
      'Advanced Animations & UI',
      app ? 'Push Notifications & Pro ASO' : 'Pro SEO & Performance',
      '2 Months Technical Support',
    ],
  ]
}

// Studio breakdowns grouped by discipline. Responsive work spans design
// and performance; the last category absorbs rounding in the web quote.
export const shares = [
  [
    [30, 30, 15, 10, 15],
    [20, 30, 22.5, 17.5, 10],
    [9.26, 38.89, 33.34, 11.11, 7.4],
  ],
  [
    [27.5, 30, 20, 7.5, 15],
    [17, 35, 23, 10, 15],
    [10, 37, 33, 8, 12],
  ],
]

export function comparison(app: boolean) {
  return [
    ['Responsive', 'Yes', 'Yes', 'Yes'],
    [app ? 'Screens' : 'Pages', app ? '1' : '1\u20135', '1\u201310', 'Custom'],
    ['Admin panel', 'No', 'Basic', 'Advanced'],
    [app ? 'ASO' : 'SEO', 'Basic', 'Included', 'Pro'],
    ['Payments', 'No', 'No', 'Included'],
    ['Support', '1 month', '1 month', '2 months'],
  ]
}

export const founders = [
  {
    name: 'Kaicen Filler',
    role: 'Founder, Lead Developer & CEO',
    bio: 'Kaicen leads interface design and engineering. He builds the web and Flutter clients, designs the data layer and measures performance on the devices customers use.',
  },
  {
    name: 'Kirki Charls',
    role: 'Co-Founder & CFO',
    bio: 'Kirki leads project planning, cloud operations and finance. He works out what it costs to run each product as usage grows and keeps scope and budgets clear.',
  },
]

export const timeline = [
  [
    'Discovery & scope',
    'We map your customers, business goals and integrations, then agree on a written scope and quote.',
  ],
  [
    'Interface design',
    'You review the navigation, wireframes and key screens in Figma before development starts.',
  ],
  [
    'Development',
    'We build the interface, connect your data and set up sign-in or payments. A staging link lets you test the work as it takes shape.',
  ],
  [
    'Testing & tuning',
    'We check mobile layouts and keyboard access, test forms and transactions, and tune load times against Core Web Vitals.',
  ],
  [
    'Edge deployment',
    'We connect the domain, deploy to Firebase Hosting, check search indexing and hand over the source code and account access.',
  ],
]

export const careerTracks = ['Development', 'Design & Growth']
export const roles = [
  {
    title: 'Software Developer Intern',
    type: '3\u20136 months',
    place: 'Remote / Hybrid',
    mission:
      'Build and test features on live client projects alongside the founders. You will work on web interfaces, mobile flows and Firebase integrations.',
    skills: [
      'HTML, CSS and JavaScript fundamentals',
      'Familiarity with Python, Node.js or Flutter',
      'Git basics and at least 20 hours a week',
    ],
  },
  {
    title: 'Freelance Web/App Developer',
    type: 'Project-based',
    place: 'Remote',
    mission:
      'Own a defined part of a web or Flutter project, from connecting APIs through testing and handover.',
    skills: [
      'React, Vue, Angular or Flutter experience',
      'State management, API integration and Firebase',
      'A portfolio of live sites or published apps',
    ],
  },
  {
    title: 'UI/UX Designer',
    type: 'Internship / Freelance',
    place: 'Remote',
    mission:
      'Design flows and interactive prototypes for customer-facing web and mobile products, then work with developers on the final details.',
    skills: [
      'Figma, Adobe XD or Illustrator',
      'Typography, layout and responsive design',
      'A portfolio of prototypes or case studies',
    ],
  },
  {
    title: 'Content Creator',
    type: 'Internship / Freelance',
    place: 'Remote',
    mission:
      'Write product stories and short scripts, edit launch videos and run social campaigns for the studio.',
    skills: [
      'Clear copywriting and visual storytelling',
      'Video editing, graphics and SEO basics',
      'Examples of published posts, writing or reels',
    ],
  },
]

export interface Question {
  id: string
  question: string
  answer: string
}

// This is the source for the visible FAQ and the FAQPage data in index.html.
export const questions: Question[] = [
  {
    id: 'verify',
    question: 'How do I verify a UPI payment?',
    answer:
      'Pay the exact amount shown in checkout to 7507156183@axl. Send the order ID and a payment screenshot to the studio on WhatsApp. Your receipt stays marked pending until Siftspan verifies the transfer.',
  },
  {
    id: 'customise',
    question: 'Can I customise a plan?',
    answer:
      'Yes. Scope is agreed in writing before work starts. Small additions can be quoted against the selected plan; projects that need custom architecture use the Premium quote.',
  },
  {
    id: 'technologies',
    question: 'What technologies do you use?',
    answer:
      'React and hand-written HTML, CSS and JavaScript for web; Flutter with Firebase for mobile; Python with Gemini, OpenAI or Claude where an AI workflow needs them. Payments run through Razorpay or direct UPI.',
  },
  {
    id: 'location',
    question: 'Do you only work with businesses in Chhatrapati Sambhajinagar?',
    answer:
      'The studio is based in Chhatrapati Sambhajinagar and works with clients across India. Briefs, reviews and payments can be handled remotely, with calls scheduled in IST.',
  },
  {
    id: 'timeline',
    question: 'How long does a project take?',
    answer:
      'Our typical delivery window is 5 to 10 days for a defined scope. Larger builds and app store review can take longer; the agreed timeline is confirmed in the written quote.',
  },
  {
    id: 'custom-code',
    question: 'Why custom code instead of WordPress?',
    answer:
      'Custom sites avoid theme and plugin overhead, which gives us control over performance, security and design. Siftspan deploys static sites to Firebase Hosting and aims for sub-second loads and a 90+ Lighthouse score.',
  },
  {
    id: 'cancel',
    question: 'What happens if I cancel?',
    answer:
      '50% refund eligible if cancelled within 24 hours of deposit; processed within 5 to 7 business days to original source. Post-24h deposits allocate dedicated engineering capacity and are non-refundable.',
  },
]
