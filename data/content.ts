import type { SiteContent } from '@/types/content';

/**
 * ────────────────────────────────────────────────────────────────────────────
 *  EDIT THIS FILE TO MAKE THE SITE YOURS.
 *
 *  Every string, link, project and timeline entry below is rendered somewhere.
 *  Nothing here is imported by a client component that would leak a secret —
 *  it is all public by design.
 *
 *  After changing projects, run `npm run posters` to regenerate the artwork in
 *  /public/work (the script reads this file).
 * ────────────────────────────────────────────────────────────────────────────
 */
export const content: SiteContent = {
  name: 'Bishwojit Chhetri',
  monogram: 'BC',
  role: 'CS Student · Data Science & Quant Finance',
  location: 'Nepal',
  cityCode: 'KTM',
  countryCode: 'NP',
  timeZone: 'Asia/Kathmandu',
  email: 'bishowmc@gmail.com',
  availability: 'Available for opportunities',
  resumeUrl: '/resume',

  nav: [
    { label: 'Work', href: '#work', index: '01' },
    { label: 'Stack', href: '#stack', index: '02' },
    { label: 'About', href: '#about', index: '03' },
    { label: 'Contact', href: '#contact', index: '04' },
  ],

  socials: [
    { label: 'GitHub', href: 'https://github.com/bishwocchhetri', handle: '@bishwocchhetri' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/bishwojit-mahatara-kshetri-55a265298/',
      handle: '/in/bishwojit',
    },
    { label: 'LeetCode', href: 'https://leetcode.com/u/x79j6YTKts/', handle: '@x79j6YTKts' },
  ],

  seo: {
    title: 'Bishwojit Chhetri — CS Student · Data Science & Quant Finance',
    description:
      'Bishwojit Chhetri — final-year BTech CS student from Nepal building at the intersection of code and capital. Data science, machine learning, Python backends and NEPSE market analysis.',
    keywords: [
      'Bishwojit Chhetri',
      'data science',
      'machine learning',
      'quantitative finance',
      'NEPSE',
      'Python',
      'Django',
      'FastAPI',
      'PostgreSQL',
      'Nepal',
      'portfolio',
    ],
  },

  hero: {
    eyebrow: 'Available for opportunities — Nepal',
    lines: ['Code, data', '& capital', 'in motion'],
    intro:
      "I'm a final-year BTech CS student from Nepal, passionate about data science, ML and quantitative finance. From self-taught Python to full-stack development and NEPSE market analysis, I combine technical depth with financial curiosity.",
    primaryCta: { label: 'View the work', href: '#work' },
    secondaryCta: { label: "Let's talk", href: '#contact' },
    coords: '28.39°N / 84.12°E',
  },

  sectionCopy: {
    work: {
      label: 'Selected work',
      title: 'Five live builds, from code to consistency.',
      note: 'A NEPSE signal tool, a football jersey storefront, a municipal services platform, a personal progress OS and a RAG document assistant — all live, each one started with a question worth answering. Scroll sideways.',
    },
    stack: {
      label: 'Stack',
      title: 'Fundamentals first, frameworks second.',
      note: 'I would rather understand a small set of primitives deeply than collect logos. These are the languages, frameworks and ideas I reach for when turning a question into a working system.',
    },
  },

  marquee: [
    'Python',
    'Django',
    'FastAPI',
    'PostgreSQL',
    'React',
    'Django REST',
    'PWA',
    'Java',
    'OpenCV',
    'NumPy',
    'Machine Learning',
    'RAG',
    'LLMs',
    'Data Science',
    'NEPSE',
    'Technical Analysis',
    'LeetCode',
  ],

  skills: [
    {
      title: 'Languages',
      note: 'The syntax I reach for when a problem needs solving.',
      items: ['Python', 'SQL', 'Java', 'JavaScript', 'Markdown'],
    },
    {
      title: 'Backend',
      note: 'APIs and data models that behave predictably.',
      items: ['Django', 'Django REST', 'FastAPI', 'JWT Auth', 'PostgreSQL', 'Redis', 'Swagger', 'REST APIs'],
    },
    {
      title: 'Data & ML',
      note: 'From raw data to models that answer something.',
      items: ['NumPy', 'OpenCV', 'Data Science', 'ML', 'RAG', 'LLMs', 'Streamlit', 'HSV Masking', 'Contours'],
    },
    {
      title: 'Markets',
      note: 'Reading price and risk with a data-first lens.',
      items: ['NEPSE', 'Technicals', 'Entry & Exit', 'Hydropower'],
    },
    {
      title: 'Foundations',
      note: 'The computer-science core everything else sits on.',
      items: ['DSA', 'DBMS', 'Networks', 'OS', 'LeetCode', 'Problem Solving'],
    },
  ],

  experience: [
    {
      period: '2026',
      role: 'Progress Tracker',
      org: 'Personal progress OS',
      location: 'FastAPI · React 19 · PostgreSQL',
      summary:
        'Designed and deployed a personal operating system for goals, study sessions, learning tracks, projects, achievements and finances.',
      highlights: [
        'Live Pomodoro focus timer that logs focused minutes straight into study records and analytics.',
        'One Docker image on Render: FastAPI serves the built React 19 single-page app from the same origin.',
      ],
    },
    {
      period: '2026',
      role: 'Sewa Tracker',
      org: 'Municipal services platform',
      location: 'FastAPI · PostgreSQL',
      summary:
        'Building a multi-municipality service-delivery and application-tracking platform for Nepali municipalities, with citizen, staff and admin workspaces.',
      highlights: [
        'Citizen, staff and admin workflows on a secured FastAPI backend.',
        'Nepali-first PWA with payments, document verification and certificate generation.',
      ],
    },
    {
      period: '2026',
      role: 'Jerzy Wears',
      org: 'Football jersey store',
      location: 'React · Django REST',
      summary:
        'A full-stack football jersey store with a product catalogue, cart, checkout and WhatsApp ordering.',
      highlights: [
        'React 19 + Vite front end backed by a Django REST API.',
        'PostgreSQL catalogue with JWT-authenticated accounts and order flows.',
      ],
    },
    {
      period: '2026',
      role: 'LeetCode Problem Solving',
      org: 'DSA practice',
      location: 'LeetCode',
      summary: 'Solving data-structure and algorithm problems to keep the fundamentals sharp.',
      highlights: [
        'Arrays, strings, dynamic programming, backtracking and sliding window.',
        'Public LeetCode profile linked in the socials.',
      ],
    },
    {
      period: '2025 — Now',
      role: 'NEPSE Technical Analyst',
      org: 'Hydropower equities',
      location: 'Nepal',
      summary:
        'Systematic entry and exit planning for hydropower stocks using technical indicators and a data-driven reading of price.',
      highlights: [
        'Applies technical analysis to an actively managed hydropower portfolio.',
        'Turns chart signals into repeatable entry and exit rules — the idea behind the NEPSE Signal Checker.',
      ],
    },
  ],

  education: [
    {
      period: '2023 — 2027',
      title: 'B.Tech · Computer Science & Engineering',
      org: 'Maharishi Markandeshwar University',
      detail: 'DSA, DBMS, operating systems, networks, web development, ML and full-stack engineering.',
    },
    {
      period: '2021 — 2023',
      title: 'Higher Secondary — Science',
      org: 'Shree Nepal Adarsha SS',
      detail: 'Physics, Chemistry, Mathematics and Computer Science — where analytical thinking took hold.',
    },
    {
      period: '2020',
      title: 'SEE — Secondary Education',
      org: 'Shree Nepal Adarsha SS',
      detail: 'A foundation in mathematics and science that sparked an interest in technology.',
    },
  ],

  projects: [
    {
      slug: 'nepse-portfolio',
      index: '01',
      title: 'NEPSE Portfolio Lab',
      tagline: 'Portfolio optimisation for the Nepal stock market',
      summary:
        'A Streamlit app that cleans six years of NEPSE prices, builds minimum-volatility and maximum-Sharpe portfolios with shrinkage covariance, and walk-forward backtests them with real trading costs.',
      year: '2026',
      role: 'Creator & developer',
      duration: 'Self-directed',
      status: 'Live',
      stack: ['Python', 'Streamlit', 'Pandas', 'SciPy', 'NEPSE Data', 'Render'],
      liveUrl: 'https://nepse-portfolio-lab.onrender.com',
      repoUrl: 'https://github.com/bishwocchhetri/nepse-portfolio',
      poster: '/work/nepse-portfolio.png',
      accent: '#5AD1FF',
      metrics: [
        { value: '327', label: 'NEPSE scrips' },
        { value: '319k', label: 'daily price rows' },
        { value: '28', label: 'tests passing' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'NEPSE prices arrive unadjusted for bonus shares and right issues, trade on ragged calendars and include illiquid scrips. Optimising a portfolio on raw data quietly rewards stale prices and hides the real risk.',
        },
        {
          heading: 'The approach',
          body: 'The pipeline flags every one-day fall over 15% and matches it against dividend and right-share book-closure records, back-adjusting only confirmed events. Optimisation uses Ledoit-Wolf shrinkage covariance, long-only weights with a per-stock cap, and whole-share purchase plans with Nepali brokerage, SEBON and DP charges.',
        },
        {
          heading: 'The outcome',
          body: 'A live lab with single-stock analysis, min-volatility / max-Sharpe / equal-weight comparison, an efficient frontier and walk-forward quarterly backtests that keep delisted scrips in the history. Prices refresh daily through a scheduled pipeline, and the full test suite runs on every push.',
        },
      ],
    },
    {
      slug: 'jerzy-wears',
      index: '02',
      title: 'Jerzy Wears',
      tagline: 'Football jersey store with cart, checkout and WhatsApp orders',
      summary:
        'A full-stack football jersey store for Nepal: a React storefront over a Django REST API, with a PostgreSQL catalogue, authenticated accounts, cart and checkout.',
      year: '2026',
      role: 'Full-stack developer',
      duration: 'Self-directed',
      status: 'Live',
      stack: ['React 19', 'Vite', 'Tailwind CSS', 'Django REST', 'PostgreSQL', 'JWT'],
      liveUrl: 'https://jerseyweb-rose.vercel.app',
      poster: '/work/jerzy-wears.png',
      accent: '#FF6FAE',
      metrics: [
        { value: 'Live', label: 'deployed storefront' },
        { value: 'React + DRF', label: 'front end & API' },
        { value: 'PostgreSQL', label: 'catalogue & orders' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'Buying a football jersey in Nepal usually means scrolling social pages and ordering over WhatsApp. There is no clear catalogue, no cart, and no way to know what is actually in stock or what an order will cost.',
        },
        {
          heading: 'The approach',
          body: 'I split the app into a React 19 + Vite + Tailwind v4 storefront and a Django REST Framework API. PostgreSQL models the teams, products, variants and images; JWT handles accounts; and the front end covers browsing, filters, product pages, cart and checkout, while keeping a WhatsApp path for buyers who prefer it.',
        },
        {
          heading: 'The outcome',
          body: 'A live storefront with a real catalogue and working cart and checkout flows, backed by an API that can grow into full order and inventory management without rewriting the shop.',
        },
      ],
    },
    {
      slug: 'sewa-tracker',
      index: '03',
      title: 'Sewa Tracker',
      tagline: 'Municipal services, applications and certificates in one portal',
      summary:
        'A multi-municipality service-delivery platform for Nepali municipalities: citizens apply, upload documents, pay and track requests, while staff and admins run the whole workflow.',
      year: '2026',
      role: 'Full-stack developer',
      duration: 'Multi-phase build',
      status: 'Live',
      stack: ['FastAPI', 'PostgreSQL', 'Redis', 'Vanilla JS', 'PWA', 'Docker'],
      liveUrl: 'https://frontend-eight-liart-73.vercel.app',
      poster: '/work/sewa-tracker.png',
      accent: '#56E0B9',
      metrics: [
        { value: '3', label: 'citizen, staff & admin' },
        { value: 'Nepali-first', label: 'UI with EN & Awadhi' },
        { value: 'End-to-end', label: 'apply → certificate' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'Municipal services in Nepal still mean paper forms and repeated trips: citizens do not know which documents a service needs or where an application stands, and staff juggle requests without a shared queue or audit trail.',
        },
        {
          heading: 'The approach',
          body: 'I built a multi-tenant platform around a FastAPI + PostgreSQL + Redis core. The public portal lists services and tracks applications by code; the citizen workspace runs a guided application wizard with document upload, eSewa/Khalti payment and certificate download; staff and admins get ward-scoped queues, form builders, reports and an append-only audit log. The PWA is Nepali-first, with English and Awadhi options and real Bikram Sambat dates.',
        },
        {
          heading: 'The outcome',
          body: 'A complete service-delivery loop — apply, pay, track, review, issue certificate — deployed for a municipality and designed to onboard more tenants without code changes.',
        },
      ],
    },
    {
      slug: 'progress-tracker',
      index: '04',
      title: 'Progress OS (Academic Edition)',
      tagline: 'A scholarly workspace for study, goals and measurable consistency',
      summary:
        'A full-stack personal progress system that tracks study sessions, goals, learning tracks, projects, achievements and NPR/USD finances — with custom categories and goal types in every section, presented through a calm, evidence-led Scholarly Paper interface built for academic evaluation.',
      year: '2026',
      role: 'Full-stack developer & UI designer',
      duration: 'Self-directed · Master’s submission',
      status: 'Live',
      stack: ['FastAPI', 'PostgreSQL', 'React 19', 'TypeScript', 'Tailwind CSS', 'Docker', 'Render'],
      liveUrl: 'https://progress-tracker-lnos.onrender.com',
      repoUrl: 'https://github.com/bishwocchhetri/progress_tracker',
      poster: '/work/progress-tracker.png',
      accent: '#1E3D5A',
      metrics: [
        { value: 'Live', label: 'Docker on Render' },
        { value: 'NPR · USD', label: 'supported currencies' },
        { value: '25 models', label: 'PostgreSQL schema' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'Goals and study plans usually live in scattered notes and apps that track nothing. It is hard to tell whether weekly targets, learning tracks and daily study hours are actually moving — or whether the plan is just wishful thinking. Fixed presets make it worse: a student in Nepal and a student in the US do not share the same categories, currencies or study habits. For an academic submission, the interface also has to communicate method and evidence rather than distract with decoration.',
        },
        {
          heading: 'The approach',
          body: 'I built a single FastAPI + PostgreSQL backend that rolls goals up from yearly to monthly, weekly and daily, alongside learning tracks, assessments, projects, achievements and finance in NPR or USD. Every category and type list — finance categories, budgets, goal types, achievements, assessment types, habits, milestones and resources — offers a manual entry option, so nothing is locked to a preset. The React 19 front end adds a live Pomodoro focus timer (25 / 50 / 5 minute modes) that logs into study sessions, a 14-day study pulse, and a Scholarly Paper design system: warm archival paper, Instrument Serif and IBM Plex typography, a numbered navigation index, hairline rules and a muted chart palette. The entire stack ships as one Docker image on Render.',
        },
        {
          heading: 'The outcome',
          body: 'A deployed academic progress workspace where every number is derived from saved records — study minutes, streaks, target completion, savings and more — and where currency and categories adapt to the student rather than the other way round. Consistency is measured instead of guessed, and the work can be presented cleanly in a Master’s portfolio or thesis defense.',
        },
      ],
    },
    {
      slug: 'rag-document-qa',
      index: '05',
      title: 'RAG Document Q&A',
      tagline: 'Grounded answers with citations from your own documents',
      summary:
        'A retrieval-augmented generation system: upload PDF, TXT and DOCX files, ask questions, and get answers built only from those documents — hybrid search, cross-encoder reranking and page-level citations. Built as my 7th semester final project.',
      year: '2026',
      role: 'ML & backend developer',
      duration: '7th semester final project',
      status: 'Live',
      stack: ['Python', 'FastAPI', 'Streamlit', 'ChromaDB', 'Sentence-Transformers', 'Groq', 'Docker', 'Render'],
      liveUrl: 'https://rag-frontend-td68.onrender.com',
      repoUrl: 'https://github.com/bishwocchhetri/rag-app',
      poster: '/work/rag-document-qa.png',
      accent: '#FFB454',
      metrics: [
        { value: '7th sem', label: 'final project' },
        { value: 'Hybrid', label: 'vector + BM25 search' },
        { value: 'Cited', label: 'answers with sources' },
      ],
      sections: [
        {
          heading: 'The brief',
          body: 'My 7th semester final project for the B.Tech CSE programme at Maharishi Markandeshwar University: build and present a complete applied-AI system, not just a model in a notebook. I chose a retrieval-augmented document assistant because it forces every stage of the pipeline — ingestion, embeddings, retrieval, ranking and generation — to work together, and gives the result something most demos lack: an evaluation and a live deployment.',
        },
        {
          heading: 'The problem',
          body: 'Course notes, reports and reference books are long, dense and spread across PDFs, text files and DOCX documents. Keyword search finds words, not answers, and a plain chatbot happily makes things up when the document does not say.',
        },
        {
          heading: 'The approach',
          body: 'Uploads are cleaned, chunked and embedded into a persistent ChromaDB store. A question runs through hybrid retrieval — dense vector search plus BM25, fused with reciprocal rank fusion — then a cross-encoder reranks the candidates for precision. Only the best passages reach a Groq-hosted LLM instructed to answer from context alone and cite document and page. The Streamlit UI adds uploads, per-document search scope, conversation memory and a sources panel.',
        },
        {
          heading: 'The outcome',
          body: 'A deployed document assistant where every answer is traceable to a page of the source file, with a RAGAS evaluation harness (faithfulness, answer relevancy, context precision) keeping retrieval and generation honest as the pipeline changes. It is the project that carried me from “it runs” to “it can be measured.”',
        },
      ],
    },
  ],

  about: {
    heading: 'I build where code meets capital.',
    photo: {
      src: '/me/portrait.jpg',
      alt: 'Bishwojit Chhetri standing on a university balcony',
      caption: 'Bishwojit Chhetri · KTM, Nepal',
    },
    paragraphs: [
      "I'm a final-year BTech Computer Science student from Nepal, passionate about data science, machine learning and quantitative finance. From self-taught Python to full-stack development and NEPSE market analysis, I combine technical depth with financial curiosity.",
      "I actively invest in hydropower stocks, applying technical analysis and data-driven thinking to entry and exit decisions. Markets are where theory meets evidence — a signal either survives contact with price or it doesn't.",
      'My long-term goal is to build sustainable systems at the intersection of AI and finance: tools that turn noisy market and model data into decisions a person can act on with confidence.',
    ],
    principles: [
      {
        title: 'Evidence over opinion',
        body: 'A claim about a market or a model is only as strong as the data behind it.',
      },
      {
        title: 'Fundamentals compound',
        body: 'DSA, databases and systems are not interview hoops — they are why the next stack takes weeks, not months.',
      },
      {
        title: 'Ship to learn',
        body: 'A live NEPSE tool or a deployed storefront teaches more than any tutorial.',
      },
    ],
    experienceHeading: 'Recognition & milestones',
    educationHeading: 'Education',
  },

  contact: {
    eyebrow: 'Get in touch',
    heading: 'Have an idea worth building?',
    blurb:
      'Open to internships, data and backend projects, or a good conversation about markets and ML. Tell me what you are working on and I will get back to you.',
    responseTime: 'Usually within a couple of days',
    subjects: ['Internship', 'Data / ML project', 'Backend work', 'Just saying hi'],
  },

  footer: {
    note: 'Designed and built in Nepal. No template, no page builder.',
    builtWith: 'Next.js · React Three Fiber · GSAP · Tailwind',
  },
};

export type Content = typeof content;
