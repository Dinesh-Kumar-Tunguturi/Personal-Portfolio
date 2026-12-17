import type { Icon3DName } from '../components/common/Icon3D';

export interface StoryCardItem {
  id: string;
  group: 'motive' | 'partner';
  brandTitle: string;
  brandSubtitle?: string;
  icon: Icon3DName;
  accent: string;
  description: string;
}

export interface ExperienceHighlightCard {
  id: string;
  index: string;
  title: string;
  label: string;
  accent: string;
  icon: Icon3DName;
  impactMetric: string;
  tags: string[];
  text: string;
}

export const EXPERIENCE_DATA = {
  eyebrow: "WORK EXPERIENCE · AUG '25 — PRESENT",
  role: 'Full-Stack Developer',
  company: 'ApplyWizz',
  duration: "Aug '25 — Present",
  summaryMetricCards: [
    { label: 'SHIPPED SYSTEMS', value: '06 Platforms', icon: 'stack' as Icon3DName, accent: '#00a1ff' },
    { label: 'PAYMENT RAILS', value: '07 Gateways', icon: 'currency' as Icon3DName, accent: '#ff6824' },
    { label: 'ACCESS MODEL', value: 'RBAC · MFA', icon: 'lock' as Icon3DName, accent: '#00ecc5' },
    { label: 'CLOUD INFRA', value: 'Vercel · Render', icon: 'cloud' as Icon3DName, accent: '#00a1ff' },
  ],
  highlights: [
    {
      id: 'exp-platforms',
      index: '01',
      title: 'End-to-End Platforms',
      label: 'FULL-STACK DELIVERY',
      accent: '#00a1ff',
      icon: 'stack',
      impactMetric: '6+ multi-tenant Django + React products shipped cleanly into production',
      tags: ['Django', 'React', 'PostgreSQL', 'Supabase', 'REST APIs'],
      text: 'Build and maintain production platforms end to end using Django, React, PostgreSQL, Supabase and REST APIs, spanning a B2B CRM, billing, office operations and candidate-facing products.',
    },
    {
      id: 'exp-security',
      index: '02',
      title: 'Auth & Access Control',
      label: 'SECURITY INFRASTRUCTURE',
      accent: '#ff6824',
      icon: 'shield',
      impactMetric: 'Zero-trust RBAC/PBAC scoping with full hierarchy isolation & audit trails',
      tags: ['OTP', 'Magic Link', 'MFA', 'RBAC / PBAC', 'Audit Logs'],
      text: 'Implemented secure authentication with OTP verification, magic link login and authenticator-based MFA, plus role- and policy-based access control (RBAC/PBAC) with hierarchy-based data visibility and audit logs.',
    },
    {
      id: 'exp-payments',
      index: '03',
      title: 'Payments & Webhooks',
      label: 'MULTI-CURRENCY BILLING',
      accent: '#00ecc5',
      icon: 'credit-card',
      impactMetric: 'Idempotent webhook fulfillment across domestic UPI & global card/ACH rails',
      tags: ['Razorpay', 'PayPal', 'Cashfree', 'UPI · Zelle', 'Idempotency'],
      text: 'Integrated payment systems (Razorpay, PayPal, Cashfree, Zelle, NAS, UPI, bank transfer) with webhook-driven, idempotent fulfillment for multi-currency subscriptions and transactions.',
    },
    {
      id: 'exp-cloud',
      index: '04',
      title: 'Scalable Backends & CI/CD',
      label: 'AUTOMATION & DEPLOYMENT',
      accent: '#00a1ff',
      icon: 'cloud',
      impactMetric: 'Automated cron pipelines, query optimization & zero-downtime cloud releases',
      tags: ['Background Jobs', 'Scheduled Tasks', 'SQL Optimization', 'Vercel', 'Render'],
      text: 'Developed modular, scalable backends with background jobs, scheduled tasks and optimized database access; configured deployments on Vercel and Render with environment management and CI/CD readiness.',
    },
  ] as ExperienceHighlightCard[],
};

export const OUR_STORY_DATA = {
  subhead: "EXPERIENCE IN MOTION · AUG '25 — PRESENT",
  headings: ['Full-Stack Developer.', 'ApplyWizz Production Systems.'],
  cards: [
    {
      id: 'stack-frontend',
      group: 'motive',
      brandTitle: 'PLATFORMS',
      brandSubtitle: 'DJANGO · REACT · SUPABASE',
      icon: 'stack',
      accent: '#00a1ff',
      description:
        'End-to-end engineering across B2B CRM, billing, office operations, and AI candidate products.',
    },
    {
      id: 'stack-backend',
      group: 'motive',
      brandTitle: 'SECURITY',
      brandSubtitle: 'OTP · MFA · RBAC / PBAC',
      icon: 'shield',
      accent: '#ff6824',
      description:
        'Magic links, authenticator MFA, policy-based access control, hierarchy visibility, and audit logs.',
    },
    {
      id: 'stack-data',
      group: 'motive',
      brandTitle: 'CLOUD & JOBS',
      brandSubtitle: 'VERCEL · RENDER · POSTGRES',
      icon: 'cloud',
      accent: '#00ecc5',
      description:
        'Modular scalable backends, scheduled background tasks, optimized SQL queries, and CI/CD pipelines.',
    },
    {
      id: 'stack-payments',
      group: 'partner',
      brandTitle: 'Payments',
      icon: 'currency',
      accent: '#ff6824',
      description:
        'Razorpay, PayPal, Cashfree, Zelle, NAS, UPI & bank transfer webhook fulfillment.',
    },
    {
      id: 'stack-cloud-ml',
      group: 'partner',
      brandTitle: 'Automation',
      icon: 'lightning',
      accent: '#00a1ff',
      description:
        'Scheduled reminders, CSV scrapers, AI bill intake & thermal print bridges.',
    },
  ] as StoryCardItem[],
  revealImage: {
    src: '/images/our-story-aerial.jpg',
    alt: 'Cloud infrastructure and production systems backdrop',
  },
  caption: {
    subhead: "ApplyWizz · Aug '25 — Present",
    lines1: ['Six production platforms engineered from', 'schema to cloud deployment as a'],
    line2: 'Full-Stack Developer.',
  },
};
