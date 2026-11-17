import { ReactNode } from "react";
import config from "@/config";
import { getSEOTags } from "@/client/utils/seo";

export const metadata = getSEOTags({
  title: `Sign-in to ${config.appName}`,
  canonicalUrlRelative: "/auth/signin",
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-black bg-gradient-to-br from-zinc-800 via-zinc-900 to-black">
      <main className="mx-auto flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  );
}
