import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Cursor from "@/components/Cursor";
import Intro from "@/components/Intro";
import SiteShell from "@/components/SiteShell";
import SmoothScroll from "@/components/SmoothScroll";
import VoiceAgent from "@/components/VoiceAgent";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "The Complete Health Care | Chennai",
    template: "%s | The Complete Health Care, Chennai",
  },
  description:
    "The Complete Health Care offers 24/7 doorstep doctor visits and skilled nursing services in Chennai.",
  metadataBase: new URL("https://www.tchc.in"),
  icons: { icon: "/tchc-mark.png" },
  openGraph: {
    title: "The Complete Health Care | Chennai",
    description:
      "24/7 doorstep doctor visits and skilled nursing services across Chennai.",
    url: "https://www.tchc.in",
    siteName: "The Complete Health Care",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0756A5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Cursor />
        <Intro />
        <SmoothScroll>
          <SiteShell>{children}</SiteShell>
        </SmoothScroll>
        <VoiceAgent />
      </body>
    </html>
  );
}
