import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";

export const CameraCapture = ({ open, onOpenChange, onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    let stream;
    const start = async () => {
      if (!open) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setError("");
      } catch (e) {
        setError("Camera access denied or unavailable.");
      }
    };
    start();
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  const takePhoto = () => {
    const v = videoRef.current; const c = canvasRef.current; if (!v || !c) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const data = c.toDataURL("image/jpeg", 0.9);
    setPhoto(data);
  };

  const save = () => {
    if (photo) {
      try { const arr = JSON.parse(localStorage.getItem("nova_captures") || "[]"); arr.push({ ts: Date.now(), photo }); localStorage.setItem("nova_captures", JSON.stringify(arr)); } catch {}
      onCapture?.(photo);
      onOpenChange(false);
      setPhoto(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-black text-white border-white/10 sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Use Camera</DialogTitle>
          <DialogDescription className="text-white/70">Capture a sample image directly. Nothing is uploaded in this demo.</DialogDescription>
        </DialogHeader>
        {error && <div className="text-red-400 text-sm">{error}</div>}
        <div className="grid md:grid-cols-2 gap-4 items-center">
          <div className="relative bg-black border border-white/10 aspect-video">
            {!photo ? (
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain" />
            ) : (
              <img src={photo} alt="Captured" className="w-full h-full object-contain" />
            )}
          </div>
          <div className="space-y-3">
            <canvas ref={canvasRef} className="hidden" />
            {!photo ? (
              <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black" onClick={takePhoto}>Capture</Button>
            ) : (
              <div className="flex gap-3">
                <Button className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black" onClick={save}>Save</Button>
                <Button variant="outline" className="rounded-none border-white/20 text-white hover:bg-white hover:text-black" onClick={() => setPhoto(null)}>Retake</Button>
              </div>
            )}
            <p className="text-xs text-white/60">Tip: grant camera permission, then tap Capture. Images are stored locally for this mock.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CameraCapture;
