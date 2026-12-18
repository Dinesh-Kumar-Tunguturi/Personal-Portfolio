import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const STICKER_VARIANTS = ['cyan', 'orange', 'teal', 'blue', 'pink'] as const;

interface ConnectStickerTrailProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Get Hyped–style cursor sticker trail: moving the pointer stamps
 * "CONNECT" badges that pop in elastically, drift with momentum, then shrink away.
 */
export function ConnectStickerTrail({ children, className = '' }: ConnectStickerTrailProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let incr = 0;
    let oldX = 0;
    let oldY = 0;
    let primed = false;
    let index = 0;
    let resetDist = Math.max(140, window.innerWidth / 4.5);
    const live: gsap.core.Timeline[] = [];

    const onResize = () => {
      resetDist = Math.max(140, window.innerWidth / 4.5);
    };

    const createSticker = (x: number, y: number, deltaX: number, deltaY: number) => {
      const el = document.createElement('span');
      const variant = STICKER_VARIANTS[index % STICKER_VARIANTS.length];
      el.className = `connect-trail__sticker connect-trail__sticker--${variant}`;
      el.dataset.trail = '1';
      el.textContent = 'CONNECT';
      el.setAttribute('aria-hidden', 'true');
      root.appendChild(el);

      const tl = gsap.timeline({
        onComplete: () => {
          el.remove();
          const i = live.indexOf(tl);
          if (i >= 0) live.splice(i, 1);
          tl.kill();
        },
      });
      live.push(tl);

      tl.fromTo(
        el,
        {
          xPercent: -50 + (Math.random() - 0.5) * 80,
          yPercent: -50 + (Math.random() - 0.5) * 10,
          scaleX: 1.35,
          scaleY: 1.35,
        },
        {
          scaleX: 1,
          scaleY: 1,
          ease: 'elastic.out(2, 0.6)',
          duration: 0.6,
        }
      );

      tl.fromTo(
        el,
        {
          x,
          y,
          rotation: (Math.random() - 0.5) * 24,
        },
        {
          x: `+=${deltaX * 4}`,
          y: `+=${deltaY * 4}`,
          rotation: (Math.random() - 0.5) * 24,
          ease: 'power4.out',
          duration: 1.5,
        },
        '<'
      );

      tl.to(
        el,
        {
          duration: 0.32,
          scale: 0.45,
          opacity: 0,
          delay: 0.08,
          ease: 'back.in(1.5)',
        }
      );

      index = (index + 1) % STICKER_VARIANTS.length;
    };

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const valX = e.clientX - rect.left;
      const valY = e.clientY - rect.top;

      if (!primed) {
        oldX = valX;
        oldY = valY;
        primed = true;
        return;
      }

      incr += Math.abs(valX - oldX) + Math.abs(valY - oldY);

      if (incr > resetDist) {
        incr = 0;
        createSticker(valX, valY, valX - oldX, valY - oldY);
      }

      oldX = valX;
      oldY = valY;
    };

    const onLeave = () => {
      primed = false;
      incr = 0;
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      live.forEach((tl) => tl.kill());
      root.querySelectorAll('.connect-trail__sticker[data-trail="1"]').forEach((node) => node.remove());
    };
  }, []);

  return (
    <div ref={rootRef} className={`connect-trail ${className}`.trim()}>
      <div className="connect-trail__content">{children}</div>
    </div>
  );
}
