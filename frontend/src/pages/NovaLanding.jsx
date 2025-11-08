import React, { useEffect, useMemo, useRef, useState, memo } from "react";
import { NovaHeader } from "../components/NovaHeader";
import { NovaFooter } from "../components/NovaFooter";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Slider } from "../components/ui/slider";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { toast } from "sonner";
import { modules, liveMetrics, scansOverTime, accuracyRadar, regionUsers, savingsArea, simulatorConditions } from "../mock/mock";
import { Skeleton } from "../components/ui/skeleton";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, BarChart, Bar, AreaChart, Area
} from "recharts";
import { ShieldCheck, Timer, UploadCloud, HeartPulse, Brain, Activity } from "lucide-react";

// Error boundary for charts to avoid runtime overlay on library issues
class ChartBoundary extends React.Component {
  constructor(props){ super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError(){ return { hasError: true }; }
  componentDidCatch(err){ console.warn("Chart error caught:", err); }
  render(){ return this.state.hasError ? (<div className="h-[240px] grid place-items-center text-white/60 text-sm border border-white/10">Chart unavailable</div>) : this.props.children; }
}

// 3D Sphere util - generate nodes on sphere
const makeNodes = (count = 24, radius = 180) => {
  return Array.from({ length: count }, (_, i) => {
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi;
    return {
      x: radius * Math.cos(theta) * Math.sin(phi),
      y: radius * Math.sin(theta) * Math.sin(phi),
      z: radius * Math.cos(phi)
    };
  });
};

const Metric = ({ label, value, suffix = "", highlight }) => (
  <div className={`px-4 py-3 rounded border ${highlight ? "border-cyan-300 bg-white/5" : "border-white/10"} text-white`}> 
    <div className="text-xs text-white/60">{label}</div>
    <div className="text-2xl font-semibold">{value}{suffix}</div>
  </div>
);

const IconFor = ({ name }) => {
  const style = { color: "#22D3EE" };
  switch (name) {
    case "eye":
      return <svg width="22" height="22" viewBox="0 0 24 24" style={style}><path d="M12 5C7 5 3 9 2 12c1 3 5 7 10 7s9-4 10-7c-1-3-5-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="currentColor" /></svg>;
    case "smile":
      return <svg width="22" height="22" viewBox="0 0 24 24" style={style}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-4 9h2m4 0h2m-8 3a4 4 0 0 0 8 0" stroke="currentColor" fill="none" strokeWidth="1.5"/></svg>;
    case "brain":
      return <Brain size={22} style={style} />;
    case "skin":
      return <svg width="22" height="22" viewBox="0 0 24 24" style={style}><path d="M12 2c3 2 5 2 8 2-1 6-1 10-8 18C5 14 5 10 4 4c3 0 5 0 8-2z" fill="currentColor" /></svg>;
    default:
      return <HeartPulse size={22} style={style} />;
  }
};

export default function NovaLanding() {
  // Hero typing text
  const phrases = [
    "Image-based diagnostics",
    "Voice-first triage",
    "Symptom assessment",
    "Privacy-first AI"
  ];
  const [typing, setTyping] = useState(phrases[0]);
  const [pi, setPi] = useState(0);
  const [highlightIdx, setHighlightIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setHighlightIdx((i) => (i + 1) % 3), 3000);
    return () => clearInterval(t);
  }, []);
  const [modal, setModal] = useState(null);
  const sphereRef = useRef(null);
  const [angle, setAngle] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const nodes = useMemo(() => makeNodes(28, 180), []);

  useEffect(() => {
    const int1 = setInterval(() => {
      setPi((p) => (p + 1) % phrases.length);
    }, 2600);
    return () => clearInterval(int1);
  }, []);
  useEffect(() => {
    // typing effect
    let i = 0;
    const text = phrases[pi];
    const t = setInterval(() => {
      i++;
      setTyping(text.slice(0, i));
      if (i >= text.length) clearInterval(t);
    }, 40);
    return () => clearInterval(t);
  }, [pi]);

  // counters
  const [counters, setCounters] = useState({ scans: 0, lives: 0, early: 0 });
  const metricRef = useRef(null);
  useEffect(() => {
    const el = metricRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const start = performance.now();
          const dur = 1500;
          const step = (t) => {
            const p = Math.min(1, (t - start) / dur);
            const ease = 1 - Math.pow(1 - p, 3);
            setCounters({
              scans: Math.floor(liveMetrics.scans * ease),
              lives: Math.floor(liveMetrics.lives * ease),
              early: Math.floor(liveMetrics.early * ease)
            });
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          obs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // sphere rotation RAF
  useEffect(() => {
    let raf; let a = 0;
    const loop = () => {
      a += 0.003;
      setAngle(a);
      raf = requestAnimationFrame(loop);
    };
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!media.matches) raf = requestAnimationFrame(loop);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      const r = 0.15;
      setMouse({ x: (e.clientX / window.innerWidth - 0.5) * r, y: (e.clientY / window.innerHeight - 0.5) * r });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const rotatePoint = (n, yaw, pitch) => {
    // rotate around Y (yaw) and X (pitch)
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
    let x = n.x * cosY - n.z * sinY;
    let z = n.x * sinY + n.z * cosY;
    let y = n.y * cosX - z * sinX;
    z = n.y * sinX + z * cosX;
    return { x, y, z };
  };

  const sphereNodes2D = useMemo(() => nodes.map((n) => rotatePoint(n, angle + mouse.x, mouse.y)), [nodes, angle, mouse]);

  const [cond, setCond] = useState(simulatorConditions[0]);
  const [dist, setDist] = useState([200]);
  const [wait, setWait] = useState([14]);
  const [cost, setCost] = useState([250]);
  const [loc, setLoc] = useState("urban");
  const [insured, setInsured] = useState(true);
  const calcSavings = () => {
    // naive estimation algorithm
    const baseTime = wait[0];
    const baseCost = cost[0];
    const travel = dist[0];
    const timeSaved = Math.max(0, baseTime - 0);
    const moneySaved = Math.max(0, baseCost - (insured ? 20 : 40));
    const travelSaved = travel;
    const outcome = Math.min(98, 60 + Math.round((travel + baseTime) / 10));
    return { timeSaved, moneySaved, travelSaved, outcome };
  };
  const sim = calcSavings();

  const subscribe = (e) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    const interests = ["tips","research","cases","impact"].filter((k) => e.currentTarget[k].checked);
    const valid = /[^@]+@[^.]+\..+/.test(email);
    if (!valid) return toast.error("Enter a valid email");
    toast.success("Subscribed!");
    e.currentTarget.reset();
  };

  return (
    <div className="bg-black text-white"> 
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-16 focus:left-6 focus:bg-cyan-300 focus:text-black focus:px-3 focus:py-2">Skip to content</a>
      <NovaHeader />
      <main id="main" className="pt-20">
        {/* HERO */}
        <section id="home" className="px-6 md:px-12 max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center py-20">
          <div>
            <h1 className="text-4xl md:text-6xl font-semibold leading-tight tracking-tight">
              <span className="text-white">Healthcare That </span>
              <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">Comes to You</span>
            </h1>
            <p className="mt-4 text-white/80 text-lg min-h-[30px]" aria-live="polite">{typing}</p>
            <div className="flex gap-3 mt-6">
              <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black">Start Free Health Check</Button>
              <Button variant="outline" className="rounded-none border-white/20 text-white hover:bg-white hover:text-black">See How It Works</Button>
            </div>
            <div ref={metricRef} className="grid grid-cols-3 gap-3 mt-8">
              <Metric label="Diagnostic Scans" value={(counters.scans).toLocaleString()} suffix="+" highlight={highlightIdx===0} />
              <Metric label="Lives Improved" value={(counters.lives).toLocaleString()} highlight={highlightIdx===1} />
              <Metric label="Early Detections" value={counters.early} suffix="%" highlight={highlightIdx===2} />
            </div>
          </div>
          {/* CSS 3D Sphere */}
          <div ref={sphereRef} className="relative h-[420px] md:h-[520px]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                aria-hidden
                style={{ width: 420, height: 420, position: "relative" }}
              >
                {/* Glow */}
                <div className="absolute inset-0 rounded-full" style={{
                  background: "radial-gradient(closest-side, rgba(0,255,209,0.35), transparent)", filter: "blur(40px)"
                }} />
                {/* Nodes */}
                {sphereNodes2D.map((n, idx) => {
                  const scale = (n.z + 180) / 360; // 0..1
                  const left = 210 + n.x - 4;
                  const top = 210 + n.y - 4;
                  const opacity = 0.35 + scale * 0.65;
                  return (
                    <div key={idx} className="absolute will-change-transform" style={{ left, top, transform: `scale(${0.6 + scale * 0.6})` }}>
                      <div className="w-2 h-2 rounded-full" style={{ background: "#22D3EE", boxShadow: "0 0 12px rgba(34,211,238,0.8)", opacity }} />
                    </div>
                  );
                })}
                {/* Rings */}
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="absolute inset-0 rounded-full border border-white/10" style={{
                    transform: `rotateX(${i * 15}deg) rotateZ(${i * 10}deg)`,
                    boxShadow: "inset 0 0 30px rgba(34,211,238,0.12)",
                  }} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* MODULES */}
        <section id="modules" className="px-6 md:px-12 max-w-7xl mx-auto py-14">
          <h2 className="text-2xl md:text-3xl font-semibold mb-6">Diagnostic Modules</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {modules.map((m) => (
              <Card key={m.key} className="bg-black/60 border-white/10 hover:border-cyan-300/60 transition-all hover:shadow-[0_0_40px_rgba(34,211,238,0.15)] group">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IconFor name={m.icon} />
                      <h3 className="font-medium">{m.title}</h3>
                    </div>
                    <button className="text-xs text-white/60 underline" onClick={() => setModal(m)}>Details</button>
                  </div>
                  <p className="text-white/70 text-sm mt-3">Detections: {m.detections.join(", ")}</p>
                  {m.accuracy && (
                    <div className="mt-4">
                      <div className="h-2 bg-white/10">
                        <div className="h-2 bg-emerald-400" style={{ width: `${m.accuracy}%` }} />
                      </div>
                      <div className="text-xs text-white/60 mt-1">Accuracy {m.accuracy}%</div>
                    </div>
                  )}
                  {m.improvement && (
                    <div className="text-sm text-white/70 mt-2">Improvement Rate {m.improvement}%</div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* IMPACT DASHBOARD */}
        <section id="impact" className="px-6 md:px-12 max-w-7xl mx-auto py-14">
          <h2 className="text-2xl md:text-3xl font-semibold">Impact Metrics</h2>
          <div className="grid lg:grid-cols-2 gap-8 mt-6">
            <Card className="bg-black/60 border-white/10">
              <CardContent className="p-4 h-[280px]">
                <h4 className="text-white/80 mb-2">Growth of Diagnostic Scans</h4>
                <ChartBoundary>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={scansOverTime}>
                      <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="month" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip contentStyle={{ background: "#0b0b0b", border: "1px solid #333", color: "#fff" }} />
                      <Line type="monotone" dataKey="scans" stroke="#22D3EE" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartBoundary>
              </CardContent>
            </Card>
            <Card className="bg-black/60 border-white/10">
              <CardContent className="p-4 h-[280px]">
                <h4 className="text-white/80 mb-2">Detection Accuracy by Module</h4>
                <ChartBoundary>
                  <ResponsiveContainer width="100%" height={240}>
                    <RadarChart data={accuracyRadar} outerRadius={90}>
                      <PolarGrid stroke="rgba(255,255,255,0.08)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: "#bbb", fontSize: 12 }} />
                      <Radar dataKey="A" stroke="#10B981" fill="#10B981" fillOpacity={0.4} />
                    </RadarChart>
                  </ResponsiveContainer>
                </ChartBoundary>
              </CardContent>
            </Card>
            <Card className="bg-black/60 border-white/10">
              <CardContent className="p-4 h-[280px]">
                <h4 className="text-white/80 mb-2">Users by Region</h4>
                <ChartBoundary>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={regionUsers}>
                      <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="region" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip contentStyle={{ background: "#0b0b0b", border: "1px solid #333", color: "#fff" }} />
                      <Bar dataKey="users" fill="#06B6D4" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartBoundary>
              </CardContent>
            </Card>
            <Card className="bg-black/60 border-white/10">
              <CardContent className="p-4 h-[280px]">
                <h4 className="text-white/80 mb-2">Cumulative Savings</h4>
                <ChartBoundary>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={savingsArea}>
                      <defs>
                        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.6} />
                          <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="week" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip contentStyle={{ background: "#0b0b0b", border: "1px solid #333", color: "#fff" }} />
                      <Area dataKey="time" stroke="#22D3EE" fill="url(#g1)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartBoundary>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* IMPACT SIMULATOR */}
        <section id="simulator" className="px-6 md:px-12 max-w-7xl mx-auto py-14">
          <h2 className="text-2xl md:text-3xl font-semibold">Impact Simulator</h2>
          <div className="grid lg:grid-cols-2 gap-8 mt-6">
            <Card className="bg-black/60 border-white/10">
              <CardContent className="p-6 space-y-5">
                <div>
                  <Label className="text-white/80">Condition</Label>
                  <Select value={cond} onValueChange={setCond}>
                    <SelectTrigger className="bg-black border-white/20 text-white rounded-none mt-1">
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent className="bg-black text-white border-white/20">
                      {simulatorConditions.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-white/80">Distance to specialist: {dist[0]} km</Label>
                  <Slider value={dist} onValueChange={setDist} max={500} step={5} className="mt-2" />
                </div>
                <div>
                  <Label className="text-white/80">Wait time: {wait[0]} days</Label>
                  <Slider value={wait} onValueChange={setWait} max={90} step={1} className="mt-2" />
                </div>
                <div>
                  <Label className="text-white/80">Estimated cost: ${cost[0]}</Label>
                  <Slider value={cost} onValueChange={setCost} max={5000} step={50} className="mt-2" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white/80">Location</Label>
                    <Tabs value={loc} onValueChange={setLoc} className="mt-2">
                      <TabsList className="bg-black border border-white/20 rounded-none">
                        <TabsTrigger value="urban">Urban</TabsTrigger>
                        <TabsTrigger value="rural">Rural</TabsTrigger>
                        <TabsTrigger value="remote">Remote</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  <div className="flex items-end gap-2">
                    <Checkbox id="insured" checked={insured} onCheckedChange={setInsured} />
                    <Label htmlFor="insured" className="text-white/80">Insured</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-black/60 border-white/10">
              <CardContent className="p-6 grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border border-white/10">
                    <div className="text-white/60 text-sm mb-1">With Nova</div>
                    <div className="text-3xl font-semibold">Instant</div>
                    <div className="text-white/70 mt-1">Diagnosis time</div>
                  </div>
                  <div className="p-4 border border-white/10">
                    <div className="text-white/60 text-sm mb-1">Without Nova</div>
                    <div className="text-3xl font-semibold">{wait[0]} days</div>
                    <div className="text-white/70 mt-1">Diagnosis time</div>
                  </div>
                  <div className="p-4 border border-white/10">
                    <div className="text-white/60 text-sm mb-1">Cost</div>
                    <div className="text-3xl font-semibold">${insured ? 20 : 40}</div>
                    <div className="text-white/70 mt-1">With Nova</div>
                  </div>
                  <div className="p-4 border border-white/10">
                    <div className="text-white/60 text-sm mb-1">Cost</div>
                    <div className="text-3xl font-semibold">${cost[0]}</div>
                    <div className="text-white/70 mt-1">Without Nova</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-emerald-300">{sim.timeSaved}d</div>
                    <div className="text-white/60 text-xs">Time saved</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-cyan-300">${sim.moneySaved}</div>
                    <div className="text-white/60 text-xs">Money saved</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-orange-300">{sim.travelSaved}km</div>
                    <div className="text-white/60 text-xs">Travel avoided</div>
                  </div>
                </div>
                <div className="p-4 border border-white/10">
                  <div className="text-white/60 text-sm">Health outcome improvement</div>
                  <div className="mt-2 h-3 bg-white/10">
                    <div className="h-3 bg-emerald-400" style={{ width: `${sim.outcome}%` }} />
                  </div>
                  <div className="text-white/70 text-sm mt-1">{sim.outcome}% projected improvement</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* NEWSLETTER */}
        <section id="newsletter" className="px-6 md:px-12 max-w-7xl mx-auto py-14">
          <Card className="bg-black/60 border-white/10">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold">Get Research & Updates</h3>
              <form className="mt-4 grid md:grid-cols-2 gap-4 items-end" onSubmit={subscribe}>
                <div>
                  <Label htmlFor="email" className="text-white/80">Email</Label>
                  <Input id="email" name="email" type="email" required className="bg-black border-white/20 text-white rounded-none mt-1" placeholder="you@domain.com" />
                  <div className="flex gap-4 mt-3">
                    <label className="flex items-center gap-2 text-white/70 text-sm"><Checkbox id="tips" name="tips" /> Health tips</label>
                    <label className="flex items-center gap-2 text-white/70 text-sm"><Checkbox id="research" name="research" /> Research updates</label>
                    <label className="flex items-center gap-2 text-white/70 text-sm"><Checkbox id="cases" name="cases" /> Case studies</label>
                    <label className="flex items-center gap-2 text-white/70 text-sm"><Checkbox id="impact" name="impact" /> Impact reports</label>
                  </div>
                </div>
                <div className="flex gap-3 md:justify-end">
                  <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black">Subscribe</Button>
                  <Button variant="outline" className="rounded-none border-white/20 text-white hover:bg-white hover:text-black">Privacy</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        <NovaFooter />
      </main>

      {/* Module modal */}
      <Dialog open={!!modal} onOpenChange={(o) => !o && setModal(null)}>
        <DialogContent className="bg-black text-white border-white/10 sm:max-w-[560px]">
          {modal && (
            <>
              <DialogHeader>
                <DialogTitle>{modal.title}</DialogTitle>
                <DialogDescription className="text-white/70">Full diagnostic process walkthrough</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3">
                <div className="text-white/80 text-sm">Detections: {modal.detections.join(", ")}</div>
                {modal.accuracy && (
                  <div>
                    <div className="h-2 bg-white/10">
                      <div className="h-2 bg-emerald-400" style={{ width: `${modal.accuracy}%` }} />
                    </div>
                    <div className="text-xs text-white/60 mt-1">Accuracy {modal.accuracy}%</div>
                  </div>
                )}
                <div className="p-3 bg-white/5 border border-white/10">Sample: {modal.sample}</div>
                <div className="grid md:grid-cols-2 gap-3">
                  <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black">Upload Sample</Button>
                  <Button variant="outline" className="rounded-none border-white/20 text-white hover:bg-white hover:text-black">See Timeline</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
