"use client";
import { MessageSquare, PencilLine, Plus, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { SectionProps } from "./types";
import { urlRegex } from "@/common/utils/assert";

interface FeatureData {
  title: string;
  text: string;
  icon: string;
  link: string;
}

const defaultFeature: FeatureData = {
  title: "",
  text: "",
  icon: "",
  link: "",
};

const FeaturesSection: React.FC<SectionProps> = ({
  landingPage,
  setLandingPage,
  selectedFeatureId: externalSelectedFeatureId,
  setSelectedFeatureId: externalSetSelectedFeatureId,
  validationErrors,
  setValidationErrors,
}) => {
  const [localSelectedFeatureId, setLocalSelectedFeatureId] = useState<
    string | null
  >(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newFeature, setNewFeature] = useState<FeatureData>(defaultFeature);

  const selectedFeatureId =
    externalSelectedFeatureId !== undefined
      ? externalSelectedFeatureId
      : localSelectedFeatureId;
  const setSelectedFeatureId =
    externalSetSelectedFeatureId || setLocalSelectedFeatureId;

  const validateUrl = (url: string) => {
    return urlRegex.test(url);
  };

  const handleUrlChange = (url: string, id: string | null, isNew: boolean) => {
    if (url && !validateUrl(url)) {
      setValidationErrors?.((prev) => ({
        ...prev,
        [isNew ? "new-link" : `link-${id}`]: "Please enter a valid URL",
      }));
    } else {
      setValidationErrors?.((prev) => ({
        ...prev,
        [isNew ? "new-link" : `link-${id}`]: "",
      }));
    }
  };

  const toggleFeatureEdit = (id: string) => {
    if (isAddingNew) {
      setIsAddingNew(false);
    }
    setSelectedFeatureId(selectedFeatureId === id ? null : id);
  };

  const handleFeatureChange = (
    id: string,
    field: string,
    value: string | number,
  ) => {
    const updatedWidgets =
      landingPage?.sections?.features?.widgets?.map((widget) => {
        if (widget.id === id) {
          return {
            ...widget,
            data: {
              ...widget.data,
              [field]: value,
            },
          };
        }
        return widget;
      }) || [];

    setLandingPage({
      ...landingPage,
      sections: {
        ...landingPage.sections,
        features: {
          ...landingPage.sections.features,
          widgets: updatedWidgets,
        },
      },
    });
  };

  const handleNewFeatureChange = (
    field: keyof FeatureData,
    value: string | number,
  ) => {
    setNewFeature((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddFeature = () => {
    if (isAddingNew) {
      return;
    }

    setIsAddingNew(true);
    setSelectedFeatureId(null);
    setNewFeature(defaultFeature);
  };

  const handleSubmitFeature = () => {
    const newId = `feature-${Date.now()}`;

    const updatedWidgets = [
      ...(landingPage.sections.features.widgets ?? []),
      {
        id: newId,
        type: "message" as const,
        enabled: true,
        data: newFeature,
      },
    ];

    setLandingPage({
      ...landingPage,
      sections: {
        ...landingPage.sections,
        features: {
          ...landingPage.sections.features,
          widgets: updatedWidgets,
        },
      },
    });

    setIsAddingNew(false);
  };

  const handleDeleteFeature = (id: string) => {
    const updatedWidgets =
      landingPage?.sections?.features?.widgets?.filter(
        (widget) => widget.id !== id,
      ) ?? null;

    setLandingPage({
      ...landingPage,
      sections: {
        ...landingPage.sections,
        features: {
          ...landingPage.sections.features,
          widgets: updatedWidgets,
        },
      },
    });

    if (selectedFeatureId === id) {
      setSelectedFeatureId(null);
    }
  };

  const renderFeatureForm = (
    feature: FeatureData,
    id: string | null,
    isNew: boolean = false,
  ) => (
    <div className="mb-6 mt-2 flex-grow rounded-md border border-white/5 bg-zinc-900/95 p-6 backdrop-blur-md">
      <h3 className="mb-6 flex items-center justify-between text-lg font-semibold text-white">
        <span>{isNew ? "Add New Feature" : "Edit Feature"}</span>
        <button
          onClick={() =>
            isNew ? setIsAddingNew(false) : setSelectedFeatureId(null)
          }
          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-zinc-800/60 text-white/80 hover:bg-zinc-700/80">
          <span>×</span>
        </button>
      </h3>

      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Title
          </label>
          <input
            type="text"
            value={feature.title}
            onChange={(e) =>
              isNew
                ? handleNewFeatureChange("title", e.target.value)
                : handleFeatureChange(id!, "title", e.target.value)
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            placeholder="Enter feature title"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Description
          </label>
          <textarea
            value={feature.text}
            onChange={(e) =>
              isNew
                ? handleNewFeatureChange("text", e.target.value)
                : handleFeatureChange(id!, "text", e.target.value)
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            rows={3}
            placeholder="Describe your feature here"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Icon Name
          </label>
          <input
            type="text"
            value={feature.icon}
            onChange={(e) =>
              isNew
                ? handleNewFeatureChange("icon", e.target.value)
                : handleFeatureChange(id!, "icon", e.target.value)
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            placeholder="MessageSquare, Video, Calendar, etc."
          />
          <small className="mt-1.5 block text-xs text-white/60">
            Icon name (Video, Calendar, LineChart, etc.)
          </small>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Link URL (Optional)
          </label>
          <input
            type="text"
            value={feature.link}
            onChange={(e) => {
              handleUrlChange(e.target.value, id, isNew);
              isNew
                ? handleNewFeatureChange("link", e.target.value)
                : handleFeatureChange(id!, "link", e.target.value);
            }}
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            placeholder="Enter link URL (optional)"
          />
          {validationErrors?.[isNew ? "new-link" : `link-${id}`] && (
            <small className="mt-1.5 block text-xs text-red-500">
              {validationErrors?.[isNew ? "new-link" : `link-${id}`]}
            </small>
          )}
        </div>

        {isNew && (
          <div className="flex justify-end">
            <button
              onClick={handleSubmitFeature}
              className="flex cursor-pointer items-center rounded-lg border-none bg-[#0071e3] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0062c4]">
              Add Feature
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mb-6 flex-grow rounded-md border border-white/5 bg-zinc-900/95 p-6 backdrop-blur-md">
      <h3 className="mb-6 text-lg font-semibold text-white">
        Edit Features Section
      </h3>
      <div className="mb-6">
        <div className="mb-4 flex items-center gap-2.5">
          <input
            type="checkbox"
            id="show-features"
            checked={landingPage?.sections?.features?.showSection || false}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  features: {
                    ...landingPage.sections.features,
                    showSection: e.target.checked,
                  },
                },
              });
            }}
            className="h-[18px] w-[18px] cursor-pointer accent-blue-500"
          />
          <label
            htmlFor="show-features"
            className="cursor-pointer text-sm font-normal text-white/90">
            Show Features Section
          </label>
        </div>
      </div>
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white/90">
          Section Title
        </label>
        <input
          type="text"
          value={landingPage?.sections?.features?.title || ""}
          onChange={(e) => {
            setLandingPage({
              ...landingPage,
              sections: {
                ...landingPage.sections,
                features: {
                  ...landingPage.sections.features,
                  title: e.target.value,
                },
              },
            });
          }}
          className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white/90">
          Section Header Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={
              landingPage.sections.features.sectionHeaderColor || "#FFFFFF"
            }
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  features: {
                    ...landingPage.sections.features,
                    sectionHeaderColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.features.sectionHeaderColor || "#FFFFFF"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Color for the section title
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white/90">
          Section Background Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={
              landingPage.sections.features.sectionBackgroundColor || "#1A1A1A"
            }
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  features: {
                    ...landingPage.sections.features,
                    sectionBackgroundColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.features.sectionBackgroundColor || "#1A1A1A"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Background color for the entire features section
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white/90">
          Card Text Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={landingPage.sections.features.cardTextColor || "#F0F0F0"}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  features: {
                    ...landingPage.sections.features,
                    cardTextColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.features.cardTextColor || "#F0F0F0"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Text color for the feature cards
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white/90">
          Card Background Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={
              landingPage.sections.features.cardBackgroundColor || "#2D2D2D"
            }
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  features: {
                    ...landingPage.sections.features,
                    cardBackgroundColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.features.cardBackgroundColor || "#2D2D2D"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Background color for the feature cards
        </small>
      </div>

      <p className="mt-3 text-sm italic text-white/60">
        Click on individual features to edit their content
      </p>

      <div className="mt-6 border-t border-white/10 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-sm text-white opacity-90">Feature Widgets</h4>
          <button
            onClick={handleAddFeature}
            className="flex cursor-pointer items-center rounded-lg border border-[rgba(0,113,227,0.3)] bg-[rgba(0,113,227,0.1)] px-3 py-2 text-xs font-medium text-[#0071e3] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[rgba(0,113,227,0.2)]">
            <Plus size={14} className="mr-1.5" />
            Add Feature
          </button>
        </div>

        {isAddingNew && renderFeatureForm(newFeature, null, true)}

        {landingPage?.sections?.features?.widgets?.map((widget, index) => (
          <div
            key={`feature-control-${widget.id}`}
            className="mb-2 flex transform cursor-pointer flex-col gap-2 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(24,24,27,0.7)] p-[10px_12px] transition-all duration-200 ease-in-out hover:-translate-y-[1px] hover:bg-[rgba(36,36,40,0.9)]">
            <div className="flex transform cursor-pointer items-center gap-2">
              <MessageSquare size={16} className="text-white/60" />
              <span className="flex-1 text-sm text-white">
                Feature {index + 1} - {widget.data.title}
              </span>

              <div className="ml-auto flex flex-wrap items-center gap-1">
                <button
                  className="flex h-6 cursor-pointer items-center rounded border-none bg-[rgba(255,70,70,0.1)] p-[3px_8px] text-xs text-[rgba(255,70,70,0.8)] transition-all duration-200 ease-in-out hover:bg-[rgba(255,70,70,0.2)]"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFeature(widget.id);
                  }}>
                  <Trash2 size={14} style={{ marginRight: "4px" }} />
                  Delete
                </button>

                <button
                  className="flex h-6 cursor-pointer items-center rounded border-none bg-[rgba(255,255,255,0.1)] p-[3px_8px] text-xs text-[rgba(255,255,255,0.8)] transition-all duration-200 ease-in-out hover:bg-[rgba(255,255,255,0.2)]"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFeatureEdit(widget.id);
                  }}>
                  <PencilLine size={14} style={{ marginRight: "4px" }} />
                  Edit
                </button>
              </div>
            </div>
            {selectedFeatureId === widget.id &&
              renderFeatureForm(widget!.data as FeatureData, widget.id)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturesSection;
