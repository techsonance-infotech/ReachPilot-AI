"use client";

import React from "react";
import { X } from "lucide-react";

export default function OnboardingVideoPage() {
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
          ReachPilot-AI Setup Guide
        </h1>
        <p className="text-sm text-white/60">5-minute walkthrough</p>
      </div>

      {/* Video Container */}
      <div className="relative mx-auto w-full max-w-6xl px-6">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-900 shadow-2xl">
          {/* Wistia Video Player */}
          <iframe
            src="https://fast.wistia.net/embed/iframe/cf089i45kp?autoPlay=true&controlsVisibleOnLoad=true&version=v1&volumeControl=true&fullscreenButton=true&settingsControl=true"
            title="ReachPilot-AI Setup Guide"
            allow="autoplay; fullscreen"
            allowFullScreen
            className="h-full w-full"
            style={{ border: 'none' }}
          />
        </div>
      </div>
    </div>
  );
}
