import type { Icon3DName } from '../components/common/Icon3D';

export interface SkillGalleryCard {
  id: string;
  index: string;
  category: string;
  accent: string;
  icon: Icon3DName;
  summary: string;
  skills: string[];
}

export const COMMUNITY_DATA = {
  heading: 'Skills Across Every Layer.',
  content:
    'Seven dedicated engineering domains spanning frontend UIs, Django backends, relational databases, payment gateways, machine learning models, and cloud deployments.',
  ctaLabel: 'EXPLORE PROJECTS',
  ctaHref: '#projects',
  skillCards: [
    {
      id: 'frontend',
      index: '01',
      category: 'Frontend Technologies',
      accent: '#00a1ff',
      icon: 'code',
      summary: 'Interactive React SPAs, responsive CSS architecture & UI engineering.',
      skills: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'React'],
    },
    {
      id: 'backend',
      index: '02',
      category: 'Backend Technologies',
      accent: '#ff6824',
      icon: 'terminal',
      summary: 'Scalable Django REST services, async workers & RBAC/PBAC security.',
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
      index: '03',
      category: 'Databases',
      accent: '#00ecc5',
      icon: 'database',
      summary: 'Relational schema design, indexing & cloud-managed Postgres stores.',
      skills: ['MySQL', 'PostgreSQL', 'Supabase', 'SQLite'],
    },
    {
      id: 'payments-security',
      index: '04',
      category: 'Payments & Security',
      accent: '#ff6824',
      icon: 'lock',
      summary: 'Multi-currency payment orchestration, OTP verification & MFA.',
      skills: ['Razorpay', 'PayPal', 'Cashfree', 'UPI', 'Zelle', 'OTP', 'MFA'],
    },
    {
      id: 'machine-learning',
      index: '05',
      category: 'Machine Learning',
      accent: '#00a1ff',
      icon: 'brain',
      summary: 'Custom model fine-tuning, classical ensembles & AI scoring pipelines.',
      skills: ['Model Fine-tuning', 'Training from Scratch', 'Random Forest', 'Decision Tree'],
    },
    {
      id: 'tools-platforms',
      index: '06',
      category: 'Tools & Platforms',
      accent: '#00ecc5',
      icon: 'wrench',
      summary: 'Cloud deployments on Vercel/Render, Git workflows & automated scrapers.',
      skills: ['Git', 'GitHub', 'Vercel', 'Render', 'Postman', 'Linux', 'Web Scraping'],
    },
    {
      id: 'core-strengths',
      index: '07',
      category: 'Core Strengths',
      accent: '#ff6824',
      icon: 'lightning',
      summary: 'End-to-end payment integration, workflow automation & root-cause debugging.',
      skills: ['Payment Integration', 'Automation', 'Problem Solving', 'Debugging'],
    },
  ] as SkillGalleryCard[],
};
