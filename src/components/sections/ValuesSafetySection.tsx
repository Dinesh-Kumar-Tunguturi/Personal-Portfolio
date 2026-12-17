import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle, UsersThree, TrendUp, Stack } from '@phosphor-icons/react';
import { VALUES_SECTION_DATA, type ValueCardItem } from '../../data/valuesData';

gsap.registerPlugin(ScrollTrigger);

function ValueIcon({ id }: { id: ValueCardItem['id'] }) {
  const props = { size: 24, weight: 'regular' as const, color: '#ffffff' };
  switch (id) {
    case 'entrepreneurial':
      return <CheckCircle {...props} />;
    case 'nimble':
      return <UsersThree {...props} />;
    case 'results':
      return <TrendUp {...props} />;
    case 'responsible':
      return <Stack {...props} />;
  }
}

export function ValuesSafetySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      gsap.fromTo(
        section,
        { backgroundColor: 'rgba(255, 255, 255, 0)' },
        {
          backgroundColor: 'rgba(255, 255, 255, 1)',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="b-values"
      data-color="white"
      style={{ position: 'relative', zIndex: 2, marginTop: '-100vh' }}
    >
      <div className="wrapper">
        {/* Ambient ribbed warm-amber light backdrop matching cta-connectivity.mp4 */}
        <div className="b-values__video" aria-hidden="true">
          <div className="b-values__ambient-light" />
        </div>

        <div className="b-values__intro">
          <p className="b-values__subhead ibm-plex upper white">
            {VALUES_SECTION_DATA.subhead}
          </p>
          <h2 className="b-values__heading art-db white">{VALUES_SECTION_DATA.heading}</h2>
        </div>

        <ul className="b-values__items">
          {VALUES_SECTION_DATA.items.map((item) => (
            <li key={item.id} className="b-values__item">
              <div className="b-values__item__icon">
                <ValueIcon id={item.id} />
              </div>
              <h3 className="b-values__item__title art-db white">{item.title}</h3>
              <p className="b-values__item__content art-m white o4">{item.content}</p>
            </li>
          ))}
        </ul>

        <div className="b-values__culture">
          <p className="b-values__title ibm-plex upper white">
            {VALUES_SECTION_DATA.safety.subhead}
          </p>
          <h2 className="b-values__description art-db white">
            {VALUES_SECTION_DATA.safety.description}
          </h2>
        </div>

        <div className="b-values__bottom">
          <div className="b-values__content art-db white">
            {VALUES_SECTION_DATA.safety.skillGroups.map((group) => (
              <div key={group.id} className="mb-[2.2rem] last:mb-0">
                <p className="ibm-plex upper text-[1.1rem] leading-[1.3rem] text-white/55 mb-[0.8rem]">
                  {group.label}
                </p>
                <div className="flex flex-wrap gap-[0.65rem]">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="art-m text-[1.35rem] leading-[1.8rem] text-white rounded-[0.45rem] border border-white/15 bg-white/[0.06] px-[1.05rem] py-[0.45rem] transition-all duration-300 hover:border-white/50 hover:bg-white/[0.14]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <figure className="b-values__image">
            <picture
              className="mw"
              style={
                {
                  '--aspect': '57.68%',
                  '--aspectMobile': '77.9%',
                } as React.CSSProperties
              }
            >
              <img
                src={VALUES_SECTION_DATA.safety.image.src}
                alt={VALUES_SECTION_DATA.safety.image.alt}
                data-replica="placeholder"
              />
            </picture>
          </figure>
        </div>
      </div>
    </section>
  );
}

