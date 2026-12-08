import React from "react";
import { SectionProps } from "./types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { gradientOptions } from "./HeaderSection";
import { urlRegex } from "@/common/utils/assert";

const HeroSection: React.FC<SectionProps> = ({
  landingPage,
  setLandingPage,
  validationErrors,
  setValidationErrors,
}) => {
  const validateUrl = (url: string) => {
    return urlRegex.test(url);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    const fieldName = e.target.name || e.target.id;

    if (url && !validateUrl(url)) {
      setValidationErrors?.((prev) => ({
        ...prev,
        [fieldName]: "Please enter a valid URL",
      }));
    } else {
      setValidationErrors?.((prev) => ({
        ...prev,
        [fieldName]: "",
      }));
    }

    if (fieldName === "alternativeMeetingUrl") {
      setLandingPage({
        ...landingPage,
        sections: {
          ...landingPage.sections,
          hero: {
            ...landingPage.sections.hero,
            alternativeMeetingUrl: url,
          },
        },
      });
    } else {
      setLandingPage({
        ...landingPage,
        [fieldName]: url,
      });
    }
  };
  return (
    <div className="mb-6 flex-grow rounded-md border border-white/5 bg-[rgba(24,24,27,0.95)] p-6 backdrop-blur-xl">
      <h3 className="mb-6 text-lg font-semibold text-white">
        Edit Hero Section
      </h3>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Header Message
        </label>
        <input
          type="text"
          value={landingPage?.sections?.header?.message || ""}
          disabled
          className="w-full cursor-not-allowed rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white opacity-70 transition-all duration-200"
        />
        <small className="mt-1.5 block text-xs text-white/60">
          This message is auto-generated based on the recipient's information
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Message Text Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={landingPage?.sections?.header?.textColor || "#ffffff"}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  header: {
                    ...landingPage.sections.header,
                    textColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span>{landingPage?.sections?.header?.textColor || "#ffffff"}</span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Choose a color that contrasts well with your background
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Subtitle
        </label>
        <textarea
          value={landingPage.sections.hero.subtitle || ""}
          disabled
          className="w-full cursor-not-allowed rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          rows={3}
        />
        <small className="mt-1.5 block text-xs text-white/60">
          This subtitle will appear in the hero section. It should be concise
          and impactful.
        </small>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Subtitle Text Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={landingPage.sections.hero.textColor || "#ffffff"}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  hero: {
                    ...landingPage.sections.hero,
                    textColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span>{landingPage.sections.hero.textColor || "#ffffff"}</span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Choose a color that contrasts well with your background
        </small>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Video URL (Auto-generated)
        </label>
        <input
          type="text"
          value={landingPage.sections.hero.videoUrl || ""}
          disabled
          className="w-full cursor-not-allowed rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white opacity-70 transition-all duration-200"
        />
        <small className="mt-1.5 block text-xs text-white/60">
          This will be automatically generated by ReachPilot-AI
        </small>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Calendly URL
        </label>
        <input
          type="text"
          name="embed_url"
          value={landingPage?.embed_url || ""}
          onChange={handleUrlChange}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
        {validationErrors?.embed_url && (
          <small className="mt-1.5 block text-xs text-red-500">
            {validationErrors.embed_url}
          </small>
        )}
        <small className="mt-1.5 block text-xs text-white/60">
          Your Calendly embed link
        </small>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Alternative Meeting URL (Optional)
        </label>
        <input
          type="text"
          name="alternativeMeetingUrl"
          value={landingPage.sections.hero.alternativeMeetingUrl || ""}
          onChange={handleUrlChange}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
        {validationErrors?.alternativeMeetingUrl && (
          <small className="mt-1.5 block text-xs text-red-500">
            {validationErrors.alternativeMeetingUrl}
          </small>
        )}
        <small className="mt-1.5 block text-xs text-white/60">
          If filled, will override Calendly with a direct link button
        </small>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Alternative Meeting Button Text
        </label>
        <input
          type="text"
          value={landingPage.sections.hero.alternativeMeetingButtonText || ""}
          onChange={(e) => {
            setLandingPage({
              ...landingPage,
              sections: {
                ...landingPage.sections,
                hero: {
                  ...landingPage.sections.hero,
                  alternativeMeetingButtonText: e.target.value,
                },
              },
            });
          }}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
        <small className="mt-1.5 block text-xs text-white/60">
          Text for the alternative meeting button (when using Alternative
          Meeting URL)
        </small>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          CTA Button Text
        </label>
        <input
          type="text"
          value={landingPage?.call_to_action_text || ""}
          onChange={(e) => {
            setLandingPage({
              ...landingPage,
              call_to_action_text: e.target.value,
            });
          }}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          CTA URL
        </label>
        <input
          type="text"
          name="call_to_action_url"
          value={landingPage?.call_to_action_url || ""}
          onChange={handleUrlChange}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
        {validationErrors?.call_to_action_url && (
          <small className="mt-1.5 block text-xs text-red-500">
            {validationErrors.call_to_action_url}
          </small>
        )}
        <small className="mt-1.5 block text-xs text-white/60">
          This URL is used to redirect users to your meeting page. Make sure
          it's correct.
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          CTA Button Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={landingPage?.primary_button_color || "#0071e3"}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                primary_button_color: e.target.value,
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span>{landingPage?.primary_button_color || "#0071e3"}</span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Choose a color for the CTA button background
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          CTA Text Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={landingPage.sections.hero.ctaTextColor || "#ffffff"}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  hero: {
                    ...landingPage.sections.hero,
                    ctaTextColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span>{landingPage.sections.hero.ctaTextColor || "#ffffff"}</span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Choose a color for the CTA button text
        </small>
      </div>

      <div className="mb-6 rounded-[8px] border border-white/5 bg-[rgba(30,30,35,0.3)] p-4">
        <h4 className="mb-2 mt-0 text-base font-semibold tracking-[-0.01em] text-white">
          Hero Background
        </h4>

        <div className="mb-6">
          <p className="mb-2 mt-2 border-l-2 border-[rgba(0,113,227,0.5)] pl-2 text-[0.875rem] font-medium text-white/80">
            Background Color
          </p>

          <Select
            value={landingPage.sections.hero.backgroundGradient || ""}
            onValueChange={(value) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  hero: {
                    ...landingPage.sections.hero,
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

export default HeroSection;
