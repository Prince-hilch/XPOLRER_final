import React, { useEffect, useState } from "react";

// AnimatedInnerSphere: glossy sphere with animated fluid blobs inside (SVG mask)
export const AnimatedInnerSphere = ({ size = 460 }) => {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf; const loop = () => { setT((v) => (v + 0.6) % 360); raf = requestAnimationFrame(loop); }; 
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!m.matches) raf = requestAnimationFrame(loop);
    return () => raf && cancelAnimationFrame(raf);
  }, []);
  const s = size; const cx = s/2; const cy = s/2; const r = s*0.46;
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-hidden>
      <defs>
        <radialGradient id="gCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0ea5a4" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#0ea5a4" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0ea5a4" stopOpacity="0" />
        </radialGradient>
        <filter id="glassBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <clipPath id="sphereClip">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* outer glass rim */}
      <circle cx={cx} cy={cy} r={r} fill="#0b0c0e" opacity="0.9" stroke="rgba(255,255,255,0.12)" />
      <circle cx={cx} cy={cy} r={r} fill="url(#gCore)" filter="url(#glassBlur)" />

      {/* inner animated fluid blobs */}
      <g clipPath="url(#sphereClip)">
        <g transform={`rotate(${t}, ${cx}, ${cy})`}>
          <circle cx={cx - r*0.25} cy={cy - r*0.2} r={r*0.38} fill="#22D3EE" opacity="0.18" />
          <circle cx={cx + r*0.2} cy={cy + r*0.05} r={r*0.32} fill="#10B981" opacity="0.16" />
          <circle cx={cx - r*0.1} cy={cy + r*0.25} r={r*0.28} fill="#06B6D4" opacity="0.14" />
        </g>
        <g transform={`rotate(${-t*0.7}, ${cx}, ${cy})`}>
          <circle cx={cx + r*0.15} cy={cy - r*0.25} r={r*0.22} fill="#22D3EE" opacity="0.14" />
          <circle cx={cx - r*0.2} cy={cy + r*0.1} r={r*0.18} fill="#10B981" opacity="0.12" />
        </g>
      </g>

      {/* subtle highlight */}
      <ellipse cx={cx - r*0.25} cy={cy - r*0.28} rx={r*0.5} ry={r*0.28} fill="white" opacity="0.07" />
      <ellipse cx={cx + r*0.18} cy={cy + r*0.32} rx={r*0.36} ry={r*0.2} fill="black" opacity="0.18" />
    </svg>
  );
};

export default AnimatedInnerSphere;
