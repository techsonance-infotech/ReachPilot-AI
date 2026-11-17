"use client";

import React from "react";
import { X } from "lucide-react";

export default function OneClickEmailCampaignVideoPage() {
  const handleClose = () => {
    if (window.opener) {
      window.close();
    } else {
      window.history.back();
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-black">
      {/* Close Button */}
      <button
        onClick={handleClose}
        className="absolute right-6 top-6 z-20 rounded-full bg-black/50 p-3 text-white/80 backdrop-blur-sm transition-all duration-200 hover:bg-black/70 hover:text-white"
        title="Close video">
        <X className="h-6 w-6" />
      </button>

      {/* Title */}
      <div className="absolute left-6 top-6 z-20">
        <h1 className="text-xl font-semibold text-white">
          1-Click Email Campaign
        </h1>
        <p className="text-sm text-white/60">Complete walkthrough</p>
      </div>

      {/* Video Container */}
      <div className="relative mx-auto w-full max-w-6xl px-6">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-900 shadow-2xl">
          {/* Placeholder for now - you can add actual video later */}
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-900/30 to-orange-600/20">
            <div className="text-center text-white">
              <div className="mb-4">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-500/20">
                  <svg
                    className="h-8 w-8 text-orange-400"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <h2 className="mb-2 text-2xl font-bold">
                1-Click Email Campaign
              </h2>
              <p className="mb-6 text-lg text-white/70">
                Learn how to create AI-powered email campaigns in minutes
              </p>
              <div className="mx-auto max-w-2xl space-y-4 text-left">
                <div className="rounded-lg bg-black/30 p-4">
                  <h3 className="mb-2 font-semibold text-orange-400">
                    What you'll learn:
                  </h3>
                  <ul className="space-y-1 text-sm">
                    <li>• How to set up your campaign in just one click</li>
                    <li>• AI-powered lead discovery from 750M+ database</li>
                    <li>• Automated email personalization and sequencing</li>
                    <li>• Real-time optimization and response handling</li>
                  </ul>
                </div>
                <p className="text-sm italic text-white/60">
                  Video content coming soon. This campaign type allows you to
                  launch complete email campaigns with AI-generated leads and
                  personalized content in minutes, not weeks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
