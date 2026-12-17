import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMMUNITY_DATA } from '../../data/communityData';
import { ActionButton } from '../common/Button';
import { SectionTitle } from '../common/SectionTitle';
import { SkillClotheslineGallery } from './SkillClotheslineGallery';

gsap.registerPlugin(ScrollTrigger);

export function CommunityGallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedSkillIdx, setSelectedSkillIdx] = useState(0);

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
      className="b-impact"
      data-color="white"
      style={{ position: 'relative', zIndex: 2, marginTop: '-100vh' }}
    >
      <div className="wrapper">
        <div className="b-impact__panel b-impact__panel--skills-shell bg-motive-black">
          <SkillClotheslineGallery
            cards={COMMUNITY_DATA.skillCards}
            selectedIndex={selectedSkillIdx}
            onSelect={setSelectedSkillIdx}
            heading={
              <SectionTitle
                eyebrow="TECHNICAL SKILLS"
                lead="Seven core engineering domains across"
                accent="every full-stack layer."
                theme="dark"
                align="center"
                className="px-[1.6rem]"
              />
            }
            footer={
              <div className="b-impact__foot clothesline__foot">
                <p className="b-impact__content art-db white center">{COMMUNITY_DATA.content}</p>
                <ActionButton
                  label={COMMUNITY_DATA.ctaLabel}
                  href={COMMUNITY_DATA.ctaHref}
                  variant="transparent-black"
                  className="b-impact__button"
                />
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
