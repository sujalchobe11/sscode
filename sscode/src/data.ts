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

export const clients = [
  { name: 'Smiley Bakers', project: 'smiley' },
  { name: 'Navsacha Shani dev Mandir', project: 'navsacha' },
  { name: 'CSMSS VLSI Department', project: 'techvortex' },
]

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
    proofId: 'techvortex',
    proofName: 'Tech Vortex 2K26',
    serviceIndex: 0,
  },
  {
    code: '02',
    label: 'Mobile',
    title: 'Flutter Mobile Apps',
    metric: 'iOS + Android',
    stack: 'Single codebase · Firestore · UPI & stores',
    proofId: 'hotel',
    proofName: 'Hotel Pro',
    serviceIndex: 1,
  },
  {
    code: '03',
    label: 'Edge',
    title: 'Cloud Edge & Automation',
    metric: '\u20b90 base hosting',
    stack: 'Firebase CDN · 99.99% · Admin & WhatsApp',
    proofId: 'navsacha',
    proofName: 'Navsacha Temple',
    serviceIndex: 3,
  },
  {
    code: '04',
    label: 'AI',
    title: 'AI & LLM Systems',
    metric: '3rd Prize · IGNITE',
    stack: 'GPT · Gemini · Claude · Vision & agents',
    proofId: 'alpha',
    proofName: 'Alpha AI',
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
    id: 'techvortex',
    title: 'Tech Vortex 2K26',
    category: '3D event portal',
    brief: 'An interactive event guide and registration portal for the CSMSS Electronics & VLSI Department.',
    architecture:
      'Three.js renders the festival scene. The event catalogue and registration forms are separate HTML views, so a student can register without waiting for a 3D frame. Firebase Firestore keeps registrations in sync with the organising team.',
    tools: ['Three.js', 'JavaScript', 'HTML5 / CSS3', 'Firebase Firestore'],
    impact:
      'The studio recorded a 0.4 second load time for the festival portal. Registration and event discovery run on the same site.',
    source: 'https://sscodehub.in/about.html',
    url: 'https://vlsivortex.web.app/',
  },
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
  {
    id: 'dbatu',
    title: 'DBATU SGPA & CGPA Calculator',
    category: 'Student utility',
    brief: 'A 10-point CBCS grade converter for DBATU students at CSMSS, JNEC, DIEMS, MIT and MGM.',
    architecture:
      'The browser weights grades by their course credits and excludes zero-credit audit subjects. It converts the final grade using the DBATU percentage formula. The inputs never leave the device.',
    tools: ['HTML5', 'CSS3', 'JavaScript', 'Firebase Hosting', 'FAQPage schema'],
    impact:
      'Students can calculate both semester and cumulative results on one page, with zero server requests per conversion.',
    url: 'https://dbatu-sgpa-cgpa.sscodehub.in/',
    linkText: 'Open live calculator',
  },
  {
    id: 'alpha',
    service: 2,
    title: 'Alpha AI Assistant',
    category: 'Voice & document AI',
    brief:
      'A multimodal desktop assistant that can listen, read a document and perform tasks on the computer.',
    architecture:
      'Python handles voice input and local OS automation. The Gemini API interprets instructions and extracts details from documents and images. A low-latency cloud edge streams the response back to the desktop.',
    tools: ['Python', 'Gemini API', 'OS Automation', 'Cloud Edge'],
    impact:
      'The assistant brings voice, document and desktop workflows into a single interface. A user can ask a question about a file without switching between a reader and a chat window.',
    url: 'https://sscodehub.in/projects/alpha-ai',
    linkText: 'Read the published study',
    source: 'https://swapnilshindeportfolio.web.app/',
  },
  {
    id: 'hotel',
    title: 'Hotel Pro',
    category: 'Hospitality platform',
    brief: 'A room booking and operations platform for guests, front-desk staff and hotel managers.',
    architecture:
      'The guest view surfaces room options and takes booking details. Staff use an admin dashboard to manage availability and reservations against the same set of records.',
    tools: ['React', 'Firebase', 'Firestore', 'Razorpay'],
    impact:
      'Two interfaces share one booking record, so the front desk does not have to transcribe web reservations into a separate register.',
    url: 'https://luxuryhotelwebsite.netlify.app/',
  },
  {
    id: 'bytearena',
    title: 'Code Quest Arena',
    category: 'Live coding competition',
    brief: 'A real-time coding platform for running competitions, grading answers and publishing results.',
    architecture:
      'The contest interface routes code and logic submissions to an automated grading pipeline. AI evaluation feeds structured scores into a real-time leaderboard that contestants and organisers can follow together.',
    tools: ['React', 'Firebase', 'AI evaluation', 'Realtime Database'],
    impact:
      'The organisers ran multiple live rounds without a manual scoring step between evaluation and the leaderboard.',
    source: 'https://swapnilshindeportfolio.web.app/',
    url: 'https://bytearena-blue.vercel.app/',
  },
  {
    id: 'smiley',
    title: 'Smiley Bakers',
    category: 'Bakery storefront',
    brief:
      'A production storefront for a Chhatrapati Sambhajinagar bakery, with a dedicated showcase for industrial cakes.',
    architecture:
      'A mobile-first catalogue groups cakes by occasion and category. Product discovery connects directly to the bakery through WhatsApp, location links and existing delivery services.',
    tools: ['HTML5', 'CSS3', 'JavaScript', 'WhatsApp', 'Maps'],
    impact: 'A single ordering area connects customers to four channels: WhatsApp, Maps, Swiggy and Zomato.',
    url: 'https://www.smileybakers.in/',
  },
  {
    id: 'navsacha',
    title: 'Navsacha Shanidev Temple',
    category: 'Community portal',
    brief: 'A bilingual community website for Navsacha Shani dev Mandir in Rajewadi, Halgara, Latur.',
    architecture:
      'The studio moved the temple from WordPress to static pages delivered at the edge. Visitors can browse services, announcements, photographs and directions in Marathi and English.',
    tools: ['HTML5', 'CSS3', 'JavaScript', 'Structured data', 'Edge CDN'],
    impact:
      'Two languages on a single mobile site. The studio reports a base hosting cost of \u20b90 after migration.',
    source: 'https://sscodehub.in/about.html',
    url: 'https://navsachashanidevmandir.vercel.app/',
  },
]

export const archive: Project[] = [
  {
    id: 'eduportal',
    title: 'EduPortal',
    category: 'School platform',
    brief: 'A digital classroom and student tracking portal for schools.',
    architecture:
      'A shared sign-in leads students to classes and gives their school a place to track individual progress.',
    tools: ['Web application', 'Authentication', 'Live classes'],
    impact: 'Brings attendance and online learning into one web portal.',
  },
  {
    id: 'portfolio',
    title: 'My Portfolio',
    category: 'Developer portfolio',
    brief: "Swapnil Shinde's personal portfolio, a collection of engineering work and practical experience.",
    architecture:
      'Project records bring together the interface, development tools and links to implementations.',
    tools: ['Web design', 'Front-end development'],
    impact: 'A direct path from each selected work to the live build or source.',
    url: 'https://myportfoliobyss.netlify.app/',
  },
  {
    id: 'edustudy',
    title: 'EduStudy',
    category: 'Study portal',
    brief: 'A study space for engineering students to find notes, take quizzes and check their progress.',
    architecture:
      'Subject navigation groups reference material with practice activities and student progress.',
    tools: ['Web application', 'Learning management'],
    impact: 'Three study tasks in one place: revision, practice and review.',
    url: 'https://edustudyy.netlify.app/',
  },
  {
    id: 'vlsilab',
    title: 'VLSI Lab',
    category: 'Learning platform',
    brief: 'A learning environment for VLSI design and Verilog simulation.',
    architecture:
      'Lessons and practical exercises connect design concepts to examples that students can work through in a browser.',
    tools: ['Verilog', 'Web development', 'Simulation'],
    impact: 'Students can move directly from a lesson to a practical exercise.',
    url: 'https://sscodevlsilab.web.app/index.html',
  },
  {
    id: 'resume',
    service: 2,
    title: 'Resume AI',
    category: 'Document intelligence',
    brief: 'A resume analyser that helps candidates prepare their CV for applicant tracking systems.',
    architecture:
      'The upload flow takes a PDF or a document, extracts the text and returns AI-assisted feedback against a target role.',
    tools: ['Document parsing', 'AI evaluation', 'Web interface'],
    impact: 'Turns the uploaded CV into a review of job-specific keywords and areas for improvement.',
  },
]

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
    name: 'Swapnil Shinde',
    role: 'Founder, Lead Developer & CEO',
    bio: 'Swapnil leads interface design and engineering. He builds the web and Flutter clients, designs the data layer and measures performance on the devices customers use.',
    linkedin: 'https://linkedin.com/in/swapnilshinde44',
  },
  {
    name: 'Rushikesh Gavhane',
    role: 'Co-Founder & CFO',
    bio: 'Rushikesh leads project planning, cloud operations and finance. He works out what it costs to run each product as usage grows and keeps scope and budgets clear.',
    linkedin: 'https://linkedin.com/in/rushikeshg2875',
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
      'Pay the exact amount shown in checkout to 7507156183@axl. Send the order ID and a payment screenshot to the studio on WhatsApp. Your receipt stays marked pending until SS Code Hub verifies the transfer.',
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
      'Custom sites avoid theme and plugin overhead, which gives us control over performance, security and design. SS Code Hub deploys static sites to Firebase Hosting and aims for sub-second loads and a 90+ Lighthouse score.',
  },
  {
    id: 'cancel',
    question: 'What happens if I cancel?',
    answer:
      '50% refund eligible if cancelled within 24 hours of deposit; processed within 5 to 7 business days to original source. Post-24h deposits allocate dedicated engineering capacity and are non-refundable.',
  },
]
