import {
  Calendar,
  Minimize2,
  PanelLeft,
  PanelRight,
  PencilLine,
  Save,
  Star,
  Video,
  X,
} from "lucide-react";

import React, { useState, useEffect } from "react";
import { InlineWidget } from "react-calendly";
import {
  useCreateVideoLandingSetting,
  useUpdateVideoLandingSetting,
} from "@/client/api/mutations/video-landing-page-settings";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { CreateVideoLandingPageSettingsBody } from "@/common/models/api/video-landing-page-settings/types";
import HeaderSection from "./HeaderSection";
import HeroSection from "./HeroSection";
import TestimonialsSection from "./TestimonialsSection";
import FeaturesSection from "./FeaturesSection";
import FooterSection from "./FooterSection";
import { LandingPageType } from "./types";
import Link from "next/link";
import { BsEnvelope, BsPerson } from "react-icons/bs";

interface LandingPageSettingsFormProps {
  initialData?: LandingPageType;
  mode?: "create" | "edit";
}

interface EditorState {
  hasChanges: boolean;
  selectedSection: string | null;
  isPanelHidden: boolean;
  selectedWidgets: {
    featureId: string | null;
    testimonialId: string | null;
  };
}

const initialEditorState: EditorState = {
  hasChanges: false,
  selectedSection: null,
  isPanelHidden: false,
  selectedWidgets: {
    featureId: null,
    testimonialId: null,
  },
};

const initialLandingPage: LandingPageType = {
  id: "default-template",
  name: "",
  sections: {
    header: {
      message: "Video for you, John",
      backgroundGradient: "linear-gradient(to bottom right, #000000, #333333)",
      textColor: "#ffffff",
    },
    hero: {
      subtitle:
        "In this video we will show you how we can make SEO better free of cost",
      videoUrl: "https://videoshq.s3.us-east-2.amazonaws.com/demo/video.webm",
      alternativeMeetingUrl: "",
      alternativeMeetingButtonText: "Book Now",
      backgroundGradient: "linear-gradient(to bottom right, #000000, #333333)",
      textColor: "#ffffff",
      ctaTextColor: "#000000",
    },
    testimonials: {
      title: "What Our Clients Say",
      showSection: true,
      sectionHeaderColor: "#FFFFFF",
      sectionBackgroundColor: "#1A1A1A",
      cardTextColor: "#F0F0F0",
      cardBackgroundColor: "#2D2D2D",
      widgets: [
        {
          id: "testimonial-1",
          data: {
            quote:
              "ReachPilot-AI transformed our sales outreach. We've seen a 37% increase in response rates and cut our sales cycle by half.",
            author: "Sarah Johnson",
            company: "Acme Technologies",
            rating: 5,
            avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
          },
        },
        {
          id: "testimonial-2",
          data: {
            quote:
              "The personalized video approach gave us an edge over competitors. Our conversion rate improved by 42% in just two months.",
            author: "Michael Chen",
            company: "Horizon Solutions",
            rating: 5,
            avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
          },
        },
        {
          id: "testimonial-3",
          data: {
            quote:
              "Our team was able to connect with prospects on a deeper level. The ROI has been incredible - it's our best performing channel.",
            author: "Emily Rodriguez",
            company: "Nexus Digital",
            rating: 4,
            avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
          },
        },
      ],
    },
    features: {
      title: "Key Features",
      showSection: true,
      sectionHeaderColor: "#FFFFFF",
      sectionBackgroundColor: "#1A1A1A",
      cardTextColor: "#F0F0F0",
      cardBackgroundColor: "#2D2D2D",
      widgets: [
        {
          id: "feature-1",
          data: {
            title: "Personalized Videos",
            text: "Create custom videos for each prospect with personalized messaging that resonates with their specific needs and pain points.",
            icon: "Video",
            link: "https://example.com/personalized-videos",
          },
        },
        {
          id: "feature-2",
          data: {
            title: "Smart Scheduling",
            text: "Let prospects book time directly in your calendar with integrated scheduling that eliminates back-and-forth emails.",
            icon: "Calendar",
            link: "https://example.com/smart-scheduling",
          },
        },
        {
          id: "feature-3",
          data: {
            title: "Analytics Dashboard",
            text: "Track engagement, conversions, and ROI with comprehensive analytics that show what's working and what needs improvement.",
            icon: "LineChart",
            link: "https://example.com/analytics",
          },
        },
      ],
    },
    footer: {
      companyName: "Your Company Name",
    },
  },
  settings: {
    primaryColor: "#000000",
    secondaryColor: "#0071e3",
    backgroundColor: "#ffffff",
  },
  background_color: "#ffffff",
  primary_button_color: "#ffffff",
  logo_image: "https://placehold.co/150x150/black/ffffff?text=LOGO",
  logo_text: "ReachPilot-AI",
  hero_banner_image: "",
  embed_url: "https://calendly.com/raja-reachpilot/demo-2",
  call_to_action_text: "Schedule a Call",
  call_to_action_url: "https://calendly.com/raja-reachpilot/demo-2",
};

function LandingPageSettingsForm({
  initialData,
  mode = "create",
}: LandingPageSettingsFormProps) {
  const router = useRouter();
  const { mutate: createVideoLandingSetting, isPending: isCreating } =
    useCreateVideoLandingSetting();

  const { mutate: updateVideoLandingSetting, isPending: isUpdating } =
    useUpdateVideoLandingSetting();

  const [landingPage, setLandingPage] = useState<LandingPageType>(
    initialData || initialLandingPage,
  );

  const [editorState, setEditorState] =
    useState<EditorState>(initialEditorState);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (initialData) {
      setEditorState((prev) => ({
        ...prev,
        hasChanges: JSON.stringify(landingPage) !== JSON.stringify(initialData),
      }));
    } else {
      setEditorState((prev) => ({
        ...prev,
        hasChanges:
          JSON.stringify(landingPage) !== JSON.stringify(initialLandingPage),
      }));
    }
  }, [landingPage, initialData]);

  const validateForm = () => {
    const errors: Record<string, string> = { ...validationErrors };

    if (!landingPage.name?.trim()) {
      errors.name = "Page name is required";
    }

    setValidationErrors?.((prev) => ({
      ...prev,
      ...errors,
    }));

    return (
      Object.keys(errors).length === 0 ||
      Object.values(errors).every((value) => !value)
    );
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const sanitizedData = sanitizeLandingPageData(landingPage);

      const updateData = {
        id: landingPage.id,
        ...sanitizedData,
      };

      if (mode === "edit" && landingPage.id) {
        updateVideoLandingSetting(updateData, {
          onSuccess: () => {
            toast.success("Landing page updated successfully");
            router.push("/settings/video-landing-page");
          },
        });
      } else {
        createVideoLandingSetting(sanitizedData, {
          onSuccess: () => {
            toast.success("Landing page created successfully");
            router.push("/settings/video-landing-page");
          },
        });
      }

      setEditorState((prev) => ({
        ...prev,
        hasChanges: false,
      }));
    } catch (_error) {
      toast.error("Failed to save landing page. Please try again.");
    }
  };

  const handlePageNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setLandingPage((prev) => ({
      ...prev,
      name: newName,
    }));
    if (validationErrors.name) {
      setValidationErrors((prev) => ({
        ...prev,
        name: "",
      }));
    }
  };

  const sanitizeLandingPageData = (
    landingPage: LandingPageType,
  ): CreateVideoLandingPageSettingsBody => {
    return {
      name: landingPage.name,
      header_message: landingPage.sections.header.message,
      header_background_gradient: landingPage.sections.header.backgroundGradient
        ? landingPage.sections.header.backgroundGradient
        : null,
      header_text_color: landingPage.sections.header.textColor,
      hero_subtitle: landingPage.sections.hero.subtitle,
      hero_video_url: landingPage.sections.hero.videoUrl,
      hero_alternative_meeting_url:
        landingPage.sections.hero.alternativeMeetingUrl,
      hero_alternative_meeting_button_text:
        landingPage.sections.hero.alternativeMeetingButtonText,
      hero_background_gradient: landingPage.sections.hero.backgroundGradient
        ? landingPage.sections.hero.backgroundGradient
        : null,
      hero_text_color: landingPage.sections.hero.textColor,
      hero_cta_text_color: landingPage.sections.hero.ctaTextColor,
      testimonials_title: landingPage.sections.testimonials.title,
      testimonials_show_section: landingPage.sections.testimonials.showSection,
      testimonials_header_color:
        landingPage.sections.testimonials.sectionHeaderColor,
      testimonials_background_color:
        landingPage.sections.testimonials.sectionBackgroundColor,
      testimonials_card_text_color:
        landingPage.sections.testimonials.cardTextColor,
      testimonials_card_background_color:
        landingPage.sections.testimonials.cardBackgroundColor,

      features_title: landingPage.sections.features.title,
      features_show_section: landingPage.sections.features.showSection,
      features_header_color: landingPage.sections.features.sectionHeaderColor,
      features_background_color:
        landingPage.sections.features.sectionBackgroundColor,
      features_card_text_color: landingPage.sections.features.cardTextColor,
      features_card_background_color:
        landingPage.sections.features.cardBackgroundColor,
      footer_company_name: landingPage.sections.footer.companyName,
      primary_color: landingPage.settings.primaryColor,
      secondary_color: landingPage.settings.secondaryColor,
      testimonial_widgets: landingPage.sections.testimonials.widgets,
      feature_widgets: landingPage.sections.features.widgets,

      background_color: landingPage.background_color,
      primary_button_color: landingPage.primary_button_color,
      logo_image: landingPage.logo_image,
      logo_text: landingPage.logo_text,
      hero_banner_image: landingPage.hero_banner_image,
      embed_url: landingPage.embed_url,
      call_to_action_text: landingPage.call_to_action_text,
      call_to_action_url: landingPage.call_to_action_url,
    };
  };

  const toggleSection = (section: string) => {
    setEditorState((prev) => ({
      ...prev,
      selectedSection: prev.selectedSection === section ? null : section,
    }));
  };

  const handleFeatureEdit = (widgetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditorState((prev) => ({
      ...prev,
      isPanelHidden: false,
      selectedSection: "features",
      selectedWidgets: {
        ...prev.selectedWidgets,
        featureId: widgetId,
      },
    }));
  };

  const handleTestimonialEdit = (widgetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditorState((prev) => ({
      ...prev,
      isPanelHidden: false,
      selectedSection: "testimonials",
      selectedWidgets: {
        ...prev.selectedWidgets,
        testimonialId: widgetId,
      },
    }));
  };

  const isCalendlyUrl = (url: string): boolean => {
    return url.includes("calendly.com");
  };

  // 🔒 Security: Enhanced URL validation with comprehensive XSS protection
  const validateAndSanitizeUrl = (url: string | undefined): string | null => {
    if (!url || typeof url !== "string") {
      return null;
    }

    // 🔒 Security: Additional input sanitization
    const sanitizedUrl = url.trim();

    // 🔒 Security: Block empty or whitespace-only URLs
    if (!sanitizedUrl || sanitizedUrl.length === 0) {
      return null;
    }

    // 🔒 Security: Block URLs that are too long (potential DoS)
    if (sanitizedUrl.length > 2048) {
      return null;
    }

    try {
      // Only allow http, https, and data URLs for iframe src
      const urlObj = new URL(sanitizedUrl);
      const allowedProtocols = ["http:", "https:", "data:"];

      if (!allowedProtocols.includes(urlObj.protocol)) {
        return null;
      }

      // 🔒 Security: Enhanced protocol blocking
      const dangerousPatterns = [
        "javascript:",
        "vbscript:",
        "data:text/html",
        "data:application/javascript",
        "data:application/x-javascript",
        "data:application/ecmascript",
        "data:application/x-ecmascript",
        "data:application/x-ecma",
        "data:application/x-javascript",
        "data:application/x-js",
        "data:text/javascript",
        "data:text/ecmascript",
        "data:text/x-javascript",
        "data:text/x-ecmascript",
        "data:text/x-ecma",
        "data:text/x-js",
        "data:application/x-shockwave-flash",
        "data:application/x-shockwave-flash2-preview",
        "data:application/futuresplash",
        "data:image/svg+xml",
        "data:image/svg+xml;base64",
      ];

      const lowerUrl = sanitizedUrl.toLowerCase();
      for (const pattern of dangerousPatterns) {
        if (lowerUrl.includes(pattern)) {
          return null;
        }
      }

      // 🔒 Security: Additional validation for data URLs
      if (urlObj.protocol === "data:") {
        // Only allow safe data URLs (images, etc.)
        const dataUrlPattern = /^data:(image\/[^;]+);base64,/i;
        if (!dataUrlPattern.test(sanitizedUrl)) {
          return null;
        }
      }

      // 🔒 Security: Return sanitized URL - safe for use in href and src attributes
      return sanitizedUrl;
    } catch (_error) {
      return null;
    }
  };

  // 🔒 Security: Safe URL getter that ensures all URLs are validated
  const getSafeUrl = (url: string | undefined | null): string => {
    const validatedUrl = validateAndSanitizeUrl(url || undefined);
    return validatedUrl || "#"; // Fallback to safe default
  };

  return (
    <div className={`fixed inset-0 z-[1000] ${true ? "fullscreen-mode" : ""}`}>
      <main className="w-full">
        <div
          className={`flex h-screen overflow-hidden bg-[rgba(20,20,25,0.9)] ${true ? "m-0 rounded-none" : "m-5 h-screen rounded-lg"} ${editorState.isPanelHidden ? "panel-hidden" : ""}`}>
          {!editorState.isPanelHidden && (
            <div className="flex h-screen w-[400px] flex-col overflow-y-auto border-r border-black/10 bg-[#1d1d1d] p-6">
              <div className="mb-4">
                <div className="flex items-center justify-between pb-2">
                  <h3 className="text-[16px]">Landing Page Builder</h3>

                  <div className="flex gap-2">
                    <button
                      className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-400/30 bg-slate-500/20 transition-all duration-200 hover:border-slate-400/50 hover:bg-slate-500/30 hover:shadow-md"
                      title="Hide editor panel"
                      onClick={() =>
                        setEditorState((prev) => ({
                          ...prev,
                          isPanelHidden: !prev.isPanelHidden,
                        }))
                      }>
                      <Minimize2
                        size={16}
                        className="text-slate-300 transition-colors duration-200 group-hover:text-white"
                      />
                    </button>

                    <Link href="/settings/video-landing-page">
                      <button
                        className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-400/30 bg-red-500/20 transition-all duration-200 hover:border-red-400/50 hover:bg-red-500/30 hover:shadow-md"
                        title="Close editor and return to list">
                        <X
                          size={16}
                          className="text-red-400 transition-colors duration-200 group-hover:text-red-300"
                        />
                      </button>
                    </Link>
                  </div>
                </div>

                <div className="mb-4">
                  <button
                    className="group flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 text-[15px] font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-blue-600 hover:shadow-xl hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                    onClick={handleSave}
                    disabled={
                      !editorState.hasChanges || isCreating || isUpdating
                    }>
                    <div className="flex items-center gap-2">
                      <Save
                        size={18}
                        className="transition-transform duration-200 group-hover:scale-110"
                      />
                      {isCreating || isUpdating ? (
                        <span>Saving...</span>
                      ) : (
                        <span>
                          {mode === "edit" ? "Update Changes" : "Save Changes"}
                        </span>
                      )}
                    </div>
                  </button>
                </div>

                <div className="mb-4">
                  <button
                    className="group flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border-2 border-slate-400/30 bg-slate-500/10 p-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400/60 hover:bg-slate-500/20 hover:shadow-lg hover:shadow-slate-500/20"
                    onClick={() =>
                      setEditorState((prev) => ({
                        ...prev,
                        isPanelHidden: !prev.isPanelHidden,
                      }))
                    }
                    title={
                      editorState.isPanelHidden
                        ? "Show editor panel"
                        : "Hide editor panel"
                    }>
                    <div className="flex items-center gap-2">
                      {editorState.isPanelHidden ? (
                        <>
                          <PanelLeft
                            size={16}
                            className="transition-transform duration-200 group-hover:scale-110"
                          />
                          <span>Show Editor</span>
                        </>
                      ) : (
                        <>
                          <PanelRight
                            size={16}
                            className="transition-transform duration-200 group-hover:scale-110"
                          />
                          <span>Hide Editor</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>

                <div className="mb-4">
                  <Link href="/settings/video-landing-page">
                    <button
                      className="group flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border-2 border-red-400/30 bg-red-500/10 p-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-red-400/60 hover:bg-red-500/20 hover:shadow-lg hover:shadow-red-500/20"
                      title="Close editor and return to list">
                      <div className="flex items-center gap-2">
                        <X
                          size={16}
                          className="transition-transform duration-200 group-hover:scale-110"
                        />
                        <span>Close Editor</span>
                      </div>
                    </button>
                  </Link>
                </div>
              </div>

              {Object.values(validationErrors)?.some((value) => value) && (
                <div className="mx-auto mt-2 max-w-4xl text-center text-lg font-medium text-red-500">
                  There are invalid fields in the form
                </div>
              )}

              <div className="mb-[15px]panel-divider my-[10px] h-[1px] bg-[rgba(0,0,0,0.1)]"></div>
              <h3 className="mb-6 text-lg font-semibold tracking-tight text-white">
                Sections
              </h3>

              {/* Page Name Field */}
              <div className="mb-6">
                <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
                  Page Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={landingPage.name || ""}
                  onChange={handlePageNameChange}
                  className={`w-full rounded-[8px] border ${
                    validationErrors.name ? "border-red-500" : "border-white/10"
                  } bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none`}
                />
                {validationErrors.name && (
                  <p className="mt-1 text-xs text-red-400">
                    {validationErrors.name}
                  </p>
                )}
              </div>

              <h3 className="mb-6 text-lg font-semibold tracking-tight text-white">
                Sections
              </h3>

              <div className="mt-4">
                <div className="flex w-full flex-col gap-3">
                  <div className="mb-3 overflow-hidden rounded-lg">
                    <button
                      className={`section-button flex w-full cursor-pointer items-center rounded-xl border-2 ${
                        editorState.selectedSection === "header"
                          ? "border-blue-400 bg-blue-500/20 shadow-lg shadow-blue-500/20"
                          : "border-blue-300/30 bg-blue-500/10"
                      } p-5 text-left text-base font-medium text-white transition-all duration-200 hover:border-blue-400/60 hover:bg-blue-500/15 hover:shadow-md hover:shadow-blue-500/10`}
                      onClick={() => toggleSection("header")}>
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/30">
                        <span className="text-lg">🏷️</span>
                      </div>
                      <span className="section-button-text flex-1">
                        Header Section
                      </span>
                      <div
                        className={`ml-2 transition-transform duration-200 ${
                          editorState.selectedSection === "header"
                            ? "rotate-90"
                            : ""
                        }`}>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </div>
                    </button>
                    {editorState.selectedSection === "header" && (
                      <HeaderSection
                        landingPage={landingPage}
                        setLandingPage={setLandingPage}
                        setValidationErrors={setValidationErrors}
                        validationErrors={validationErrors}
                      />
                    )}
                  </div>

                  <div className="mb-3 overflow-hidden rounded-lg">
                    <button
                      className={`flex w-full cursor-pointer items-center rounded-xl border-2 ${
                        editorState.selectedSection === "hero"
                          ? "border-blue-400 bg-blue-500/20 shadow-lg shadow-blue-500/20"
                          : "border-blue-300/30 bg-blue-500/10"
                      } p-5 text-left text-base font-medium text-white transition-all duration-200 hover:border-blue-400/60 hover:bg-blue-500/15 hover:shadow-md hover:shadow-blue-500/10`}
                      onClick={() => toggleSection("hero")}>
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/30">
                        <span className="text-lg">🎯</span>
                      </div>
                      <span className="section-button-text flex-1">
                        Hero Section
                      </span>
                      <div
                        className={`ml-2 transition-transform duration-200 ${
                          editorState.selectedSection === "hero"
                            ? "rotate-90"
                            : ""
                        }`}>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </div>
                    </button>
                    {editorState.selectedSection === "hero" && (
                      <HeroSection
                        landingPage={landingPage}
                        setLandingPage={setLandingPage}
                        setValidationErrors={setValidationErrors}
                        validationErrors={validationErrors}
                      />
                    )}
                  </div>

                  <div className="mb-3 overflow-hidden rounded-lg">
                    <button
                      className={`flex w-full cursor-pointer items-center rounded-xl border-2 ${
                        editorState.selectedSection === "testimonials"
                          ? "border-purple-400 bg-purple-500/20 shadow-lg shadow-purple-500/20"
                          : "border-purple-300/30 bg-purple-500/10"
                      } p-5 text-left text-base font-medium text-white transition-all duration-200 hover:border-purple-400/60 hover:bg-purple-500/15 hover:shadow-md hover:shadow-purple-500/10`}
                      onClick={() => toggleSection("testimonials")}>
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/30">
                        <span className="text-lg">💬</span>
                      </div>
                      <span className="section-button-text flex-1">
                        Testimonials Section
                      </span>
                      <div
                        className={`ml-2 transition-transform duration-200 ${
                          editorState.selectedSection === "testimonials"
                            ? "rotate-90"
                            : ""
                        }`}>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </div>
                    </button>
                    {editorState.selectedSection === "testimonials" && (
                      <TestimonialsSection
                        landingPage={landingPage}
                        setLandingPage={setLandingPage}
                        selectedTestimonialId={
                          editorState.selectedWidgets.testimonialId
                        }
                        setSelectedTestimonialId={(id) =>
                          setEditorState((prev) => ({
                            ...prev,
                            selectedWidgets: {
                              ...prev.selectedWidgets,
                              testimonialId: id,
                            },
                          }))
                        }
                        setValidationErrors={setValidationErrors}
                        validationErrors={validationErrors}
                      />
                    )}
                  </div>

                  <div className="mb-3 overflow-hidden rounded-lg">
                    <button
                      className={`flex w-full cursor-pointer items-center rounded-xl border-2 ${
                        editorState.selectedSection === "features"
                          ? "border-orange-400 bg-orange-500/20 shadow-lg shadow-orange-500/20"
                          : "border-orange-300/30 bg-orange-500/10"
                      } p-5 text-left text-base font-medium text-white transition-all duration-200 hover:border-orange-400/60 hover:bg-orange-500/15 hover:shadow-md hover:shadow-orange-500/10`}
                      onClick={() => toggleSection("features")}>
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/30">
                        <span className="text-lg">⭐</span>
                      </div>
                      <span className="section-button-text flex-1">
                        Features Section
                      </span>
                      <div
                        className={`ml-2 transition-transform duration-200 ${
                          editorState.selectedSection === "features"
                            ? "rotate-90"
                            : ""
                        }`}>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </div>
                    </button>
                    {editorState.selectedSection === "features" && (
                      <FeaturesSection
                        landingPage={landingPage}
                        setLandingPage={setLandingPage}
                        selectedFeatureId={
                          editorState.selectedWidgets.featureId
                        }
                        setSelectedFeatureId={(id) =>
                          setEditorState((prev) => ({
                            ...prev,
                            selectedWidgets: {
                              ...prev.selectedWidgets,
                              featureId: id,
                            },
                          }))
                        }
                        setValidationErrors={setValidationErrors}
                        validationErrors={validationErrors}
                      />
                    )}
                  </div>

                  <div className="mb-3 overflow-hidden rounded-lg">
                    <button
                      className={`flex w-full cursor-pointer items-center rounded-xl border-2 ${
                        editorState.selectedSection === "footer"
                          ? "border-slate-400 bg-slate-500/20 shadow-lg shadow-slate-500/20"
                          : "border-slate-300/30 bg-slate-500/10"
                      } p-5 text-left text-base font-medium text-white transition-all duration-200 hover:border-slate-400/60 hover:bg-slate-500/15 hover:shadow-md hover:shadow-slate-500/10`}
                      onClick={() => toggleSection("footer")}>
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-500/30">
                        <span className="text-lg">🏢</span>
                      </div>
                      <span className="section-button-text flex-1">
                        Footer Section
                      </span>
                      <div
                        className={`ml-2 transition-transform duration-200 ${
                          editorState.selectedSection === "footer"
                            ? "rotate-90"
                            : ""
                        }`}>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </div>
                    </button>
                    {editorState.selectedSection === "footer" && (
                      <FooterSection
                        landingPage={landingPage}
                        setLandingPage={setLandingPage}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="my-[10px] mb-[15px] h-[1px] bg-[rgba(0,0,0,0.1)]"></div>
              <div className="bottom-save-button">
                <button
                  className="flex w-full cursor-pointer items-center justify-center rounded-lg border-none bg-[#0095ff] px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-[#007acc] disabled:opacity-50"
                  onClick={handleSave}
                  disabled={
                    !editorState.hasChanges || isCreating || isUpdating
                  }>
                  <Save size={18} style={{ marginRight: "8px" }} />
                  {isCreating || isUpdating
                    ? "Saving..."
                    : mode === "edit"
                      ? "Update All Changes"
                      : "Save All Changes"}
                </button>
              </div>
            </div>
          )}

          <div className="relative flex flex-grow flex-col overflow-auto bg-white">
            {editorState.isPanelHidden && (
              <button
                className="absolute left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-[#0071e3] text-white hover:bg-[#0077ed]"
                onClick={() =>
                  setEditorState((prev) => ({ ...prev, isPanelHidden: false }))
                }
                title="Show editor panel">
                <PanelLeft size={16} />
              </button>
            )}

            <div
              className={`linkedin-header relative z-10 flex h-[75px] w-full items-center justify-center`}
              style={{
                background: landingPage?.hero_banner_image
                  ? `url(${getSafeUrl(landingPage?.hero_banner_image)})`
                  : landingPage?.sections?.header?.backgroundGradient ||
                    "linear-gradient(to bottom right, #000000, #333333)",

                backgroundSize: "cover",
                backgroundPosition: "center",
              }}>
              <div
                style={{
                  backgroundImage: landingPage.hero_banner_image
                    ? `url(
                    "${getSafeUrl(landingPage.hero_banner_image)}" 
                    )`
                    : "",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
                className="absolute left-0 top-0 z-[-1] h-full w-full"></div>
              <div className="relative z-20 flex w-full max-w-[1200px] items-center justify-between px-6">
                <div className="relative z-10 flex h-[75px] items-center justify-center rounded-xl bg-transparent p-2.5">
                  {landingPage.logo_image ? (
                    <img
                      src={getSafeUrl(landingPage.logo_image)}
                      alt="Company Logo"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 ease-in-out hover:scale-105"
                    />
                  ) : (
                    <div className="text-center text-[14px] text-white">
                      Upload your logo
                    </div>
                  )}
                  {landingPage?.logo_text && (
                    <div className="ms-2 text-center text-[16px] font-bold text-white">
                      {landingPage.logo_text}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
                    <BsEnvelope size={18} />
                    <p>From: support@reachpilot.ai</p>
                  </div>
                  <div className="flex items-center gap-2 border-l border-gray-500 pl-4 text-sm font-medium text-gray-400">
                    <BsPerson size={18} />
                    <p>Alex Johnson, Partner Success</p>
                  </div>
                  <Link
                    href={getSafeUrl(landingPage.call_to_action_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex items-center justify-center overflow-hidden rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:scale-105 hover:border-gray-400 hover:shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
                    style={{
                      backgroundColor:
                        landingPage.primary_button_color || "#ffffff",
                      color:
                        landingPage.sections.hero.ctaTextColor || "#000000",
                    }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-black/5 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                    <span className="relative z-10 flex items-center gap-1">
                      {landingPage.call_to_action_text}
                      <svg
                        className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                      </svg>
                    </span>
                  </Link>
                </div>
              </div>
            </div>

            <div
              className="relative text-center text-white"
              style={{
                background: landingPage?.hero_banner_image
                  ? `url(${landingPage?.hero_banner_image})`
                  : landingPage?.sections?.hero?.backgroundGradient ||
                    "linear-gradient(to bottom right, #000000, #333333)",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}>
              <div className="mx-auto max-w-[1200px] px-6">
                <div className="my-6 flex flex-col gap-2">
                  <h2
                    className="text-6xl font-semibold tracking-[-0.02em] text-white"
                    style={{
                      color: landingPage.sections.header.textColor || "",
                    }}>
                    {landingPage.sections.header.message}
                  </h2>

                  <p
                    className="text-lg font-medium"
                    style={{
                      color: landingPage.sections.hero.textColor || "",
                    }}>
                    {landingPage.sections.hero.subtitle}
                  </p>
                </div>
                <div className="flex w-full gap-10">
                  <div className="relative min-h-[450px] flex-[7]">
                    {/* Glass Frame Container */}
                    <div className="relative rounded-2xl border border-white/20 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-4 shadow-2xl backdrop-blur-xl">
                      {/* Inner glow effect */}
                      <div className="absolute inset-1 rounded-xl bg-gradient-to-br from-white/5 to-transparent"></div>

                      {/* Reflection effect */}
                      <div className="pointer-events-none absolute left-4 right-4 top-4 h-20 rounded-t-xl bg-gradient-to-b from-white/10 to-transparent"></div>

                      {/* Video container */}
                      <div className="relative overflow-hidden rounded-xl shadow-inner">
                        {landingPage.sections.hero.videoUrl ? (
                          <div className="relative h-[450px] w-full overflow-hidden rounded-xl">
                            <iframe
                              src={getSafeUrl(
                                landingPage.sections.hero.videoUrl,
                              )}
                              title="Product Demo"
                              frameBorder="0"
                              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="h-[450px] w-full rounded-xl"
                            />
                          </div>
                        ) : (
                          <div className="flex h-[450px] items-center justify-center rounded-xl bg-black/20 backdrop-blur-sm">
                            <div className="text-center">
                              <Video
                                size={32}
                                className="mx-auto mb-2 text-white/60"
                              />
                              <p className="text-white/60">
                                Add video URL in the settings panel
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bottom highlight */}
                      <div className="absolute bottom-4 left-4 right-4 h-1 rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                    </div>
                  </div>

                  <div className="relative min-h-[450px] flex-[3] overflow-hidden rounded-lg bg-[#1d1d1f] shadow-lg">
                    {landingPage.sections.hero.alternativeMeetingUrl ? (
                      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                        <h3 className="mb-4 text-2xl font-semibold text-white">
                          Book a Meeting
                        </h3>
                        <p className="mb-6 text-white/80">
                          Click the button below to schedule a call with our
                          team.
                        </p>
                        <Link
                          href={getSafeUrl(
                            landingPage.sections.hero.alternativeMeetingUrl,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative inline-flex items-center justify-center overflow-hidden rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:scale-105 hover:border-gray-400 hover:shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
                          style={{
                            backgroundColor:
                              landingPage.primary_button_color || "#ffffff",
                            color:
                              landingPage.sections.hero.ctaTextColor ||
                              "#000000",
                          }}>
                          <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-black/5 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                          <span className="relative z-10 flex items-center gap-1">
                            {
                              landingPage.sections.hero
                                .alternativeMeetingButtonText
                            }
                            <svg
                              className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                            </svg>
                          </span>
                        </Link>
                      </div>
                    ) : landingPage.embed_url ? (
                      <div className="h-full min-h-[450px]">
                        {isCalendlyUrl(landingPage.embed_url) ? (
                          <InlineWidget
                            url={getSafeUrl(landingPage.embed_url)}
                            styles={{
                              height: "100%",
                              minWidth: "320px",
                              margin: "0px",
                              overflow: "hidden",
                            }}
                            pageSettings={{
                              hideEventTypeDetails: true,
                              hideGdprBanner: true,
                              hideLandingPageDetails: true,
                            }}
                          />
                        ) : (
                          <iframe
                            src={getSafeUrl(landingPage.embed_url)}
                            style={{
                              border: "none",
                              minWidth: "320px",
                              margin: "0px",
                              overflow: "hidden",
                              width: "100%",
                              height: "100%",
                            }}
                          />
                        )}
                      </div>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center">
                        <Calendar size={32} />
                        <p className="mt-2 text-white/80">
                          Add Calendly URL in the settings panel
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <Link
                  href={getSafeUrl(landingPage.call_to_action_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative mx-auto my-10 inline-flex w-fit items-center justify-center overflow-hidden rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:scale-105 hover:border-gray-400 hover:shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
                  style={{
                    backgroundColor:
                      landingPage.primary_button_color || "#ffffff",
                    color: landingPage.sections.hero.ctaTextColor || "#000000",
                  }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-black/5 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                  <span className="relative z-10 flex items-center gap-1">
                    {landingPage.call_to_action_text}
                    <svg
                      className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                    </svg>
                  </span>
                </Link>
              </div>
            </div>

            {landingPage.sections.testimonials.showSection && (
              <div
                className="w-full py-16 transition-colors"
                style={{
                  backgroundColor:
                    landingPage.sections.testimonials.sectionBackgroundColor ||
                    "#1A1A1A",
                }}>
                <div className="mx-auto max-w-7xl px-6">
                  <h2
                    className="mb-10 text-center text-4xl font-semibold leading-tight tracking-tight"
                    style={{
                      color:
                        landingPage.sections.testimonials.sectionHeaderColor ||
                        "#FFFFFF",
                    }}>
                    {landingPage.sections.testimonials.title}
                  </h2>

                  <div className="mb-16">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                      {(landingPage.sections.testimonials.widgets ?? []).map(
                        (widget, index) => (
                          <div
                            key={index}
                            className="relative isolate min-h-[300px] cursor-pointer overflow-hidden rounded-2xl border border-white/[0.03] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.95)]"
                            style={{
                              background:
                                landingPage.sections.testimonials
                                  .cardBackgroundColor ||
                                "radial-gradient(circle at 30% 20%, rgba(25,25,28,0.95), rgba(12,12,14,0.98))",
                            }}>
                            <div className="flex h-full flex-col justify-between">
                              <div>
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#0d0d0ff2] shadow-[0_8px_20px_rgba(0,0,0,0.6)]">
                                  {widget.data.avatarUrl ? (
                                    <img
                                      src={getSafeUrl(widget.data.avatarUrl)}
                                      alt={widget.data.author || "Avatar"}
                                      className="h-full w-full rounded-lg object-cover"
                                    />
                                  ) : (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="24"
                                      height="24"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="h-6 w-6 text-white">
                                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                      <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                  )}
                                </div>
                                <h3
                                  className="mb-3 text-lg font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
                                  style={{
                                    color:
                                      landingPage.sections.testimonials
                                        .cardTextColor ||
                                      "rgba(255,255,255,0.95)",
                                  }}>
                                  {widget.data.author}
                                </h3>
                                <p
                                  className="mb-5 text-sm"
                                  style={{
                                    color:
                                      landingPage.sections.testimonials
                                        .cardTextColor ||
                                      "rgba(190,190,200,0.7)",
                                  }}>
                                  {widget.data.quote}
                                </p>
                                <div
                                  className="mb-5 border-l-2 border-white/[0.07] py-1 pl-3 text-xs"
                                  style={{
                                    color:
                                      landingPage.sections.testimonials
                                        .cardTextColor ||
                                      "rgba(180,180,190,0.6)",
                                  }}>
                                  {widget.data.company}
                                </div>
                                <div className="mb-5 flex gap-0.5">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={`star-${widget.id}-${i}`}
                                      size={14}
                                      fill={
                                        i < (widget.data.rating ?? 0)
                                          ? "#FFD700"
                                          : "none"
                                      }
                                      color={
                                        i < (widget.data.rating ?? 0)
                                          ? "#FFD700"
                                          : "#666"
                                      }
                                      className="inline-block"
                                    />
                                  ))}
                                </div>
                              </div>
                              <div className="mt-auto text-opacity-90">
                                <button
                                  className="flex items-center text-sm font-medium transition-colors"
                                  style={{
                                    color:
                                      landingPage.sections.testimonials
                                        .cardTextColor ||
                                      "rgba(255,255,255,0.7)",
                                  }}
                                  onClick={(e) =>
                                    handleTestimonialEdit(widget.id, e)
                                  }>
                                  <PencilLine size={14} className="mr-1" />
                                  Edit testimonial
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="ml-1 h-3.5 w-3.5">
                                    <path d="M5 12h14"></path>
                                    <path d="m12 5 7 7-7 7"></path>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {landingPage.sections.features.showSection && (
              <div
                className="w-full py-16 transition-colors duration-300"
                style={{
                  backgroundColor:
                    landingPage.sections.features.sectionBackgroundColor ||
                    "#1A1A1A",
                }}>
                <div className="mx-auto max-w-[1200px] px-6">
                  <h2
                    className="mb-10 text-center text-4xl font-semibold leading-tight tracking-tight"
                    style={{
                      color:
                        landingPage.sections.features.sectionHeaderColor ||
                        "#FFFFFF",
                    }}>
                    {landingPage.sections.features.title}
                  </h2>

                  <div className="w-full">
                    <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-3">
                      {(landingPage.sections.features.widgets ?? []).map(
                        (widget) => (
                          <div key={widget.id}>
                            <div
                              className="relative isolate min-h-[300px] cursor-pointer overflow-hidden rounded-2xl border border-white/[0.03] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.95)]"
                              style={{
                                background:
                                  landingPage.sections.features
                                    .cardBackgroundColor ||
                                  "radial-gradient(circle at 30% 20%, rgba(25,25,28,0.95), rgba(12,12,14,0.98))",
                              }}>
                              <div className="flex h-full flex-col justify-between">
                                <div>
                                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#0d0d0ff2] shadow-[0_8px_20px_rgba(0,0,0,0.6)]">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="24"
                                      height="24"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="h-6 w-6 text-white">
                                      <polygon points="12 2 15.09 8.26 22 9 17 14.74 18.18 21.02 12 17.77 5.82 21.02 7 14.74 2 9 8.91 8.26 12 2"></polygon>
                                    </svg>
                                  </div>
                                  <h3
                                    className="mb-3 text-lg font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
                                    style={{
                                      color:
                                        landingPage.sections.features
                                          .cardTextColor ||
                                        "rgba(255,255,255,0.95)",
                                    }}>
                                    {widget.data.title}
                                  </h3>
                                  <p
                                    className="mb-5 text-sm"
                                    style={{
                                      color:
                                        landingPage.sections.features
                                          .cardTextColor ||
                                        "rgba(190,190,200,0.7)",
                                    }}>
                                    {widget.data.text}
                                  </p>
                                  {widget.data.link &&
                                    widget.data.link.length > 0 && (
                                      <div className="mb-5 border-l-2 border-white/[0.07] py-1 pl-3 text-xs">
                                        <Link
                                          href={getSafeUrl(widget.data.link)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          className="transition-colors hover:opacity-80"
                                          style={{
                                            color:
                                              landingPage.sections.features
                                                .cardTextColor ||
                                              "rgba(180,180,190,0.6)",
                                          }}>
                                          Learn more about this feature
                                        </Link>
                                      </div>
                                    )}
                                </div>
                                <div className="mt-auto text-opacity-90">
                                  <button
                                    className="flex items-center text-sm font-medium transition-colors hover:opacity-90"
                                    style={{
                                      color:
                                        landingPage.sections.features
                                          .cardTextColor ||
                                        "rgba(255,255,255,0.7)",
                                    }}
                                    onClick={(e) =>
                                      handleFeatureEdit(widget.id, e)
                                    }>
                                    <PencilLine size={14} className="mr-1" />
                                    Edit feature
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="24"
                                      height="24"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="ml-1 h-3.5 w-3.5">
                                      <path d="M5 12h14"></path>
                                      <path d="m12 5 7 7-7 7"></path>
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ),
                      )}
                    </div>

                    <div className="mb-4 mt-10 flex justify-center">
                      <Link
                        href={getSafeUrl(landingPage.call_to_action_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative inline-flex items-center justify-center overflow-hidden rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:scale-105 hover:border-gray-400 hover:shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
                        style={{
                          backgroundColor:
                            landingPage.primary_button_color || "#ffffff",
                          color:
                            landingPage.sections.hero.ctaTextColor || "#000000",
                        }}>
                        <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-black/5 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                        <span className="relative z-10 flex items-center gap-1">
                          {landingPage.call_to_action_text}
                          <svg
                            className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                          </svg>
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div
              className="bg-[color:var(--primary-color)] p-4 text-center text-xs text-white"
              style={{
                backgroundColor: landingPage.settings.primaryColor || "",
              }}>
              <p>
                © {new Date().getFullYear()}{" "}
                {landingPage.sections.footer.companyName}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LandingPageSettingsForm;
