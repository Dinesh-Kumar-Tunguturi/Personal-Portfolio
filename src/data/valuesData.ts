export interface ValueCardItem {
  id: 'entrepreneurial' | 'nimble' | 'results' | 'responsible';
  title: string;
  content: string;
}

export interface SkillGroupItem {
  id: string;
  label: string;
  skills: string[];
}

export const VALUES_SECTION_DATA = {
  subhead: 'CORE STRENGTHS',
  heading: 'Engineering behind every release.',
  items: [
    {
      id: 'entrepreneurial',
      title: 'Payment Integration',
      content:
        'Multi-currency checkout via Razorpay, PayPal, Cashfree, UPI, Zelle, NAS, and bank transfer with webhook-driven idempotent fulfillment.',
    },
    {
      id: 'nimble',
      title: 'Automation',
      content:
        'Background jobs, scheduled nightly syncs, automated PDF invoice emails, meeting invites, and CSV job catalog pipelines.',
    },
    {
      id: 'results',
      title: 'Problem Solving',
      content:
        'Designing RBAC/PBAC access control, OTP and authenticator MFA, hierarchy-based visibility, and audit-ready database schemas.',
    },
    {
      id: 'responsible',
      title: 'Debugging',
      content:
        'End-to-end production diagnostics across React interfaces, Django REST APIs, PostgreSQL queries, webhooks, and Vercel/Render deploys.',
    },
  ] as ValueCardItem[],
  safety: {
    subhead: 'TECHNICAL SKILLS MATRIX',
    description:
      'Production proficiency across frontend interfaces, Python & Django backends, relational databases, payments, machine learning, and cloud tooling.',
    skillGroups: [
      {
        id: 'frontend',
        label: 'FRONTEND TECHNOLOGIES',
        skills: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'React'],
      },
      {
        id: 'backend',
        label: 'BACKEND TECHNOLOGIES',
        skills: [
          'Python',
          'Django',
          'REST APIs',
          'Webhooks',
          'Background Jobs',
          'Authentication & Authorization (RBAC, PBAC)',
        ],
      },
      {
        id: 'databases',
        label: 'DATABASES',
        skills: ['MySQL', 'PostgreSQL', 'Supabase', 'SQLite'],
      },
      {
        id: 'payments',
        label: 'PAYMENTS & SECURITY',
        skills: ['Razorpay', 'PayPal', 'Cashfree', 'UPI', 'Zelle', 'OTP', 'MFA'],
      },
      {
        id: 'ml',
        label: 'MACHINE LEARNING',
        skills: ['Model Fine-tuning', 'Training from Scratch', 'Random Forest', 'Decision Tree'],
      },
      {
        id: 'tools',
        label: 'TOOLS & PLATFORMS',
        skills: ['Git', 'GitHub', 'Vercel', 'Render', 'Postman', 'Linux', 'Web Scraping'],
      },
      {
        id: 'strengths',
        label: 'CORE STRENGTHS',
        skills: ['Payment Integration', 'Automation', 'Problem Solving', 'Debugging'],
      },
    ] as SkillGroupItem[],
    image: {
      src: '/images/safety-worker.jpg',
      alt: 'Full-stack systems engineering and deployment architecture',
    },
  },
};
