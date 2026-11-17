"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/client/components/ui/button";

export default function AccessDenied() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams?.get("from");

  const getMessage = () => {
    if (from === "settings") {
      return "You do not have permission to access the Settings page. Settings pages are only accessible to Owners and Managers of the workspace.";
    }
    return "You do not have the required permission to access this page.";
  };

  return (
    <div className="mx-auto max-w-[768px] px-3 py-12">
      <div className="overflow-hidden !rounded-lg !border !border-[#2d3748] !bg-[#171923] shadow-md">
        <div className="border-b border-b-[#9b2c2c] bg-[#63171b] p-5">
          <h1 className="text-3xl font-bold leading-[36px] text-[#fc8181]">
            Access Denied
          </h1>
        </div>
        <div className="p-5">
          <div className="flex flex-col items-stretch space-y-6">
            <p className="text-lg leading-[27px]">{getMessage()}</p>
            <p>
              You currently have the <strong>Viewer</strong> role which provides
              read-only access to the workspace. Please contact your workspace
              Owner or Manager if you need additional permissions.
            </p>
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="h-10 w-fit border-[#90cdf4] px-4 text-[#90cdf4] hover:bg-transparent hover:text-[#90cdf4]">
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
