import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Header } from './components/layout/Header';
import { SearchDrawer } from './components/layout/SearchDrawer';
import { MobileNavDrawer } from './components/layout/MobileNavDrawer';
import { Footer } from './components/layout/Footer';
import { HeroAboutSection } from './components/sections/HeroAboutSection';
import { WhoWeAreSection } from './components/sections/WhoWeAreSection';
import { HistoryTimelineSection } from './components/sections/HistoryTimelineSection';
import { OurStorySection } from './components/sections/OurStorySection';
import { CommunityGallerySection } from './components/sections/CommunityGallerySection';
import { LocationsSection } from './components/sections/LocationsSection';
import { ContactSection } from './components/sections/ContactSection';
import { InitialLoader } from './components/common/InitialLoader';
import { ScrollStep } from './utils/scrollStep';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [headerTheme, setHeaderTheme] = useState<'white' | 'black'>('white');
  const [storyThemeOverride, setStoryThemeOverride] = useState<'white' | 'black' | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerWordmarkRef = useRef<SVGSVGElement | null>(null);

  const handleStoryTheme = useCallback((color: 'white' | 'black') => {
    setStoryThemeOverride(color);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    if (ScrollStep.holder) {
      lenis.scrollTo(ScrollStep.holder.trigger, { immediate: true, force: true });
      lenis.stop();
    }

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Match motiveone.com Barba-style page transition & Lenis same-page smooth scroll
    let transitionRunning = false;
    const IN_PAGE_SECTION_HASHES = new Set([
      '#about',
      '#experience',
      '#skills',
      '#projects',
      '#education',
      '#footer',
      '#contact',
    ]);

    const runPageTransition = (targetHref: string) => {
      if (transitionRunning || document.documentElement.classList.contains('is-loading')) return;
      const mainEl = document.getElementById('main');
      if (!mainEl) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetEl =
        targetHref.startsWith('#') && targetHref.length > 1
          ? document.querySelector(targetHref)
          : null;
      const destY = targetEl
        ? Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY)
        : 0;

      if (reduced) {
        window.scrollTo(0, destY);
        return;
      }

      transitionRunning = true;
      window.dispatchEvent(new CustomEvent('transition:start', { detail: { href: targetHref } }));
      document.documentElement.classList.add('is-transitioning');
      lenis.stop();

      const clone = mainEl.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.className = 'page-transition-clone';
      clone.style.top = `${-window.scrollY}px`;
      document.body.appendChild(clone);

      gsap.set(mainEl, { autoAlpha: 0 });

      const leaveTl = gsap.timeline();
      leaveTl.to(clone, {
        filter: 'blur(6px)',
        scale: 0.95,
        rotateX: 4,
        z: -140,
        opacity: 0.35,
        duration: 0.72,
        ease: 'power2.out',
      });

      leaveTl.then(() => {
        window.scrollTo(0, destY);
        gsap.set(mainEl, {
          y: window.innerHeight * 0.72,
          z: -90,
          rotateX: -4,
          autoAlpha: 1,
          position: 'relative',
          zIndex: 3,
          transformOrigin: 'center top',
        });

        gsap
          .timeline({
            onComplete: () => {
              gsap.set(mainEl, { clearProps: 'transform,position,zIndex,opacity,visibility' });
              clone.remove();
              document.documentElement.classList.remove('is-transitioning');
              ScrollTrigger.refresh();
              lenis.start();
              ScrollStep.instances.forEach((inst) => inst.standUp());
              transitionRunning = false;
              window.dispatchEvent(new CustomEvent('page:settled'));
            },
          })
          .to(mainEl, {
            y: 0,
            z: 0,
            rotateX: 0,
            duration: 0.9,
            ease: 'power3.inOut',
          });
      });
    };

    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank') return;
      const rawHref = anchor.getAttribute('href');
      if (!rawHref || !rawHref.startsWith('#')) return;

      e.preventDefault();
      if (rawHref.startsWith('#project-')) {
        const projectId = rawHref.replace('#project-', '');
        const projectsEl = document.getElementById('projects');
        if (projectsEl) {
          window.dispatchEvent(new CustomEvent('transition:samepage'));
          ScrollStep.travel(
            () =>
              new Promise<void>((resolve) => {
                lenis.scrollTo(projectsEl, { duration: 0.9, onComplete: () => resolve() });
              })
          );
        }
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('open:project', { detail: { id: projectId } }));
        }, 250);
        return;
      }

      if (rawHref === '#top') {
        if (window.scrollY > 40) {
          window.dispatchEvent(new CustomEvent('transition:samepage'));
          ScrollStep.travel(
            () =>
              new Promise<void>((resolve) => {
                lenis.scrollTo(0, { duration: 1.1, onComplete: () => resolve() });
              })
          );
        } else {
          runPageTransition('#top');
        }
        return;
      }

      if (IN_PAGE_SECTION_HASHES.has(rawHref)) {
        const dest = document.querySelector(rawHref);
        if (dest) {
          window.dispatchEvent(new CustomEvent('transition:samepage'));
          ScrollStep.travel(
            () =>
              new Promise<void>((resolve) => {
                lenis.scrollTo(dest as HTMLElement, { duration: 1.1, onComplete: () => resolve() });
              })
          );
          return;
        }
      }

      runPageTransition(rawHref);
    };

    document.addEventListener('click', onAnchorClick);

    const onScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const colorEls = Array.from(document.querySelectorAll<HTMLElement>('[data-color]'));
      for (let i = colorEls.length - 1; i >= 0; i--) {
        const el = colorEls[i];
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) {
          const next = el.dataset.color as 'white' | 'black' | undefined;
          if (next === 'white' || next === 'black') {
            setHeaderTheme(next);
          }
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const colorSections = gsap.utils.toArray<HTMLElement>('[data-color]');
    const triggers = colorSections.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 36px',
        end: 'bottom 36px',
        onEnter: () => {
          setStoryThemeOverride(null);
          setHeaderTheme((el.dataset.color as 'white' | 'black') || 'black');
        },
        onEnterBack: () => {
          setStoryThemeOverride(null);
          setHeaderTheme((el.dataset.color as 'white' | 'black') || 'black');
        },
      })
    );

    ScrollTrigger.refresh();

    return () => {
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('scroll', onScroll);
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const effectiveTheme = storyThemeOverride ?? headerTheme;

  return (
    <>
      <InitialLoader />
      <Header
        theme={effectiveTheme}
        isScrolled={isScrolled}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        headerWordmarkRef={headerWordmarkRef}
      />

      <SearchDrawer isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main id="main">
        <HeroAboutSection />
        <WhoWeAreSection />
        <OurStorySection onThemeChange={handleStoryTheme} />
        <CommunityGallerySection />
        <LocationsSection />
        <HistoryTimelineSection />
        <ContactSection />
      </main>

      <Footer headerWordmarkRef={headerWordmarkRef} />
    </>
  );
}

export default App;
