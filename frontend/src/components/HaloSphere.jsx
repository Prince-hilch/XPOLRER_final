import React, { useEffect, useRef, useState } from "react";

// HaloSphere: animated halo sphere with glow that intensifies on hover
export const HaloSphere = ({ size = 460 }) => {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const [t, setT] = useState(0);

  useEffect(() => {
    let raf;
    const loop = () => {
      setT((v) => (v + 0.008) % (Math.PI * 2));
      raf = requestAnimationFrame(loop);
    };
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!m.matches) raf = requestAnimationFrame(loop);
    return () => raf && cancelAnimationFrame(raf);
  }, []);

  const s = size; // viewbox
  const cx = s / 2;
  const cy = s / 2;
  const r1 = s * 0.34;
  const r2 = s * 0.44;
  const r3 = s * 0.49;

  const glowOpacity = hover ? 0.55 : 0.28;
  const ringOpacity = hover ? 0.35 : 0.18;
  const nodeGlow = hover ? 0.9 : 0.6;

  const nodesOuter = 36;
  const nodesInner = 18;

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ width: s, height: s }}
      aria-hidden
    >
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} className="drop-shadow-[0_0_40px_rgba(34,211,238,0.15)]">
        <defs>
          <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0ea5a4" stopOpacity={glowOpacity} />
            <stop offset="70%" stopColor="#0ea5a4" stopOpacity={glowOpacity * 0.35} />
            <stop offset="100%" stopColor="#0ea5a4" stopOpacity={0} />
          </radialGradient>
          <filter id="softBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="28" edgeMode="none" />
          </filter>
        </defs>

        {/* core glow */}
        <circle cx={cx} cy={cy} r={r1} fill="url(#haloGrad)" filter="url(#softBlur)" />

        {/* rings */}
        {[r1, r2, r3].map((rr, i) => (
          <g key={i} transform={`rotate(${(t * (40 + i * 20)) % 360}, ${cx}, ${cy})`}>
            <circle cx={cx} cy={cy} r={rr} fill="none" stroke="rgba(255,255,255,0.08)" />
            <circle
              cx={cx}
              cy={cy}
              r={rr}
              fill="none"
              stroke="#22D3EE"
              strokeOpacity={ringOpacity}
              strokeWidth={1.5}
              strokeDasharray="14 22"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* nodes */}
        {Array.from({ length: nodesOuter }).map((_, i) => {
          const a = (i / nodesOuter) * Math.PI * 2 + t;
          const x = cx + Math.cos(a) * r3;
          const y = cy + Math.sin(a) * r3;
          return (
            <g key={`o-${i}`}>
              <circle cx={x} cy={y} r={3} fill="#22D3EE" opacity={nodeGlow} />
              <circle cx={x} cy={y} r={8} fill="#22D3EE" opacity={0.18} />
            </g>
          );
        })}
        {Array.from({ length: nodesInner }).map((_, i) => {
          const a = (i / nodesInner) * Math.PI * 2 - t * 1.2;
          const x = cx + Math.cos(a) * r1;
          const y = cy + Math.sin(a) * r1;
          return <circle key={`i-${i}`} cx={x} cy={y} r={2.2} fill="#22D3EE" opacity={nodeGlow * 0.8} />;
        })}
      </svg>
    </div>
  );
};

export default HaloSphere;
