import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OUR_STORY_DATA, type StoryCardItem } from '../../data/ourStoryData';
import { Experience3DBento } from './Experience3DBento';
import { MOTIVE_MARK_OUTER_PATH, MotiveMarkSvg, MotiveWordmarkSvg } from '../common/MotiveLogo';
import { Icon3D } from '../common/Icon3D';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_SCATTER = {
  motive: [
    { from: [-0.62, 0.02], to: [-0.32, 0.078] },
    { from: [0.46, -0.5], to: [0.29, -0.25] },
    { from: [-0.02, 0.62], to: [-0.015, 0.34] },
  ],
  partner: [
    { from: [-0.28, -0.42], to: [-0.197, -0.33] },
    { from: [0.6, 0.26], to: [0.39, 0.247] },
  ],
};

const MOBILE_SCATTER = {
  motive: [
    { from: [-0.1, 0.8], to: [-0.1, 0.16] },
    { from: [0.08, 0.92], to: [0.08, 0.29] },
    { from: [-0.06, 1.04], to: [-0.06, 0.42] },
  ],
  partner: [
    { from: [-0.85, -0.32], to: [-0.24, -0.32] },
    { from: [0.85, -0.2], to: [0.24, -0.2] },
  ],
};

const DECK_OFFSETS: [number, number, number][] = [
  [1.4, 1.2, 6],
  [-1.2, -0.6, -5],
  [0, 0, -1],
];

function StoryCardBrand({ item }: { item: StoryCardItem }) {
  if (item.group === 'motive') {
    return (
      <div className="flex items-center gap-[0.85rem] text-black">
        <Icon3D name={item.icon} accent={item.accent} size="sm" theme="light" />
        <div className="flex flex-col leading-none">
          <span className="art-db text-[1.45rem] tracking-[0.04rem]">{item.brandTitle}</span>
          {item.brandSubtitle && (
            <span className="ibm-plex text-[0.75rem] tracking-[0.04rem] opacity-75">
              {item.brandSubtitle}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-[0.85rem]">
      <Icon3D name={item.icon} accent={item.accent} size="sm" theme="light" />
      <span className="art-db text-[1.8rem] text-black">{item.brandTitle}</span>
    </div>
  );
}

interface OurStorySectionProps {
  onThemeChange?: (color: 'white' | 'black') => void;
}

export function OurStorySection({ onThemeChange }: OurStorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const heading1Ref = useRef<HTMLHeadingElement>(null);
  const heading2Ref = useRef<HTMLHeadingElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const capLine1Ref = useRef<HTMLHeadingElement>(null);
  const capLine2Ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stageContainer = stageContainerRef.current;
    const introEl = introRef.current;
    const heading1 = heading1Ref.current;
    const heading2 = heading2Ref.current;
    const logoEl = logoRef.current;
    const markEl = markRef.current;
    const wordEl = wordRef.current;
    const revealEl = revealRef.current;
    const fillEl = fillRef.current;
    const captionEl = captionRef.current;
    const cap1 = capLine1Ref.current;
    const cap2 = capLine2Ref.current;

    if (
      !section ||
      !stageContainer ||
      !introEl ||
      !heading1 ||
      !heading2 ||
      !logoEl ||
      !markEl ||
      !wordEl ||
      !revealEl ||
      !fillEl ||
      !captionEl ||
      !cap1 ||
      !cap2
    ) {
      return;
    }

    const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 576 550" width="576" height="550"><path d="${MOTIVE_MARK_OUTER_PATH}" fill="#000" stroke="#000" stroke-width="16" stroke-linejoin="round"/></svg>`;
    const maskUrl = `url("data:image/svg+xml,${encodeURIComponent(maskSvg)}")`;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isMobile: '(max-width: 575.98px) and (prefers-reduced-motion: no-preference)',
          isDesktop: '(min-width: 576px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const isMobile = !!context.conditions?.isMobile;
          const vw = () => window.innerWidth;
          const vh = () => window.innerHeight;
          const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
          const scatter = isMobile ? MOBILE_SCATTER : DESKTOP_SCATTER;

          const motiveCards = gsap.utils.toArray<HTMLElement>('.b-our_story__card--motive', section);
          const partnerCards = gsap.utils.toArray<HTMLElement>(
            '.b-our_story__card--partner',
            section
          );
          const allCards = [...motiveCards, ...partnerCards];
          const cardBodies = allCards
            .map((c) => c.querySelector<HTMLElement>('.b-our_story__card__body'))
            .filter(Boolean) as HTMLElement[];
          const markPath = markEl.querySelector('path');

          const at = (coord: number[]) => ({ x: coord[0] * vw(), y: coord[1] * vh() });

          const edgePos = (el: HTMLElement, slot: { from: number[]; to: number[] }) => {
            const target = at(slot.to);
            const dx = (slot.from[0] - slot.to[0]) * vw();
            const dy = (slot.from[1] - slot.to[1]) * vh();
            const halfW = vw() / 2 + el.offsetWidth / 2 + 2;
            const halfH = vh() / 2 + el.offsetHeight / 2 + 2;
            const sx = dx ? (Math.sign(dx) * halfW - target.x) / dx : Infinity;
            const sy = dy ? (Math.sign(dy) * halfH - target.y) / dy : Infinity;
            const scale = Math.min(sx, sy);
            return { x: target.x + dx * scale, y: target.y + dy * scale };
          };

          const partnerExit = (idx: number) => {
            const card = partnerCards[idx];
            const w = card ? card.offsetWidth : 0;
            const h = card ? card.offsetHeight : 0;
            const side = idx % 2 ? 1 : -1;
            const cornerCfg = isMobile ? { x: 0, y: 0 } : { x: 1, y: 1 };
            return {
              x: side * (vw() / 2 - w / 2 - cornerCfg.x * rem()),
              y: vh() / 2 - h / 2 - cornerCfg.y * rem(),
            };
          };

          const maskWidth = (px: number) => `${Math.round((px * 576) / 560)}px auto`;
          const maskCover = () => maskWidth(18.52 * Math.sqrt(vw() * vh()));

          gsap.set([...allCards, logoEl], { xPercent: -50, yPercent: -50 });
          gsap.set(heading2, { autoAlpha: 0, y: 30 });
          if (markPath) gsap.set(markPath, { fillOpacity: 0 });

          motiveCards.forEach((card, i) => {
            const p = edgePos(card, scatter.motive[i]);
            gsap.set(card, { x: p.x, y: p.y });
          });
          partnerCards.forEach((card, i) => {
            const p = edgePos(card, scatter.partner[i]);
            gsap.set(card, { x: p.x, y: p.y });
          });

          gsap.set(revealEl, {
            maskImage: maskUrl,
            webkitMaskImage: maskUrl,
            maskSize: maskWidth(markEl.offsetWidth || 280),
            webkitMaskSize: maskWidth(markEl.offsetWidth || 280),
            autoAlpha: 0,
          });
          gsap.set(captionEl, { autoAlpha: 0 });
          gsap.set(cap1, { yPercent: 100, autoAlpha: 0 });
          gsap.set(cap2, { yPercent: 100, autoAlpha: 0 });

          const wordStartW = wordEl.offsetWidth || 524;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stageContainer,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (onThemeChange) {
                  onThemeChange(self.progress >= 0.62 ? 'white' : 'black');
                }
              },
              onLeaveBack: () => {
                onThemeChange?.('black');
              },
            },
          });

          // Beat 1 (0 -> 1): Heading swap + Cards enter from edges
          tl.to(heading1, { autoAlpha: 0, y: -30, duration: 0.45, ease: 'power1.inOut' }, 0);
          tl.to(heading2, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power1.inOut' }, 0.15);
          motiveCards.forEach((card, i) => {
            const dest = at(scatter.motive[i].to);
            tl.to(card, { x: dest.x, y: dest.y, duration: 1, ease: 'power2.inOut' }, 0);
          });
          partnerCards.forEach((card, i) => {
            const dest = at(scatter.partner[i].to);
            tl.to(card, { x: dest.x, y: dest.y, duration: 1, ease: 'power2.inOut' }, 0);
          });

          // Beat 2 (1.1 -> 2.1): Gather Motive deck at center, exit Partners to corners
          tl.to(introEl, { autoAlpha: 0, y: -30, duration: 0.35, ease: 'power2.in' }, 1.1);
          motiveCards.forEach((_, i) => {
            const body = cardBodies[i];
            const deck = DECK_OFFSETS[i];
            const toPt = at(scatter.motive[i].to);
            tl.to(
              body,
              {
                x: deck[0] * rem() - toPt.x,
                y: deck[1] * rem() - toPt.y,
                rotation: deck[2],
                duration: 1,
                ease: 'power2.inOut',
              },
              1.1
            );
          });
          partnerCards.forEach((_, i) => {
            const body = cardBodies[motiveCards.length + i];
            const toPt = at(scatter.partner[i].to);
            const ex = partnerExit(i);
            tl.to(
              body,
              {
                x: ex.x - toPt.x,
                y: ex.y - toPt.y,
                rotation: 0,
                duration: 1,
                ease: 'power2.inOut',
              },
              1.1
            );
          });

          // Beat 3 (2.2 -> 3.0): Cards scale out, Motive Logo scales in
          tl.to(
            cardBodies,
            {
              scale: 0,
              autoAlpha: 0,
              duration: 0.5,
              ease: 'power2.in',
              stagger: { each: 0.03, from: 'center' },
            },
            2.2
          );
          tl.fromTo(
            logoEl,
            { scale: 0, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'power2.out' },
            2.54
          );

          // Beat 4 (3.2 -> 4.8): Wordmark collapses, M fills, M-mask expands over aerial facility
          tl.fromTo(
            wordEl,
            { width: wordStartW },
            { width: 0, duration: 0.5, ease: 'power2.inOut' },
            3.2
          );
          if (markPath) {
            tl.to(markPath, { fillOpacity: 1, duration: 0.5, ease: 'power1.inOut' }, 3.2);
          }
          tl.set(logoEl, { autoAlpha: 0 }, 3.7);
          tl.set(revealEl, { autoAlpha: 1 }, 3.7);
          tl.fromTo(
            revealEl,
            {
              maskSize: () => maskWidth(markEl.offsetWidth || 280),
              webkitMaskSize: () => maskWidth(markEl.offsetWidth || 280),
            },
            {
              maskSize: () => maskCover(),
              webkitMaskSize: () => maskCover(),
              duration: 1,
              ease: 'power2.in',
            },
            3.7
          );
          tl.to(fillEl, { autoAlpha: 0, duration: 0.34, ease: 'power1.inOut' }, 3.98);
          tl.to(captionEl, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 4.5);
          tl.to(cap1, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 4.5);

          // Beat 5 (5.2 -> 6.0): Caption swaps to "One Motive."
          tl.to(cap1, { yPercent: -100, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, 5.2);
          tl.to(cap2, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 5.5);
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [onThemeChange]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="bg-white black"
      data-color="black"
    >
      <Experience3DBento />

      <div
        ref={stageContainerRef}
        className="b-our_story bg-white black is-mounted"
        style={{ height: '320vh' }}
      >
        <div className="b-our_story__stage">
        <div className="b-our_story__scene">
          <div ref={introRef} className="b-our_story__intro">
            <p className="b-our_story__subhead ibm-plex upper black">{OUR_STORY_DATA.subhead}</p>
            <div className="b-our_story__headings">
              <h2 ref={heading1Ref} className="b-our_story__heading art-db black">
                {OUR_STORY_DATA.headings[0]}
              </h2>
              <h2 ref={heading2Ref} className="b-our_story__heading art-db black">
                {OUR_STORY_DATA.headings[1]}
              </h2>
            </div>
          </div>

          <div className="b-our_story__cards">
            {OUR_STORY_DATA.cards.map((card) => (
              <div
                key={card.id}
                className={`b-our_story__card ${
                  card.group === 'motive'
                    ? 'b-our_story__card--motive'
                    : 'b-our_story__card--partner'
                }`}
              >
                <article className="b-our_story__card__body">
                  <figure className="b-our_story__card__logo">
                    <StoryCardBrand item={card} />
                  </figure>
                  <p className="b-our_story__card__content ibm-plex upper black o4">
                    {card.description}
                  </p>
                </article>
              </div>
            ))}
          </div>

          <div ref={logoRef} className="b-our_story__logo" aria-hidden="true">
            <div ref={markRef} className="b-our_story__logo__mark">
              <MotiveMarkSvg fillOpacity={0} />
            </div>
            <div ref={wordRef} className="b-our_story__logo__word">
              <div className="b-our_story__logo__word__inner">
                <MotiveWordmarkSvg />
              </div>
            </div>
          </div>

          <div className="b-our_story__image">
            <div ref={revealRef} className="b-our_story__reveal">
              <figure className="b-our_story__reveal__media">
                <img
                  src={OUR_STORY_DATA.revealImage.src}
                  alt={OUR_STORY_DATA.revealImage.alt}
                  data-replica="placeholder"
                  className="h-full w-full object-cover"
                />
              </figure>
              <div className="b-our_story__reveal__scrim" />
              <div ref={fillRef} className="b-our_story__reveal__fill" />
            </div>

            <div ref={captionRef} className="b-our_story__caption">
              <p className="b-our_story__caption__subhead ibm-plex upper white">
                {OUR_STORY_DATA.caption.subhead}
              </p>
              <div className="b-our_story__caption__headings">
                <h2 ref={capLine1Ref} className="b-our_story__caption__heading art-db white">
                  {OUR_STORY_DATA.caption.lines1[0]}
                  <br />
                  {OUR_STORY_DATA.caption.lines1[1]}
                </h2>
                <h2 ref={capLine2Ref} className="b-our_story__caption__heading art-db white">
                  {OUR_STORY_DATA.caption.line2}
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
