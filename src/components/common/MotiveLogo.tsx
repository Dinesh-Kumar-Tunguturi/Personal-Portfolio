import React from 'react';

export const MOTIVE_MARK_OUTER_PATH =
  'M44 14H284C438 14 546 118 546 267C546 416 438 520 284 520H44C26 520 14 508 14 490V44C14 26 26 14 44 14Z';

export const MOTIVE_MARK_INNER_PATH =
  'M162 146C152 146 146 152 146 162V372C146 382 152 388 162 388H274C354 388 408 338 408 267C408 196 354 146 274 146H162Z';

export const MOTIVE_MARK_PATH = `${MOTIVE_MARK_OUTER_PATH} ${MOTIVE_MARK_INNER_PATH}`;

export function MotiveMarkSvg({
  className = '',
  fillOpacity = 1,
  stroke = 'none',
  strokeWidth = 0,
}: {
  className?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 560 534"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d={MOTIVE_MARK_PATH}
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </svg>
  );
}

export function MotiveWordmarkSvg({
  className = '',
  svgRef,
}: {
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}) {
  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1120 314"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <text
        x="560"
        y="258"
        textAnchor="middle"
        textLength="1060"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{
          fontFamily: "'Instrument Sans', sans-serif",
          fontWeight: 600,
          fontSize: '295px',
          letterSpacing: '-8px',
        }}
      >
        DINESH
      </text>
    </svg>
  );
}
