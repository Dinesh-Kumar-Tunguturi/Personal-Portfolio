export interface SectionTitleProps {
  eyebrow: string;
  lead: string;
  accent: string;
  theme?: 'light' | 'dark';
  align?: 'left' | 'center' | 'right';
  className?: string;
}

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
        {lead} <span className="c-section-title__accent">{accent}</span>
      </h2>
    </div>
  );
}
