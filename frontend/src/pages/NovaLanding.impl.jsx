import React from "react";
import NovaLandingBase from "./NovaLanding.base";
import UploadAnalyze from "../components/UploadAnalyze";

export default function NovaLanding() {
  return (
    <NovaLandingBase extraSections={<section className="px-6 md:px-12 max-w-7xl mx-auto py-14"><h2 className="text-2xl md:text-3xl font-semibold mb-6">AI Image Analysis (Live)</h2><UploadAnalyze /></section>} />
  );
}
