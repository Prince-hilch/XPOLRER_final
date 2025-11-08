import React, { useEffect, useMemo, useRef, useState } from "react";

// Interactive SVG network for hero (lightweight, GPU-friendly)
export const HeroViz = () => {
  const containerRef = useRef(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [t, setT] = useState(0);

  useEffect(() => {
    const onMove = (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setMouse({ x, y });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    let raf; const loop = () => { setT((v) => (v + 0.015) % (Math.PI * 2)); raf = requestAnimationFrame(loop); };
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!m.matches) raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", onMove); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const nodes = useMemo(() => {
    const arr = [];
    const R = 180;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      arr.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
    }
    // inner ring
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      arr.push({ x: Math.cos(a) * (R * 0.6), y: Math.sin(a) * (R * 0.6) });
    }
    return arr;
  }, []);

  const cx = 220, cy = 220;
  const dx = mouse.x * 16, dy = mouse.y * 16; // subtle parallax

  return (
    <div ref={containerRef} className="relative w-full h-[420px] md:h-[520px]">
      <svg width="100%" height="100%" viewBox="0 0 440 440" role="img" aria-label="Interactive healthcare network visualization">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>
          <filter id="blur">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        {/* soft glow background */}
        <circle cx={cx} cy={cy} r={160} fill="url(#glow)" filter="url(#blur)" />
        {/* rotating rings */}
        {[0.6, 0.8, 1].map((r, i) => (
          <g key={i} transform={`translate(${cx},${cy}) rotate(${(t * 30 + i * 20).toFixed(2)})`}>
            <circle r={r * 160} fill="none" stroke="rgba(255,255,255,0.15)" />
          </g>
        ))}
        {/* connections */}
        <g transform={`translate(${dx}, ${dy})`}>
          {nodes.map((n, i) => {
            const n2 = nodes[(i + 3) % nodes.length];
            return (
              <line key={i}
                x1={cx + n.x} y1={cy + n.y} x2={cx + n2.x} y2={cy + n2.y}
                stroke="#22D3EE" strokeOpacity="0.2" strokeWidth="1"
                strokeDasharray="6 8" strokeDashoffset={(t * 40 + i) % 14}
              />
            );
          })}
        </g>
        {/* nodes */}
        {nodes.map((n, i) => (
          <g key={i} transform={`translate(${cx + n.x + dx}, ${cy + n.y + dy})`}>
            <circle r={3} fill="#22D3EE" />
            <circle r={9} fill="#22D3EE" opacity="0.18" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export default HeroViz;
