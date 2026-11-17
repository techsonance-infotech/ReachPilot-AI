"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RedirectToCustomDomains() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/settings/custom-domains");
  }, [router]);

  return null;
}
