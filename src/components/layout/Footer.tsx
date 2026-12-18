import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FOOTER_DATA } from '../../data/navigation';
import { Icon3D, type Icon3DName } from '../common/Icon3D';
import { MotiveWordmarkSvg } from '../common/MotiveLogo';

const FOOTER_CONTACTS: {
  label: string;
  value: string;
  href: string;
  icon: Icon3DName;
  accent: string;
  external?: boolean;
}[] = [
  {
    label: FOOTER_DATA.emailLabel,
    value: FOOTER_DATA.emailAddress,
    href: `mailto:${FOOTER_DATA.emailAddress}`,
    icon: 'email',
    accent: '#ff6824',
  },
  {
    label: FOOTER_DATA.phoneLabel,
    value: FOOTER_DATA.phoneNumber,
    href: `tel:${FOOTER_DATA.phoneNumber}`,
    icon: 'phone',
    accent: '#00a1ff',
  },
  {
    label: 'LINKEDIN',
    value: 'LinkedIn profile',
    href: FOOTER_DATA.linkedinUrl,
    icon: 'linkedin',
    accent: '#4db3ff',
    external: true,
  },
  {
    label: 'GITHUB',
    value: 'GitHub profile',
    href: FOOTER_DATA.githubUrl,
    icon: 'github',
    accent: '#ffffff',
    external: true,
  },
];

gsap.registerPlugin(ScrollTrigger);

interface FooterProps {
  headerWordmarkRef: React.RefObject<SVGSVGElement | null>;
}

export function Footer({ headerWordmarkRef }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const footerWordmarkRef = useRef<SVGSVGElement | null>(null);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    const startSvg = headerWordmarkRef.current;
    const finalSvg = footerWordmarkRef.current;
    if (!footer || !startSvg || !finalSvg) return;

    const ctx = gsap.context(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set(finalSvg, { opacity: 1 });
        return;
      }

      let startRect = { top: 0, left: 0, width: 84 };
      let finalRect = { docTop: 0, left: 20, width: 1400 };
      let resetTl: gsap.core.Timeline | null = null;

      const measure = () => {
        resetTl?.kill();
        gsap.set(startSvg, { clearProps: 'transform,transformOrigin' });
        const s = startSvg.getBoundingClientRect();
        const f = finalSvg.getBoundingClientRect();
        startRect = { top: s.top, left: s.left, width: s.width || 84 };
        finalRect = {
          docTop: f.top + window.scrollY,
          left: f.left,
          width: f.width || 1400,
        };
      };

      measure();

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: 'top 60%',
          end: 'bottom bottom',
          scrub: 0.25,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
          onUpdate: (self) => {
            startSvg.classList.toggle('is-flying', self.progress > 0 && self.progress < 0.99);
            const arrived = self.progress >= 0.99;
            gsap.set(finalSvg, { opacity: arrived ? 1 : 0 });
            gsap.set(startSvg, { opacity: arrived ? 0 : 1 });
          },
          onLeaveBack: () => {
            startSvg.classList.remove('is-flying');
            gsap.set(finalSvg, { opacity: 0 });
            gsap.set(startSvg, { opacity: 1 });
          },
        },
      });

      tl.fromTo(
        startSvg,
        { x: 0, y: 0, scale: 1, transformOrigin: '0 0' },
        {
          y: () => {
            const endScroll = document.documentElement.scrollHeight - window.innerHeight;
            return finalRect.docTop - endScroll - startRect.top;
          },
          x: () => finalRect.left - startRect.left,
          scale: () => finalRect.width / startRect.width,
          transformOrigin: '0 0',
          duration: 1,
          ease: 'power1.out',
          force3D: false,
        }
      );

      const onTransitionStart = () => {
        tl.scrollTrigger?.disable(false);
        resetTl = gsap
          .timeline({
            onComplete: () => {
              gsap.set(startSvg, { clearProps: 'transform,opacity,transformOrigin' });
              startSvg.classList.remove('is-flying');
              tl.scrollTrigger?.enable(false);
            },
          })
          .to(startSvg, { x: 0, y: 0, scale: 1, duration: 0.5, ease: 'power2.inOut', force3D: false }, 0)
          .to(startSvg, { opacity: 1, duration: 0.25, ease: 'power1.out' }, 0)
          .to(finalSvg, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 0);
      };
      window.addEventListener('transition:start', onTransitionStart);

      return () => {
        window.removeEventListener('transition:start', onTransitionStart);
        resetTl?.kill();
      };
    }, footerRef);

    return () => ctx.revert();
  }, [headerWordmarkRef]);

  return (
    <footer id="footer" ref={footerRef} className="footer" data-color="white">
      <div className="wrapper">
        <div className="footer__logo-heading">
          <MotiveWordmarkSvg svgRef={footerWordmarkRef} />
        </div>

        <nav className="footer__connect" aria-label="Contact and social links">
          {FOOTER_CONTACTS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="footer__card"
              {...(item.external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              <Icon3D name={item.icon} accent={item.accent} size="sm" theme="dark" />
              <span className="footer__card__body">
                <span className="footer__card__label ibm-plex upper">{item.label}</span>
                <span className="footer__card__value art-m">{item.value}</span>
              </span>
            </a>
          ))}
        </nav>

        <div className="footer__bottom grey-40 art-m">
          <p className="footer__copy">{FOOTER_DATA.copyright}</p>
          <div className="footer__legal">
            {FOOTER_DATA.legalLinks.map((link) => (
              <a key={link.label} href={link.href} className="footer__legal__link">
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
