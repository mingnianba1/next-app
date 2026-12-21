import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google"
import type { Metadata } from "next";
import "./globals.css"
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AppShell } from "@/components/AppShell";

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: "Outpost: Agentic Workspace",
  description:
    "An AI agent that draws and writes alongside you and your team, live.",
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.json",
  // Link previews (Slack, X, iMessage...). On Vercel, Next fills in the site URL for these paths.
  openGraph: {
    title: "Outpost: Agentic Workspace",
    description:
      "An AI agent that draws and writes alongside you and your team, live.",
    images: [
      { url: "/social/og-image.png", width: 1200, height: 630, alt: "Outpost" },
    ],
  },
  twitter: { card: "summary_large_image", images: ["/social/og-image.png"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${geist.variable} ${fontMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <AppShell>{children}</AppShell>
        </TooltipProvider>
        <Toaster richColors />
      </body>
    </html>
  )
}
