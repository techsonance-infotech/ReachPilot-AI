import { ReactNode } from "react";
import config from "@/config";
import { getSEOTags } from "@/client/utils/seo";

export const metadata = getSEOTags({
  title: `Register to Linkedin ${config.appName} `,
  canonicalUrlRelative: "/register-linkedin",
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex h-full items-center justify-center">
      {children}
    </main>
  );
}
