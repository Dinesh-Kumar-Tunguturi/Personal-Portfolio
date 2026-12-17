export function DiagonalArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 8 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: '0.8rem', height: '0.8rem', flexShrink: 0 }}
    >
      <path
        d="M0.455383 7.45782L7.26886 0.644347M1.80072 0.644348L7.26886 0.644347L7.26886 6.11249"
        stroke="currentColor"
        strokeWidth="1.28885"
      />
    </svg>
  );
}

export function BreadcrumbArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 9 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0.599609 0V8H8.09961M5.09961 11L8.09961 8L5.09961 5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

interface ActionButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: 'solid-white' | 'solid-black' | 'solid-grey' | 'transparent-black';
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  /** When set, triggers a file download (string becomes the saved filename). */
  download?: boolean | string;
}

export function ActionButton({
  label,
  href,
  onClick,
  variant = 'solid-white',
  className = '',
  ariaLabel,
  external = false,
  download,
}: ActionButtonProps) {
  const variantClass =
    variant === 'solid-white'
      ? 'c-button__solid--white'
      : variant === 'solid-black'
        ? 'c-button__solid--black'
        : variant === 'solid-grey'
          ? 'c-button__solid--grey'
          : 'c-button__transparent--black';

  const content = (
    <>
      <span className="c-button__label">{label}</span>
      <DiagonalArrowIcon />
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        download={download === true ? true : download || undefined}
        className={`${variantClass} ${className}`.trim()}
        aria-label={ariaLabel}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${variantClass} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}
