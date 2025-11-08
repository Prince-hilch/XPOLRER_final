import React, { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();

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
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }); },
      { threshold: 0.6 }
    );
    links.forEach((l) => { const el = document.getElementById(l.id); if (el) obs.observe(el); });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); obs.disconnect(); };
  }, []);

  const scrollTo = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <header className={`fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[94%] md:w-[92%] transition-transform duration-300 ${hidden ? "-translate-y-full" : "translate-y-0"}`} aria-label="Primary Navigation">
      <div className="glass rounded-2xl border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="h-1 bg-gradient-to-r from-cyan-400/70 to-emerald-400/70 rounded-t-2xl" ref={progressRef} style={{ width: 0 }} />
        <div className="px-4 md:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollTo("home")}> 
            <img src="https://customer-assets.emergentagent.com/job_ai-diagnose-2/artifacts/c0gul0lz_image_2025-11-09_005122754.png" alt="Project Nova Logo" className="h-8 w-auto object-contain rounded" />
            <span className="text-white font-medium text-base tracking-tight">Project Nova</span>
          </div>
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            {links.map((l) => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className={`text-sm px-3 py-1.5 rounded-full transition-colors ${active===l.id?"bg-white/10 text-white":"text-white/70 hover:text-white"}`}>
                {l.label}
              </button>
            ))}
            <button onClick={()=>navigate("/about")} className="text-sm px-3 py-1.5 rounded-full text-white/80 hover:text-white">About</button>
            <Button className="rounded-full bg-cyan-300 text-black hover:bg-white hover:text-black">Start Free Check</Button>
          </nav>
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <button aria-label="Open menu" className="p-2 text-white/90"><Menu /></button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-black/80 text-white border-white/10">
                <div className="mt-8 flex flex-col gap-4">
                  {links.map((l) => (
                    <button key={l.id} onClick={() => scrollTo(l.id)} className="text-left py-2 text-white/80 hover:text-white">
                      {l.label}
                    </button>
                  ))}
                  <button onClick={()=>navigate("/about")} className="text-left py-2 text-white/80 hover:text-white">About</button>
                  <Button className="rounded-full bg-cyan-300 text-black hover:bg-white hover:text-black">Start Free Check</Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};
