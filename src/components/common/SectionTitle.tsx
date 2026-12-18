import FoldText from './FoldText';

export interface SectionTitleProps {
  eyebrow: string;
  lead: string;
  accent: string;
  theme?: 'light' | 'dark';
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const FOLD = {
  foldStyle: 'paper' as const,
  splitBy: 'word' as const,
  hinge: 'top' as const,
  trigger: 'scroll' as const,
  foldAngle: 92,
  duration: 0.65,
  stagger: 0.045,
  staggerFrom: 'start' as const,
  ease: 'power3.out',
  hoverRefold: true,
  refoldRadius: 140,
  refoldAngle: 45,
  perspective: 700,
  creaseShading: 0.55,
  fontSize: 'inherit',
  fontWeight: 500,
};

export function SectionTitle({
  eyebrow,
  lead,
  accent,
  theme = 'light',
  align = 'left',
  className = '',
}: SectionTitleProps) {
  return (
    <div
      className={`c-section-title c-section-title--${theme} c-section-title--${align} ${className}`.trim()}
    >
      <p className="c-section-title__eyebrow ibm-plex upper">
        <span className="c-section-title__dot" aria-hidden="true" />
        <span>{eyebrow}</span>
      </p>
      <h2 className="c-section-title__heading">
        <FoldText text={lead} className="c-section-title__fold" color="currentColor" {...FOLD} />{' '}
        <FoldText
          text={accent}
          className="c-section-title__fold c-section-title__fold--accent"
          color="var(--section-accent)"
          {...FOLD}
        />
      </h2>
    </div>
  );
}
