import type { Metadata } from "next";
import { BrewBuddyWidget } from "@/components/chat/BrewBuddyWidget";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Brew — Good coffee. Better conversations.",
  description:
    "Daily Brew is a fictional D2C coffee brand offering cold brew, roasted coffee beans, and instant coffee.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF6F0] font-sans text-[#2C1A12] antialiased">
        {children}
        <BrewBuddyWidget />
      </body>
    </html>
  );
}
