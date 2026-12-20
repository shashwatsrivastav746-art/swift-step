import { useId } from "react";

// Original SVG shoe illustration - koi external image nahi chahiye
export default function ShoeArt({ main = "#ff5a36", accent = "#1b1b1f", className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 400 220" role="img" aria-label="Sport shoe">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={main} />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
      </defs>
      {/* sole */}
      <path d="M22 168 Q20 190 52 192 L360 192 Q388 190 384 166 L372 150 L40 150 Z" fill="#f4f4f6" />
      <path d="M30 176 L376 176" stroke="#d8d8de" strokeWidth="4" strokeLinecap="round" />
      {/* upper */}
      <path
        d="M40 150 C38 110 54 88 84 84 C112 80 124 60 134 40 C140 28 156 28 164 40 C178 62 214 78 258 92 C310 108 360 122 372 150 Z"
        fill={`url(#g${id})`}
      />
      {/* swoosh stripe */}
      <path d="M70 140 C130 130 210 118 330 138" stroke="#fff" strokeOpacity=".85" strokeWidth="9" strokeLinecap="round" fill="none" />
      {/* laces */}
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeOpacity=".9">
        <path d="M150 56 L176 72" />
        <path d="M164 74 L190 88" />
        <path d="M180 90 L208 100" />
      </g>
      {/* heel tab */}
      <path d="M40 150 C38 122 44 104 60 92" stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
