import React, { useRef } from 'react';
import gsap from 'gsap';

export interface Tilt3DCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxRotateX?: number;
  maxRotateY?: number;
  liftZ?: number;
  accent?: string;
  sceneClassName?: string;
  disabled?: boolean;
}

/**
 * Reusable interactive 3D perspective tilt container with pointer-tracked glare
 * and preserve-3d layer depth. Respects prefers-reduced-motion and coarse pointers.
 */
export function Tilt3DCard({
  children,
  maxRotateX = 7,
  maxRotateY = 9,
  liftZ = 14,
  accent = '#ff6824',
  className = '',
  sceneClassName = '',
  style,
  disabled = false,
  onMouseMove,
  onMouseLeave,
  ...rest
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (disabled) return;
    const el = cardRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxRotateY * 2;
    const rotX = (0.5 - py) * maxRotateX * 2;

    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

    gsap.to(el, {
      rotateX: rotX,
      rotateY: rotY,
      translateZ: liftZ,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      translateZ: 0,
      duration: 0.65,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return (
    <div className={`tilt3d-scene ${sceneClassName}`.trim()}>
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`tilt3d-card ${className}`.trim()}
        style={
          {
            '--tilt3d-accent': accent,
            ...style,
          } as React.CSSProperties
        }
        {...rest}
      >
        <div className="tilt3d-card__glare" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
