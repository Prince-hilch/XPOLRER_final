import React from "react";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { Github, Linkedin, Twitter, Youtube } from "lucide-react";

export const NovaFooter = () => {
  const year = new Date().getFullYear();
  const link = (t) => (
    <a href="#" className="text-white/70 hover:text-white block py-1" aria-label={t}>
      {t}
    </a>
  );
  const iconBtn = (Icon, label) => (
    <a aria-label={label} href="#" className="p-2 rounded hover:bg-white/10 text-white/80">
      <Icon size={18} />
    </a>
  );
  return (
    <footer className="bg-black border-t border-white/10 pt-16" id="footer">
      <div className="px-6 md:px-12 max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" aria-label="Project Nova">
              <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" fill="#00FFD1" />
            </svg>
            <span className="text-white font-medium text-lg">Project Nova</span>
          </div>
          <p className="text-white/70 text-sm leading-6">AI-powered diagnostics bringing trusted, private healthcare access to anyone, anywhere.</p>
          <div className="flex gap-2 mt-4">
            {iconBtn(Twitter, "Twitter")}
            {iconBtn(Linkedin, "LinkedIn")}
            {iconBtn(Youtube, "YouTube")}
            {iconBtn(Github, "GitHub")}
          </div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Solutions</h4>
          {link("Eye Health")}
          {link("Oral Health")}
          {link("Mental Wellness")}
          {link("Dermatology")}
          {link("General Health")}
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Company</h4>
          {link("About")}
          {link("Research")}
          {link("Partnerships")}
          <div className="flex items-center gap-2 py-1">
            <a href="#" className="text-white/70 hover:text-white">Careers</a>
            <span className="text-xs text-black bg-cyan-300 px-2 py-0.5">We're hiring!</span>
          </div>
          {link("Press Kit")}
          {link("Contact")}
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Resources</h4>
          {link("Documentation")}
          {link("Case Studies")}
          <Button variant="outline" className="rounded-none border-white/20 text-white hover:bg-white hover:text-black mt-1">Download Impact Report</Button>
          {link("Blog")}
          {link("Support")}
          {link("API Access")}
        </div>
      </div>
      <Separator className="bg-white/10 my-8" />
      <div className="px-6 md:px-12 max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-10">
        <p className="text-white/60 text-sm">© {year} Project Nova. All rights reserved.</p>
        <div className="flex gap-6 text-white/60 text-sm">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms</a>
          <a href="#">Medical Disclaimer</a>
          <a href="#">Cookie Settings</a>
        </div>
      </div>
    </footer>
  );
};
