import { ReactNode } from "react";
import { Viewport } from "next";
import { getSEOTags } from "@/client/utils/seo";
import ClientLayout from "@/client/components/LayoutClient";
import "./globals.css";

export const viewport: Viewport = {
  // Will use the primary color of your theme to show a nice theme color in the URL bar of supported browsers
  width: "device-width",
  initialScale: 1,
};

// This adds default SEO tags to all pages in our app.
// You can override them in each page passing params to getSOTags() function.
export const metadata = getSEOTags();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <html lang="en" className="dark" suppressHydrationWarning>
        <body
          className={`overflow-x-hidden text-white antialiased`}
          style={{
            fontFamily: "Arial,Helvetica,sans-serif",
          }}>
          <ClientLayout>{children}</ClientLayout>
        </body>
      </html>
    </>
  );
}
