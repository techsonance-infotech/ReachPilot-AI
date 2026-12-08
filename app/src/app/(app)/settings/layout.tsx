"use client";

import { FormProvider } from "@/context/FormContextType";
import { LayoutProps } from "@/types";
import { useUser } from "@/client/hooks/useUser";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/client/utils/cn";
import { Text } from "@/client/components/ui/text";
import { ChakraButton } from "@/client/components/ui/chakra-button";

function Layout({ children }: LayoutProps) {
  const { role, canEdit } = useUser();
  const router = useRouter();

  if (role && !canEdit) {
    return (
      <div className="mx-auto w-full max-w-3xl py-12 pe-4 ps-4">
        <div className="flex flex-col items-stretch gap-6">
          <div className="rounded-md border border-red-100 bg-red-50 p-6 dark:border-red-700 dark:bg-red-900">
            <h3 className="mb-4 text-xl font-bold text-red-600 dark:text-red-300">
              Access Denied: Settings Pages
            </h3>
            <Text className="mb-4 text-base">
              You do not have permission to access the Settings page. Settings
              pages are only accessible to Owners and Managers of the workspace.
            </Text>
            <Text className="mb-4">
              You currently have the <strong>Viewer</strong> role which provides
              read-only access to the workspace. Please contact your workspace
              Owner or Manager if you need additional permissions.
            </Text>
            <ChakraButton
              variant="outline"
              onClick={() => router.push("/dashboard")}
              size="sm">
              <ArrowLeft className={cn("mr-2 h-4 w-4")} />
              Return to Dashboard
            </ChakraButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <FormProvider>
        <div className="h-screen overflow-auto pb-6">{children}</div>
      </FormProvider>
    </div>
  );
}

export default Layout;
