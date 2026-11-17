"use client";

import { use } from "react";
import EditLandingVideoSettings from "@/client/components/settings/landing-video/EditLandingVideoSettings";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function Page(props: PageProps) {
  const params = use(props.params);
  return <EditLandingVideoSettings params={params} />;
}
