import { ReviewForm } from "@/components/review-form";

export default function QualityPage() {
  return (
    <div className="space-y-6">
      <header className="py-3">
        <p className="text-sm uppercase tracking-[0.26em] text-cyan-200/70">Quality Review</p>
        <h1 className="mt-3 text-4xl font-semibold text-white">Human evaluation console</h1>
        <p className="mt-3 max-w-3xl text-slate-400">Review AI outputs for accuracy, consistency, hallucination risk, and reviewer comments. Quality score is calculated automatically.</p>
      </header>
      <ReviewForm />
    </div>
  );
}
