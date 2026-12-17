import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { MOTIVE_MARK_OUTER_PATH, MOTIVE_MARK_PATH } from './MotiveLogo';

const LOADER_PATH = MOTIVE_MARK_PATH;

const PATH_LENGTH = 1000;
const FADE_IN_DURATION = 0.3;
const MIN_BEAT_MS = 1000;
const CEILING_MS = 4000;
const SPEED_FACTOR = 1.7;
const CLOSURE_DURATION = 1.7;
const FILL_DURATION = 1.0;
const HOLD_DURATION = 0.5;
const REVEAL_DURATION = 0.9;
const REDUCED_EXIT_DURATION = 0.4;
const BASE_DASH = 36;

const wrapLength = (v: number) => ((v % PATH_LENGTH) + PATH_LENGTH) % PATH_LENGTH;

export function InitialLoader({ onFinished }: { onFinished?: () => void }) {
  const [mounted, setMounted] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shapeRef = useRef<SVGUseElement>(null);
  const trail0Ref = useRef<SVGGElement>(null);
  const trail1Ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    const svg = svgRef.current;
    const shape = shapeRef.current;
    const trails = [trail0Ref.current, trail1Ref.current].filter(Boolean) as SVGGElement[];

    if (!root || !scene || !svg || !shape || trails.length === 0) {
      document.documentElement.classList.remove('is-loading');
      setMounted(false);
      return;
    }

    document.documentElement.classList.add('is-loading');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tweens: gsap.core.Tween[] = [];
    let exitTl: gsap.core.Timeline | null = null;
    let cancelled = false;

    const setDash = (trail: SVGGElement, dash: number, offset: number) => {
      trail.style.strokeDasharray = `${dash} ${PATH_LENGTH - dash}`;
      trail.style.strokeDashoffset = `${offset}`;
    };

    const beams = trails.map((trail, idx) => {
      const parsed = parseFloat(trail.dataset.offset ?? '');
      const anchor = Number.isFinite(parsed) ? parsed : (-PATH_LENGTH * idx) / trails.length;
      const duration = parseFloat(trail.dataset.duration ?? '') || 22;
      return { trail, anchor, o: anchor, duration };
    });

    const finish = () => {
      if (cancelled) return;
      tweens.forEach((tw) => tw.kill());
      if (root) {
        root.style.display = 'none';
      }
      document.documentElement.classList.remove('is-loading');
      setMounted(false);
      window.dispatchEvent(new CustomEvent('loader:finished'));
      ScrollTrigger.refresh();
      onFinished?.();
    };

    // Start beat phase
    if (reducedMotion) {
      gsap.set(scene, { opacity: 1 });
      gsap.set(shape, { fillOpacity: 1 });
      const seg = PATH_LENGTH / beams.length;
      beams.forEach((b) => setDash(b.trail, seg, b.anchor + seg / 2));
    } else {
      tweens.push(
        gsap.fromTo(scene, { opacity: 0 }, { opacity: 1, duration: FADE_IN_DURATION, ease: 'power1.out' })
      );
      beams.forEach((b) => {
        setDash(b.trail, BASE_DASH, b.o);
        tweens.push(
          gsap.to(b, {
            o: b.anchor - PATH_LENGTH,
            duration: b.duration / SPEED_FACTOR,
            repeat: -1,
            ease: 'none',
            onUpdate: () => setDash(b.trail, BASE_DASH, b.o),
          })
        );
      });
    }

    const waitSignals: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((res) => window.addEventListener('load', () => res(), { once: true })),
    ];

    const minBeatPromise = new Promise<void>((res) =>
      window.setTimeout(res, reducedMotion ? 0 : MIN_BEAT_MS)
    );
    const ceilingPromise = new Promise<void>((res) => window.setTimeout(res, CEILING_MS));

    Promise.race([Promise.all([minBeatPromise, Promise.allSettled(waitSignals)]), ceilingPromise]).then(() => {
      if (cancelled) return;

      if (reducedMotion) {
        tweens.push(
          gsap.to(root, {
            opacity: 0,
            duration: REDUCED_EXIT_DURATION,
            ease: 'power1.out',
            onComplete: finish,
          })
        );
        return;
      }

      tweens.forEach((tw) => tw.kill());
      tweens.length = 0;

      exitTl = gsap.timeline({ onComplete: finish });

      // Phase 1: Expand orange & blue beam arcs smoothly to close the full M outline
      const wrappedPos = beams.map((b) => wrapLength(-b.o));
      const order = beams.map((_, i) => i).sort((a, b) => wrappedPos[a] - wrappedPos[b]);

      order.forEach((beamIdx, posIdx) => {
        const beam = beams[beamIdx];
        const nextWrapped = wrappedPos[order[(posIdx + 1) % beams.length]];
        const targetDash =
          beams.length === 1 ? PATH_LENGTH : Math.max(wrapLength(nextWrapped - wrappedPos[beamIdx]), BASE_DASH);
        const state = { d: BASE_DASH };
        exitTl!.to(
          state,
          {
            d: targetDash,
            duration: CLOSURE_DURATION,
            ease: 'linear',
            onUpdate: () => setDash(beam.trail, state.d, beam.o),
          },
          0
        );
      });

      // Phase 2: Fade trails while filling the solid white Motive mark
      const fillStart = CLOSURE_DURATION;
      exitTl.to(trails, { opacity: 0, duration: FILL_DURATION, ease: 'power1.in' }, fillStart);
      exitTl.fromTo(
        shape,
        { fillOpacity: 0.07 },
        { fillOpacity: 1, duration: FILL_DURATION, ease: 'power1.inOut', immediateRender: false },
        fillStart
      );

      // Phase 3: Expand cutout D-mark mask across the viewport to reveal the page underneath
      const revealStart = CLOSURE_DURATION + FILL_DURATION + HOLD_DURATION;
      const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="0 0 560 534" width="560" height="534"><path d="${MOTIVE_MARK_OUTER_PATH}" fill="#000"/></svg>`;
      const maskImage = `url("data:image/svg+xml,${encodeURIComponent(maskSvg)}"), linear-gradient(#000 0 0)`;
      const sizeStr = (px: number) => `${px}px auto, 100% 100%`;

      exitTl.set(scene, { autoAlpha: 0 }, revealStart);
      exitTl.set(
        root,
        {
          maskImage,
          webkitMaskImage: maskImage,
          maskRepeat: 'no-repeat',
          webkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          webkitMaskPosition: 'center',
          maskComposite: 'exclude',
          webkitMaskComposite: 'xor',
        },
        revealStart
      );
      exitTl.fromTo(
        root,
        {
          maskSize: () => sizeStr(svg.getBoundingClientRect().width || 420),
          webkitMaskSize: () => sizeStr(svg.getBoundingClientRect().width || 420),
        },
        {
          maskSize: () => sizeStr(18.52 * Math.sqrt(window.innerWidth * window.innerHeight)),
          webkitMaskSize: () => sizeStr(18.52 * Math.sqrt(window.innerWidth * window.innerHeight)),
          duration: REVEAL_DURATION,
          ease: 'power2.in',
          immediateRender: false,
        },
        revealStart
      );
    });

    return () => {
      cancelled = true;
      tweens.forEach((tw) => tw.kill());
      exitTl?.kill();
      document.documentElement.classList.remove('is-loading');
    };
  }, [onFinished]);

  if (!mounted) return null;

  return (
    <div ref={rootRef} className="ui-loader" aria-hidden="true">
      <div className="ui-loader__grid" />

      <div ref={sceneRef} className="ui-loader__scene">
        <div
          className="c-logo-motion ui-loader__motion"
          data-logo-motion=""
          data-speed="1"
          style={{ '--lm-opacity': '0.07' } as React.CSSProperties}
          aria-hidden="true"
        >
          <svg
            ref={svgRef}
            className="c-logo-motion__svg"
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 560 534"
            fill="none"
            preserveAspectRatio="xMidYMid meet"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <path id="lm-shape-loader" pathLength={PATH_LENGTH} d={LOADER_PATH} fillRule="evenodd" />
            </defs>

            <use ref={shapeRef} className="c-logo-motion__shape white" href="#lm-shape-loader" />

            <g
              ref={trail0Ref}
              className="c-logo-motion__trail"
              style={{ '--lm-beam': '#ff6824' } as React.CSSProperties}
              data-duration="22"
              data-offset="0"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((halo) => (
                <use
                  key={halo}
                  className="c-logo-motion__halo"
                  data-halo={halo}
                  href="#lm-shape-loader"
                />
              ))}
              <use className="c-logo-motion__beam" href="#lm-shape-loader" />
            </g>

            <g
              ref={trail1Ref}
              className="c-logo-motion__trail"
              style={{ '--lm-beam': '#00a1ff' } as React.CSSProperties}
              data-duration="26"
              data-offset="-500"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((halo) => (
                <use
                  key={halo}
                  className="c-logo-motion__halo"
                  data-halo={halo}
                  href="#lm-shape-loader"
                />
              ))}
              <use className="c-logo-motion__beam" href="#lm-shape-loader" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
