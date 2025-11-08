import React, { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu } from "lucide-react";

const links = [
  { id: "home", label: "Home" },
  { id: "modules", label: "Modules" },
  { id: "impact", label: "Impact" },
  { id: "simulator", label: "Simulator" },
  { id: "newsletter", label: "Updates" }
];

export const NovaHeader = () => {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("home");
  const lastY = useRef(0);
  const progressRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > lastY.current && y > 120);
      lastY.current = y;
      const h = document.body.scrollHeight - window.innerHeight;
      const p = Math.min(100, Math.max(0, (y / h) * 100));
      if (progressRef.current) progressRef.current.style.width = `${p}%`;
    };
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { threshold: 0.6 }
    );
    links.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) obs.observe(el);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } bg-black/70 backdrop-blur-xl border-b border-white/10`}
      aria-label="Primary Navigation"
    >
      <div className="h-1 bg-cyan-400/80" ref={progressRef} style={{ width: 0 }} />
      <div className="px-6 md:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollTo("home")}>
          {/* Star logomark (SVG) */}
          <svg width="28" height="28" viewBox="0 0 24 24" aria-label="Project Nova" role="img">
            <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" fill="#00FFD1" />
          </svg>
          <span className="text-white font-medium text-lg tracking-tight">Project Nova</span>
        </div>
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => scrollTo(l.id)}
              className={`text-sm focus:outline-none focus-visible:ring-2 ring-cyan-400/80 px-2 py-1 transition-colors ${
                active === l.id ? "text-cyan-300" : "text-white/70 hover:text-white"
              }`}
            >
              {l.label}
            </button>
          ))}
          <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black">Start Free Check</Button>
        </nav>
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <button aria-label="Open menu" className="p-2 text-white/90"><Menu /></button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-black text-white border-white/10">
              <div className="mt-8 flex flex-col gap-4">
                {links.map((l) => (
                  <button key={l.id} onClick={() => scrollTo(l.id)} className="text-left py-2 text-white/80 hover:text-white">
                    {l.label}
                  </button>
                ))}
                <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black">Start Free Check</Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
