import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SkillGalleryCard } from '../../data/communityData';
import { Icon3D } from '../common/Icon3D';

gsap.registerPlugin(ScrollTrigger);

export interface SkillClotheslineGalleryProps {
  cards: SkillGalleryCard[];
  onSelect?: (index: number) => void;
  selectedIndex?: number;
  heading?: React.ReactNode;
  footer?: React.ReactNode;
}

export function SkillClotheslineGallery({
  cards,
  onSelect,
  selectedIndex = 0,
  heading,
  footer,
}: SkillClotheslineGalleryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const ropeMainRef = useRef<SVGPathElement>(null);
  const ropeShadowRef = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const track = trackRef.current;
    if (!section || !sticky || !track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = gsap.utils.toArray<HTMLElement>('.clothesline__item', track);
    const pegs = gsap.utils.toArray<HTMLElement>('.clothesline__peg', track);

    const getMaxScroll = () => Math.max(0, track.scrollWidth - sticky.clientWidth);

    const drawRope = (sag = 14) => {
      const main = ropeMainRef.current;
      const shadow = ropeShadowRef.current;
      if ((!main && !shadow) || pegs.length < 2) return;

      const stageRect = sticky.getBoundingClientRect();
      const pts = pegs.map((peg) => {
        const r = peg.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - stageRect.left,
          y: r.top + r.height / 2 - stageRect.top,
        };
      });

      const pad = sticky.clientWidth * 0.05;
      const start = { x: Math.min(pts[0].x - pad, 16), y: pts[0].y };
      const end = {
        x: Math.max(pts[pts.length - 1].x + pad, sticky.clientWidth - 16),
        y: pts[pts.length - 1].y,
      };
      const all = [start, ...pts, end];

      let d = `M ${all[0].x.toFixed(1)} ${all[0].y.toFixed(1)}`;
      for (let i = 0; i < all.length - 1; i += 1) {
        const a = all[i];
        const b = all[i + 1];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 + sag;
        d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      main?.setAttribute('d', d);
      shadow?.setAttribute('d', d);
    };

    if (reduced) {
      section.style.height = 'auto';
      gsap.set(track, { clearProps: 'transform' });
      items.forEach((item) => item.style.setProperty('--swing', '0deg'));
      const paint = () => drawRope(10);
      requestAnimationFrame(paint);
      window.addEventListener('resize', paint);
      return () => window.removeEventListener('resize', paint);
    }

    const angles = items.map(() => 0);
    const velocities = items.map(() => 0);
    let prevX = 0;

    const tick = () => {
      const x = Number(gsap.getProperty(track, 'x')) || 0;
      const dx = x - prevX;
      prevX = x;

      const throwAngle = gsap.utils.clamp(-12, 12, -dx * 1.35);

      items.forEach((item, i) => {
        const isLong = item.classList.contains('clothesline__item--long');
        const mass = isLong ? 0.085 : 0.12;
        const spring = isLong ? 0.045 : 0.07;
        const damp = isLong ? 0.88 : 0.84;

        const force = (throwAngle - angles[i]) * spring;
        velocities[i] = (velocities[i] + force) * damp;
        velocities[i] += -angles[i] * mass * 0.08;
        angles[i] += velocities[i];

        if (Math.abs(angles[i]) < 0.01 && Math.abs(velocities[i]) < 0.01) {
          angles[i] = 0;
          velocities[i] = 0;
        }

        item.style.setProperty('--swing', `${angles[i].toFixed(3)}deg`);
      });

      drawRope(gsap.utils.clamp(4, 18, 16 - Math.abs(dx) * 0.8));
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.max(getMaxScroll() * 1.15, window.innerHeight * 1.4)}`,
        pin: sticky,
        scrub: 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          gsap.set(track, { x: -self.progress * getMaxScroll() });
        },
        onRefresh: () => drawRope(14),
      });

      gsap.ticker.add(tick);

      gsap.fromTo(
        items,
        { opacity: 0, y: -28 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        }
      );

      requestAnimationFrame(() => {
        drawRope(14);
        ScrollTrigger.refresh();
      });
    }, sectionRef);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
    };
  }, [cards]);

  return (
    <>
      <div ref={sectionRef} className="clothesline">
        <div ref={stickyRef} className="clothesline__sticky">
          {heading ? <div className="clothesline__heading">{heading}</div> : null}

          <svg
            className="clothesline__rope"
            aria-hidden="true"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
          >
            <path
              ref={ropeShadowRef}
              className="clothesline__rope-path clothesline__rope-path--shadow"
              fill="none"
            />
            <path ref={ropeMainRef} className="clothesline__rope-path" fill="none" />
          </svg>

          <div ref={trackRef} className="clothesline__track">
            {cards.map((card, idx) => {
              const isLong = idx % 2 === 1;
              const isActive = selectedIndex === idx;

              return (
                <div
                  key={card.id}
                  className={`clothesline__item ${
                    isLong ? 'clothesline__item--long' : 'clothesline__item--short'
                  }`.trim()}
                  style={{ '--skill-accent': card.accent } as React.CSSProperties}
                >
                  <span className="clothesline__string" aria-hidden="true" />
                  <span className="clothesline__peg" aria-hidden="true" />

                  <button
                    type="button"
                    className={`clothesline__card ${isActive ? 'is-active' : ''}`.trim()}
                    onClick={() => onSelect?.(idx)}
                    aria-pressed={isActive}
                    aria-label={`${card.category}: ${card.skills.join(', ')}`}
                  >
                    <div className="clothesline__card-top">
                      <Icon3D name={card.icon} accent={card.accent} size="md" float={isActive} />
                      <span className="clothesline__index ibm-plex upper">{card.index}</span>
                    </div>

                    <h3 className="clothesline__title art-db">{card.category}</h3>
                    <p className="clothesline__summary art-m">{card.summary}</p>

                    <div className="clothesline__tags">
                      {card.skills.map((skill) => (
                        <span key={skill} className="clothesline__tag ibm-plex upper">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          <p className="clothesline__hint ibm-plex upper">
            Scroll to glide the line · cards swing with momentum
          </p>
        </div>
      </div>

      {footer}
    </>
  );
}
