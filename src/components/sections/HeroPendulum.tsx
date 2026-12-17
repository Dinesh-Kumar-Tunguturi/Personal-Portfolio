import React, { useLayoutEffect, useRef } from 'react';

export type WipeLayer = 'light' | 'dark';

type HeroPendulumProps = {
  children: (layer: WipeLayer) => React.ReactNode;
  onThemeChange?: (theme: 'white' | 'black') => void;
};

/** Near-white studio backdrop in /video.mp4 */
function isBackdrop(r: number, g: number, b: number) {
  return r > 198 && g > 192 && b > 180 && Math.abs(r - g) < 28 && Math.abs(g - b) < 32;
}

function lineXAtY(x1: number, y1: number, x2: number, y2: number, y: number) {
  const dy = y2 - y1;
  if (Math.abs(dy) < 0.0001) return x2;
  const t = (y - y1) / dy;
  return x1 + t * (x2 - x1);
}

/**
 * Pendulum wipe hero — same model as smartduke rod wipe:
 * one physics angle drives both the person+rope and the clip edge.
 * Video backdrop is chroma-keyed; motion comes only from the swing (not the clip).
 */
export function HeroPendulum({ children, onThemeChange }: HeroPendulumProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const grabRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!root || !canvas || !video) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let w = 1;
    let h = 1;
    let rootLeft = 0;
    let rootTop = 0;
    let pivotX = 0.5;
    let pivotY = 0;
    let length = 360;
    let figureW = 140;
    let figureH = 360;
    let angle = -0.72;
    let velocity = 0.55;
    /** Max swing so the wipe edge can reach near both sides of the full page width */
    let maxAngle = 0.95;
    let dragging = false;
    let lastTheme: 'white' | 'black' | null = null;
    let raf = 0;
    let lastTs = 0;
    let spriteReady = false;
    /** Horizontal origin of the rope inside the figure (0–1). Wipe follows this axis. */
    let ropeOriginX = 0.5;

    const paintSprite = () => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return false;

      const src = document.createElement('canvas');
      src.width = vw;
      src.height = vh;
      const sctx = src.getContext('2d', { willReadFrequently: true });
      if (!sctx) return false;
      sctx.drawImage(video, 0, 0);

      const frame = sctx.getImageData(0, 0, vw, vh);
      const { data } = frame;
      let minX = vw;
      let maxX = 0;
      let minY = vh;
      let maxY = 0;
      let ropeSum = 0;
      let ropeCount = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (isBackdrop(r, g, b)) {
          data[i + 3] = 0;
          continue;
        }
        const px = (i / 4) % vw;
        const py = Math.floor(i / 4 / vw);
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
        // Rope axis from the top strip of solid pixels
        if (py < vh * 0.12) {
          ropeSum += px;
          ropeCount += 1;
        }
      }

      if (maxX <= minX || maxY <= minY) return false;

      const ropeX = ropeCount > 0 ? ropeSum / ropeCount : (minX + maxX) / 2;

      // Keep a little headroom above the rope so the pivot sits cleanly at the top edge
      const padX = Math.round((maxX - minX) * 0.1);
      const padY = Math.round((maxY - minY) * 0.02);
      minX = Math.max(0, minX - padX);
      maxX = Math.min(vw - 1, maxX + padX);
      minY = Math.max(0, minY - padY);
      maxY = Math.min(vh - 1, maxY + padY);

      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      ropeOriginX = Math.min(0.85, Math.max(0.15, (ropeX - minX) / cw));
      sctx.putImageData(frame, 0, 0);

      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(src, minX, minY, cw, ch, 0, 0, cw, ch);
      spriteReady = true;
      return true;
    };

    const prepareSprite = () =>
      new Promise<boolean>((resolve) => {
        const freezeAt = 0.18;
        const finish = () => resolve(paintSprite());

        if (video.readyState >= 2) {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            finish();
          };
          video.pause();
          video.addEventListener('seeked', onSeeked);
          video.currentTime = Math.min(freezeAt, Math.max(0, (video.duration || 1) - 0.05));
          return;
        }

        const onMeta = () => {
          video.removeEventListener('loadeddata', onMeta);
          video.pause();
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            finish();
          };
          video.addEventListener('seeked', onSeeked);
          video.currentTime = Math.min(freezeAt, Math.max(0, (video.duration || 1) - 0.05));
        };
        video.addEventListener('loadeddata', onMeta);
      });

    const measure = () => {
      const r = root.getBoundingClientRect();
      // Full page width — wipe must span the entire viewport, not a centered band
      w = Math.max(1, r.width, window.innerWidth);
      h = Math.max(1, r.height, window.innerHeight);
      rootLeft = r.left;
      rootTop = r.top;

      // Pivot just above the hero — rope enters from the top like the reference rod
      pivotX = w * 0.5;
      pivotY = -h * 0.06;

      // Rope length ~78% of hero — person hangs as the bob (smartduke-style proportions)
      const aspect = canvas.width && canvas.height ? canvas.width / canvas.height : 0.38;
      figureH = Math.round(Math.min(h * 0.78, w * 0.85, 640));
      figureW = Math.round(Math.min(figureH * aspect, w * 0.32, 260));
      // Wipe tip = bottom of the keyed sprite (same axis as the rope)
      length = figureH;

      // Angle needed for the wipe line to reach ~6% inset from each page edge
      const reach = Math.max(w * 0.44, 1);
      const lever = Math.max(h - pivotY, 1);
      maxAngle = Math.min(1.15, Math.max(0.75, Math.atan(reach / lever)));

      if (figureRef.current) {
        figureRef.current.style.width = `${figureW}px`;
        figureRef.current.style.height = `${figureH}px`;
        figureRef.current.style.transformOrigin = `${(ropeOriginX * 100).toFixed(2)}% 0%`;
      }
      if (grabRef.current) {
        grabRef.current.style.width = `${Math.max(figureW, 96)}px`;
        grabRef.current.style.height = `${Math.min(figureH * 0.42, 180)}px`;
      }
      if (shadowRef.current) {
        shadowRef.current.style.width = `${figureW * 0.9}px`;
        shadowRef.current.style.height = `${figureW * 0.26}px`;
      }
    };

    const render = () => {
      const r = root.getBoundingClientRect();
      rootLeft = r.left;
      rootTop = r.top;

      // Wipe edge = rope center line — clips span the full page width (0 → w)
      const tipX = pivotX + Math.sin(angle) * length;
      const tipY = pivotY + Math.cos(angle) * length;
      let topX = lineXAtY(pivotX, pivotY, tipX, tipY, 0);
      let botX = lineXAtY(pivotX, pivotY, tipX, tipY, h);
      // Keep edge on-page so one side can fill the complete width when swung far
      topX = Math.max(-2, Math.min(w + 2, topX));
      botX = Math.max(-2, Math.min(w + 2, botX));

      const leftClip = `polygon(0px 0px, ${topX}px 0px, ${botX}px ${h}px, 0px ${h}px)`;
      const rightClip = `polygon(${topX}px 0px, ${w}px 0px, ${w}px ${h}px, ${botX}px ${h}px)`;

      if (wipeRef.current) wipeRef.current.style.clipPath = leftClip;
      if (darkRef.current) darkRef.current.style.clipPath = leftClip;
      if (lightRef.current) lightRef.current.style.clipPath = rightClip;

      const heroInView = r.bottom > 40 && r.top < window.innerHeight - 40;
      if (overlayRef.current) {
        overlayRef.current.style.opacity = heroInView ? '1' : '0';
        overlayRef.current.style.visibility = heroInView ? 'visible' : 'hidden';
      }

      const pivotVX = rootLeft + pivotX;
      const pivotVY = rootTop + pivotY;
      if (figureRef.current) {
        const originPx = figureW * ropeOriginX;
        // Negate for CSS: positive angle = person to the right (matches wipe + atan2)
        figureRef.current.style.transform = `translate3d(${pivotVX - originPx}px, ${pivotVY}px, 0) rotate(${-angle}rad)`;
        figureRef.current.style.opacity = spriteReady ? '1' : '0';
      }

      if (shadowRef.current) {
        const personVX = rootLeft + tipX;
        const personVY = rootTop + tipY;
        const spread = 0.65 + Math.abs(angle) * 0.4;
        shadowRef.current.style.transform = `translate3d(${personVX - figureW * 0.45}px, ${personVY + 6}px, 0) scale(${spread}, 1)`;
        shadowRef.current.style.opacity = String(0.18 + Math.abs(angle) * 0.12);
      }

      if (grabRef.current) {
        const grabH = Math.min(figureH * 0.42, 180);
        const grabCX = rootLeft + pivotX + Math.sin(angle) * (length * 0.82);
        const grabCY = rootTop + pivotY + Math.cos(angle) * (length * 0.82);
        grabRef.current.style.transform = `translate3d(${grabCX - Math.max(figureW, 96) / 2}px, ${grabCY - grabH / 2}px, 0)`;
        grabRef.current.style.pointerEvents = heroInView && finePointer ? 'auto' : 'none';
      }

      const midX = lineXAtY(pivotX, pivotY, tipX, tipY, h * 0.45);
      const theme: 'white' | 'black' = midX > w * 0.5 ? 'black' : 'white';
      if (theme !== lastTheme) {
        lastTheme = theme;
        onThemeChange?.(theme);
      }
    };

    const step = (ts: number) => {
      if (!lastTs) lastTs = ts;
      let dt = (ts - lastTs) / 1000;
      lastTs = ts;
      dt = Math.min(dt, 0.033);

      if (!reduced && !dragging) {
        const g = 18.5;
        const L = Math.max(length / 150, 1.8);
        const acc = -(g / L) * Math.sin(angle);
        velocity += acc * dt;
        velocity *= 0.9992;
        angle += velocity * dt;

        // Keep a wide arc so the wipe travels across the full page width
        if (Math.abs(angle) > maxAngle) {
          angle = Math.sign(angle) * maxAngle;
          velocity *= -0.55;
        }

        if (Math.abs(velocity) < 0.08 && Math.abs(angle) < maxAngle * 0.35) {
          velocity += angle >= 0 ? 0.22 : -0.22;
        }
      }

      render();
      raf = window.requestAnimationFrame(step);
    };

    const pointerToAngle = (clientX: number, clientY: number) => {
      const pivotVX = rootLeft + pivotX;
      const pivotVY = rootTop + pivotY;
      return Math.atan2(clientX - pivotVX, clientY - pivotVY);
    };

    let prevAngle = angle;
    let prevTime = performance.now();

    const onPointerDown = (e: PointerEvent) => {
      if (reduced || !finePointer) return;
      dragging = true;
      velocity = 0;
      grabRef.current?.setPointerCapture(e.pointerId);
      prevAngle = pointerToAngle(e.clientX, e.clientY);
      angle = prevAngle;
      prevTime = performance.now();
      overlayRef.current?.classList.add('is-dragging');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const next = pointerToAngle(e.clientX, e.clientY);
      const now = performance.now();
      const dt = Math.max((now - prevTime) / 1000, 0.001);
      velocity = (next - prevAngle) / dt;
      angle = next;
      prevAngle = next;
      prevTime = now;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      velocity = Math.max(-5.2, Math.min(5.2, velocity * 0.9));
      angle = Math.max(-maxAngle, Math.min(maxAngle, angle));
      grabRef.current?.releasePointerCapture(e.pointerId);
      overlayRef.current?.classList.remove('is-dragging');
    };

    let cancelled = false;
    const ro = new ResizeObserver(() => {
      measure();
      render();
    });

    const boot = async () => {
      video.muted = true;
      video.playsInline = true;
      await prepareSprite();
      if (cancelled) return;

      measure();
      if (reduced) {
        angle = -maxAngle * 0.35;
        velocity = 0;
        render();
      } else {
        angle = -maxAngle * 0.85;
        velocity = 0.65;
        render();
        raf = window.requestAnimationFrame(step);
      }

      ro.observe(root);
      window.addEventListener('scroll', render, { passive: true });

      const grab = grabRef.current;
      grab?.addEventListener('pointerdown', onPointerDown);
      grab?.addEventListener('pointermove', onPointerMove);
      grab?.addEventListener('pointerup', onPointerUp);
      grab?.addEventListener('pointercancel', onPointerUp);
    };

    void boot();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', render);
      const grab = grabRef.current;
      grab?.removeEventListener('pointerdown', onPointerDown);
      grab?.removeEventListener('pointermove', onPointerMove);
      grab?.removeEventListener('pointerup', onPointerUp);
      grab?.removeEventListener('pointercancel', onPointerUp);
    };
  }, [onThemeChange]);

  return (
    <div ref={rootRef} className="b-hero_wipe-scene">
      <div ref={wipeRef} className="b-hero_wipe" aria-hidden="true" />
      <div className="b-hero_wipe-glow" aria-hidden="true" />

      <div className="b-hero_wipe-lines">
        <div ref={lightRef} className="b-hero_wipe-line b-hero_wipe-line--light">
          <div className="wrapper b-hero_about__head b-hero_wipe-content">{children('light')}</div>
        </div>
        <div ref={darkRef} className="b-hero_wipe-line b-hero_wipe-line--dark" aria-hidden="true">
          <div className="wrapper b-hero_about__head b-hero_wipe-content">{children('dark')}</div>
        </div>
      </div>

      <div ref={overlayRef} className="b-hero_wipe-overlay" aria-hidden="true">
        <div ref={shadowRef} className="b-hero_wipe-shadow" />

        <div ref={figureRef} className="b-hero_wipe-figure">
          <canvas ref={canvasRef} className="b-hero_wipe-figure__canvas" />
          {/* Hidden source — frozen + keyed into the canvas so only one swing drives the wipe */}
          <video
            ref={videoRef}
            className="b-hero_wipe-figure__video"
            src="/video.mp4"
            muted
            playsInline
            preload="auto"
          />
        </div>

        <span ref={grabRef} className="b-hero_wipe-grab" />
      </div>
    </div>
  );
}
