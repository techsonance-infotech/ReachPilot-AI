import { ReactNode } from "react";
import { redirect } from "next/navigation";
import config from "@/config";
import { createSupabaseServerClient } from "@/server/services/supabase";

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

  return (
    <div className="relative flex min-h-screen">
      <main className="flex flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
