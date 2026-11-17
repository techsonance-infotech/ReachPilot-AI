import React from "react";
import { SectionProps } from "./types";

const FooterSection: React.FC<SectionProps> = ({
  landingPage,
  setLandingPage,
}) => {
  return (
    <div className="mb-6 flex-grow rounded-md border border-white/5 bg-zinc-900/95 p-6 backdrop-blur-md">
      <h3 className="mb-6 text-lg font-semibold text-white">Edit Footer</h3>
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white/90">
          Company Name
        </label>
        <input
          type="text"
          value={landingPage.sections.footer.companyName || ""}
          onChange={(e) => {
            setLandingPage({
              ...landingPage,
              sections: {
                ...landingPage.sections,
                footer: {
                  ...landingPage.sections.footer,
                  companyName: e.target.value,
                },
              },
            });
          }}
          className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
      </div>
    </div>
  );
};

export default FooterSection;
