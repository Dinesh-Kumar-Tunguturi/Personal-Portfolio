export const HERO_DATA = {
  breadcrumb: 'Full-Stack Developer',
  headingLine1: 'Dinesh',
  headingLine2: 'Tunguturi.',
  heroFigure: {
    src: '/images/hero-warehouse.jpg',
    alt: 'Production software systems and cloud infrastructure engineering',
  },
  stripItems: [
    {
      src: '/images/hero-strip-1.jpg',
      alt: 'Collaborative full-stack engineering',
      variant: 'outer' as const,
      aspect: '60.05%',
    },
    {
      src: '/images/hero-strip-2.jpg',
      alt: 'Scalable backend systems and server racks',
      variant: 'near' as const,
      aspect: '60.00%',
    },
    {
      src: '/images/hero-warehouse.jpg',
      alt: 'Full-Stack Python, Django, React and Cloud architecture',
      variant: 'slot' as const,
      aspect: '59.50%',
    },
    {
      src: '/images/hero-strip-3.jpg',
      alt: 'Production software delivery at scale',
      variant: 'near' as const,
      aspect: '60.00%',
    },
    {
      src: '/images/hero-strip-4.jpg',
      alt: 'Network diagnostics and platform testing',
      variant: 'outer' as const,
      aspect: '60.05%',
    },
  ],
};

export interface ExperienceHighlightRow {
  id: string;
  label: string;
  heading?: string;
  text: string;
}

export const WHO_WE_ARE_DATA = {
  subhead: 'SUMMARY',
  headingMain:
    'Full-Stack Developer building scalable Python, Django, React, and cloud platforms ',
  headingMuted: 'focused on secure, production-ready software.',
  insetImage: {
    src: '/images/who-we-are-solar.jpg',
    alt: 'Cloud computing and modular infrastructure',
  },
  rows: [
    {
      id: 'summary',
      label: 'PROFILE SUMMARY',
      text: 'Full Stack Developer with 1+ year of experience building scalable, production-grade web applications using Python, Django, React and cloud platforms. Experienced in payment gateway integration (Razorpay, PayPal, Cashfree), secure authentication and access control, automation workflows, and machine learning. Focused on delivering secure, production-ready solutions that improve user experience and efficiency.',
    },
    {
      id: 'core-focus',
      label: 'SPECIALIZATION',
      text: 'Payment gateway orchestration (Razorpay, PayPal, Cashfree, UPI, Zelle), OTP/Magic-Link & authenticator MFA, RBAC/PBAC access control, background jobs, automated workflows, and machine learning pipelines.',
    },
  ] as ExperienceHighlightRow[],
};
