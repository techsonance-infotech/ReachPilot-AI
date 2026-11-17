import React from "react";
import { Button } from "@/client/components/ui/button";
import { Building, ChevronRight, Info, TrendingUp, Users } from "lucide-react";

type LeadFitAnalysisDisabledProps = {
  onClickEnable: () => void;
  isViewOnly?: boolean;
};

export function LeadFitAnalysisDisabled({
  onClickEnable,
  isViewOnly = false,
}: LeadFitAnalysisDisabledProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 rounded-lg bg-zinc-900 p-8">
      <div className="flex flex-col items-center">
        <div className="bg-gradient-radial relative z-[2] flex h-16 w-16 items-center justify-center rounded-full border border-emerald-600/20 bg-[rgba(13,13,15,0.95)] from-emerald-800/20 via-emerald-600/5 to-transparent shadow-[0_8px_20px_rgba(0,0,0,0.6),0_0_0_1px_rgba(5,150,105,0.1),inset_0_0_15px_rgba(5,150,105,0.1)] shadow-lg">
          <Building className="h-8 w-8 text-emerald-500" />
        </div>
        <h3 className="mt-4 text-xl font-medium">Lead Analysis Disabled</h3>
        <p className="mx-auto mt-2 max-w-md text-center text-zinc-400">
          Enable our AI-powered lead analysis to discover high-intent leads that
          match your ideal buyer profile.
        </p>
      </div>

      <div className="border-t border-zinc-800 pt-5">
        <h4 className="mb-3 text-sm font-medium text-zinc-300">
          What you'll get:
        </h4>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <TrendingUp className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
            <span className="text-sm text-zinc-400">
              Real-time buying intent signal analysis to identify accounts ready
              to buy
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Building className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
            <span className="text-sm text-zinc-400">
              Detailed company profile matching based on size, location,
              industry, and revenue
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
            <span className="text-sm text-zinc-400">
              Identification of key decision makers at matching companies
            </span>
          </li>
          <li className="mt-4 flex items-start gap-3 rounded-md border border-blue-500/20 bg-[#0a1c36] p-3">
            <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" />
            <div>
              <span className="text-sm text-blue-300/80">
                Leads are sourced from the previous Buyer Persona.
              </span>
            </div>
          </li>
        </ul>
      </div>

      <Button
        onClick={onClickEnable}
        className="mt-2 w-full border border-[#3ecf8e4d] bg-[#006239] py-2 hover:bg-[#005030]"
        disabled={isViewOnly}>
        Enable Lead Analysis
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}
