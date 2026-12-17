import React, { useLayoutEffect, useRef } from 'react';
import type { ProjectSlideItem } from '../../data/locationsData';
import { SectionTitle } from '../common/SectionTitle';
import { Icon3D } from '../common/Icon3D';

export interface ProjectScrollStackProps {
  projects: ProjectSlideItem[];
  githubHref: string;
  onOpen: (project: ProjectSlideItem) => void;
}

/** Rich per-card palette — surface + deep accent */
const STACK_THEMES = [
  { color: '#c8f04a', deep: '#7a9a12', ink: '#0b1204' },
  { color: '#ff5a96', deep: '#b01852', ink: '#14040a' },
  { color: '#7b6dff', deep: '#3a2fbf', ink: '#08061a' },
  { color: '#f19dff', deep: '#a03ab8', ink: '#120414' },
  { color: '#ff9a4a', deep: '#c45a10', ink: '#160a02' },
  { color: '#2fe0c4', deep: '#0f8f7a', ink: '#031410' },
] as const;

type CardState = {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotateY: number;
  rotateZ: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function easeInOutQuint(t: number) {
  return t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
}

/**
 * Project cards — Emblematica “what we do best” motion:
 * sticky slots, alternating side-entry on desktop, depth recede when stacked.
 */
export function ProjectScrollStack({ projects, githubHref, onOpen }: ProjectScrollStackProps) {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    if (!root || !list) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopMQ = window.matchMedia('(min-width: 901px)');

    const states: CardState[] = [];
    let metrics: { cardTop: number; normalTop: number }[] = [];
    let rootHeight = 0;
    let raf = 0;
    let active = true;

    const ensureState = (count: number) => {
      while (states.length < count) {
        states.push({ x: 0, y: 0, z: 0, scale: 1, rotateY: 0, rotateZ: 0 });
      }
      if (states.length > count) states.length = count;
    };

    const measure = (slots: HTMLElement[]) => {
      rootHeight = root.offsetHeight || rootHeight;

      // Sticky can corrupt offsetTop mid-scroll in Chromium, so build
      // normalTop from cumulative layout (padding + margins + heights).
      const listStyles = getComputedStyle(list);
      let cursor = Number.parseFloat(listStyles.paddingTop) || 0;
      metrics = slots.map((slot, index) => {
        const slotStyles = getComputedStyle(slot);
        const marginTop = index === 0 ? 0 : Number.parseFloat(slotStyles.marginTop) || 0;
        cursor += marginTop;
        const normalTop = cursor;
        const cardTop = Number.parseFloat(slotStyles.top) || 0;
        cursor += slot.offsetHeight;
        return { cardTop, normalTop };
      });
    };

    const paint = (instant = false) => {
      if (!active) return;

      // Re-query each frame so React re-renders / HMR never leave us
      // writing transforms onto detached nodes.
      const cards = Array.from(list.querySelectorAll<HTMLElement>('.proj-stack__card'));
      const slots = Array.from(list.querySelectorAll<HTMLElement>('.proj-stack__slot'));
      if (!cards.length) return;
      ensureState(cards.length);
      measure(slots);

      const vh = window.innerHeight || document.documentElement.clientHeight;
      const rootTop = root.getBoundingClientRect().top;
      const height = rootHeight || root.offsetHeight || 1;

      if (rootTop > vh * 1.5 || rootTop + height < -vh * 0.5) return;

      const flatStack = !desktopMQ.matches || reduced;
      const sideEntry = !flatStack;
      // Emblematica enter window
      const enterRange = vh * (sideEntry ? 0.78 : 0.46);
      const sectionScroll = -rootTop;
      const sectionProgress = clamp(
        sectionScroll / Math.max(1, height - vh * 0.82),
        0,
        1
      );
      const groupCruise = easeInOutQuint(clamp((sectionProgress - 0.54) / 0.28, 0, 1));
      const groupRelease = easeInOutQuint(clamp((sectionProgress - 0.88) / 0.12, 0, 1));
      // Whole stack lifts near the end, then sticky unpins into the next section
      const groupShiftY = lerp(0, -14, groupCruise) + lerp(0, -24, groupRelease);
      const readLift = lerp(0, -1, groupCruise) + lerp(0, -1, groupRelease);
      root.style.setProperty('--stack-release-y', `${groupShiftY.toFixed(2)}px`);

      // Emblematica desktop timeline: staggered by each slot's layout offset
      const firstNormalTop = metrics[0]?.normalTop || 0;
      const introDelay = vh * (sideEntry ? 0.14 : 0.08);
      const progresses = cards.map((_, index) => {
        const m = metrics[index];
        if (!m) return 0;
        const entryTrigger = introDelay + (m.normalTop - firstNormalTop);
        if (flatStack) {
          const distance = m.normalTop - sectionScroll - m.cardTop;
          return clamp(1 - distance / enterRange, 0, 1);
        }
        return clamp((sectionScroll - entryTrigger) / enterRange, 0, 1);
      });

      cards.forEach((card, index) => {
        const state = states[index];
        const m = metrics[index];
        if (!state || !m) return;
        const ownProgress = progresses[index];
        const slot = slots[index];

        const depth = clamp(
          progresses.slice(index + 1).reduce((sum, itemProgress, laterIndex) => {
            const nextCard = cards[index + laterIndex + 1];
            const nextTop = nextCard?.getBoundingClientRect().top ?? Infinity;
            const overlapProgress = flatStack
              ? 0
              : clamp((m.cardTop + 150 - nextTop) / 180, 0, 1);
            const weight = Math.max(0.36, 1 - laterIndex * 0.22);
            const layered = flatStack
              ? easeInOutQuint(clamp((itemProgress - 0.04) / 0.82, 0, 1))
              : Math.max(
                  easeOutCubic(clamp(itemProgress / 0.96, 0, 1)),
                  easeOutCubic(overlapProgress)
                );
            return sum + layered * weight;
          }, 0),
          0,
          2.7
        );

        const enterProgress = sideEntry ? easeInOut(ownProgress) : easeOutCubic(ownProgress);
        const sideDirection = index % 2 === 0 ? -1 : 1;
        const sideEntryOffset = window.innerWidth * 0.52 + card.offsetWidth * 0.58;
        const sideEntryRest = 1 - enterProgress;

        const targetX = sideEntry ? sideDirection * sideEntryOffset * sideEntryRest : 0;
        const targetRotateZ = sideEntry ? sideDirection * lerp(8.5, 0, enterProgress) : 0;
        const targetRotateY = sideEntry ? sideDirection * lerp(-7, 0, enterProgress) : 0;
        const bottomEntryOffset = Math.max(vh * 0.72, card.offsetHeight * 1.15);
        const recedeY = flatStack
          ? 0
          : lerp(sideEntry ? 74 : bottomEntryOffset, 0, enterProgress) - depth * 16 + readLift;
        const recedeZ = flatStack ? 0 : -depth * 28;
        const scale = flatStack ? 1 : 1 - depth * 0.018;

        card.classList.toggle('is-active', ownProgress > 0.04);
        card.classList.toggle('is-next', ownProgress < 0.08);
        card.classList.toggle('is-stacked', depth > 0.01);
        card.style.zIndex = String(10 + index);
        if (slot) {
          slot.style.zIndex = String(10 + index);
          slot.style.transform = '';
        }

        if (instant || reduced) {
          state.x = targetX;
          state.y = recedeY;
          state.z = recedeZ;
          state.scale = scale;
          state.rotateY = targetRotateY;
          state.rotateZ = targetRotateZ;
        } else {
          // Emblematica lag feel
          state.x = lerp(state.x, targetX, 0.18);
          state.y = lerp(state.y, recedeY, 0.18);
          state.z = lerp(state.z, recedeZ, 0.16);
          state.scale = lerp(state.scale, scale, 0.18);
          state.rotateY = lerp(state.rotateY, targetRotateY, 0.18);
          state.rotateZ = lerp(state.rotateZ, targetRotateZ, 0.18);
        }

        const perspective = sideEntry ? 'perspective(1800px) ' : '';
        card.style.transform =
          `${perspective}` +
          `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, ${state.z.toFixed(2)}px) ` +
          `rotateX(0deg) rotateY(${state.rotateY.toFixed(2)}deg) ` +
          `rotateZ(${state.rotateZ.toFixed(2)}deg) ` +
          `scale(${state.scale.toFixed(4)})`;
      });
    };

    const loop = () => {
      paint(false);
      raf = window.requestAnimationFrame(loop);
    };

    const onResize = () => {
      const slots = Array.from(list.querySelectorAll<HTMLElement>('.proj-stack__slot'));
      measure(slots);
      paint(true);
    };

    onResize();

    if (!reduced) {
      raf = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', onResize);

    type LenisLike = { on: (e: string, cb: () => void) => void; off: (e: string, cb: () => void) => void };
    const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
    const onLenis = () => paint(false);
    lenis?.on('scroll', onLenis);

    const ro = new ResizeObserver(() => onResize());
    ro.observe(root);

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      lenis?.off('scroll', onLenis);
      ro.disconnect();
    };
  }, [projects]);

  return (
    <section ref={rootRef} className="proj-stack" aria-label="Projects">
      <div className="proj-stack__atmosphere" aria-hidden="true">
        <span className="proj-stack__bloom proj-stack__bloom--a" />
        <span className="proj-stack__bloom proj-stack__bloom--b" />
        <span className="proj-stack__grid" />
      </div>

      <div className="proj-stack__shell wrapper">
        <div className="proj-stack__head">
          <SectionTitle
            eyebrow="PROJECTS"
            lead="Six production systems engineered and"
            accent="shipped."
            theme="dark"
          />
          <a
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            className="proj-stack__github ibm-plex upper"
          >
            <span>GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div ref={listRef} className="proj-stack__list">
          {projects.map((project, idx) => {
            const theme = STACK_THEMES[idx % STACK_THEMES.length];
            return (
              <div key={project.id} className="proj-stack__slot" style={{ zIndex: 10 + idx }}>
                <article
                  className="proj-stack__card"
                  style={
                    {
                      '--stack-color': theme.color,
                      '--stack-deep': theme.deep,
                      '--stack-ink': theme.ink,
                    } as React.CSSProperties
                  }
                >
                  <span className="proj-stack__sheen" aria-hidden="true" />
                  <span className="proj-stack__watermark art-db" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    className="proj-stack__hit"
                    onClick={() => onOpen(project)}
                    aria-label={`${project.title} — open details`}
                  >
                    <header className="proj-stack__meta ibm-plex upper">
                      <span className="proj-stack__icon" aria-hidden="true">
                        <Icon3D name={project.icon} accent={theme.ink} size="sm" theme="light" />
                      </span>
                      <span className="proj-stack__chip">{project.division}</span>
                      <span className="proj-stack__chip proj-stack__chip--soft">
                        {project.company}
                      </span>
                      <span className="proj-stack__index">
                        {String(idx + 1).padStart(2, '0')} /{' '}
                        {String(projects.length).padStart(2, '0')}
                      </span>
                    </header>

                    <div className="proj-stack__body">
                      <div className="proj-stack__lead">
                        <h3 className="proj-stack__title art-db">{project.title}</h3>
                        <p className="proj-stack__summary art-m">{project.shortDescription}</p>
                      </div>

                      <ul className="proj-stack__bullets art-m">
                        {project.highlights.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>

                      <div className="proj-stack__foot">
                        <div className="proj-stack__tags">
                          {project.techStack.map((tag) => (
                            <span key={tag} className="proj-stack__tag ibm-plex upper">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span className="proj-stack__open ibm-plex upper">
                          View details
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
