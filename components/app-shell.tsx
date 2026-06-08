"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gauge, ListChecks, Settings, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Live Widget", icon: Gauge },
  { href: "/quality", label: "Quality Review", icon: ListChecks },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="relative min-h-screen">
      <div className="bg-grid animate-pulseGrid pointer-events-none fixed inset-0" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-white/10 bg-[#050914]/80 px-5 py-6 backdrop-blur-xl lg:block">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-cyan-300 text-[#06101c] shadow-glow">
            <Star className="h-5 w-5 fill-current" />
          </span>
          <span>
            <span className="block text-lg font-semibold text-white">DPI-LS</span>
            <span className="block text-xs uppercase tracking-[0.26em] text-slate-500">Agent Appraisal</span>
          </span>
        </Link>
        <nav className="mt-10 space-y-1">
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/6 hover:text-white",
                  active && "bg-cyan-300/10 text-cyan-100 ring-1 ring-cyan-300/20",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <nav className="sticky top-0 z-30 -mx-4 mb-4 flex gap-2 overflow-x-auto border-b border-white/10 bg-[#050914]/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        {nav.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-400",
                active && "bg-cyan-300/10 text-cyan-100 ring-1 ring-cyan-300/20",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <main className="relative z-10 px-4 py-5 lg:ml-72 lg:px-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
