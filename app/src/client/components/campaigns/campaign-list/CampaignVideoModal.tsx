"use client";

import React from "react";
import { X, Play } from "lucide-react";

interface CampaignVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CampaignVideoModal({
  isOpen,
  onClose,
}: CampaignVideoModalProps) {
  if (!isOpen) {
    return null;
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={handleBackdropClick}>
      <div className="relative w-[80vw] h-[80vh] rounded-lg bg-zinc-900 shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-700 bg-zinc-800 p-4 flex-shrink-0">
          <div className="flex items-center space-x-2">
            <Play className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">
              Campaign Overview
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Video Container */}
        <div className="flex-1 relative bg-black">
          <iframe
            src="https://fast.wistia.net/embed/iframe/9ytxky19w6?autoPlay=true&controlsVisibleOnLoad=true&version=v1&volumeControl=true&fullscreenButton=true&settingsControl=true&playButton=false&smallPlayButton=false"
            title="Campaign Overview"
            allow="autoplay; fullscreen"
            allowFullScreen
            className="absolute top-0 left-0 w-full h-full"
            style={{ border: 'none' }}
          />
        </div>

        {/* Footer */}
        <div className="bg-zinc-800 p-4 text-center flex-shrink-0">
          <p className="text-sm text-zinc-400">
            Learn how to choose the right campaign type for your outreach goals
          </p>
        </div>
      </div>
    </div>
  );
}
