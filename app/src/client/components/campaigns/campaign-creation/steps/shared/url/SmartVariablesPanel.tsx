import React from "react";
import { Settings, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";

// Define the parameters structure
const EMAIL_PARAMETERS = [
  {
    title: "Recipient Variables",
    parameters: [
      {
        name: "recipient_first_name",
        description: "Recipient's first name",
      },
      {
        name: "recipient_last_name",
        description: "Recipient's last name",
      },
      {
        name: "recipient_title",
        description: "Recipient's job title",
      },
      {
        name: "recipient_company",
        description: "Recipient's company name",
      },
      {
        name: "recipient_headline",
        description: "Recipient's LinkedIn headline",
      },
    ],
  },
  {
    title: "Sender Variables",
    parameters: [
      {
        name: "sender_name",
        description: "Sender's name",
      },
      {
        name: "sender_title",
        description: "Sender's job title",
      },
      {
        name: "sender_company",
        description: "Sender's company name",
      },
    ],
  },
];

// Function to get example values
const getExampleValue = (paramName: string): string => {
  switch (paramName) {
    // Recipient variables
    case "recipient_first_name":
      return "John";
    case "recipient_last_name":
      return "Smith";
    case "recipient_title":
      return "Marketing Director";
    case "recipient_company":
      return "Acme Corp";
    case "recipient_headline":
      return "Marketing Director at Acme Corp";

    // Sender variables
    case "sender_name":
      return "Sarah Johnson";
    case "sender_title":
      return "Sales Director";
    case "sender_company":
      return "Your Company";

    default:
      return "Example value";
  }
};

// Function to insert parameter into text field
const insertParameter = (
  fieldName: string,
  parameter: string,
  setFieldValue: (field: string, value: string) => void,
  currentValue: string,
) => {
  const textArea = document.querySelector(
    `textarea[name="${fieldName}"], input[name="${fieldName}"]`,
  ) as HTMLTextAreaElement | HTMLInputElement;

  if (textArea) {
    const start = textArea.selectionStart ?? 0;
    const end = textArea.selectionEnd ?? 0;
    const newValue =
      currentValue.substring(0, start) +
      `{${parameter}}` +
      currentValue.substring(end);

    setFieldValue(fieldName, newValue);

    // Reset cursor position after React re-render
    setTimeout(() => {
      textArea.focus();
      const newPosition = start + parameter.length + 2; // +2 for the curly braces
      textArea.setSelectionRange(newPosition, newPosition);
    }, 0);
  }
};

interface SmartVariablesPanelProps {
  onInsertVariable: (fieldName: string, parameter: string) => void;
  currentValues: {
    freeform_sample_subject?: string;
    freeform_sample_body?: string;
  };
  setFieldValue: (field: string, value: string) => void;
}

export function SmartVariablesPanel({
  onInsertVariable,
  currentValues,
  setFieldValue,
}: SmartVariablesPanelProps) {
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900/50 p-4">
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-2">
          <Settings className="h-4 w-4 text-blue-400" />
          <h3 className="text-sm font-medium text-white">Smart Variables</h3>
        </div>
        <p className="mb-3 text-xs text-zinc-400">
          Add dynamic personalization to your prompts. Variables are
          automatically filled with recipient data.
        </p>
      </div>
      <div className="h-[500px] overflow-y-auto">
        {EMAIL_PARAMETERS.map((section) => (
          <div key={section.title} className="mb-4">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-300">
              {section.title}
            </h4>
            <div className="space-y-2">
              {section.parameters.map((param) => (
                <DropdownMenu key={param.name}>
                  <DropdownMenuTrigger asChild>
                    <div className="group cursor-pointer rounded border border-zinc-800 bg-zinc-900 p-3 transition-colors hover:border-zinc-700 hover:bg-zinc-800">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <span className="block font-mono text-xs font-bold text-white transition-colors group-hover:text-blue-300">{`{${param.name}}`}</span>
                          <span className="mb-1 block text-xs leading-tight text-zinc-500">
                            {param.description}
                          </span>
                          <span className="text-xs italic text-zinc-400">
                            Example: {getExampleValue(param.name)}
                          </span>
                        </div>
                        <Plus className="ml-2 h-3 w-3 flex-shrink-0 text-zinc-500 transition-colors group-hover:text-blue-400" />
                      </div>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-40">
                    <DropdownMenuItem
                      onClick={() => {
                        insertParameter(
                          "freeform_sample_subject",
                          param.name,
                          setFieldValue,
                          currentValues.freeform_sample_subject || "",
                        );
                        onInsertVariable("freeform_sample_subject", param.name);
                      }}
                      className="cursor-pointer">
                      <span className="mr-2 h-3 w-3">📧</span>
                      Insert in Subject
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        insertParameter(
                          "freeform_sample_body",
                          param.name,
                          setFieldValue,
                          currentValues.freeform_sample_body || "",
                        );
                        onInsertVariable("freeform_sample_body", param.name);
                      }}
                      className="cursor-pointer">
                      <span className="mr-2 h-3 w-3">✍️</span>
                      Insert in Body
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
