"use client";

import React, { useState, useEffect } from "react";
import { Badge } from "@/client/components/common/badge";
import { cn } from "@/client/utils/cn";
import { Lock, Activity, CircleDot } from "lucide-react";

interface WizardHeaderProps {
  title: string;
  subtext: string;
  stickyOnScroll: boolean;
  isViewOnly: boolean;
  campaignStatus: "draft" | "running" | null;
}

export default function WizardHeader({
  title,
  subtext,
  stickyOnScroll = false,
  isViewOnly = false,
  campaignStatus = null, // can be 'draft', 'running', or null
}: WizardHeaderProps) {
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    if (!stickyOnScroll) {
      return;
    }

    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [stickyOnScroll]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.15)]";
      case "draft":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.15)]";
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return <Activity className="h-3 w-3" />;
      case "draft":
        return <CircleDot className="h-3 w-3" />;
      default:
        return null;
    }
  };

  return (
    <header
      className={cn(
        "relative w-full bg-[#050507] px-8 pb-4 pt-6",
        stickyOnScroll
          ? "sticky top-0 z-20 bg-opacity-95 backdrop-blur-sm"
          : "",
        isSticky ? "border-b border-zinc-800/50" : "",
      )}>
      <div className="header-container">
        <div className="mb-1 flex items-center gap-3">
          <h1 className="text-gradient text-4xl font-black tracking-tight">
            {title}
          </h1>
          <div className="flex items-center gap-2">
            {isViewOnly && (
              <Badge
                variant="outline"
                className="gap-1.5 border-blue-500/20 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.15)] backdrop-blur-sm">
                <Lock className="h-3 w-3" />
                <span className="font-medium">View Only</span>
              </Badge>
            )}
            {campaignStatus && (
              <Badge
                variant="outline"
                className={cn(
                  "gap-1.5 text-[10px] font-medium uppercase tracking-wider backdrop-blur-sm",
                  getStatusColor(campaignStatus),
                )}>
                {getStatusIcon(campaignStatus)}
                {campaignStatus === "running" ? "Campaign Running" : "Draft"}
              </Badge>
            )}
          </div>
        </div>
        <div className="header-accent" />
        {subtext && (
          <p className="subtext-gradient mt-3 w-full pl-0 pr-8 leading-relaxed">
            {subtext}
          </p>
        )}
      </div>

      <style jsx>{`
        .text-gradient {
          background: linear-gradient(
            to bottom,
            #ffffff 0%,
            #e0e0e0 40%,
            #b0b0b0 70%,
            #707070 85%,
            #404040 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.4));
          letter-spacing: -0.02em;
        }

        .subtext-gradient {
          color: #a0a0a0;
          font-size: 1.05rem;
          font-weight: 400;
          line-height: 1.6;
          letter-spacing: -0.01em;
          background: linear-gradient(
            to bottom,
            rgba(200, 200, 200, 1) 0%,
            rgba(160, 160, 160, 1) 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          max-width: 100%;
          text-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
        }

        .header-container {
          margin-bottom: 1.5rem;
          position: relative;
          width: 100%;
          min-height: ${subtext ? "120px" : "70px"};
        }

        .header-accent {
          height: 3px;
          width: 60px;
          background: linear-gradient(
            to right,
            rgba(255, 255, 255, 0.7),
            rgba(255, 255, 255, 0.1)
          );
          margin: 0.75rem 0;
          border-radius: 3px;
          opacity: 1;
          position: relative;
          display: block;
          box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </header>
  );
}
