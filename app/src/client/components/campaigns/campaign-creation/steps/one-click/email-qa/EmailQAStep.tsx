"use client";

import React from "react";
import { CampaignCreationHeader } from "../../../CampaignCreationHeader";
import {
  CheckCircle,
  Shield,
  Mail,
  Filter,
  ExternalLink,
  Target,
  MessageSquare,
  Ban,
} from "lucide-react";

import { Badge } from "@/client/components/ui/badge";

interface QACheck {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  status: "pending" | "running" | "passed" | "warning" | "failed";
  details?: string;
  examples?: string[];
}

const qaChecks: QACheck[] = [
  {
    id: "waterfall",
    title: "4-Step Email Waterfall System",
    description: "Check multiple email vendors to find the best email addresses",
    icon: Target,
    status: "passed",
    details: "Vendor 1 → Vendor 2 → Vendor 3 → Vendor 4",
  },
  {
    id: "domain-validation",
    title: "Domain & Company Validation",
    description: "Verify email domains match current companies",
    icon: ExternalLink,
    status: "passed",
    details: "Outdated emails filtered out",
  },
  {
    id: "unsubscribe-filter",
    title: "Unsubscribe List Check",
    description: "Cross-reference against unsubscribe database",
    icon: Ban,
    status: "passed",
    details: "All unsubscribes excluded",
  },
  {
    id: "bounce-filter",
    title: "Bounce Detection & Removal",
    description: "Remove bounced emails to protect deliverability",
    icon: Shield,
    status: "passed",
    details: "Hard bounces filtered out",
  },
  {
    id: "catch-all-filter",
    title: "Catch-All Email Detection",
    description: "Identify and handle catch-all addresses properly",
    icon: Filter,
    status: "passed",
    details: "Catch-all emails handled",
  },
  {
    id: "spam-filter",
    title: "Spam Word Detection",
    description: "Scan content for spam-triggering language",
    icon: Mail,
    status: "passed",
    details: "Content optimized for delivery",
  },
  {
    id: "personalization",
    title: "Personalization Quality Check",
    description: "Verify dynamic fields have proper fallbacks",
    icon: MessageSquare,
    status: "passed",
    details: "All variables configured",
  },
  {
    id: "deliverability",
    title: "Deliverability Optimization",
    description: "Overall email health and sender reputation",
    icon: CheckCircle,
    status: "passed",
    details: "Score: 94/100 (Excellent)",
  },
];

export function EmailQAStep() {
  // Mark all checks as completed immediately (no animation)
  const processedChecks = new Set(qaChecks.map(check => check.id));



  return (
    <div className="space-y-8">
      <CampaignCreationHeader
        title="Email Quality Assurance"
        subtext="We run comprehensive quality checks to ensure maximum deliverability and response rates"
      />

      {/* QA Workflow */}
      <div className="flex justify-center">
        <div className="w-full max-w-2xl space-y-4">
          <h3 className="text-lg font-semibold text-white text-center">Quality Assurance Checks</h3>
          
          <div className="space-y-3">
            {qaChecks.map((check) => {
              const IconComponent = check.icon;
              const isCompleted = processedChecks.has(check.id);
              
              return (
                <div key={check.id} className="flex items-center space-x-3">
                  {/* Simple Icon */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                    isCompleted 
                      ? "bg-[#2563eb]/20 text-[#2563eb]"
                      : "bg-zinc-800 text-zinc-500"
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <IconComponent className="h-5 w-5" />
                    )}
                  </div>
                  
                  {/* Simple Content */}
                  <div className="flex-1">
                    <div className={`p-3 rounded-lg border ${
                      isCompleted 
                        ? "border-[#2563eb]/30 bg-zinc-900/50"
                        : "border-zinc-800 bg-zinc-900/50"
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-white">{check.title}</h4>
                          <p className="text-xs text-zinc-400">{check.description}</p>
                          {isCompleted && check.details && (
                            <p className="text-xs text-[#2563eb] mt-1">✓ {check.details}</p>
                          )}
                        </div>
                        {isCompleted && (
                          <Badge className="bg-[#2563eb] hover:bg-[#2563eb]/80 text-xs">
                            Complete
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>




    </div>
  );
}
