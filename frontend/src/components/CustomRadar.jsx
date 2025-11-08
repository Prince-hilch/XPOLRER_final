import React, { useMemo } from "react";

// Simple custom radar (SVG) to avoid Recharts radar/react concurrent issues
export const CustomRadar = ({ data = [], size = 280, color = "#10B981" }) => {
  const cx = size / 2, cy = size / 2; const r = size * 0.38;
  const points = useMemo(() => {
    const N = data.length || 1;
    return data.map((d, i) => {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      const rr = r * (Math.max(0, Math.min(100, d.A)) / 100);
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    });
  }, [data, r, cx, cy]);

  const gridRings = [0.25, 0.5, 0.75, 1];

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Detection accuracy radar">
      {/* grid */}
      {gridRings.map((k, idx) => (
        <polygon key={idx}
          points={data.map((_, i) => {
            const a = (i / data.length) * Math.PI * 2 - Math.PI / 2;
            const rr = r * k; return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
          }).join(" ")}
          fill="none" stroke="rgba(255,255,255,0.12)"/>
      ))}
      {/* axes */}
      {data.map((d, i) => {
        const a = (i / data.length) * Math.PI * 2 - Math.PI / 2;
        return <line key={d.subject} x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} stroke="rgba(255,255,255,0.12)"/>;
      })}
      {/* polygon */}
      <polygon points={points.map((p) => p.join(",")).join(" ")} fill={color} opacity="0.35" stroke={color} strokeWidth="2" />
      {/* labels */}
      {data.map((d, i) => {
        const a = (i / data.length) * Math.PI * 2 - Math.PI / 2;
        const lx = cx + Math.cos(a) * (r + 18);
        const ly = cy + Math.sin(a) * (r + 18);
        return <text key={d.subject} x={lx} y={ly} fill="#bbb" fontSize="12" textAnchor="middle" dominantBaseline="middle">{d.subject}</text>;
      })}
    </svg>
  );
};

export default CustomRadar;
