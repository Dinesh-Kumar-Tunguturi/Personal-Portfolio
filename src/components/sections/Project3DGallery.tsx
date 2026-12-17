import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectSlideItem } from '../../data/locationsData';
import { SectionTitle } from '../common/SectionTitle';
import { Icon3D } from '../common/Icon3D';

gsap.registerPlugin(ScrollTrigger);

export interface Project3DGalleryProps {
  projects: ProjectSlideItem[];
  githubHref: string;
  onOpen: (project: ProjectSlideItem) => void;
}

export function Project3DGallery({ projects, githubHref, onOpen }: Project3DGalleryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const rotationRef = useRef(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!section || !sticky || !stage || !ring) return;

    const cards = gsap.utils.toArray<HTMLElement>('.flyby-rolodex__card', ring);
    const count = cards.length;
    if (!count) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const angleStep = 360 / count;

    const layout = () => {
      const cardH = cards[0]?.offsetHeight || 280;
      // Classic Flyby Rolodex cylinder radius from card pitch
      const radius = (count * cardH) / (2 * Math.PI);

      cards.forEach((card, i) => {
        gsap.set(card, {
          yPercent: -50,
          y: radius,
          z: radius,
          rotateX: i * angleStep,
          transformOrigin: `50% 50% ${-radius}px`,
        });
      });

      gsap.set(ring, {
        xPercent: -50,
        transformStyle: 'preserve-3d',
        transformOrigin: '50% 50%',
        force3D: true,
      });

      // Size the stage to the visible cylinder diameter
      gsap.set(stage, { height: Math.max(radius * 2.05, cardH * 1.35) });

      return radius;
    };

    let radius = layout();

    const updateFocus = (rotation: number) => {
      // Front face is near rotateX ≈ 0 (mod 360)
      const normalized = ((-rotation % 360) + 360) % 360;
      const idx = Math.round(normalized / angleStep) % count;
      cards.forEach((card, i) => {
        const dist = Math.min(
          Math.abs(i - idx),
          count - Math.abs(i - idx)
        );
        card.classList.toggle('is-front', i === idx);
        card.style.setProperty('--card-depth', String(dist));
      });
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActiveIndex(idx);
      }
    };

    if (reduced) {
      section.style.height = 'auto';
      cards.forEach((card, i) => {
        gsap.set(card, { clearProps: 'transform' });
        card.classList.toggle('is-front', i === 0);
      });
      gsap.set(ring, { clearProps: 'transform' });
      return;
    }

    const ctx = gsap.context(() => {
      radius = layout();

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.max(count * 95, 320)}%`,
        pin: sticky,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: () => {
          radius = layout();
          gsap.set(ring, { rotateX: rotationRef.current });
          updateFocus(rotationRef.current);
        },
        onUpdate: (self) => {
          const rotation = self.progress * (count - 1) * angleStep;
          rotationRef.current = rotation;
          gsap.set(ring, { rotateX: rotation });
          updateFocus(rotation);
        },
      });

      // Pointer parallax tilt on the stage (camera lean)
      const onMove = (e: MouseEvent) => {
        const rect = stage.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(stage, {
          rotateY: px * 10,
          rotateX: 8 + py * -6,
          duration: 0.7,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const onLeave = () => {
        gsap.to(stage, {
          rotateY: 0,
          rotateX: 8,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      sticky.addEventListener('mousemove', onMove);
      sticky.addEventListener('mouseleave', onLeave);
      gsap.set(stage, { rotateX: 8 });

      // Intro spin
      gsap.fromTo(
        ring,
        { rotateX: -angleStep * 1.2 },
        {
          rotateX: 0,
          duration: 1.4,
          ease: 'power3.out',
          onUpdate: () => updateFocus(Number(gsap.getProperty(ring, 'rotateX')) || 0),
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        }
      );

      updateFocus(0);
      ScrollTrigger.refresh();

      return () => {
        sticky.removeEventListener('mousemove', onMove);
        sticky.removeEventListener('mouseleave', onLeave);
        st.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [projects]);

  const jumpTo = (idx: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const st = ScrollTrigger.getAll().find((t) => t.trigger === section);
    if (!st) {
      setActiveIndex(idx);
      return;
    }
    const max = Math.max(projects.length - 1, 1);
    const target = st.start + (idx / max) * (st.end - st.start);
    const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o?: object) => void } }).lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1 });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  };

  const active = projects[activeIndex] ?? projects[0];

  return (
    <div ref={sectionRef} className="flyby-rolodex">
      <div ref={stickyRef} className="flyby-rolodex__sticky">
        <div className="flyby-rolodex__hud">
          <SectionTitle
            eyebrow="FEATURED PROJECTS"
            lead="Flyby Rolodex"
            accent="of shipped systems."
            theme="dark"
          />
          <a
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flyby-rolodex__github ibm-plex upper"
          >
            GitHub
          </a>
        </div>

        <div className="flyby-rolodex__viewport">
          <div className="flyby-rolodex__axle" aria-hidden="true">
            <span className="flyby-rolodex__disc flyby-rolodex__disc--left" />
            <span className="flyby-rolodex__rod" />
            <span className="flyby-rolodex__disc flyby-rolodex__disc--right" />
          </div>

          <div ref={stageRef} className="flyby-rolodex__stage">
            <div ref={ringRef} className="flyby-rolodex__ring">
              {projects.map((project, idx) => (
                <article
                  key={project.id}
                  className="flyby-rolodex__card"
                  style={{ '--proj-accent': project.divisionColor } as React.CSSProperties}
                >
                  <button
                    type="button"
                    className="flyby-rolodex__hit"
                    onClick={() => {
                      if (idx === activeIndex) onOpen(project);
                      else jumpTo(idx);
                    }}
                    aria-label={`${project.title}${idx === activeIndex ? ' — open details' : ''}`}
                  >
                    <div className="flyby-rolodex__face">
                      <div className="flyby-rolodex__face-inner">
                        <span className="flyby-rolodex__pill ibm-plex upper">
                          {project.division}
                        </span>
                        <div className="flyby-rolodex__face-body">
                          <Icon3D
                            name={project.icon}
                            accent={project.divisionColor}
                            size="lg"
                            float={idx === activeIndex}
                          />
                          <p className="flyby-rolodex__company ibm-plex upper">
                            {project.company}
                          </p>
                          <h3 className="flyby-rolodex__name art-db">{project.title}</h3>
                          <p className="flyby-rolodex__blurb art-m">
                            {project.shortDescription.replace(/\n/g, ' ')}
                          </p>
                        </div>
                        <div className="flyby-rolodex__face-tags">
                          {project.techStack.slice(0, 3).map((tag) => (
                            <span key={tag} className="ibm-plex upper">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="flyby-rolodex__tab ibm-plex upper">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="flyby-rolodex__caption">
          <div className="flyby-rolodex__caption-copy">
            <p className="ibm-plex upper">Ring to strip · now facing</p>
            <p className="art-db">{active?.title}</p>
            <p className="art-m">{active?.architectureNote}</p>
          </div>

          <div className="flyby-rolodex__tabs" role="tablist" aria-label="Rolodex projects">
            {projects.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`flyby-rolodex__dot ${idx === activeIndex ? 'is-active' : ''}`.trim()}
                style={{ '--proj-accent': project.divisionColor } as React.CSSProperties}
                onClick={() => jumpTo(idx)}
                aria-label={project.title}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
          </div>

          <p className="flyby-rolodex__hint ibm-plex upper">
            Scroll to spin · click front card for details
          </p>
        </div>
      </div>
    </div>
  );
}
