"use client";
import React, { useState } from "react";
import { SectionProps } from "./types";
import { useUploadImageFile } from "@/client/api/mutations/video-landing-page-settings";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import log from "@/client/utils/log";
import { urlRegex } from "@/common/utils/assert";

interface UploadState {
  logo: {
    error: string | null;
    isUploading: boolean;
  };
}

const initialUploadState: UploadState = {
  logo: {
    error: null,
    isUploading: false,
  },
};

export const gradientOptions = [
  {
    value:
      "linear-gradient(135deg, #000000 0%, #1a1a1a 30%, #2d2d2d 70%, #1f1f1f 100%)",
    label: "Elegant Black",
  },
  {
    value: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    label: "Purple Elegance",
  },
  {
    value: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    label: "Sunset Blush",
  },
  {
    value: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    label: "Ocean Breeze",
  },
  {
    value: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    label: "Emerald Glow",
  },
  {
    value: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    label: "Rose Gold",
  },
  {
    value: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
    label: "Soft Pastel",
  },
  {
    value: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
    label: "Cotton Candy",
  },
  {
    value: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    label: "Warm Peach",
  },
  {
    value: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
    label: "Lavender Dream",
  },
  {
    value: "linear-gradient(135deg, #fad0c4 0%, #ffd1ff 100%)",
    label: "Blush Pink",
  },
  {
    value: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
    label: "Fresh Mint",
  },
  {
    value: "linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%)",
    label: "Silver Mist",
  },
  {
    value: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
    label: "Cosmic Gradient",
  },
  {
    value: "linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #48dbfb 100%)",
    label: "Vibrant Spectrum",
  },
  {
    value: "linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #667eea 100%)",
    label: "Deep Ocean",
  },
  {
    value: "linear-gradient(135deg, #74b9ff 0%, #0984e3 50%, #2d3436 100%)",
    label: "Steel Blue",
  },
  {
    value: "linear-gradient(135deg, #fd79a8 0%, #fdcb6e 50%, #e17055 100%)",
    label: "Warm Sunset",
  },
  {
    value: "linear-gradient(135deg, #6c5ce7 0%, #a29bfe 50%, #fd79a8 100%)",
    label: "Purple Haze",
  },
  {
    value: "linear-gradient(135deg, #00b894 0%, #00cec9 50%, #74b9ff 100%)",
    label: "Tropical Waters",
  },
  {
    value: "#ffffff",
    label: "Pure White",
  },
  {
    value: "linear-gradient(to bottom right, #ffffff, #f0f0f0)",
    label: "Soft White",
  },
  {
    value: "linear-gradient(to bottom right, #121212, #2d2d2d)",
    label: "Dark Charcoal",
  },
  {
    value: "linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 50%, #2c2c2c 100%)",
    label: "Midnight Shadow",
  },
  {
    value: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)",
    label: "Dark Navy",
  },
  {
    value: "linear-gradient(135deg, #2c1810 0%, #1a1a1a 50%, #0f0f0f 100%)",
    label: "Espresso Black",
  },
  {
    value: "linear-gradient(135deg, #232526 0%, #414345 50%, #1a1a1a 100%)",
    label: "Charcoal Steel",
  },
  {
    value:
      "linear-gradient(135deg, #000000 0%, #2d1b3d 25%, #3c2817 50%, #6b6b6b 75%, #000000 100%)",
    label: "Obsidian Luxury",
  },
];

const HeaderSection: React.FC<SectionProps> = ({
  landingPage,
  setLandingPage,
  validationErrors,
  setValidationErrors,
}) => {
  const [uploadState, setUploadState] =
    useState<UploadState>(initialUploadState);
  const { mutateAsync: uploadImage } = useUploadImageFile();

  const validateUrl = (url: string) => {
    return urlRegex.test(url);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    if (url && !validateUrl(url)) {
      setValidationErrors?.((prev) => ({
        ...prev,
        logo_image: "Please enter valid url",
      }));
    } else {
      setValidationErrors?.((prev) => ({
        ...prev,
        logo_image: "",
      }));
    }
    setLandingPage({
      ...landingPage,
      logo_image: url,
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadState((prev) => ({
      ...prev,
      logo: { ...prev.logo, error: null, isUploading: true },
    }));

    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setUploadState((prev) => ({
          ...prev,
          logo: {
            ...prev.logo,
            error: "File is too large. Please upload an image under 2MB.",
            isUploading: false,
          },
        }));
        return;
      }

      if (!file.type.startsWith("image/")) {
        setUploadState((prev) => ({
          ...prev,
          logo: {
            ...prev.logo,
            error: "Please upload a valid image file.",
            isUploading: false,
          },
        }));
        return;
      }

      try {
        const reader = new FileReader();
        reader.onload = async (event: ProgressEvent<FileReader>) => {
          const result = event.target!.result;
          if (result) {
            const img = new Image();
            img.onload = async () => {
              if (img.width > 150 || img.height > 150) {
                setUploadState((prev) => ({
                  ...prev,
                  logo: {
                    ...prev.logo,
                    error: "Please upload an image of 150x150px",
                    isUploading: false,
                  },
                }));
                return;
              }

              try {
                const response = await uploadImage({
                  imageType: file.type,
                  file,
                });

                setUploadState((prev) => ({
                  ...prev,
                  logo: { ...prev.logo, error: null, isUploading: false },
                }));

                setLandingPage({
                  ...landingPage,
                  logo_image: response.url,
                });
              } catch (error) {
                log.error("Error uploading logo", { error });
                setUploadState((prev) => ({
                  ...prev,
                  logo: {
                    ...prev.logo,
                    error: "Failed to upload image. Please try again.",
                    isUploading: false,
                  },
                }));
              }
            };

            img.onerror = () => {
              setUploadState((prev) => ({
                ...prev,
                logo: {
                  ...prev.logo,
                  error: "Failed to load image. Please try another file.",
                  isUploading: false,
                },
              }));
            };

            img.src = result as string;
          }
        };
        reader.readAsDataURL(file);
      } catch (error) {
        log.error("Error uploading logo", { error });
        setUploadState((prev) => ({
          ...prev,
          logo: {
            ...prev.logo,
            error: "Failed to process image. Please try again.",
            isUploading: false,
          },
        }));
      }
    } else {
      setUploadState((prev) => ({
        ...prev,
        logo: { ...prev.logo, isUploading: false },
      }));
    }
  };

  return (
    <div className="mb-4 flex-grow rounded-md border border-[rgba(255,255,255,0.05)] bg-[rgba(24,24,27,0.95)] p-4 backdrop-blur-[12px]">
      <h3 className="mb-4 text-lg">Edit Header</h3>

      <div className="mb-4 rounded-lg border border-[rgba(255,255,255,0.05)] bg-[rgba(30,30,35,0.3)] p-4">
        <h4 className="mb-1 mt-0 text-base font-semibold tracking-tight text-white">
          Logo (150 x 150px)
        </h4>
        <p className="mb-1 mt-1 border-l-2 border-[rgba(0,113,227,0.5)] pl-2 text-sm font-medium text-[rgba(255,255,255,0.8)]">
          Option 1: Enter logo URL
        </p>
        <div className="mb-4">
          <input
            type="text"
            value={landingPage?.logo_image || ""}
            onChange={handleUrlChange}
            className="w-full rounded-md border border-[rgba(255,255,255,0.1)] bg-[rgba(20,20,25,0.8)] p-2 text-sm text-white focus:border-[rgba(76,175,80,0.5)] focus:outline-none focus:ring-2 focus:ring-[rgba(76,175,80,0.2)]"
            placeholder="Enter logo URL here"
          />
          {validationErrors?.logo_image && (
            <p className="mt-1 text-xs text-red-400">
              {validationErrors?.logo_image}
            </p>
          )}
        </div>

        <p className="mb-1 mt-1 border-l-2 border-[rgba(0,113,227,0.5)] pl-2 text-sm font-medium text-[rgba(255,255,255,0.8)]">
          Option 2: Upload logo file
        </p>

        <div className="mb-4">
          <div className="mb-2 mt-2 w-full">
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="absolute -z-10 h-0 w-0 overflow-hidden opacity-0"
              id="logo-upload"
              disabled={uploadState.logo.isUploading}
            />
            <label
              htmlFor="logo-upload"
              className={`flex w-full cursor-pointer items-center justify-center rounded-md border border-[rgba(0,113,227,0.3)] bg-[rgba(0,113,227,0.1)] px-4 py-2 text-sm font-medium text-blue-500 transition-all duration-200 hover:-translate-y-[1px] hover:bg-[rgba(0,113,227,0.2)] ${uploadState.logo.isUploading ? "cursor-not-allowed opacity-50" : ""}`}>
              {uploadState.logo.isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Choose Logo File"
              )}
            </label>
          </div>
          {uploadState.logo.error && (
            <div className="mt-2 rounded-md bg-red-900/20 p-2 text-xs text-red-400">
              {uploadState.logo.error}
            </div>
          )}

          <small className="mt-1 block text-xs text-[rgba(255,255,255,0.5)]">
            Enter a URL to your company logo (ideal size 150 x 150px)
          </small>
        </div>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Logo Text
        </label>
        <input
          type="text"
          value={landingPage?.logo_text || ""}
          onChange={(e) => {
            setLandingPage({
              ...landingPage,
              logo_text: e.target.value,
            });
          }}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
      </div>

      <div className="mb-4 rounded-lg border border-white/5 bg-zinc-800/30 p-4">
        <h4 className="mb-1 mt-0 text-base font-semibold tracking-tight text-white">
          Header Background
        </h4>

        <div className="mb-6">
          <Select
            value={landingPage?.sections?.header?.backgroundGradient || ""}
            onValueChange={(value) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  header: {
                    ...landingPage.sections.header,
                    backgroundGradient: value,
                  },
                },
              });
            }}>
            <SelectTrigger className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none">
              <SelectValue placeholder="Select a gradient" />
            </SelectTrigger>
            <SelectContent className="z-[99999] max-h-[300px] overflow-y-auto rounded-md border border-white/10 bg-[#1a1a1a] p-1 shadow-lg">
              {gradientOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="cursor-pointer rounded-sm px-2 py-1.5 text-sm !text-zinc-400 outline-none hover:bg-zinc-700/50 hover:!text-white focus:bg-zinc-700/50">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default HeaderSection;
