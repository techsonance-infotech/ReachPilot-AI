import { ReactNode } from "react";
import config from "@/config";
import { getSEOTags } from "@/client/utils/seo";

export const metadata = getSEOTags({
  title: `Sign-in to ${config.appName}`,
  canonicalUrlRelative: "/auth/signin",
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex h-full items-center justify-center">
      {children}
    </main>
  );
}
