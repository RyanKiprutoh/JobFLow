import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { WorkspaceProvider } from "@/core/store";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JobFlow — Quotes, Jobs & Payments in KES",
  description:
    "Send branded quotes on WhatsApp in 60 seconds, get client approvals, track active jobs, and collect M-Pesa balances.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <WorkspaceProvider>
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
                Loading JobFlow...
              </div>
            }
          >
            <AppShell>{children}</AppShell>
          </Suspense>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
