import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WHO_WE_ARE_DATA } from '../../data/aboutData';
import { FOOTER_DATA } from '../../data/navigation';
import { ActionButton } from '../common/Button';
import { SectionTitle } from '../common/SectionTitle';
import { Tilt3DCard } from '../common/Tilt3DCard';
import { Icon3D, type Icon3DName } from '../common/Icon3D';

gsap.registerPlugin(ScrollTrigger);

const ABOUT_KPIS: Array<{ value: string; label: string; icon: Icon3DName; accent: string }> = [
  { value: '6+ Live', label: 'Production Apps', icon: 'stack', accent: '#00a1ff' },
  { value: '7 Rails', label: 'Payment Systems', icon: 'currency', accent: '#ff6824' },
  { value: 'RBAC · MFA', label: 'Zero-Trust Auth', icon: 'shield', accent: '#00ecc5' },
  { value: 'MCA · 85.5%', label: 'CS Foundation', icon: 'graduation', accent: '#ff6824' },
];

const FOCUS_CHIPS = [
  'Payments',
  'RBAC / MFA',
  'Django APIs',
  'React SPAs',
  'Automation',
  'ML Pipelines',
];

const ROW_ICONS: Record<string, { icon: Icon3DName; accent: string }> = {
  summary: { icon: 'user', accent: '#e85515' },
  'core-focus': { icon: 'cpu', accent: '#00a1ff' },
};

export function WhoWeAreSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rows = gsap.utils.toArray<HTMLElement>('.about-3d-reveal', section);
      if (!rows.length) return;

      gsap.fromTo(
        rows,
        { opacity: 0, y: 32, rotateX: 8 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.82,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="b-experience bg-white black" data-color="black">
      <div className="b-experience__atmosphere" aria-hidden="true">
        <span className="b-experience__orb b-experience__orb--warm" />
        <span className="b-experience__orb b-experience__orb--cool" />
        <span className="b-experience__grain" />
      </div>

      <div className="wrapper relative z-[1]">
        <SectionTitle
          eyebrow="ABOUT ME"
          lead="Full-Stack Developer building scalable Python, Django, React"
          accent="and production cloud platforms."
          className="mb-[5rem] sm:mb-[7rem]"
        />

        <div className="b-experience__body">
          <div className="b-experience__media about-3d-reveal">
            <span aria-hidden="true" className="b-experience__mark" />

            <Tilt3DCard
              maxRotateX={6}
              maxRotateY={8}
              liftZ={16}
              accent="#ff6824"
              className="b-experience__card b-experience__card--3d"
            >
              <div className="b-experience__card-glow" aria-hidden="true" />

              <div className="u-3d-mid flex items-center justify-between gap-[1rem] mb-[1.4rem]">
                <div className="flex items-center gap-[0.9rem]">
                  <Icon3D name="code" accent="#ff6824" size="sm" float />
                  <div>
                    <p className="ibm-plex upper text-[0.95rem] tracking-[0.08em] text-white/50">
                      SYSTEM ARCHITECTURE
                    </p>
                    <p className="art-db text-[1.55rem] text-white tracking-[-0.02em]">
                      Dinesh Tunguturi
                    </p>
                  </div>
                </div>
                <span className="b-experience__live ibm-plex upper">
                  <span className="b-experience__live-dot" aria-hidden="true" />
                  Live
                </span>
              </div>

              <div className="b-experience__frame u-3d-mid">
                <figure
                  className="mw"
                  style={
                    {
                      '--aspect': '54.33%',
                      '--aspectMobile': '54.33%',
                    } as React.CSSProperties
                  }
                >
                  <img
                    src={WHO_WE_ARE_DATA.insetImage.src}
                    alt={WHO_WE_ARE_DATA.insetImage.alt}
                    data-replica="placeholder"
                  />
                </figure>
                <div className="b-experience__frame-caption ibm-plex upper">
                  Production systems · Cloud · Auth
                </div>
              </div>

              <div className="b-experience__kpi-grid u-3d-front">
                {ABOUT_KPIS.map((kpi) => (
                  <div key={kpi.label} className="b-experience__kpi">
                    <Icon3D name={kpi.icon} accent={kpi.accent} size="sm" />
                    <div>
                      <p className="art-db text-[1.45rem] leading-[1.5rem] text-white tracking-[-0.02em]">
                        {kpi.value}
                      </p>
                      <p className="ibm-plex upper text-[0.88rem] tracking-[0.06em] text-white/50">
                        {kpi.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Tilt3DCard>
          </div>

          <div className="b-experience__rows">
            {WHO_WE_ARE_DATA.rows.map((row, index) => {
              const meta = ROW_ICONS[row.id] ?? { icon: 'sparkle' as Icon3DName, accent: '#e85515' };
              return (
                <article key={row.id} className="b-experience__row about-3d-reveal">
                  <div className="b-experience__row-head">
                    <span className="b-experience__row-index ibm-plex upper" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <Icon3D name={meta.icon} accent={meta.accent} size="sm" theme="light" />
                    <p className="b-experience__row__label ibm-plex upper o4 !mb-0">{row.label}</p>
                  </div>
                  <p className="b-experience__row__text art-db">{row.text}</p>
                  {row.id === 'core-focus' && (
                    <div className="b-experience__chips">
                      {FOCUS_CHIPS.map((chip) => (
                        <span key={chip} className="b-experience__chip ibm-plex upper">
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}

            <article className="b-experience__row about-3d-reveal">
              <div className="b-experience__row-head">
                <span className="b-experience__row-index ibm-plex upper" aria-hidden="true">
                  03
                </span>
                <Icon3D name="phone" accent="#e85515" size="sm" theme="light" />
                <p className="b-experience__row__label ibm-plex upper o4 !mb-0">DIRECT CONTACT</p>
              </div>
              <div className="b-experience__links">
                <a
                  href={`tel:${FOOTER_DATA.phoneNumber}`}
                  className="b-experience__link"
                >
                  <Icon3D name="phone" accent="#e85515" size="sm" theme="light" />
                  <div className="min-w-0">
                    <p className="ibm-plex upper text-[0.95rem] tracking-[0.06em] text-black/40">
                      PHONE
                    </p>
                    <p className="art-db text-[1.7rem] text-black tracking-[-0.02em]">
                      {FOOTER_DATA.phoneNumber}
                    </p>
                  </div>
                  <span className="b-experience__link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>

                <a
                  href={`mailto:${FOOTER_DATA.emailAddress}`}
                  className="b-experience__link"
                >
                  <Icon3D name="email" accent="#00a1ff" size="sm" theme="light" />
                  <div className="min-w-0">
                    <p className="ibm-plex upper text-[0.95rem] tracking-[0.06em] text-black/40">
                      EMAIL
                    </p>
                    <p className="art-db text-[1.5rem] text-black tracking-[-0.02em] truncate">
                      {FOOTER_DATA.emailAddress}
                    </p>
                  </div>
                  <span className="b-experience__link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>
            </article>

            <article className="b-experience__row about-3d-reveal">
              <div className="b-experience__row-head">
                <span className="b-experience__row-index ibm-plex upper" aria-hidden="true">
                  04
                </span>
                <Icon3D name="rocket" accent="#00ecc5" size="sm" theme="light" />
                <p className="b-experience__row__label ibm-plex upper o4 !mb-0">
                  PROFILES &amp; LINKS
                </p>
              </div>
              <div className="flex flex-wrap gap-[1rem] pt-[0.4rem]">
                <ActionButton
                  label="LINKEDIN PROFILE"
                  href={FOOTER_DATA.linkedinUrl}
                  variant="solid-black"
                  external
                />
                <ActionButton
                  label="GITHUB"
                  href={FOOTER_DATA.githubUrl}
                  variant="solid-grey"
                  external
                />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
