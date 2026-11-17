"use client";

import React, { useState, useEffect } from "react";
import { Label } from "@/client/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";

interface ConditionConfig {
  type: string;
  subtype?: string;
  subsubtype?: string;
  operator?: string;
  value?: string;
}

interface ConditionConfiguratorProps {
  config: ConditionConfig;
  onConfigChange: (config: ConditionConfig) => void;
}

interface SubSubtype {
  [key: string]: string;
}

interface Subtype {
  label: string;
  subsubtypes?: SubSubtype;
}

interface ConditionType {
  label: string;
  subtypes: {
    [key: string]: Subtype;
  };
}

interface ConditionHierarchy {
  [key: string]: ConditionType;
}

// Hierarchical condition structure
const CONDITION_HIERARCHY: ConditionHierarchy = {
  opened: {
    label: "Opened",
    subtypes: {
      not_responded: {
        label: "Not Responded",
      },
      responded: {
        label: "Responded",
        subsubtypes: {
          positive: "Positive",
          negative: "Negative",
          neutral: "Neutral",
          out_of_office: "Out of office",
          unsubscribed: "Unsubscribed",
          bounced: "Bounced",
        },
      },
      clicked: {
        label: "Clicked",
        subsubtypes: {
          link_clicked: "Link Clicked",
          button_clicked: "Button Clicked",
          video_clicked: "Video Clicked",
          video_watched: "Video Watched",
        },
      },
      replied: {
        label: "Replied",
        subsubtypes: {
          positive: "Positive",
          negative: "Negative",
          neutral: "Neutral",
          out_of_office: "Out of office",
          unsubscribed: "Unsubscribed",
          bounced: "Bounced",
        },
      },
    },
  },
  not_opened: {
    label: "Not Opened",
    subtypes: {}, // No subtypes for not opened - if not opened, can't have responses
  },
};

export function ConditionConfigurator({
  config,
  onConfigChange,
}: ConditionConfiguratorProps) {
  const [localConfig, setLocalConfig] = useState<ConditionConfig>(config);

  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const updateConfig = (updates: Partial<ConditionConfig>) => {
    const newConfig = { ...localConfig, ...updates };
    
    // If type is being changed, ensure we clear invalid subtypes
    if (updates.type && updates.type !== localConfig.type) {
      const newType = CONDITION_HIERARCHY[updates.type as keyof typeof CONDITION_HIERARCHY];
      const availableSubtypes = Object.keys(newType?.subtypes || {});
      
      // Clear subtype if it's not valid for the new type
      if (newConfig.subtype && !availableSubtypes.includes(newConfig.subtype)) {
        newConfig.subtype = undefined;
      }
      
      // Clear subsubtype if subtype is cleared or invalid
      if (!newConfig.subtype) {
        newConfig.subsubtype = undefined;
      } else {
        const subtype = newType?.subtypes?.[newConfig.subtype as keyof typeof newType.subtypes];
        const availableSubsubtypes = Object.keys(subtype?.subsubtypes || {});
        if (newConfig.subsubtype && !availableSubsubtypes.includes(newConfig.subsubtype)) {
          newConfig.subsubtype = undefined;
        }
      }
    }
    
    setLocalConfig(newConfig);
    onConfigChange(newConfig);
  };

  const getAvailableSubtypes = () => {
    if (
      !localConfig.type ||
      !CONDITION_HIERARCHY[localConfig.type as keyof typeof CONDITION_HIERARCHY]
    ) {
      return [];
    }

    const type =
      CONDITION_HIERARCHY[localConfig.type as keyof typeof CONDITION_HIERARCHY];
    return Object.entries(type.subtypes || {}).map(([key, value]) => ({
      value: key,
      label: (value as Subtype).label,
    }));
  };

  const getAvailableSubsubtypes = () => {
    if (!localConfig.type || !localConfig.subtype) {
      return [];
    }

    const type =
      CONDITION_HIERARCHY[localConfig.type as keyof typeof CONDITION_HIERARCHY];
    const subtype =
      type.subtypes?.[localConfig.subtype as keyof typeof type.subtypes];

    if (!subtype) {
      return [];
    }

    return Object.entries((subtype as Subtype).subsubtypes || {}).map(
      ([key, value]) => ({
        value: key,
        label: value as string,
      }),
    );
  };

  const generateConditionLabel = () => {
    if (!localConfig.type) {
      return "Select condition type";
    }

    const type =
      CONDITION_HIERARCHY[localConfig.type as keyof typeof CONDITION_HIERARCHY];
    if (!type) {
      return "Invalid type";
    }

    let label = type.label;

    if (localConfig.subtype) {
      const subtype =
        type.subtypes?.[localConfig.subtype as keyof typeof type.subtypes];
      if (subtype) {
        label += ` - ${(subtype as Subtype).label}`;
      }
    }

    if (localConfig.subsubtype) {
      const subtype =
        type.subtypes?.[localConfig.subtype as keyof typeof type.subtypes];
      const subsubtypes = (subtype as Subtype)?.subsubtypes;
      const subsubtype = subsubtypes?.[localConfig.subsubtype];
      if (subsubtype) {
        label += ` - ${subsubtype}`;
      } else {
        // If subsubtype is not found in the hierarchy, try to format it nicely
        const formattedSubsubtype = localConfig.subsubtype
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
        label += ` - ${formattedSubsubtype}`;
      }
    }

    return label;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Condition Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Type Selection */}
        <div>
          <Label className="text-sm font-medium">Type</Label>
          <Select
            value={localConfig.type || ""}
            onValueChange={(value) =>
              updateConfig({
                type: value,
                subtype: undefined,
                subsubtype: undefined,
              })
            }>
            <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
              <SelectValue
                placeholder="Select type"
              />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CONDITION_HIERARCHY).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {(value as ConditionType).label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Subtype Selection */}
        {localConfig.type && getAvailableSubtypes().length > 0 && (
          <div>
            <Label className="text-sm font-medium">Sub Type</Label>
            <Select
              value={localConfig.subtype || ""}
              onValueChange={(value) =>
                updateConfig({ subtype: value, subsubtype: undefined })
              }>
              <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                <SelectValue
                  placeholder="Select sub type"
                />
              </SelectTrigger>
              <SelectContent>
                {getAvailableSubtypes().map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Sub-subtype Selection */}
        {localConfig.type &&
          localConfig.subtype &&
          getAvailableSubsubtypes().length > 0 && (
            <div>
              <Label className="text-sm font-medium">Sub Sub Type</Label>
              <Select
                value={localConfig.subsubtype || ""}
                onValueChange={(value) => updateConfig({ subsubtype: value })}>
                <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                  <SelectValue
                    placeholder="Select sub sub type"
                  />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableSubsubtypes().map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

        {/* Condition Summary */}
        {localConfig.type && (
          <div className="bg-muted/50 rounded-lg p-3">
            <Label className="text-sm font-medium">Condition Summary</Label>
            <p className="text-muted-foreground mt-1 text-sm">
              {generateConditionLabel()}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
