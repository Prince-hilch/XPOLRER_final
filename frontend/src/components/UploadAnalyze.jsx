import React, { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { analyzeImage } from "../api/vision";

export const UploadAnalyze = () => {
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);
  const [type, setType] = useState("general");
  const [prompt, setPrompt] = useState("");
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);

  const onFile = (f) => {
    if (!f) return;
    setFileName(f.name);
    setPreview(URL.createObjectURL(f));
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.replace(/^data:.+;base64,/, "");
      setRes({ base64 });
    };
    reader.readAsDataURL(f);
  };

  const onUpload = async () => {
    if (!res?.base64) return;
    setLoading(true);
    try {
      const data = await analyzeImage({ base64: res.base64, type, prompt });
      setRes((r) => ({ ...r, data }));
    } catch (e) {
      setRes((r) => ({ ...r, error: e?.response?.data || e.message }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-black/60 border-white/10">
      <CardContent className="p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label className="text-white/80">Upload image</Label>
            <Input type="file" accept="image/*" className="bg-black border-white/20 text-white rounded-none mt-2" onChange={(e)=>onFile(e.target.files[0])} />
            {fileName && <div className="text-white/60 text-sm mt-2">{fileName}</div>}
            {preview && <img src={preview} alt="preview" className="mt-3 max-h-64 object-contain w-full border border-white/10" />}
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-white/80">Module</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="bg-black border-white/20 text-white rounded-none mt-1"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-black text-white border-white/20">
                  <SelectItem value="eye">Eye Health</SelectItem>
                  <SelectItem value="derm">Dermatology</SelectItem>
                  <SelectItem value="oral">Oral Health</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-white/80">Custom prompt (optional)</Label>
              <textarea className="w-full h-28 bg-black border border-white/20 text-white rounded-none mt-1 p-2" value={prompt} onChange={(e)=>setPrompt(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <Button disabled={!res?.base64 || loading} onClick={onUpload} className="rounded-none bg-cyan-300 text-black hover:bg-white hover:text-black">{loading?"Analyzing...":"Analyze"}</Button>
            </div>
          </div>
        </div>

        {res?.data && (
          <div className="grid md:grid-cols-2 gap-6 mt-4">
            <div className="border border-white/10 p-3">
              <div className="text-white/80 text-sm mb-1">AI Analysis (raw)</div>
              <div className="text-white/90 whitespace-pre-wrap text-sm">{res.data.raw_analysis}</div>
            </div>
            <div className="border border-white/10 p-3">
              <div className="text-white/80 text-sm mb-1">Structured JSON</div>
              <pre className="text-white/90 text-xs overflow-auto">{JSON.stringify(res.data.structured_data, null, 2)}</pre>
            </div>
            <div className="md:col-span-2 text-white/60 text-xs">Disclaimer: AI assistant, not a medical diagnosis.</div>
          </div>
        )}
        {res?.error && <div className="text-red-400 text-sm">{JSON.stringify(res.error)}</div>}
      </CardContent>
    </Card>
  );
};

export default UploadAnalyze;
