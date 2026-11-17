import React from "react";
import { Plus, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { Button } from "@/client/components/ui/button";

// Define the basic parameters structure for freeform campaigns
const BASIC_EMAIL_PARAMETERS = [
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

// Define the full parameters structure for AB testing
const FULL_EMAIL_PARAMETERS = [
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
  {
    title: "Challenge Variables",
    parameters: [
      {
        name: "challenge1",
        description: "First recipient challenge",
      },
      {
        name: "challenge2",
        description: "Second recipient challenge",
      },
      {
        name: "challenge3",
        description: "Third recipient challenge",
      },
    ],
  },
  {
    title: "Solution Variables",
    parameters: [
      {
        name: "solution1",
        description: "First solution for recipient",
      },
      {
        name: "solution2",
        description: "Second solution for recipient",
      },
      {
        name: "solution3",
        description: "Third solution for recipient",
      },
    ],
  },
  {
    title: "Tantalizing Offers",
    parameters: [
      {
        name: "tantalizing_offer1",
        description: "First special/tantalizing offer",
      },
      {
        name: "tantalizing_offer2",
        description: "Second special/tantalizing offer",
      },
      {
        name: "tantalizing_offer3",
        description: "Third special/tantalizing offer",
      },
    ],
  },
  {
    title: "Social Proof",
    parameters: [
      {
        name: "campaign_social_proof1",
        description: "First social proof point",
      },
      {
        name: "campaign_social_proof2",
        description: "Second social proof point",
      },
      {
        name: "campaign_social_proof3",
        description: "Third social proof point",
      },
    ],
  },
  {
    title: "Offer Variables",
    parameters: [
      {
        name: "offer_description",
        description: "Offer description",
      },
      {
        name: "offer_benefits",
        description: "Offer benefits",
      },
      {
        name: "offer_details",
        description: "Offer details",
      },
      {
        name: "offer_social_proof",
        description: "List of social proof points",
      },
      {
        name: "cta_text",
        description: "Call to action text",
      },
      {
        name: "cta_url",
        description: "Call to action URL",
      },
    ],
  },
  {
    title: "Company Variables",
    parameters: [
      {
        name: "company_name",
        description: "Company name",
      },
      {
        name: "company_industry",
        description: "Company industry",
      },
      {
        name: "company_size",
        description: "Company size",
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

    // Challenge variables
    case "challenge1":
      return "Increasing customer acquisition costs";
    case "challenge2":
      return "Low conversion rates from leads";
    case "challenge3":
      return "Inefficient marketing spend";

    // Solution variables
    case "solution1":
      return "AI-powered lead scoring system";
    case "solution2":
      return "Automated personalization platform";
    case "solution3":
      return "Advanced analytics dashboard";

    // Tantalizing offer variables
    case "tantalizing_offer1":
      return "30% increase in qualified leads";
    case "tantalizing_offer2":
      return "Reduce acquisition costs by 40%";
    case "tantalizing_offer3":
      return "Free ROI assessment worth $2,500";

    // Campaign social proof
    case "campaign_social_proof1":
      return "Microsoft saw 40% increase in qualified leads";
    case "campaign_social_proof2":
      return "Salesforce reduced acquisition costs by 35%";
    case "campaign_social_proof3":
      return "HubSpot improved conversion rates by 25%";

    // Company variables
    case "company_name":
      return "Acme Corporation";
    case "company_industry":
      return "Technology";
    case "company_size":
      return "100-500 employees";

    // Offer variables
    case "offer_description":
      return "Our comprehensive marketing automation platform";
    case "offer_benefits":
      return "Increase leads by 3x and reduce costs by 50%";
    case "offer_details":
      return "Complete setup, training, and 24/7 support included";
    case "offer_social_proof":
      return "Used by Fortune 500 companies";
    case "cta_text":
      return "Schedule a demo";
    case "cta_url":
      return "https://calendly.com/demo";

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

interface SmartVariableDropdownProps {
  fieldName: string;
  currentValue: string;
  setFieldValue: (field: string, value: string) => void;
  onInsertVariable?: (fieldName: string, parameter: string) => void;
  variant?: "basic" | "full";
}

export function SmartVariableDropdown({
  fieldName,
  currentValue,
  setFieldValue,
  onInsertVariable,
  variant = "basic",
}: SmartVariableDropdownProps) {
  const parameters =
    variant === "full" ? FULL_EMAIL_PARAMETERS : BASIC_EMAIL_PARAMETERS;

  return (
    <div className="mt-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
            <Plus className="mr-1 h-3 w-3" />
            Add Smart Variable
            <ChevronDown className="ml-1 h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-96 w-64 overflow-y-auto">
          {parameters.map((section) => (
            <div key={section.title}>
              <div className="border-b border-zinc-700 px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                {section.title}
              </div>
              {section.parameters.map((param) => (
                <DropdownMenuItem
                  key={param.name}
                  onClick={() => {
                    insertParameter(
                      fieldName,
                      param.name,
                      setFieldValue,
                      currentValue,
                    );
                    onInsertVariable?.(fieldName, param.name);
                  }}
                  className="cursor-pointer px-3 py-2 hover:bg-zinc-700">
                  <div className="flex flex-col items-start">
                    <span className="font-mono text-xs font-bold text-white">
                      {`{${param.name}}`}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {param.description}
                    </span>
                    <span className="text-xs italic text-zinc-500">
                      Example: {getExampleValue(param.name)}
                    </span>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
