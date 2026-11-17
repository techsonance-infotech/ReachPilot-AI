"use client";

import React, { useState, useRef } from "react";
import { UploadCloud } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/client/utils/cn";

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  title?: string;
  subTitle?: string;
  buttonText?: string;
  className?: string;
}

export function Dropzone({
  onFileSelect,
  accept,
  title = "Drag & Drop your file here",
  subTitle = "or click the button below to browse files",
  buttonText = "Browse Files",
  className = "",
}: DropzoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className={cn(
        "rounded-lg border-2 border-dashed px-10 py-6 text-center transition-all",
        dragActive
          ? "border-emerald-500 bg-emerald-500/10"
          : "border-zinc-700 hover:border-zinc-500",
        className,
      )}
      onClick={() => fileInputRef.current?.click()}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={accept}
        onChange={handleFileSelect}
        tabIndex={-1}
      />
      <div>
        <UploadCloud className="mx-auto mb-4 h-12 w-12 text-zinc-400" />
        {!!title && (
          <p className="text-lg font-medium text-zinc-300">{title}</p>
        )}
        {!!subTitle && (
          <p className="mb-4 mt-2 text-sm text-zinc-400">{subTitle}</p>
        )}
        {!!buttonText && (
          <Button type="button" variant="outline" className="mx-auto">
            {buttonText}
          </Button>
        )}
      </div>
    </div>
  );
}
