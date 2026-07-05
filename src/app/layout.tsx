import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Placement Management System",
  description: "A modern placement and recruitment platform for students, recruiters, and placement officers.",
  keywords: ["placement", "recruitment", "student portal", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
  authors: [{ name: "Placement Team" }],
  openGraph: {
    title: "Placement Management System",
    description: "A modern placement and recruitment platform for students, recruiters, and placement officers.",
    url: "https://example.com",
    siteName: "Placement Management System",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Placement Management System",
    description: "A modern placement and recruitment platform for students, recruiters, and placement officers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
