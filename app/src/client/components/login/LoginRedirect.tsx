"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { mailboxApi } from "@/client/api/query-keys/mailbox";

export function LoginRedirect() {
  const router = useRouter();

  // Fetch onboarding data to check completion status
  const { data: companyDetail, isLoading: isCompanyLoading } = useQuery({
    ...companyDetailApi.single,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const { data: sellerPersonas, isLoading: isPersonasLoading } = useQuery({
    ...sellerPersonaApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const { data: mailboxes, isLoading: isMailboxesLoading } = useQuery({
    ...mailboxApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });

  const isLoading = isCompanyLoading || isPersonasLoading || isMailboxesLoading;

  useEffect(() => {
    if (isLoading) {
      return; // Wait for data to load
    }

    // Check if onboarding is complete
    const hasCompany = !!companyDetail;
    const hasMailboxes = !!(mailboxes && mailboxes.length > 0);
    const hasConnectedPersonas =
      sellerPersonas &&
      Array.isArray(sellerPersonas) &&
      sellerPersonas.length > 0 &&
      !sellerPersonas.every(
        (persona: { mailboxes?: unknown[] }) =>
          (persona.mailboxes || []).length === 0,
      );

    // Check if all required steps are complete (excluding LinkedIn which is optional)
    const isOnboardingComplete =
      hasCompany && hasMailboxes && hasConnectedPersonas;

    if (isOnboardingComplete) {
      // User has completed onboarding, redirect to dashboard
      router.push("/dashboard");
    } else {
      // User needs to complete onboarding, redirect to company settings
      router.push("/settings/company");
    }
  }, [companyDetail, sellerPersonas, mailboxes, isLoading, router]);

  // Show a loading state while checking onboarding status
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-white"></div>
        <p className="text-white">Redirecting...</p>
      </div>
    </div>
  );
}
