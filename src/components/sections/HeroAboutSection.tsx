import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HERO_DATA } from '../../data/aboutData';
import { BreadcrumbArrowIcon } from '../common/Button';
import { Icon3D, type Icon3DName } from '../common/Icon3D';
import { HeroPendulum, type WipeLayer } from './HeroPendulum';

const HERO_PILLARS: Array<{ label: string; icon: Icon3DName; accent: string }> = [
  { label: 'Python & Django', icon: 'terminal', accent: '#ff6824' },
  { label: 'React & Cloud', icon: 'cloud', accent: '#00a1ff' },
  { label: '7 Payment Rails', icon: 'currency', accent: '#00ecc5' },
  { label: 'RBAC · MFA Auth', icon: 'shield', accent: '#ff6824' },
];

function HeroCopy({ layer }: { layer: WipeLayer }) {
  const iconTheme = layer === 'light' ? 'light' : 'dark';

  return (
    <>
      <nav className="c-breadcrumbs upper ibm-plex b-hero_wipe-crumb" aria-label={layer === 'light' ? 'Breadcrumb' : undefined}>
        <BreadcrumbArrowIcon />
        <span className="c-breadcrumbs__title" aria-current={layer === 'light' ? 'page' : undefined}>
          {HERO_DATA.breadcrumb}
        </span>
      </nav>

      <h1 className="b-hero_about__heading art-db b-hero_wipe-name">
        <span className="b-hero_wipe-name__line inline-block">{HERO_DATA.headingLine1}</span>
        <br />{' '}
        <span className="b-hero_wipe-name__line inline-block">{HERO_DATA.headingLine2}</span>
      </h1>

      <div className="b-hero_wipe-pillars hidden sm:flex flex-wrap items-center justify-center gap-[1rem] mt-[2rem]">
        {HERO_PILLARS.map((item) => (
          <span key={item.label} className="b-hero_wipe-chip">
            <Icon3D name={item.icon} accent={item.accent} size="sm" theme={iconTheme} />
            <span className="ibm-plex upper text-[1rem] tracking-[0.04em]">{item.label}</span>
          </span>
        ))}
      </div>
    </>
  );
}

export function HeroAboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [theme, setTheme] = useState<'white' | 'black'>('black');

  const onThemeChange = useCallback((next: 'white' | 'black') => {
    setTheme(next);
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let playIntroTimer: number | null = null;
    let introListener: (() => void) | null = null;

    const ctx = gsap.context(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const names = gsap.utils.toArray<HTMLElement>('.b-hero_wipe-name', section);
      const lines = gsap.utils.toArray<HTMLElement>('.b-hero_wipe-name__line', section);
      const fades = gsap.utils.toArray<HTMLElement>(
        '.b-hero_wipe-crumb, .b-hero_wipe-pillars',
        section
      );

      gsap.set([...names, ...fades], { autoAlpha: 0 });
      if (lines.length) gsap.set(lines, { clipPath: 'inset(-15% 100% -15% 0%)' });

      const intro = gsap.timeline({
        paused: true,
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          if (lines.length) gsap.set(lines, { clearProps: 'clipPath' });
          gsap.set([...names, ...fades], { clearProps: 'opacity,visibility' });
        },
      });

      intro.set(names, { autoAlpha: 1 }, 0);
      if (lines.length) {
        intro.fromTo(
          lines,
          { clipPath: 'inset(-15% 100% -15% 0%)' },
          {
            clipPath: 'inset(-15% -5% -15% 0%)',
            duration: 0.7,
            ease: 'power2.inOut',
            stagger: 0.1,
          },
          0
        );
      }
      intro.to(
        fades,
        { autoAlpha: 1, duration: 0.8, ease: 'power2.out', stagger: 0.05 },
        0.5
      );

      const triggerIntro = () => {
        if (playIntroTimer !== null) {
          window.clearTimeout(playIntroTimer);
          playIntroTimer = null;
        }
        intro.play();
      };

      if (document.documentElement.classList.contains('is-loading')) {
        introListener = triggerIntro;
        window.addEventListener('loader:finished', triggerIntro, { once: true });
        playIntroTimer = window.setTimeout(triggerIntro, 5200);
      } else {
        intro.play(0);
      }
    }, sectionRef);

    return () => {
      if (playIntroTimer !== null) window.clearTimeout(playIntroTimer);
      if (introListener) window.removeEventListener('loader:finished', introListener);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="b-hero_about b-hero_wipe-root"
      data-color={theme}
    >
      <HeroPendulum onThemeChange={onThemeChange}>
        {(layer) => <HeroCopy layer={layer} />}
      </HeroPendulum>
    </section>
  );
}
