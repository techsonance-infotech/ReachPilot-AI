"use client";

import { ReactNode } from "react";
import NextTopLoader from "nextjs-toploader";
import toast, { ToastBar, Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ModalRenderer } from "@/client/components/modals/modal-renderer/ModalRenderer";
import { TooltipProvider } from "@/client/components/ui/tooltip";
import { XIcon } from "lucide-react";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// All the client wrappers are here (they can't be in server components)
// 1. NextTopLoader: Show a progress bar at the top when navigating between pages
// 2. Toaster: Show Success/Error messages anywhere from the app with toast()
// 3. Tooltip: Show tooltips if any JSX elements has these 2 attributes: data-tooltip-id="tooltip" data-tooltip-content=""
const ClientLayout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      {/* Show a progress bar at the top when navigating between pages */}
      <NextTopLoader color="#3182ce" showSpinner={false} />

      {/* Content inside app/page.js files  */}

      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ModalRenderer />
          {children}
        </TooltipProvider>
      </QueryClientProvider>

      {/* Show Success/Error messages anywhere from the app with toast() */}
      <Toaster
        containerStyle={{
          top: 20,
          left: 190,
          bottom: 20,
          right: 20,
        }}
        toastOptions={{
          duration: 5_000,
        }}>
        {(t) => (
          <ToastBar toast={t}>
            {({ icon, message }) => (
              <>
                {icon}
                {message}
                {t.type !== "loading" && (
                  <button onClick={() => toast.dismiss(t.id)}>
                    <XIcon />
                  </button>
                )}
              </>
            )}
          </ToastBar>
        )}
      </Toaster>
    </>
  );
};

export default ClientLayout;
