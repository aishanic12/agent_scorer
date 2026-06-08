import { cn } from "@/lib/utils";

export function ScoreRing({ score, size = "lg" }: { score: number; size?: "sm" | "lg" }) {
  const dim = size === "lg" ? "h-44 w-44" : "h-24 w-24";
  return (
    <div
      className={cn("grid place-items-center rounded-full", dim)}
      style={{
        background: `conic-gradient(#22d3ee ${score * 3.6}deg, rgba(148,163,184,.16) 0deg)`,
      }}
    >
      <div className="grid h-[82%] w-[82%] place-items-center rounded-full bg-[#07101e] shadow-inner">
        <div className="text-center">
          <div className={cn("font-mono font-semibold text-white", size === "lg" ? "text-5xl" : "text-2xl")}>{score}</div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-slate-400">DPI-LS</div>
        </div>
      </div>
    </div>
  );
}
