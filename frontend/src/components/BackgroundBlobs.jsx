import React from "react";

// Fluid blurred blobs with subtle grayscale + cyan accent
export const BackgroundBlobs = () => {
  const noiseSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity=".35"/></svg>'
  );
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* gradient backdrop black->graphite */}
      <div className="absolute inset-0 bg-[radial-gradient(1200px_800px_at_50%_-100px,#111214_0%,#0a0a0b_45%,#050506_100%)]" />

      {/* soft grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: `url("data:image/svg+xml;utf8,${noiseSvg}")` }}
      />

      {/* fluid blobs (mostly grayscale) */}
      <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-[#1b1d20] to-[#0d0e10] blur-3xl opacity-60" />
      <div className="absolute bottom-0 right-10 w-[480px] h-[480px] rounded-full bg-gradient-to-tl from-[#151619] to-[#0b0c0e] blur-3xl opacity-60" />
      {/* small cyan accent blob (limited area) */}
      <div className="absolute top-24 right-1/4 w-[260px] h-[260px] rounded-full bg-cyan-500/25 blur-2xl opacity-50" />
    </div>
  );
};

export default BackgroundBlobs;
