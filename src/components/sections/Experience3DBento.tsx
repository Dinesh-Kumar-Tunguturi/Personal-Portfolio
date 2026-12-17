import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SectionTitle } from '../common/SectionTitle';
import { Icon3D, type Icon3DName } from '../common/Icon3D';

gsap.registerPlugin(ScrollTrigger);

const EXPERIENCE_BULLETS: {
  icon: Icon3DName;
  accent: string;
  label: string;
  text: string;
}[] = [
  {
    icon: 'stack',
    accent: '#00a1ff',
    label: 'Platforms',
    text: 'Build and maintain production platforms end to end using Django, React, PostgreSQL, Supabase and REST APIs, spanning a B2B CRM, billing, office operations and candidate-facing products.',
  },
  {
    icon: 'shield',
    accent: '#ff6824',
    label: 'Security',
    text: 'Implemented secure authentication with OTP verification, magic link login and authenticator-based MFA, plus role- and policy-based access control (RBAC/PBAC) with hierarchy-based data visibility and audit logs.',
  },
  {
    icon: 'credit-card',
    accent: '#00ecc5',
    label: 'Payments',
    text: 'Integrated payment systems (Razorpay, PayPal, Cashfree, Zelle, NAS, UPI, bank transfer) with webhook-driven, idempotent fulfillment for multi-currency subscriptions and transactions.',
  },
  {
    icon: 'cloud',
    accent: '#00a1ff',
    label: 'Cloud & CI/CD',
    text: 'Developed modular, scalable backends with background jobs, scheduled tasks and optimized database access; configured deployments on Vercel and Render with environment management and CI/CD readiness.',
  },
];

const TECH_TAGS = [
  'Django',
  'React',
  'PostgreSQL',
  'Supabase',
  'REST APIs',
  'RBAC / PBAC',
  'Razorpay',
  'PayPal',
  'Cashfree',
  'Vercel',
  'Render',
];

function useTilt3D(maxRotateX = 5, maxRotateY = 6) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxRotateY * 2;
    const rotX = (0.5 - py) * maxRotateX * 2;

    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

    gsap.to(el, {
      rotateX: rotX,
      rotateY: rotY,
      translateZ: 8,
      duration: 0.42,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      translateZ: 0,
      duration: 0.65,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return { cardRef, handleMouseMove, handleMouseLeave };
}

export function Experience3DBento() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { cardRef, handleMouseMove, handleMouseLeave } = useTilt3D();

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const card = wrap.querySelector<HTMLElement>('.exp3d-reveal-item');
      const bullets = gsap.utils.toArray<HTMLElement>('.exp3d-bullet', wrap);
      const tags = gsap.utils.toArray<HTMLElement>('.exp3d-tag', wrap);

      if (card) {
        gsap.fromTo(
          card,
          { opacity: 0, y: 40, rotateX: 10, scale: 0.975 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (bullets.length) {
        gsap.fromTo(
          bullets,
          { opacity: 0, x: -18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            ease: 'power2.out',
            stagger: 0.12,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 68%',
              once: true,
            },
          }
        );
      }

      if (tags.length) {
        gsap.fromTo(
          tags,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            stagger: 0.04,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 62%',
              once: true,
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="exp3d-section bg-white black">
      <div className="exp3d-section__glow" aria-hidden="true" />
      <div className="wrapper max-w-[calc(100%-3.2rem)] sm:max-w-[calc(100%-4rem)] relative z-[1]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-[1.6rem] mb-[4rem] sm:mb-[5rem] pb-[2.4rem] border-b border-black/10">
          <SectionTitle
            eyebrow="WORK EXPERIENCE"
            lead="Full-Stack Developer at ApplyWizz"
            accent="shipping live B2B & AI systems."
          />

          <span className="exp3d-live-badge ibm-plex upper text-[1.1rem] text-black w-fit shrink-0 inline-flex items-center gap-[0.8rem]">
            <span className="exp3d-live-badge__dot" />
            AUG &apos;25 — PRESENT · PRODUCTION
          </span>
        </div>

        <div className="exp3d-scene max-w-[98rem] mx-auto">
          <article
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="exp3d-card exp3d-card--hero exp3d-card--single exp3d-reveal-item"
            style={{ '--exp-accent': '#ff6824' } as React.CSSProperties}
          >
            <div className="exp3d-card__backdrop" aria-hidden="true">
              <div className="exp3d-card__glare" />
              <div className="exp3d-card__grid" />
              <div className="exp3d-card__orbit" />
            </div>

            <div className="exp3d-card__accent-bar" aria-hidden="true" />

            <header className="exp3d-layer-top exp3d-card__header">
              <div className="exp3d-card__identity">
                <Icon3D name="buildings" accent="#ff6824" size="lg" float />
                <div>
                  <p className="ibm-plex upper text-[1.05rem] tracking-[0.08em] text-[#ff6824] mb-[0.7rem]">
                    Current Role
                  </p>
                  <h3 className="art-db text-[3rem] sm:text-[3.8rem] leading-[1.05] tracking-[-0.07rem] text-white mb-[0.55rem]">
                    Full-Stack Developer
                  </h3>
                  <p className="art-m text-[1.75rem] sm:text-[1.9rem] leading-[2.4rem] text-white/75">
                    ApplyWizz
                  </p>
                </div>
              </div>

              <div className="exp3d-card__meta">
                <p className="ibm-plex upper text-[1.1rem] text-white/50 mb-[0.55rem]">Tenure</p>
                <p className="art-db text-[1.7rem] text-white">Aug &apos;25 — Present</p>
              </div>
            </header>

            <ul className="exp3d-layer-mid exp3d-timeline list-none m-0 p-0">
              {EXPERIENCE_BULLETS.map((bullet, index) => (
                <li key={bullet.label} className="exp3d-bullet">
                  <div className="exp3d-bullet__rail" aria-hidden="true">
                    <span
                      className="exp3d-bullet__node"
                      style={{
                        backgroundColor: bullet.accent,
                        boxShadow: `0 0 0 0.45rem ${bullet.accent}22`,
                      }}
                    />
                    {index < EXPERIENCE_BULLETS.length - 1 && (
                      <span className="exp3d-bullet__line" />
                    )}
                  </div>

                  <div className="exp3d-bullet__body">
                    <div className="exp3d-bullet__label-row">
                      <Icon3D name={bullet.icon} accent={bullet.accent} size="sm" />
                      <span
                        className="ibm-plex upper text-[1rem] tracking-[0.06em]"
                        style={{ color: bullet.accent }}
                      >
                        {String(index + 1).padStart(2, '0')} · {bullet.label}
                      </span>
                    </div>
                    <p className="art-m text-[1.5rem] sm:text-[1.6rem] leading-[2.3rem] text-white/78 m-0">
                      {bullet.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="exp3d-layer-mid exp3d-card__footer">
              <p className="ibm-plex upper text-[0.95rem] tracking-[0.08em] text-white/40 mb-[1.1rem]">
                Core Stack
              </p>
              <div className="flex flex-wrap gap-[0.55rem]">
                {TECH_TAGS.map((tag) => (
                  <span key={tag} className="exp3d-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}
