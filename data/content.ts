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
  email: 'bishowmc@email.com',
  availability: 'Available for opportunities',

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
      title: 'Six builds, from code to capital.',
      note: 'Two live platforms, a NEPSE signal tool, a FastAPI backend, a Django portfolio and a real-time vision script — each one started with a question worth answering. Scroll sideways.',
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
      items: ['NumPy', 'OpenCV', 'Data Science', 'ML', 'HSV Masking', 'Contours'],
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
      role: 'LeetCode DSA Streak',
      org: 'Problem solving',
      location: 'LeetCode',
      summary:
        'Consistent practice across dynamic programming, backtracking and sliding window — building strong interview fundamentals.',
      highlights: [
        'Dynamic programming, backtracking and sliding-window patterns.',
        'Regular timed practice with a public LeetCode profile.',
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
    {
      period: '2025',
      role: 'Full-Stack Backend',
      org: 'FastAPI roadmap',
      location: '16-week sprint',
      summary:
        'Built a job-ready API with authentication, async PostgreSQL access and interactive Swagger documentation.',
      highlights: [
        'REST endpoints with JWT authentication and protected routes.',
        'Async database access and schema design in PostgreSQL.',
        'OpenAPI contract documented with Swagger.',
      ],
    },
    {
      period: '2025',
      role: 'Django Portfolio',
      org: 'Personal site',
      location: 'Shipped',
      summary:
        'A full personal site with About, Skills, Projects and Contact sections — designed, built and deployed from scratch.',
      highlights: [
        'Django models, views and templates backed by PostgreSQL.',
        'Responsive layout across phones, tablets and desktops.',
      ],
    },
    {
      period: '2024',
      role: 'OpenCV Detection',
      org: 'Computer vision',
      location: 'Python',
      summary:
        'Real-time yellow-object detection with HSV masking, contour detection and live camera integration.',
      highlights: [
        'HSV color-space masking for stable detection under changing light.',
        'Contour filtering and live bounding boxes over the webcam feed.',
      ],
    },
    {
      period: '2024',
      role: 'PostgreSQL Environment',
      org: 'Database foundations',
      location: 'Local & HackerRank',
      summary: 'Local database setup, schema design and hands-on SQL practice on HackerRank.',
      highlights: [
        'Schema design and normalization for real projects.',
        'SQL query practice on HackerRank.',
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
      slug: 'nepse-signal',
      index: '01',
      title: 'NEPSE Signal Checker',
      tagline: 'Technical signals for the Nepal stock market',
      summary:
        'An AI-powered stock-signal platform for NEPSE with technical indicators, a FastAPI backend and live market analysis — built to make entry and exit planning systematic.',
      year: '2025',
      role: 'Creator & developer',
      duration: 'Self-directed',
      status: 'Live',
      stack: ['Python', 'FastAPI', 'Technical Indicators', 'Market Data', 'Vercel'],
      liveUrl: 'https://nepse-signal-analyser.vercel.app/',
      poster: '/work/nepse-signal.png',
      accent: '#C8FF3D',
      metrics: [
        { value: 'Live', label: 'deployed on Vercel' },
        { value: 'FastAPI', label: 'backend' },
        { value: 'NEPSE', label: 'market focus' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'Retail investing in Nepal often runs on tips and hearsay. Technical indicators — trend, momentum, support and resistance — exist for a reason, but reading them consistently across dozens of counters by hand is slow and emotional.',
        },
        {
          heading: 'The approach',
          body: 'NEPSE Signal Checker runs technical-indicator logic over market data in a FastAPI backend and turns it into clear signal output on a simple web front end. Deploying it publicly means the rules can be checked against live market conditions instead of sitting in a notebook.',
        },
        {
          heading: 'The outcome',
          body: 'A live, publicly accessible tool for screening NEPSE stocks and pressure-testing entry and exit ideas. It is the project that ties my two interests together: backend engineering and quantitative market analysis.',
        },
      ],
    },
    {
      slug: 'fastapi-backend',
      index: '02',
      title: 'FastAPI REST Backend',
      tagline: 'A production-style API built over a 16-week roadmap',
      summary:
        'A job-ready backend covering REST design, JWT authentication, async PostgreSQL access and Swagger documentation — built step by step across a 16-week roadmap.',
      year: '2025',
      role: 'Backend developer',
      duration: '16-week roadmap',
      status: 'Shipped',
      stack: ['Python', 'FastAPI', 'JWT', 'PostgreSQL', 'Swagger', 'Async'],
      poster: '/work/fastapi-backend.png',
      accent: '#7AD7FF',
      metrics: [
        { value: '16', label: 'week roadmap' },
        { value: 'JWT', label: 'auth on protected routes' },
        { value: 'OpenAPI', label: 'Swagger docs generated' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'Tutorial APIs usually stop at CRUD. Real backend work asks harder questions: how do requests prove who they are, how do queries stay non-blocking under load, and how does a front-end developer discover the contract without reading the source?',
        },
        {
          heading: 'The approach',
          body: 'I followed a 16-week roadmap: REST resource design first, then JWT authentication and protected routes, then async endpoints with PostgreSQL, and finally interactive Swagger docs generated from the schema. Every week ended with a working slice rather than notes.',
        },
        {
          heading: 'The outcome',
          body: 'A complete, documented API with authentication, async database access and an OpenAPI contract — the backend pattern I now reuse whenever I start a data-heavy project.',
        },
      ],
    },
    {
      slug: 'django-portfolio',
      index: '03',
      title: 'Django Portfolio',
      tagline: 'A personal site built from scratch with Django & PostgreSQL',
      summary:
        'A responsive personal portfolio with About, Skills, Projects and Contact sections, backed by PostgreSQL — designed, modelled and deployed from scratch as a first full-stack project.',
      year: '2025',
      role: 'Designer & developer',
      duration: 'Self-directed',
      status: 'Shipped',
      stack: ['Python', 'Django', 'PostgreSQL', 'HTML', 'CSS'],
      poster: '/work/django-portfolio.png',
      accent: '#FF9E6B',
      metrics: [
        { value: 'Django', label: 'full-stack framework' },
        { value: 'PostgreSQL', label: 'relational database' },
        { value: '4', label: 'site sections shipped' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'A portfolio should prove that you can build, not just that you can talk about building. I wanted a personal site that was a real full-stack exercise — models, database and dynamic content — rather than a static page edited by hand.',
        },
        {
          heading: 'The approach',
          body: 'I modelled the content in Django, wired it to PostgreSQL and built the responsive front end with About, Skills, Projects and Contact sections. Every layer — schema, views, templates and deployment — was set up from scratch.',
        },
        {
          heading: 'The outcome',
          body: 'A responsive portfolio and, more importantly, a working mental model of how a database-backed web app fits together. It is the foundation the later FastAPI and NEPSE projects build on.',
        },
      ],
    },
    {
      slug: 'opencv-detection',
      index: '04',
      title: 'OpenCV Color Detection',
      tagline: 'Real-time yellow-object detection from a live camera feed',
      summary:
        'A Python and OpenCV script that detects yellow objects in real time using HSV masking and contour detection, drawing live boxes around whatever the camera sees.',
      year: '2024',
      role: 'Creator',
      duration: 'Self-directed',
      status: 'Shipped',
      stack: ['Python', 'OpenCV', 'NumPy', 'HSV Masking', 'Contours'],
      poster: '/work/opencv-detection.png',
      accent: '#FFD84D',
      metrics: [
        { value: 'Real-time', label: 'webcam detection' },
        { value: 'HSV', label: 'color space for masking' },
        { value: 'OpenCV', label: 'vision library' },
      ],
      sections: [
        {
          heading: 'The problem',
          body: 'Color tracking sounds simple until the lighting changes. Raw RGB values drift with brightness, so thresholds that work in the afternoon quietly fail at night.',
        },
        {
          heading: 'The approach',
          body: 'Frames are captured from the webcam, converted to HSV where hue is separated from brightness, and masked to isolate yellow. Contours are extracted from the mask and filtered by area, then drawn as live bounding boxes over the feed with OpenCV and NumPy.',
        },
        {
          heading: 'The outcome',
          body: 'A fast, dependency-light detector that runs on a laptop webcam. It was my first hands-on computer-vision project and a practical lesson in why choosing the right color representation matters more than tuning thresholds.',
        },
      ],
    },
    {
      slug: 'jerzy-wears',
      index: '05',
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
      index: '06',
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
  ],

  about: {
    heading: 'I build where code meets capital.',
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
        body: 'A deployed Django site or a live FastAPI backend teaches more than any tutorial.',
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
