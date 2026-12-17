import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  TIMELINE_MILESTONES,
  SCRUB_MIN_YEAR,
  SCRUB_MAX_YEAR,
  SCRUB_YEARS,
} from '../../data/timelineData';
import { SectionTitle } from '../common/SectionTitle';
import { Icon3D } from '../common/Icon3D';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_TICKS = 60;
const ARC_SPAN_DEG = 64; // rotary span across 2020 -> 2025

function yearToAngle(year: number): number {
  const pct = (year - SCRUB_MIN_YEAR) / (SCRUB_MAX_YEAR - SCRUB_MIN_YEAR);
  return pct * ARC_SPAN_DEG;
}

export function HistoryTimelineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const dialRingRef = useRef<HTMLDivElement>(null);
  const yearDisplayRef = useRef<HTMLDivElement>(null);
  const degreeCopyRef = useRef<HTMLDivElement>(null);
  const lastIdxRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartProgressRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [dialProgress, setDialProgress] = useState(0); // 0..1 continuous rotation progress

  const active = TIMELINE_MILESTONES[activeIndex] ?? TIMELINE_MILESTONES[0];

  const selectDegree = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(TIMELINE_MILESTONES.length - 1, nextIdx));
    const targetYear = TIMELINE_MILESTONES[clamped].year;
    const pct = (targetYear - SCRUB_MIN_YEAR) / (SCRUB_MAX_YEAR - SCRUB_MIN_YEAR);
    if (lastIdxRef.current !== clamped && yearDisplayRef.current) {
      gsap.fromTo(
        yearDisplayRef.current,
        { y: clamped > lastIdxRef.current ? 28 : -28, opacity: 0.25 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
      );
    }
    if (lastIdxRef.current !== clamped && degreeCopyRef.current) {
      gsap.fromTo(
        degreeCopyRef.current,
        { opacity: 0.25, y: 18, rotateX: 8 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
      );
    }
    lastIdxRef.current = clamped;
    setActiveIndex(clamped);
    setDialProgress(pct);
  };

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.45,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const idx = self.progress >= 0.35 ? 1 : 0;
          setDialProgress(Math.min(0.6, self.progress * 0.95));
          if (idx !== lastIdxRef.current) {
            if (yearDisplayRef.current) {
              gsap.fromTo(
                yearDisplayRef.current,
                { y: idx > lastIdxRef.current ? 28 : -28, opacity: 0.25 },
                { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
              );
            }
            lastIdxRef.current = idx;
            setActiveIndex(idx);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    dragStartYRef.current = e.clientY;
    dragStartProgressRef.current = dialProgress;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dy = (dragStartYRef.current - e.clientY) / 220;
    const nextPct = Math.max(0, Math.min(1, dragStartProgressRef.current + dy));
    setDialProgress(nextPct);
    const nextIdx = nextPct >= 0.38 ? 1 : 0;
    if (nextIdx !== lastIdxRef.current) {
      lastIdxRef.current = nextIdx;
      setActiveIndex(nextIdx);
    }
  };

  const handleDialPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore pointer release
    }
  };

  // Current dial rotation places the active milestone cleanly along the 0deg horizontal pointer line
  const rotationDeg = -(dialProgress * ARC_SPAN_DEG);

  return (
    <section
      id="education"
      ref={sectionRef}
      className="era-dial bg-grey-8 black"
      data-color="black"
    >
      <div className="era-dial__stage">
        <div className="era-dial__shell">
          {/* Left Curved Semicircle Backdrop (moody photo + dark obsidian portfolio color grade) */}
          <div className="era-dial__left-bg" aria-hidden="true">
            {TIMELINE_MILESTONES.map((deg, idx) => (
              <img
                key={deg.id}
                src={deg.image}
                alt={deg.imageAlt}
                className={`era-dial__left-photo era-dial__left-photo--${deg.mediaType} ${activeIndex === idx ? 'is-active' : ''}`.trim()}
              />
            ))}
            <div className="era-dial__left-grid" />
            <div className="era-dial__left-tint" />
          </div>

          <div className="era-dial__left-clip">
            <div className="era-dial__left-content">
              <div ref={degreeCopyRef} className="era-dial__degree-copy" key={active.id}>
                <div className="flex items-center gap-[1.1rem] mb-[1.4rem]">
                  <Icon3D name={active.icon} accent="#ff6824" size="md" float />
                  <p className="ibm-plex upper text-[1.1rem] tracking-[0.06em] text-[#ff6824]">
                    {active.institution}
                  </p>
                </div>
                <h3 className="art-db text-[2.8rem] sm:text-[3.5rem] leading-[1.08] tracking-[-0.06rem] text-white max-w-[40rem] mb-[1.6rem]">
                  {active.title}
                </h3>
                <p className="art-m text-[1.5rem] sm:text-[1.7rem] leading-[1.45] text-white/75 max-w-[42rem] mb-[2rem]">
                  {active.content}
                </p>

                <div className="flex flex-wrap gap-[0.6rem] mb-[2.4rem]">
                  {active.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="ibm-plex upper text-[1rem] leading-[1.25rem] text-white/85 rounded-[0.4rem] border border-white/15 bg-white/[0.06] px-[0.85rem] py-[0.38rem]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-[2.4rem] max-w-[38rem] pt-[2rem] border-t border-white/10">
                  {active.stats.map((st) => (
                    <div key={st.label}>
                      <p className="art-db text-[3rem] sm:text-[3.8rem] leading-none tracking-[-0.08rem] text-white mb-[0.5rem]">
                        {st.value}
                      </p>
                      <p className="ibm-plex upper text-[1rem] tracking-[0.04em] text-white/50">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="ibm-plex upper text-[1rem] tracking-[0.05em] text-white/45 mt-[3rem]">
                CREDENTIAL ARCHIVE · ACADEMIC FOUNDATION &amp; POSTGRADUATE STUDIES
              </p>
            </div>
          </div>

          {/* Center Spinning Rotary Dial Ring (SVG Ticks + Draggable Wheel + Red Knob) */}
          <div
            ref={dialRingRef}
            className="era-dial__wheel"
            onPointerDown={handleDialPointerDown}
            onPointerMove={handleDialPointerMove}
            onPointerUp={handleDialPointerUp}
            onPointerCancel={handleDialPointerUp}
            role="slider"
            aria-label="Education Era Dial"
            aria-valuemin={SCRUB_MIN_YEAR}
            aria-valuemax={SCRUB_MAX_YEAR}
            aria-valuenow={active.year}
          >
            {/* Rotating SVG Ring of Radial Ticks & Year Numerals */}
            <svg
              viewBox="-60 -60 1020 1020"
              className="era-dial__svg"
              style={{
                transform: `rotate(${rotationDeg}deg)`,
              }}
              aria-hidden="true"
            >
              {/* Outer & Inner Dial Rings */}
              <circle
                cx="450"
                cy="450"
                r="420"
                fill="none"
                stroke="rgba(17,17,17,0.18)"
                strokeWidth="1.2"
              />
              <circle
                cx="450"
                cy="450"
                r="348"
                fill="none"
                stroke="rgba(17,17,17,0.14)"
                strokeWidth="1.2"
              />

              {/* Radial Ticks centered around 0deg right-horizontal */}
              {Array.from({ length: TOTAL_TICKS }, (_, i) => {
                const angle = (i - 10) * 3.2; // spans sweep smoothly across right visible arc
                const isMajor = i % 5 === 0;
                const rad = (angle * Math.PI) / 180;
                const rInner = isMajor ? 348 : 374;
                const rOuter = 420;
                const x1 = 450 + Math.cos(rad) * rInner;
                const y1 = 450 + Math.sin(rad) * rInner;
                const x2 = 450 + Math.cos(rad) * rOuter;
                const y2 = 450 + Math.sin(rad) * rOuter;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isMajor ? 'rgba(17,17,17,0.45)' : 'rgba(17,17,17,0.2)'}
                    strokeWidth={isMajor ? 1.4 : 1}
                  />
                );
              })}

              {/* Year Markers Positioned Along the Arc */}
              {SCRUB_YEARS.map((yr) => {
                const ang = yearToAngle(yr);
                const rad = (ang * Math.PI) / 180;
                const x = 450 + Math.cos(rad) * 436;
                const y = 450 + Math.sin(rad) * 436;
                const x1 = 450 + Math.cos(rad) * 348;
                const y1 = 450 + Math.sin(rad) * 348;
                const x2 = 450 + Math.cos(rad) * 426;
                const y2 = 450 + Math.sin(rad) * 426;
                const isSelected = yr === active.year;
                return (
                  <g key={yr}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isSelected ? '#111111' : 'rgba(17,17,17,0.5)'}
                      strokeWidth={isSelected ? 2.2 : 1.3}
                    />
                    <text
                      x={x}
                      y={y - 12}
                      fill="#111111"
                      fillOpacity={isSelected ? 1 : 0.48}
                      fontSize="14"
                      fontFamily="'IBM Plex Mono', monospace"
                      fontWeight={isSelected ? 600 : 400}
                      dominantBaseline="auto"
                      transform={`rotate(${ang}, ${x}, ${y - 12})`}
                    >
                      {yr}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Fixed Center Horizontal Indicator Crosshair + Tactile Red Knob */}
            <div className="era-dial__needle">
              <span className="era-dial__needle-line era-dial__needle-line--left" />
              <button
                type="button"
                onClick={() => selectDegree((activeIndex + 1) % TIMELINE_MILESTONES.length)}
                className="era-dial__knob"
                aria-label="Cycle education credential"
                title="Click or scroll to rotate Era Dial"
              >
                <svg viewBox="0 0 12 16" fill="none" className="w-[1.1rem] h-[1.4rem]">
                  <path
                    d="M6 1L2.5 4.5M6 1L9.5 4.5M6 15L2.5 11.5M6 15L9.5 11.5"
                    stroke="#ffffff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span className="era-dial__needle-line era-dial__needle-line--right" />
            </div>
          </div>

          {/* Right Stage: Header Title, Giant Year Display & Step Controls */}
          <div className="era-dial__right">
            <div className="era-dial__right-top">
              <SectionTitle
                eyebrow="EDUCATION"
                lead="Academic foundations &"
                accent="postgraduate degrees."
                align="right"
                className="era-dial__section-title"
              />
              <p className="ibm-plex upper text-[1.1rem] tracking-[0.06em] text-[#111111]/65 mt-[1.2rem]">
                CREDENTIAL 0{activeIndex + 1} OF 0{TIMELINE_MILESTONES.length} · {active.period}
              </p>
            </div>

            <div ref={yearDisplayRef} className="era-dial__year-stage">
              <span className="era-dial__giant-year art-r">{active.year}</span>
              <p className="art-m text-[1.6rem] sm:text-[1.9rem] text-[#111111]/75 mt-[1.2rem]">
                {active.title} · {active.institution}
              </p>

              <div className="era-dial__cred-switcher">
                {TIMELINE_MILESTONES.map((deg, idx) => (
                  <button
                    key={deg.id}
                    type="button"
                    onClick={() => selectDegree(idx)}
                    className={`era-dial__cred-card ${activeIndex === idx ? 'is-active' : ''}`.trim()}
                  >
                    <Icon3D
                      name={deg.icon}
                      accent={activeIndex === idx ? '#e85515' : '#111111'}
                      size="sm"
                      theme="light"
                      float={activeIndex === idx}
                    />
                    <div className="min-w-0">
                      <p className="ibm-plex upper text-[0.95rem] text-[#111111]/55">
                        0{idx + 1} · {deg.period}
                      </p>
                      <p className="art-db text-[1.45rem] text-[#111111] truncate">{deg.shortTag}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="era-dial__right-bottom">
              {/* Scrub Year Selector Pills matching automated checks & quick clicks */}
              <div className="flex items-center gap-[1rem]">
                <span className="ibm-plex upper text-[1.1rem] font-medium text-[#111111]">
                  0{activeIndex + 1} / 0{TIMELINE_MILESTONES.length}
                </span>
                <div className="flex items-center gap-[0.6rem]">
                  {TIMELINE_MILESTONES.map((deg, idx) => (
                    <button
                      key={deg.id}
                      type="button"
                      onClick={() => selectDegree(idx)}
                      className={`era-dial__segment b-timeline__scrub__label ibm-plex upper ${
                        activeIndex === idx ? 'is-active' : ''
                      }`.trim()}
                      style={{ position: 'static', transform: 'none', opacity: 1 }}
                      aria-label={`Select ${deg.year} ${deg.title}`}
                    >
                      <span
                        className={`block h-[2px] w-[2.8rem] transition-colors ${
                          activeIndex === idx ? 'bg-[#ff6824]' : 'bg-[#111111]/25'
                        }`}
                      />
                      <span className="sr-only">{deg.year}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-[0.8rem]">
                <button
                  type="button"
                  onClick={() => selectDegree(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  className="era-dial__circle-btn"
                  aria-label="Previous degree"
                >
                  <svg viewBox="0 0 12 11" fill="none" className="w-[1.2rem] h-[1.1rem]">
                    <path d="M11.5 5.5H1M1 5.5L5.5 1M1 5.5L5.5 10" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => selectDegree(activeIndex + 1)}
                  disabled={activeIndex === TIMELINE_MILESTONES.length - 1}
                  className="era-dial__circle-btn"
                  aria-label="Next degree"
                >
                  <svg viewBox="0 0 12 11" fill="none" className="w-[1.2rem] h-[1.1rem]">
                    <path d="M0.5 5.5H11M11 5.5L6.5 1M11 5.5L6.5 10" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
