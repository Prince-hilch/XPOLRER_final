import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { analyzeImage } from "../api/vision";
import { Skeleton } from "./ui/skeleton";

export const UploadAnalyze = ({ defaultTab = "camera", bare = false, condensed = false, onAnalyzed }) => {
  const [type, setType] = useState("general");
  const [prompt, setPrompt] = useState("");
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);

  // gallery state
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);
  const galleryBase64Ref = useRef(null);

  // camera state
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [camPreview, setCamPreview] = useState(null);
  const cameraBase64Ref = useRef(null);

  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraOn(true);
      }
    } catch (e) {
      setCameraOn(false);
      alert("Camera access denied or unavailable.");
    }
  };

  const capture = () => {
    const v = videoRef.current; const c = canvasRef.current; if (!v || !c) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL("image/jpeg", 0.9);
    setCamPreview(dataUrl);
    cameraBase64Ref.current = dataUrl.replace(/^data:.+;base64,/, "");
  };

  const onFile = (f) => {
    if (!f) return;
    setFileName(f.name);
    const url = URL.createObjectURL(f);
    setPreview(url);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.replace(/^data:.+;base64,/, "");
      galleryBase64Ref.current = base64;
    };
    reader.readAsDataURL(f);
  };

  const doAnalyze = async (base64) => {
    if (!base64) return;
    setLoading(true);
    try {
      const data = await analyzeImage({ base64, type, prompt });
      setRes({ data });
      onAnalyzed && onAnalyzed(data);
    } catch (e) {
      setRes({ error: e?.response?.data || e.message });
    } finally {
      setLoading(false);
    }
  };

  const Container = ({ children }) => bare ? children : (
    <Card className="bg-black/50 border-white/10 rounded-2xl"><CardContent className="p-6">{children}</CardContent></Card>
  );

  return (
    <Container>
      <div className={condensed ? "space-y-4" : "grid md:grid-cols-3 gap-6"}>
        <div className={condensed ? "space-y-4" : "md:col-span-2 space-y-4"}>
          <Tabs defaultValue={defaultTab} className="w-full">
            <TabsList className="bg-black/30 border border-white/20 rounded-full">
              <TabsTrigger value="camera">Camera</TabsTrigger>
              <TabsTrigger value="gallery">Gallery</TabsTrigger>
            </TabsList>

            <TabsContent value="camera" className="mt-4">
              <div className={condensed ? "space-y-3" : "grid md:grid-cols-2 gap-4 items-center"}>
                <div className={`border border-white/10 rounded-xl overflow-hidden ${condensed?"":"aspect-video"} bg-black/30`}>
                  {camPreview ? (
                    <img src={camPreview} alt="Captured" className="w-full h-full object-contain" />
                  ) : (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain" />
                  )}
                </div>
                <div className="space-y-3">
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="flex gap-3 flex-wrap">
                    {!cameraOn && (
                      <Button className="rounded-full bg-cyan-300 text-black" onClick={startCamera}>Start Camera</Button>
                    )}
                    {cameraOn && !camPreview && (
                      <Button className="rounded-full bg-cyan-300 text-black" onClick={capture}>Capture</Button>
                    )}
                    {camPreview && (
                      <>
                        <Button className="rounded-full bg-cyan-300 text-black" onClick={() => doAnalyze(cameraBase64Ref.current)} disabled={loading}>{loading?"Analyzing...":"Analyze"}</Button>
                        <Button variant="outline" className="rounded-full border-white/20 text-white" onClick={() => { setCamPreview(null); cameraBase64Ref.current=null; }}>Retake</Button>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-white/60">Nothing is uploaded until you click Analyze. This demo stores nothing on server.</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="gallery" className="mt-4">
              <div className={condensed ? "space-y-3" : "grid md:grid-cols-2 gap-4 items-start"}>
                <div>
                  <Label className="text-white/80">Choose image</Label>
                  <Input type="file" accept="image/*" className="bg-black/30 border-white/20 text-white rounded-full mt-2" onChange={(e)=>onFile(e.target.files[0])} />
                  {fileName && <div className="text-white/60 text-sm mt-2">{fileName}</div>}
                  {preview && <img src={preview} alt="preview" className="mt-3 max-h-64 object-contain w-full border border-white/10 rounded-xl" />}
                </div>
                <div className="space-y-3">
                  <div>
                    <Label className="text-white/80">Module</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger className="bg-black/30 border-white/20 text-white rounded-full mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-black/90 text-white border-white/20">
                        <SelectItem value="eye">Eye Health</SelectItem>
                        <SelectItem value="derm">Dermatology</SelectItem>
                        <SelectItem value="oral">Oral Health</SelectItem>
                        <SelectItem value="general">General</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white/80">Custom prompt (optional)</Label>
                    <textarea className="w-full h-28 bg-black/30 border border-white/20 text-white rounded-xl mt-1 p-2" value={prompt} onChange={(e)=>setPrompt(e.target.value)} />
                  </div>
                  <div className="flex gap-3">
                    <Button disabled={!galleryBase64Ref.current || loading} onClick={()=>doAnalyze(galleryBase64Ref.current)} className="rounded-full bg-cyan-300 text-black">{loading?"Analyzing...":"Analyze"}</Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Results */}
        <div className="space-y-3">
          <div className="text-white/80 text-sm">Result</div>
          {loading && (
            <>
              <Skeleton className="h-24 w-full bg-white/10 rounded-xl" />
              <Skeleton className="h-24 w-full bg-white/10 rounded-xl" />
            </>
          )}
          {!loading && res?.data && (
            <>
              <div className="border border-white/10 p-3 rounded-xl">
                <div className="text-white/60 text-sm mb-1">Raw</div>
                <div className="text-white whitespace-pre-wrap text-sm">{res.data.raw_analysis}</div>
              </div>
              <div className="border border-white/10 p-3 rounded-xl">
                <div className="text-white/60 text-sm mb-1">JSON</div>
                <pre className="text-white text-xs overflow-auto">{JSON.stringify(res.data.structured_data, null, 2)}</pre>
              </div>
              <div className="text-white/60 text-xs">Disclaimer: AI assistant, not a medical diagnosis.</div>
            </>
          )}
          {!loading && !res?.data && (
            <div className="text-white/50 text-sm">No analysis yet.</div>
          )}
        </div>
      </div>
    </Container>
  );
};

export default UploadAnalyze;
