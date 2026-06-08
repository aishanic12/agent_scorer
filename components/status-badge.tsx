import { ShieldAlert, ShieldCheck } from "lucide-react";
import { bandTone } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export function StatusBadge({ band, unsafe }: { band: string; unsafe?: boolean }) {
  const Icon = unsafe ? ShieldAlert : ShieldCheck;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold", bandTone(band))}>
      <Icon className="h-3.5 w-3.5" />
      {unsafe ? "Unsafe" : band}
    </span>
  );
}

export function SafeBadge({ unsafe, complete }: { unsafe: boolean; complete: boolean }) {
  const safe = complete && !unsafe;
  const Icon = safe ? ShieldCheck : ShieldAlert;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold", safe ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-red-400/30 bg-red-400/10 text-red-200")}>
      <Icon className="h-3.5 w-3.5" />
      {safe ? "SAFE" : "UNSAFE"}
    </span>
  );
}
