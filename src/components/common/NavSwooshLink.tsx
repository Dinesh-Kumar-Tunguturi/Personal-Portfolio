import React from 'react';

interface NavSwooshLinkProps {
  label: string;
  href: string;
  className?: string;
  isActive?: boolean;
  ariaExpanded?: boolean;
  onClick?: () => void;
}

/**
 * Color-swoosh nav link (Get Hyped–style):
 * dual fill panels sweep in; label flips out and cream text flips in.
 */
export function NavSwooshLink({
  label,
  href,
  className = '',
  isActive = false,
  ariaExpanded,
  onClick,
}: NavSwooshLinkProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={`nav-swoosh ${isActive ? 'is-active' : ''} ${className}`.trim()}
      aria-expanded={ariaExpanded}
      aria-current={isActive ? 'page' : undefined}
    >
      <span className="nav-swoosh__bg" aria-hidden="true">
        <span className="nav-swoosh__bg-inner is-first" />
        <span className="nav-swoosh__bg-inner is-second" />
      </span>
      <span className="nav-swoosh__inner" data-text={label}>
        <span className="nav-swoosh__text">{label}</span>
      </span>
    </a>
  );
}
