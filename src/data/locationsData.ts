import type { Icon3DName } from '../components/common/Icon3D';

export interface ProjectSlideItem {
  id: string;
  division: 'BACKEND' | 'PAYMENTS' | 'AUTOMATION' | 'SCRAPING' | 'AI & VIDEO' | 'AI SCORING';
  divisionColor: string;
  icon: Icon3DName;
  subtitle: string;
  company: string;
  title: string;
  shortDescription: string;
  architectureNote: string;
  highlights: string[];
  techStack: string[];
  techSummary: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const LOCATIONS_DATA = {
  heading: 'Six production systems engineered and shipped.',
  subhead: 'Featured Projects',
  viewAllLabel: 'GITHUB PROFILE',
  viewAllHref: 'https://github.com/Dinesh-Kumar-Tunguturi',
  items: [
    {
      id: 'applywizz-crm',
      division: 'BACKEND',
      divisionColor: '#00a1ff',
      icon: 'users',
      subtitle: 'PYTHON · DJANGO · B2B CRM',
      company: 'APPLYWIZZ',
      title: 'ApplyWizz CRM',
      shortDescription:
        'B2B CRM for lead intake, sales pipeline, finance tracking, and MFA-secured client lifecycle.',
      architectureNote:
        'Full B2B revenue lifecycle spanning lead intake, MFA-secured role screens, finance reconciliation, and cron-driven AM booking automation.',
      highlights: [
        'Built a B2B CRM covering lead intake, sales pipeline, sale closing, account-manager call scheduling, finance (paid, refund, renewal) tracking and client lifecycle, with role-gated screens and MFA login.',
        'Added one-time onboarding links, phone-log sync, meeting invites and scheduled jobs for auto-booking and reminders.',
      ],
      techStack: ['Python', 'Django'],
      techSummary: 'Tech Stack: Python, Django',
      image: '/images/loc-sparks.jpg',
      imageAlt: 'ApplyWizz CRM platform preview',
      href: '#project-applywizz-crm',
    },
    {
      id: 'invoiceflow',
      division: 'PAYMENTS',
      divisionColor: '#ff6824',
      icon: 'currency',
      subtitle: 'PYTHON · DJANGO · MULTI-CURRENCY BILLING',
      company: 'APPLYWIZZ',
      title: 'InvoiceFlow',
      shortDescription:
        'Billing platform with public pay pages, idempotent webhooks, PDF invoices and seven payment rails.',
      architectureNote:
        'Idempotent webhook orchestration across 7 domestic & international payment rails with automated PDF invoicing, coupon caps, and hierarchy RBAC.',
      highlights: [
        'Built a billing platform with public pay pages, webhook-driven idempotent fulfillment, PDF invoices emailed on payment, and multi-currency collection via Razorpay, PayPal, Cashfree, Zelle, NAS, UPI and bank transfer.',
        'Implemented incentive attribution from paid revenue, coupon caps, and RBAC with hierarchy-based data visibility.',
      ],
      techStack: ['Python', 'Django', 'Razorpay', 'PayPal', 'Cashfree'],
      techSummary: 'Tech Stack: Python, Django',
      image: '/images/loc-austin.jpg',
      imageAlt: 'InvoiceFlow billing platform preview',
      href: '#project-invoiceflow',
    },
    {
      id: 'snackify',
      division: 'AUTOMATION',
      divisionColor: '#00ecc5',
      icon: 'pantry',
      subtitle: 'PYTHON · DJANGO · OFFICE OPERATIONS',
      company: 'APPLYWIZZ',
      title: 'Snackify (Office Pantry)',
      shortDescription:
        'Office pantry system with shift meal tokens, thermal print bridge, wallet and AI bill intake.',
      architectureNote:
        'Real-time pantry operations linking shift meal token queues, thermal-printer KOT dispatch, snack-coin wallet ledgers, and AI bill intake.',
      highlights: [
        'Built an office pantry system for snack orders, shift-based meal booking with token numbers, and stock updates that automatically feed finance reports.',
        'Added a thermal-printer print bridge, snack-coin wallet, AI-assisted bill intake, scheduled reminders, and role- and policy-based access with OTP and authenticator login.',
      ],
      techStack: ['Python', 'Django'],
      techSummary: 'Tech Stack: Python, Django',
      image: '/images/loc-houston.jpg',
      imageAlt: 'Snackify Office Pantry system preview',
      href: '#project-snackify',
    },
    {
      id: 'sme-jobs-desk',
      division: 'SCRAPING',
      divisionColor: '#7c3aed',
      icon: 'briefcase',
      subtitle: 'PYTHON · DJANGO · CATALOG AUTOMATION',
      company: 'APPLYWIZZ',
      title: 'SME Jobs Desk',
      shortDescription:
        'Ops desk that scrapes job postings into upload-ready CSVs with stable IDs and filters.',
      architectureNote:
        'Scheduled job catalog pipeline scraping multi-source postings with deterministic ID deduplication, multi-axis filters, and partner feed CSV exports.',
      highlights: [
        'Built an ops desk that scrapes open job postings and maps them to an upload-ready CSV with stable IDs and filters (date, country, work mode, keyword).',
        'Automated a nightly full-catalog refresh and a partner feed export with duplicate prevention.',
      ],
      techStack: ['Python', 'Django'],
      techSummary: 'Tech Stack: Python, Django',
      image: '/images/loc-mesa.jpg',
      imageAlt: 'SME Jobs Desk scraper and ops dashboard preview',
      href: '#project-sme-jobs-desk',
    },
    {
      id: 'digital-resume',
      division: 'AI & VIDEO',
      divisionColor: '#e11d48',
      icon: 'video',
      subtitle: 'PYTHON · DJANGO · AI Q&A PLATFORM',
      company: 'APPLYWIZZ',
      title: 'Digital Resume',
      shortDescription:
        'Video-resume platform with AI scripts, recording, public Q&A and wallet cards.',
      architectureNote:
        'Interactive video-resume SaaS combining AI speaking scripts, browser recording, public Q&A over resume context, credit tiers, and mobile wallet cards.',
      highlights: [
        'Built a video-resume platform: resume upload, AI-generated speaking script, video recording, and a public share page with AI Q&A over the resume.',
        'Implemented tiered access, credits, an admin console, engagement analytics and phone wallet cards.',
      ],
      techStack: ['Python', 'Django'],
      techSummary: 'Tech Stack: Python, Django',
      image: '/images/loc-elpaso.jpg',
      imageAlt: 'Digital Resume AI video platform preview',
      href: '#project-digital-resume',
    },
    {
      id: 'job-ready-profile',
      division: 'AI SCORING',
      divisionColor: '#ca8a04',
      icon: 'chart',
      subtitle: 'PYTHON · DJANGO · AI PROFILE SCORING',
      company: 'APPLYWIZZ',
      title: 'Job Ready Profile',
      shortDescription:
        'AI profile scoring across resumes, LinkedIn activity and coding engagement.',
      architectureNote:
        'Multi-signal readiness engine evaluating resumes, LinkedIn momentum, and coding platform metrics with external learning course API recommendations.',
      highlights: [
        'Built an AI-driven profile scoring platform analyzing resumes, LinkedIn activity, and coding platform engagement.',
        'Integrated skill gap analysis and course recommendations with external learning platforms via APIs.',
      ],
      techStack: ['Python', 'Django'],
      techSummary: 'Tech Stack: Python, Django',
      image: '/images/loc-sandiego.jpg',
      imageAlt: 'Job Ready Profile AI scoring platform preview',
      href: '#project-job-ready-profile',
    },
  ] as ProjectSlideItem[],
};

export const EXPLORE_DATA = {
  cards: [
    {
      id: 'explore-experience',
      variant: 'half' as const,
      heading: "Work Experience · ApplyWizz (Aug '25 — Present)",
      buttonLabel: 'VIEW EXPERIENCE',
      href: '#experience',
      image: '/images/explore-locations.jpg',
      imageAlt: 'Full-Stack software architecture experience overview',
    },
    {
      id: 'explore-education',
      variant: 'half' as const,
      heading: 'Education · MCA & B.Sc (85.5%) Credentials.',
      buttonLabel: 'VIEW EDUCATION',
      href: '#education',
      image: '/images/explore-community.jpg',
      imageAlt: 'Academic background and cloud computing coursework',
    },
    {
      id: 'explore-contact',
      variant: 'full' as const,
      heading: "Let's build scalable, production-grade software together.",
      buttonLabel: 'CONTACT DINESH',
      href: '#contact',
      image: '/images/explore-careers.jpg',
      imageAlt: 'Connect with Dinesh Tunguturi',
    },
  ],
};
