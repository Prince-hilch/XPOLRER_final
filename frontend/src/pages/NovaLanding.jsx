import React, { useEffect, useMemo, useRef, useState } from "react";
import { NovaHeader } from "../components/NovaHeader";
import { NovaFooter } from "../components/NovaFooter";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Slider } from "../components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";
import { modules as modData, liveMetrics, scansOverTime, accuracyRadar, regionUsers, savingsArea, simulatorConditions } from "../mock/mock";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from "recharts";
import { HeartPulse } from "lucide-react";
import AnimatedInnerSphere from "../components/AnimatedInnerSphere";
import CustomRadar from "../components/CustomRadar";
import CameraCapture from "../components/CameraCapture";
import UploadAnalyze from "../components/UploadAnalyze";
import BackgroundBlobs from "../components/BackgroundBlobs";
import { Skeleton } from "../components/ui/skeleton";

const Metric = ({ label, value, suffix = "", highlight }) => (
  <div className={`px-4 py-3 rounded-2xl glass ${highlight ? "border-cyan-300/50" : "border-white/10"} text-white`}>
    <div className="text-xs text-white/70">{label}</div>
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
      return <svg width="22" height="22" viewBox="0 0 24 24" style={style}><path d="M8 4a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3v6a3 3 0 0 0 3 3V4H8zm8 0h-3v20a3 3 0 0 0 3-3v-6a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z" fill="currentColor"/></svg>;
    case "skin":
      return <svg width="22" height="22" viewBox="0 0 24 24" style={style}><path d="M12 2c3 2 5 2 8 2-1 6-1 10-8 18C5 14 5 10 4 4c3 0 5 0 8-2z" fill="currentColor" /></svg>;
    default:
      return <HeartPulse size={22} style={style} />;
  }
};

export default function NovaLanding() {
  const phrases = ["Image-based diagnostics","Voice-first triage","Symptom assessment","Privacy-first AI"];
  const [typing, setTyping] = useState(phrases[0]);
  const [pi, setPi] = useState(0);
  const [highlightIdx, setHighlightIdx] = useState(0);
  useEffect(() => { const t = setInterval(() => setHighlightIdx((i) => (i + 1) % 3), 3000); return () => clearInterval(t); }, []);
  useEffect(() => { const int1 = setInterval(() => setPi((p) => (p + 1) % phrases.length), 2600); return () => clearInterval(int1); }, []);
  useEffect(() => { let i = 0; const text = phrases[pi]; const t = setInterval(() => { i++; setTyping(text.slice(0, i)); if (i >= text.length) clearInterval(t); }, 40); return () => clearInterval(t); }, [pi]);

  const [modal, setModal] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [captured, setCaptured] = useState(null);

  const [counters, setCounters] = useState({ scans: 0, lives: 0, early: 0 });
  const metricRef = useRef(null);
  useEffect(() => {
    const el = metricRef.current; if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        const start = performance.now(); const dur = 1500;
        const step = (t) => { const p = Math.min(1, (t - start) / dur); const ease = 1 - Math.pow(1 - p, 3);
          setCounters({ scans: Math.floor(liveMetrics.scans * ease), lives: Math.floor(liveMetrics.lives * ease), early: Math.floor(liveMetrics.early * ease) });
          if (p < 1) requestAnimationFrame(step);
        }; requestAnimationFrame(step); obs.disconnect();
      }
    }, { threshold: 0.5 });
    obs.observe(el); return () => obs.disconnect();
  }, []);

  // Modules loading safety + skeletons
  const [loadingModules, setLoadingModules] = useState(true);
  const [modules, setModules] = useState([]);
  useEffect(() => {
    // Simulate async fetch of modules (from mock)
    const t = setTimeout(() => { setModules(Array.isArray(modData)?modData:[]); setLoadingModules(false); }, 350);
    return () => clearTimeout(t);
  }, []);

  // Impact simulator readiness (for skeletons)
  const [simReady, setSimReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSimReady(true), 250); return () => clearTimeout(t); }, []);

  const [cond, setCond] = useState(simulatorConditions[0]);
  const [dist, setDist] = useState([200]);
  const [wait, setWait] = useState([14]);
  const [cost, setCost] = useState([250]);
  const [loc, setLoc] = useState("urban");
  const [insured, setInsured] = useState(true);
  const calcSavings = () => { const baseTime = wait[0]; const baseCost = cost[0]; const travel = dist[0]; const timeSaved = Math.max(0, baseTime - 0); const moneySaved = Math.max(0, baseCost - (insured ? 20 : 40)); const travelSaved = travel; const outcome = Math.min(98, 60 + Math.round((travel + baseTime) / 10)); return { timeSaved, moneySaved, travelSaved, outcome }; };
  const sim = calcSavings();

  const subscribe = (e) => { e.preventDefault(); const email = new FormData(e.currentTarget).get("email"); const valid = /[^@]+@[^.]+\..+/.test(email); if (!valid) return toast.error("Enter a valid email"); toast.success("Subscribed!"); e.currentTarget.reset(); };

  const ModuleSkeleton = () => (
    <div className="card-glass p-5">
      <Skeleton className="h-5 w-1/2 bg-white/10 rounded" />
      <Skeleton className="h-4 w-3/4 bg-white/10 rounded mt-3" />
      <Skeleton className="h-2 w-full bg-white/10 rounded mt-6" />
    </div>
  );

  return (
    <div className="text-white">
      <BackgroundBlobs />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-16 focus:left-6 focus:bg-cyan-300 focus:text-black focus:px-3 focus:py-2">Skip to content</a>
      <NovaHeader />
      <main id="main" className="pt-28">
        {/* HERO */}
        <section id="home" className="px-6 md:px-12 max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center py-16">
          <div>
            <h1 className="text-4xl md:text-6xl font-semibold leading-tight tracking-tight"><span className="text-white">Healthcare That </span><span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">Comes to You</span></h1>
            <p className="mt-4 text-white/80 text-lg min-h-[30px]" aria-live="polite">{typing}</p>
            <div className="flex gap-3 mt-6">
              <Button className="rounded-full bg-cyan-300 text-black hover:bg-white hover:text-black">Start Free Health Check</Button>
              <Button variant="outline" className="rounded-full border-white/20 text-white hover:bg-white hover:text-black">See How It Works</Button>
            </div>
            <div ref={metricRef} className="grid grid-cols-3 gap-3 mt-8">
              <Metric label="Potential Scans" value={(counters.scans).toLocaleString()} suffix="+" highlight={highlightIdx===0} />
              <Metric label="Potential Lives Improved" value={(counters.lives).toLocaleString()} highlight={highlightIdx===1} />
              <Metric label="Early Detections" value={counters.early} suffix="%" highlight={highlightIdx===2} />
            </div>
          </div>
          <div className="hidden md:block" />
        </section>

        {/* MODULES focus */}
        <section id="modules" className="px-6 md:px-12 max-w-7xl mx-auto py-20">
          <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-10 items-start">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold mb-6">Diagnostic Modules</h2>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loadingModules && Array.from({length:6}).map((_,i)=>(<ModuleSkeleton key={i}/>))}
                {!loadingModules && modules.map((m) => (
                  <Card key={m.key} className="card-glass hover:border-cyan-300/50 transition-all hover:shadow-[0_0_40px_rgba(34,211,238,0.15)] group">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <IconFor name={m.icon} />
                          <h3 className="font-medium">{m.title}</h3>
                        </div>
                        <button className="text-xs text-white/70 underline" onClick={() => setModal(m)}>Details</button>
                      </div>
                      <p className="text-white/70 text-sm mt-3">Detections: {m.detections.join(", ")}</p>
                      {m.accuracy && (
                        <div className="mt-4">
                          <div className="h-2 bg-white/10 rounded-full"><div className="h-2 bg-emerald-400 rounded-full" style={{ width: `${m.accuracy}%` }} /></div>
                          <div className="text-xs text-white/60 mt-1">Accuracy {m.accuracy}%</div>
                        </div>
                      )}
                      {m.improvement && (<div className="text-sm text-white/70 mt-2">Improvement Rate {m.improvement}%</div>)}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Inline AI Analysis */}
              <div className="mt-10">
                <h3 className="text-xl font-semibold mb-3">AI Image Analysis (Live)</h3>
                <div className="card-glass p-4">
                  <UploadAnalyze defaultTab="camera" bare={true} condensed={false} />
                </div>
              </div>
            </div>
            <div className="sticky top-28 hidden lg:block">
              <div className="card-glass p-4 flex items-center justify-center">
                <AnimatedInnerSphere size={520} />
              </div>
            </div>
          </div>
        </section>

        {/* IMPACT DASHBOARD */}
        <section id="impact" className="px-6 md:px-12 max-w-7xl mx-auto py-14">
          <h2 className="text-2xl md:text-3xl font-semibold">Impact Metrics</h2>
          <div className="grid lg:grid-cols-2 gap-8 mt-6">
            <Card className="card-glass"><CardContent className="p-4 h-[280px]">
              {!simReady ? <Skeleton className="h-[240px] w-full bg-white/10 rounded-xl" /> : (
                <>
                  <h4 className="text-white/80 mb-2">Growth of Potential Scans</h4>
                  <ResponsiveContainer width="100%" height={240}><LineChart data={scansOverTime}><CartesianGrid stroke="rgba(255,255,255,0.08)" /><XAxis dataKey="month" stroke="#888" /><YAxis stroke="#888" /><Tooltip contentStyle={{ background: "#0b0b0b", border: "1px solid #333", color: "#fff" }} /><Line type="monotone" dataKey="scans" stroke="#22D3EE" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer>
                </>
              )}
            </CardContent></Card>
            <Card className="card-glass"><CardContent className="p-4 h-[280px]">
              {!simReady ? <Skeleton className="h-[240px] w-full bg-white/10 rounded-xl" /> : (
                <>
                  <h4 className="text-white/80 mb-2">Detection Accuracy by Module</h4>
                  <div className="h-[240px]"><CustomRadar data={accuracyRadar} /></div>
                </>
              )}
            </CardContent></Card>
            <Card className="card-glass"><CardContent className="p-4 h-[280px]">
              {!simReady ? <Skeleton className="h-[240px] w-full bg-white/10 rounded-xl" /> : (
                <>
                  <h4 className="text-white/80 mb-2">Users by Region</h4>
                  <ResponsiveContainer width="100%" height={240}><BarChart data={regionUsers}><CartesianGrid stroke="rgba(255,255,255,0.08)" /><XAxis dataKey="region" stroke="#888" /><YAxis stroke="#888" /><Tooltip contentStyle={{ background: "#0b0b0b", border: "1px solid #333", color: "#fff" }} /><Bar dataKey="users" fill="#06B6D4" /></BarChart></ResponsiveContainer>
                </>
              )}
            </CardContent></Card>
            <Card className="card-glass"><CardContent className="p-4 h-[280px]">
              {!simReady ? <Skeleton className="h-[240px] w-full bg-white/10 rounded-xl" /> : (
                <>
                  <h4 className="text-white/80 mb-2">Cumulative Savings</h4>
                  <ResponsiveContainer width="100%" height={240}><AreaChart data={savingsArea}><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D3EE" stopOpacity={0.6} /><stop offset="100%" stopColor="#22D3EE" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="week" stroke="#888" /><YAxis stroke="#888" /><Tooltip contentStyle={{ background: "#0b0b0b", border: "1px solid #333", color: "#fff" }} /><Area dataKey="time" stroke="#22D3EE" fill="url(#g1)" /></AreaChart></ResponsiveContainer>
                </>
              )}
            </CardContent></Card>
          </div>
        </section>

        {/* SIMULATOR */}
        <section id="simulator" className="px-6 md:px-12 max-w-7xl mx-auto py-14">
          <h2 className="text-2xl md:text-3xl font-semibold">Impact Simulator</h2>
          <div className="grid lg:grid-cols-2 gap-8 mt-6">
            <Card className="card-glass"><CardContent className="p-6 space-y-5">
              {!simReady ? (
                <>
                  <Skeleton className="h-8 w-40 bg-white/10 rounded" />
                  <Skeleton className="h-8 w-full bg-white/10 rounded" />
                  <Skeleton className="h-8 w-full bg-white/10 rounded" />
                  <Skeleton className="h-8 w-full bg-white/10 rounded" />
                </>
              ) : (
                <>
                  <div><Label className="text-white/80">Condition</Label>
                    <Select value={cond} onValueChange={setCond}><SelectTrigger className="bg-black/30 border-white/20 text-white rounded-full mt-1"><SelectValue placeholder="Select condition" /></SelectTrigger><SelectContent className="bg-black/90 text-white border-white/20">{simulatorConditions.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}</SelectContent></Select>
                  </div>
                  <div><Label className="text-white/80">Distance to specialist: {dist[0]} km</Label><Slider value={dist} onValueChange={setDist} max={500} step={5} className="mt-2" /></div>
                  <div><Label className="text-white/80">Wait time: {wait[0]} days</Label><Slider value={wait} onValueChange={setWait} max={90} step={1} className="mt-2" /></div>
                  <div><Label className="text-white/80">Estimated cost: ${cost[0]}</Label><Slider value={cost} onValueChange={setCost} max={5000} step={50} className="mt-2" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label className="text-white/80">Location</Label><Tabs value={loc} onValueChange={setLoc} className="mt-2"><TabsList className="bg-black/30 border border-white/20 rounded-full"><TabsTrigger value="urban">Urban</TabsTrigger><TabsTrigger value="rural">Rural</TabsTrigger><TabsTrigger value="remote">Remote</TabsTrigger></TabsList></Tabs></div>
                    <div className="flex items-end gap-2"><input id="insured" type="checkbox" checked={insured} onChange={(e)=>setInsured(e.target.checked)} className="h-4 w-4" /><Label htmlFor="insured" className="text-white/80">Insured</Label></div>
                  </div>
                </>
              )}
            </CardContent></Card>
            <Card className="card-glass"><CardContent className="p-6 grid gap-4">
              {!simReady ? (
                <>
                  <Skeleton className="h-20 w-full bg-white/10 rounded" />
                  <Skeleton className="h-20 w-full bg-white/10 rounded" />
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-white/10 rounded-2xl"><div className="text-white/60 text-sm mb-1">With Nova</div><div className="text-3xl font-semibold">Instant</div><div className="text-white/70 mt-1">Diagnosis time</div></div>
                    <div className="p-4 border border-white/10 rounded-2xl"><div className="text-white/60 text-sm mb-1">Without Nova</div><div className="text-3xl font-semibold">{wait[0]} days</div><div className="text-white/70 mt-1">Diagnosis time</div></div>
                    <div className="p-4 border border-white/10 rounded-2xl"><div className="text-white/60 text-sm mb-1">Cost</div><div className="text-3xl font-semibold">${insured ? 20 : 40}</div><div className="text-white/70 mt-1">With Nova</div></div>
                    <div className="p-4 border border-white/10 rounded-2xl"><div className="text-white/60 text-sm mb-1">Cost</div><div className="text-3xl font-semibold">${cost[0]}</div><div className="text-white/70 mt-1">Without Nova</div></div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-2"><div className="text-center"><div className="text-2xl font-semibold text-emerald-300">{(wait[0])}d</div><div className="text-white/60 text-xs">Time saved</div></div><div className="text-center"><div className="text-2xl font-semibold text-cyan-300">${Math.max(0, cost[0] - (insured?20:40))}</div><div className="text-white/60 text-xs">Money saved</div></div><div className="text-center"><div className="text-2xl font-semibold text-orange-300">{dist[0]}km</div><div className="text-white/60 text-xs">Travel avoided</div></div></div>
                  <div className="p-4 border border-white/10 rounded-2xl"><div className="text-white/60 text-sm">Health outcome improvement</div><div className="mt-2 h-3 bg-white/10 rounded-full"><div className="h-3 bg-emerald-400 rounded-full" style={{ width: `${Math.min(98, 60 + Math.round((dist[0] + wait[0]) / 10))}%` }} /></div><div className="text-white/70 text-sm mt-1">Projected improvement</div></div>
                </>
              )}
            </CardContent></Card>
          </div>
        </section>

        <NovaFooter />
      </main>

      {/* Module modal with inline analyzer */}
      <Dialog open={!!modal} onOpenChange={(o) => !o && setModal(null)}>
        <DialogContent className="bg-black/80 text-white border-white/10 sm:max-w-[760px] rounded-2xl backdrop-blur-xl">
          {modal && (
            <>
              <DialogHeader>
                <DialogTitle>{modal.title}</DialogTitle>
                <DialogDescription className="text-white/70">Upload or capture and analyze right here</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4">
                <div className="text-white/80 text-sm">Detections: {modal.detections.join(", ")}</div>
                {modal.accuracy && (<div><div className="h-2 bg-white/10 rounded-full"><div className="h-2 bg-emerald-400 rounded-full" style={{ width: `${modal.accuracy}%` }} /></div><div className="text-xs text-white/60 mt-1">Accuracy {modal.accuracy}%</div></div>)}
                <UploadAnalyze defaultTab="camera" bare={true} condensed={true} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <CameraCapture open={cameraOpen} onOpenChange={setCameraOpen} onCapture={setCaptured} />
    </div>
  );
}
