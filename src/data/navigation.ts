export interface NavCardItem {
  title: string;
  ctaLabel: string;
  href: string;
  isExploreAll?: boolean;
  image?: string;
}

export interface ProductCategoryGroup {
  category: string;
  products: { title: string; href: string }[];
  services: { title: string; href: string }[];
}

export interface ProductsDivisionColumn {
  division: string;
  href: string;
  groups: ProductCategoryGroup[];
}

export interface NavItemConfig {
  id: 'about' | 'experience' | 'projects' | 'skills' | 'education';
  label: string;
  href: string;
  hasDropdown: boolean;
}

export const HEADER_NAV_ITEMS: NavItemConfig[] = [
  { id: 'about', label: 'About', href: '#about', hasDropdown: false },
  { id: 'experience', label: 'Experience', href: '#experience', hasDropdown: false },
  { id: 'skills', label: 'Skills', href: '#skills', hasDropdown: false },
  { id: 'projects', label: 'Projects', href: '#projects', hasDropdown: false },
  { id: 'education', label: 'Education', href: '#education', hasDropdown: false },
];

export const INDUSTRIES_DROPDOWN: NavCardItem[] = [
  {
    title: 'Explore Projects',
    ctaLabel: 'VIEW ALL 6 PROJECTS',
    href: '#projects',
    isExploreAll: true,
  },
  {
    title: 'ApplyWizz CRM',
    ctaLabel: 'VIEW APPLYWIZZ CRM',
    href: '#project-applywizz-crm',
    image: '/images/loc-sparks.jpg',
  },
  {
    title: 'InvoiceFlow',
    ctaLabel: 'VIEW INVOICEFLOW',
    href: '#project-invoiceflow',
    image: '/images/loc-austin.jpg',
  },
  {
    title: 'Snackify Pantry',
    ctaLabel: 'VIEW SNACKIFY',
    href: '#project-snackify',
    image: '/images/loc-houston.jpg',
  },
  {
    title: 'Digital Resume',
    ctaLabel: 'VIEW DIGITAL RESUME',
    href: '#project-digital-resume',
    image: '/images/loc-elpaso.jpg',
  },
];

export const SOLUTIONS_DROPDOWN: NavCardItem[] = [
  {
    title: 'ApplyWizz Role',
    ctaLabel: 'VIEW WORK EXPERIENCE',
    href: '#experience',
    isExploreAll: true,
  },
  {
    title: 'RBAC, OTP & MFA',
    ctaLabel: 'SECURITY ARCHITECTURE',
    href: '#experience',
    image: '/images/who-we-are-solar.jpg',
  },
  {
    title: 'Payment Gateways',
    ctaLabel: 'RAZORPAY · PAYPAL · CASHFREE',
    href: '#project-invoiceflow',
    image: '/images/hero-strip-4.jpg',
  },
  {
    title: 'Cloud & Background Jobs',
    ctaLabel: 'VERCEL · RENDER · POSTGRES',
    href: '#experience',
    image: '/images/hero-strip-1.jpg',
  },
];

export const PRODUCTS_DROPDOWN: ProductsDivisionColumn[] = [
  {
    division: 'Frontend & Backend',
    href: '#skills',
    groups: [
      {
        category: 'APPLICATION LAYER',
        products: [
          { title: 'React & JavaScript', href: '#skills' },
          { title: 'HTML5, CSS3 & Bootstrap', href: '#skills' },
          { title: 'Python & Django', href: '#skills' },
          { title: 'REST APIs & Webhooks', href: '#skills' },
        ],
        services: [
          { title: 'Background Jobs', href: '#skills' },
          { title: 'RBAC & PBAC Control', href: '#skills' },
          { title: 'OTP & Magic Links', href: '#skills' },
          { title: 'Authenticator MFA', href: '#skills' },
        ],
      },
    ],
  },
  {
    division: 'Data & Payments',
    href: '#skills',
    groups: [
      {
        category: 'STORAGE & CHECKOUT',
        products: [
          { title: 'PostgreSQL & MySQL', href: '#skills' },
          { title: 'Supabase & SQLite', href: '#skills' },
          { title: 'Razorpay & Cashfree', href: '#project-invoiceflow' },
          { title: 'PayPal, UPI & Zelle', href: '#project-invoiceflow' },
        ],
        services: [
          { title: 'Idempotent Webhooks', href: '#project-invoiceflow' },
          { title: 'PDF Auto-Invoicing', href: '#project-invoiceflow' },
          { title: 'Audit Logging', href: '#experience' },
          { title: 'Query Optimization', href: '#experience' },
        ],
      },
    ],
  },
  {
    division: 'ML, Cloud & Ops',
    href: '#skills',
    groups: [
      {
        category: 'DEPLOYMENT & INTELLIGENCE',
        products: [
          { title: 'Vercel & Render', href: '#skills' },
          { title: 'Git, GitHub & Postman', href: '#skills' },
          { title: 'Linux & Web Scraping', href: '#project-sme-jobs-desk' },
          { title: 'Model Fine-Tuning & RF', href: '#project-job-ready-profile' },
        ],
        services: [
          { title: 'Payment Integration', href: '#skills' },
          { title: 'Workflow Automation', href: '#skills' },
          { title: 'Problem Solving', href: '#skills' },
          { title: 'Production Debugging', href: '#skills' },
        ],
      },
    ],
  },
];

export const ABOUT_DROPDOWN = {
  eyebrow: 'Full-Stack Developer Portfolio',
  heading: 'Python, Django, React & Cloud Engineer delivering secure web systems.',
  ctaLabel: 'READ FULL SUMMARY',
  href: '#about',
  cards: [
    {
      title: 'Featured Projects',
      ctaLabel: 'EXPLORE 6 PROJECTS',
      href: '#projects',
      image: '/images/hero-strip-1.jpg',
    },
    {
      title: 'Skills Matrix',
      ctaLabel: 'VIEW 7 SKILL GROUPS',
      href: '#skills',
      image: '/images/hero-strip-2.jpg',
    },
    {
      title: 'Contact Dinesh',
      ctaLabel: 'EMAIL OR CALL',
      href: '#contact',
      image: '/images/hero-warehouse.jpg',
      fullSpan: true,
    },
  ],
};

export interface SearchIndexItem {
  t: string;
  e: string;
  u: string;
}

export const SEARCH_INDEX: SearchIndexItem[] = [
  { t: 'ApplyWizz CRM (B2B CRM & MFA)', e: 'Projects', u: '#project-applywizz-crm' },
  { t: 'InvoiceFlow (Razorpay, PayPal, Cashfree Billing)', e: 'Projects', u: '#project-invoiceflow' },
  { t: 'Snackify (Office Pantry & AI Bill Intake)', e: 'Projects', u: '#project-snackify' },
  { t: 'SME Jobs Desk (Web Scraping & CSV Sync)', e: 'Projects', u: '#project-sme-jobs-desk' },
  { t: 'Digital Resume (Video Resume & AI Q&A)', e: 'Projects', u: '#project-digital-resume' },
  { t: 'Job Ready Profile (AI Profile Scoring)', e: 'Projects', u: '#project-job-ready-profile' },
  { t: "Full-Stack Developer @ ApplyWizz (Aug '25 — Present)", e: 'Experience', u: '#experience' },
  { t: 'Master of Computer Applications (MCA)', e: 'Education', u: '#education' },
  { t: 'Bachelor of Science in Science (85.5%)', e: 'Education', u: '#education' },
  { t: 'Frontend: HTML5, CSS3, JavaScript, Bootstrap, React', e: 'Skills', u: '#skills' },
  { t: 'Backend: Python, Django, REST APIs, Webhooks, RBAC/PBAC', e: 'Skills', u: '#skills' },
  { t: 'Databases: MySQL, PostgreSQL, Supabase, SQLite', e: 'Skills', u: '#skills' },
  { t: 'Payments & Security: Razorpay, PayPal, Cashfree, UPI, Zelle, OTP, MFA', e: 'Skills', u: '#skills' },
  { t: 'Machine Learning: Fine-tuning, Random Forest, Decision Tree', e: 'Skills', u: '#skills' },
  { t: 'Tools & Cloud: Git, GitHub, Vercel, Render, Postman, Linux', e: 'Skills', u: '#skills' },
  { t: 'Contact: 9494557188 · dineshkumartunguturi@gmail.com', e: 'Contact', u: '#contact' },
];

export const POPULAR_PRODUCTS = [
  { title: 'ApplyWizz CRM', href: '#project-applywizz-crm', image: '/images/loc-sparks.jpg' },
  { title: 'InvoiceFlow Billing', href: '#project-invoiceflow', image: '/images/loc-austin.jpg' },
  { title: 'Snackify Office Pantry', href: '#project-snackify', image: '/images/loc-houston.jpg' },
  { title: 'Digital Resume AI', href: '#project-digital-resume', image: '/images/loc-elpaso.jpg' },
];

export const POPULAR_SERVICES = [
  { title: "Experience @ ApplyWizz", href: '#experience', image: '/images/who-we-are-solar.jpg' },
  { title: 'Skills Matrix (Python, Django, React)', href: '#skills', image: '/images/hero-strip-3.jpg' },
  { title: 'MCA & B.Sc Education', href: '#education', image: '/images/hero-strip-1.jpg' },
  { title: 'Contact Dinesh', href: '#contact', image: '/images/hero-warehouse.jpg' },
];

export const FOOTER_DATA = {
  emailLabel: 'EMAIL',
  emailAddress: 'dineshkumartunguturi@gmail.com',
  phoneLabel: 'PHONE',
  phoneNumber: '9494557188',
  linkedinUrl: 'https://www.linkedin.com/in/dinesh-kumar-tunguturi-b17a85226/',
  githubUrl: 'https://github.com/Dinesh-Kumar-Tunguturi',
  columns: [
    {
      title: 'Navigation',
      titleHref: '#top',
      links: [
        { label: 'About', href: '#about' },
        { label: 'Experience', href: '#experience' },
        { label: 'Skills', href: '#skills' },
        { label: 'Projects', href: '#projects' },
        { label: 'Education', href: '#education' },
      ],
    },
    {
      title: 'Projects',
      links: [
        { label: 'ApplyWizz CRM', href: '#project-applywizz-crm' },
        { label: 'InvoiceFlow', href: '#project-invoiceflow' },
        { label: 'Snackify (Office Pantry)', href: '#project-snackify' },
        { label: 'SME Jobs Desk', href: '#project-sme-jobs-desk' },
        { label: 'Digital Resume', href: '#project-digital-resume' },
        { label: 'Job Ready Profile', href: '#project-job-ready-profile' },
      ],
    },
    {
      title: 'Connect',
      links: [
        { label: 'Email Me', href: 'mailto:dineshkumartunguturi@gmail.com', external: false },
        { label: 'Call 9494557188', href: 'tel:9494557188', external: false },
        {
          label: 'LinkedIn Profile',
          href: 'https://www.linkedin.com/in/dinesh-kumar-tunguturi-b17a85226/',
          external: true,
        },
        {
          label: 'GitHub',
          href: 'https://github.com/Dinesh-Kumar-Tunguturi',
          external: true,
        },
      ],
    },
  ],
  copyright: '© 2026 Dinesh Tunguturi',
  legalLinks: [
    { label: 'About', href: '#about' },
    { label: 'Experience', href: '#experience' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ],
};
