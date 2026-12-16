"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  FileText,
  LayoutDashboard,
  MoreHorizontal,
  Package,
  Plus,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/core/store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/quotes", label: "Quotes", icon: FileText },
  { href: "/jobs", label: "Active Jobs", icon: Briefcase },
  { href: "/payments", label: "Payments", icon: Wallet },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/catalogue", label: "Price List", icon: Package },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_PRIMARY_TABS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/quotes", label: "Quotes", icon: FileText },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/payments", label: "Payments", icon: Wallet },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = useWorkspace();

  // Public customer quote approval links render cleanly without workspace navigation
  if (pathname.startsWith("/q/")) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const businessName = state.settings.businessName || "My Business";
  const businessInitials = businessName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
        <div className="flex h-16 items-center gap-3 border-b px-5">
          {state.settings.logoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={state.settings.logoDataUrl}
              alt={businessName}
              className="size-8 rounded-lg border object-cover"
            />
          ) : (
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              {businessInitials || "JF"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight text-foreground">
              {businessName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              JobFlow • KES Workspace
            </p>
          </div>
        </div>

        <div className="p-3">
          <Link
            href="/quotes/new"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full justify-center gap-2 font-medium shadow-xs"
            )}
          >
            <Plus className="size-4" />
            New Quote
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-3">
          <div className="rounded-lg bg-muted/60 px-3 py-2.5">
            <p className="text-xs font-medium text-foreground">Local Workspace Mode</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Saved in this browser. Connect Supabase next for multi-device sync &amp;
              live client links.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Mobile & Compact Header */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:hidden">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">
              {businessInitials || "JF"}
            </div>
            <span className="truncate text-sm font-semibold">{businessName}</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/quotes/new"
              className={cn(buttonVariants({ size: "sm" }), "gap-1")}
            >
              <Plus className="size-3.5" />
              Quote
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="icon-sm" aria-label="More pages">
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/customers" />}>
                  <Users className="size-4" />
                  Customers
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/catalogue" />}>
                  <Package className="size-4" />
                  Price List
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/settings" />}>
                  <Settings className="size-4" />
                  Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 md:py-7 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 backdrop-blur md:hidden"
      >
        {MOBILE_PRIMARY_TABS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/settings"
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium",
            isActive("/settings") ? "text-primary" : "text-muted-foreground"
          )}
        >
          <Settings className="size-4" />
          <span>Settings</span>
        </Link>
      </nav>
    </div>
  );
}
