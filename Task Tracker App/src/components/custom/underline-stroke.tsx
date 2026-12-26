import type { CSSProperties } from "react";

export function UnderlineStroke({
  className,
  style,
}: {
  className: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 300 18"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* <path d="M0 11 C54 4, 98 16, 148 9 S244 6, 300 10" pathLength="1" /> */}
      <path
        d="M0 11 C54 4, 98 16, 148 9 S244 6, 300 10"
        pathLength="1"
        fill="none"
        stroke="#e7000b"
        strokeWidth="3"
        strokeLinecap="round"
        // vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
