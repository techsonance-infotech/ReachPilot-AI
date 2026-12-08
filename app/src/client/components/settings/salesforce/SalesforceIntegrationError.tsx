"use client";

import { signIn } from "next-auth/react";
import { Text } from "@/client/components/ui/text";
import { AlertTriangleIcon } from "lucide-react";
import { Button } from "../../ui/button";

const SalesforceIntegrationError = () => {
  return (
    <div className="chakra-2xl:px-14 text-md relative mx-auto my-20 flex h-96 min-h-80 w-[36.25rem] basis-full cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border border-gray-800 px-4 py-4 font-normal text-white transition-all duration-100 ease-in-out">
      <div
        className="absolute -top-px left-[60%] z-[2] h-px w-[70%] -translate-x-1/2 overflow-hidden rounded-xl"
        style={{
          background:
            "linear-gradient(132.72deg, #1B1B38 3.23%, #7777C8 21.67%, #1D1D2D 31.41%)",
        }}
      />
      <div
        className="absolute left-0 top-[3rem] h-[80%] w-px -translate-x-1/2 overflow-hidden rounded-lg"
        style={{
          background:
            "linear-gradient(132.72deg, #1B1B38 3.23%, #7777C8 21.67%, #1D1D2D 31.41%)",
        }}
      />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 top-0 overflow-hidden rounded-[20px]">
        <div
          className="absolute bottom-[10rem] left-0 right-0 z-[-1] h-[45rem] opacity-20"
          style={{
            background:
              "radial-gradient(circle, #FFD600 0%, rgba(13,108,244,0) 85%)",
          }}
        />
      </div>
      <div className="flex flex-col items-center gap-6">
        <div className="mt-12 flex h-12 w-12 items-center justify-center rounded-full bg-[#FF9900]">
          <AlertTriangleIcon className="h-6 w-6 text-white" />
        </div>
        <Text className="w-[80%] text-center text-3xl font-bold">
          Salesforce Integrations error
        </Text>
        <Text className="text-md">
          Could not connect to Salesforce. Please try again or contact
        </Text>
        <Text className="text-lg font-bold leading-[1px]">
          support@reachpilot.ai
        </Text>
        <Button className="mb-16 mt-4" onClick={() => signIn("salesforce")}>
          Try Again
        </Button>
      </div>
    </div>
  );
};

export default SalesforceIntegrationError;
