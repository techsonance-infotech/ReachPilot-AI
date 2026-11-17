import { ReactNode } from "react";
import { redirect } from "next/navigation";
import config from "@/config";
import { createSupabaseServerClient } from "@/server/services/supabase";
import { LayoutWithSidebar } from "@/client/components/LayoutWithSidebar";

export const dynamic = "force-dynamic";

export default async function LayoutPrivate({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect(config.auth.loginUrl);
  }

  return <LayoutWithSidebar>{children}</LayoutWithSidebar>;
}
