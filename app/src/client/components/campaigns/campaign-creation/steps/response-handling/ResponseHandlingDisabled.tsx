import React from "react";
import {
  MessageSquare,
  ChevronRight,
  Bot,
  Shield,
  Clock,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/client/components/ui/button";

type ResponseHandlingDisabledProps = {
  onClickEnable: () => void;
  isViewOnly?: boolean;
};

export function ResponseHandlingDisabled({
  onClickEnable,
  isViewOnly = false,
}: ResponseHandlingDisabledProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 rounded-lg bg-zinc-900 p-8">
      <div className="flex flex-col items-center">
        <div className="bg-gradient-radial relative z-[2] flex h-16 w-16 items-center justify-center rounded-full border border-blue-600/20 bg-[rgba(13,13,15,0.95)] from-blue-800/20 via-blue-600/5 to-transparent shadow-[0_8px_20px_rgba(0,0,0,0.6),0_0_0_1px_rgba(59,130,246,0.1),inset_0_0_15px_rgba(59,130,246,0.1)]">
          <MessageSquare className="h-8 w-8 text-blue-500" />
        </div>
        <h3 className="mt-4 text-xl font-medium">Response Handling Disabled</h3>
        <p className="mx-auto mt-2 max-w-md text-center text-zinc-400">
          Enable our AI-powered response handling to automatically manage
          prospect interactions and craft intelligent responses.
        </p>
      </div>

      <div className="border-t border-zinc-800 pt-5">
        <h4 className="mb-3 text-sm font-medium text-zinc-300">
          What you'll get:
        </h4>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <Bot className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
            <span className="text-sm text-zinc-400">
              AI-powered response generation that understands prospect intent
              and crafts personalized replies
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
            <span className="text-sm text-zinc-400">
              Automatic handling of negative responses, unsubscribes, and
              out-of-office replies
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
            <span className="text-sm text-zinc-400">
              Smart pattern matching to identify questions and provide relevant
              answers
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
            <span className="text-sm text-zinc-400">
              Automated follow-up responses that keep conversations flowing
              naturally
            </span>
          </li>
        </ul>
      </div>

      <Button
        onClick={onClickEnable}
        className="mt-2 w-full border"
        disabled={isViewOnly}>
        Enable Response Handling
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}
