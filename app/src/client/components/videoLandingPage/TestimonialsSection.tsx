"use client";
import { PencilLine, Plus, Star, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { SectionProps } from "./types";
import { urlRegex } from "@/common/utils/assert";

interface TestimonialData {
  quote: string;
  author: string;
  company: string;
  rating: number;
  avatarUrl: string;
}

const defaultTestimonial: TestimonialData = {
  avatarUrl: "",
  quote: "",
  author: "",
  company: "",
  rating: 1,
};

const TestimonialsSection: React.FC<SectionProps> = ({
  landingPage,
  setLandingPage,
  selectedTestimonialId: externalSelectedTestimonialId,
  setSelectedTestimonialId: externalSetSelectedTestimonialId,
  validationErrors,
  setValidationErrors,
}) => {
  const [localSelectedTestimonialId, setLocalSelectedTestimonialId] = useState<
    string | null
  >(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTestimonial, setNewTestimonial] =
    useState<TestimonialData>(defaultTestimonial);

  const selectedTestimonialId =
    externalSelectedTestimonialId !== undefined
      ? externalSelectedTestimonialId
      : localSelectedTestimonialId;
  const setSelectedTestimonialId =
    externalSetSelectedTestimonialId || setLocalSelectedTestimonialId;

  const toggleTestimonialEdit = (id: string) => {
    if (isAddingNew) {
      setIsAddingNew(false);
    }
    setSelectedTestimonialId(selectedTestimonialId === id ? null : id);
  };

  const handleTestimonialChange = (
    id: string,
    field: string,
    value: string | number,
  ) => {
    const updatedWidgets =
      landingPage?.sections?.testimonials?.widgets?.map((widget) => {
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
        testimonials: {
          ...landingPage.sections.testimonials,
          widgets: updatedWidgets,
        },
      },
    });
  };

  const handleNewTestimonialChange = (
    field: keyof TestimonialData,
    value: string | number,
  ) => {
    setNewTestimonial((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddTestimonial = () => {
    if (isAddingNew) {
      return;
    }
    setIsAddingNew(true);
    setSelectedTestimonialId(null);
    setNewTestimonial(defaultTestimonial);
  };

  const validateUrl = (url: string) => {
    return urlRegex.test(url);
  };

  const handleUrlChange = (url: string, id: string | null, isNew: boolean) => {
    if (url && !validateUrl(url)) {
      setValidationErrors?.((prev) => ({
        ...prev,
        [isNew ? "new-avatar" : `avatar-${id}`]: "Please enter a valid URL",
      }));
    } else {
      setValidationErrors?.((prev) => ({
        ...prev,
        [isNew ? "new-avatar" : `avatar-${id}`]: "",
      }));
    }
  };

  // Submit new testimonial
  const handleSubmitTestimonial = () => {
    const newId = `testimonial-${Date.now()}`;
    const updatedWidgets = [
      ...(landingPage.sections.testimonials.widgets || []),
      {
        id: newId,
        type: "testimonial" as const,
        enabled: true,
        data: newTestimonial,
      },
    ];

    setLandingPage({
      ...landingPage,
      sections: {
        ...landingPage.sections,
        testimonials: {
          ...landingPage.sections.testimonials,
          widgets: updatedWidgets,
        },
      },
    });

    setIsAddingNew(false);
  };

  const handleDeleteTestimonial = (id: string) => {
    const updatedWidgets =
      landingPage?.sections?.testimonials?.widgets?.filter(
        (widget) => widget.id !== id,
      ) || [];
    setLandingPage({
      ...landingPage,
      sections: {
        ...landingPage.sections,
        testimonials: {
          ...landingPage.sections.testimonials,
          widgets: updatedWidgets,
        },
      },
    });

    if (selectedTestimonialId === id) {
      setSelectedTestimonialId(null);
    }
  };

  const renderTestimonialForm = (
    testimonial: TestimonialData,
    id: string | null,
    isNew: boolean = false,
  ) => (
    <div className="mb-6 mt-2 flex-grow rounded-md border border-white/5 bg-zinc-900/95 p-6 backdrop-blur-md">
      <h3 className="mb-6 flex items-center justify-between text-lg font-semibold text-white">
        <span>{isNew ? "Add New Testimonial" : "Edit Testimonial"}</span>
        <button
          onClick={() =>
            isNew ? setIsAddingNew(false) : setSelectedTestimonialId(null)
          }
          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-zinc-800/60 text-white/80 hover:bg-zinc-700/80">
          <span>×</span>
        </button>
      </h3>

      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Avatar URL
          </label>
          <input
            type="text"
            value={testimonial.avatarUrl}
            onChange={(e) => {
              handleUrlChange(e.target.value, id, isNew);
              isNew
                ? handleNewTestimonialChange("avatarUrl", e.target.value)
                : handleTestimonialChange(id!, "avatarUrl", e.target.value);
            }}
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            placeholder="Enter avatar URL"
          />
          {validationErrors?.[isNew ? "new-avatar" : `avatar-${id}`] && (
            <small className="mt-1.5 block text-xs text-red-500">
              {validationErrors?.[isNew ? "new-avatar" : `avatar-${id}`]}
            </small>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Quote
          </label>
          <textarea
            value={testimonial.quote}
            onChange={(e) =>
              isNew
                ? handleNewTestimonialChange("quote", e.target.value)
                : handleTestimonialChange(id!, "quote", e.target.value)
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            rows={3}
            placeholder="Enter testimonial quote"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Author
          </label>
          <input
            type="text"
            value={testimonial.author}
            onChange={(e) =>
              isNew
                ? handleNewTestimonialChange("author", e.target.value)
                : handleTestimonialChange(id!, "author", e.target.value)
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            placeholder="Enter author name"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Company
          </label>
          <input
            type="text"
            value={testimonial.company}
            onChange={(e) =>
              isNew
                ? handleNewTestimonialChange("company", e.target.value)
                : handleTestimonialChange(id!, "company", e.target.value)
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            placeholder="Enter company name"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-white/90">
            Rating (1-5)
          </label>
          <input
            type="number"
            value={testimonial.rating}
            onChange={(e) =>
              isNew
                ? handleNewTestimonialChange(
                    "rating",
                    parseInt(e.target.value, 10) || 0,
                  )
                : handleTestimonialChange(
                    id!,
                    "rating",
                    parseInt(e.target.value, 10) || 0,
                  )
            }
            className="w-full rounded border border-white/10 bg-zinc-800/60 p-2.5 text-sm text-white transition-all focus:border-blue-500/70 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
            min={1}
            max={5}
          />
        </div>

        {isNew && (
          <div className="flex justify-end">
            <button
              onClick={handleSubmitTestimonial}
              className="flex cursor-pointer items-center rounded-lg border-none bg-[#0071e3] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0062c4]">
              Add Testimonial
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mb-6 flex-grow rounded-md border border-white/5 bg-zinc-900/95 p-6 backdrop-blur-md">
      <h3 className="mb-6 text-lg font-semibold text-white">
        Edit Testimonials Section
      </h3>

      <div className="mb-6">
        <div className="mb-4 flex items-center gap-2.5">
          <input
            type="checkbox"
            id="show-testimonials"
            checked={landingPage?.sections?.testimonials?.showSection || false}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  testimonials: {
                    ...landingPage.sections.testimonials,
                    showSection: e.target.checked,
                  },
                },
              });
            }}
            className="h-[18px] w-[18px] cursor-pointer accent-blue-500"
          />
          <label
            htmlFor="show-testimonials"
            className="cursor-pointer text-sm font-normal text-white/90">
            Show Testimonials Section
          </label>
        </div>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Section Title
        </label>
        <input
          type="text"
          value={landingPage?.sections?.testimonials?.title || ""}
          onChange={(e) => {
            setLandingPage({
              ...landingPage,
              sections: {
                ...landingPage.sections,
                testimonials: {
                  ...landingPage.sections.testimonials,
                  title: e.target.value,
                },
              },
            });
          }}
          className="w-full rounded-[8px] border border-white/10 bg-[rgba(24,24,27,0.6)] p-[10px_14px] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','SF_Pro_Display','Helvetica_Neue',Helvetica,Arial,sans-serif] text-sm text-white transition-all duration-200 focus:border-[rgba(0,113,227,0.7)] focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
        />
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Section Header Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={
              landingPage.sections.testimonials.sectionHeaderColor || "#FFFFFF"
            }
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  testimonials: {
                    ...landingPage.sections.testimonials,
                    sectionHeaderColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.testimonials.sectionHeaderColor || "#FFFFFF"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Color for the section title
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Section Background Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={
              landingPage.sections.testimonials.sectionBackgroundColor ||
              "#1A1A1A"
            }
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  testimonials: {
                    ...landingPage.sections.testimonials,
                    sectionBackgroundColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.testimonials.sectionBackgroundColor ||
              "#1A1A1A"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Background color for the entire testimonials section
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Card Text Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={landingPage.sections.testimonials.cardTextColor || "#F0F0F0"}
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  testimonials: {
                    ...landingPage.sections.testimonials,
                    cardTextColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.testimonials.cardTextColor || "#F0F0F0"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Text color for the testimonial cards
        </small>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[0.875rem] font-medium text-white/90">
          Card Background Color
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            value={
              landingPage.sections.testimonials.cardBackgroundColor || "#2D2D2D"
            }
            onChange={(e) => {
              setLandingPage({
                ...landingPage,
                sections: {
                  ...landingPage.sections,
                  testimonials: {
                    ...landingPage.sections.testimonials,
                    cardBackgroundColor: e.target.value,
                  },
                },
              });
            }}
            className="h-8 w-[70px] cursor-pointer rounded-[8px] border border-white/10 bg-transparent p-0 focus:shadow-[0_0_0_2px_rgba(0,113,227,0.25)] focus:outline-none"
          />
          <span className="text-sm text-white">
            {landingPage.sections.testimonials.cardBackgroundColor || "#2D2D2D"}
          </span>
        </div>
        <small className="mt-1.5 block text-xs text-white/60">
          Background color for the testimonial cards
        </small>
      </div>

      <p className="mt-3 text-sm italic text-white/60">
        Click on individual testimonials to edit their content
      </p>

      <div className="mt-6 border-t border-white/10 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-sm text-white opacity-90">Testimonial Widgets</h4>
          <button
            onClick={handleAddTestimonial}
            className="flex cursor-pointer items-center rounded-lg border border-[rgba(0,113,227,0.3)] bg-[rgba(0,113,227,0.1)] px-3 py-2 text-xs font-medium text-[#0071e3] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[rgba(0,113,227,0.2)]">
            <Plus size={14} className="mr-1.5" />
            Add Testimonial
          </button>
        </div>

        {isAddingNew && renderTestimonialForm(newTestimonial, null, true)}

        {landingPage?.sections?.testimonials?.widgets?.map((widget, index) => (
          <div
            key={`testimonial-control-${widget.id}`}
            className="mb-2 flex transform cursor-pointer flex-col gap-2 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(24,24,27,0.7)] p-[10px_12px] transition-all duration-200 ease-in-out hover:-translate-y-[1px] hover:bg-[rgba(36,36,40,0.9)]">
            <div className="flex transform cursor-pointer items-center gap-2">
              <Star size={16} className="text-white/60" />
              <span className="flex-1 text-sm text-white">
                Testimonial {index + 1} - {widget.data.author}
              </span>

              <div className="ml-auto flex flex-wrap items-center gap-1">
                <button
                  className="flex h-6 cursor-pointer items-center rounded border-none bg-[rgba(255,70,70,0.1)] p-[3px_8px] text-xs text-[rgba(255,70,70,0.8)] transition-all duration-200 ease-in-out hover:bg-[rgba(255,70,70,0.2)]"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTestimonial(widget.id);
                  }}>
                  <Trash2 size={14} style={{ marginRight: "4px" }} />
                  Delete
                </button>

                <button
                  className="flex h-6 cursor-pointer items-center rounded border-none bg-[rgba(255,255,255,0.1)] p-[3px_8px] text-xs text-[rgba(255,255,255,0.8)] transition-all duration-200 ease-in-out hover:bg-[rgba(255,255,255,0.2)]"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleTestimonialEdit(widget.id);
                  }}>
                  <PencilLine size={14} style={{ marginRight: "4px" }} />
                  Edit
                </button>
              </div>
            </div>
            {selectedTestimonialId === widget.id &&
              renderTestimonialForm(widget!.data as TestimonialData, widget.id)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestimonialsSection;
