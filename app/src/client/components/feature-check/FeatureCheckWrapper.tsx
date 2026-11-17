"use client";

import { useQuery } from "@tanstack/react-query";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { ReactNode } from "react";

interface FeatureCheckWrapperProps {
  featureId: string;
  children: ReactNode;
}

export const FeatureCheckWrapper = ({
  featureId,
  children,
}: FeatureCheckWrapperProps) => {
  const { data: featureData } = useQuery(featureCheckApi.check([featureId]));

  const { open: openModal } = useCreditCheckModal({
    ...featureData,
  });

  // If feature check is not allowed, show modal and don't render children
  if (featureData && !featureData.allowed) {
    openModal();
    return null;
  }

  return <>{children}</>;
};
