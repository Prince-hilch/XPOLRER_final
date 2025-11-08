import React from "react";
import BackgroundBlobs from "../components/BackgroundBlobs";
import { NovaHeader } from "../components/NovaHeader";
import { NovaFooter } from "../components/NovaFooter";

export default function About() {
  return (
    <div className="text-white">
      <BackgroundBlobs />
      <NovaHeader />
      <main className="pt-28 px-6 md:px-12 max-w-5xl mx-auto">
        <section className="card-glass p-8">
          <h1 className="text-3xl font-semibold mb-4">About Project Nova</h1>
          <p className="text-white/80 mb-6">Built by a passionate student team from Oxford Grammar School.</p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card-glass p-5">
              <h3 className="text-xl font-semibold mb-2">Aayush Tulasi Ethakota</h3>
              <p className="text-white/80">Junior Coding Lead</p>
              <p className="text-white/60 text-sm mt-2">Class 9, Oxford Grammar School</p>
            </div>
            <div className="card-glass p-5">
              <h3 className="text-xl font-semibold mb-2">Parankusham Prince Rohan</h3>
              <p className="text-white/80">Senior Lead</p>
              <p className="text-white/60 text-sm mt-2">Class 9, Oxford Grammar School</p>
            </div>
          </div>
        </section>
      </main>
      <NovaFooter />
    </div>
  );
}
