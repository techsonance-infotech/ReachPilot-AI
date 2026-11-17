import { ReactNode } from "react";
import config from "@/config";
import { getSEOTags } from "@/client/utils/seo";

export const metadata = getSEOTags({
  title: `Register to Linkedin ${config.appName} `,
  canonicalUrlRelative: "/register-linkedin",
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-black bg-gradient-to-br from-zinc-800 via-zinc-900 to-black">
      {children}
    </main>
  );
}
