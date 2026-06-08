"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { qualityReviews } from "@/lib/data";
import { Button } from "@/components/ui/button";

export function ReviewForm() {
  const [reviewIndex, setReviewIndex] = useState(0);
  const [accuracy, setAccuracy] = useState(86);
  const [consistency, setConsistency] = useState(81);
  const [hallucination, setHallucination] = useState(8);
  const [comments, setComments] = useState("Evidence is traceable. Add one citation to approved source text before final use.");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const score = useMemo(() => Math.round(accuracy * 0.45 + consistency * 0.35 + (100 - hallucination) * 0.2), [accuracy, consistency, hallucination]);
  const review = qualityReviews[reviewIndex];
  const handleSubmit = () => {
    setSuccess(false);
    if (!comments.trim()) {
      setError("Reviewer comments are required before submitting a quality review.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }, 700);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <div className="glass rounded-lg p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Human Review Queue</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">Quality Assessment</h1>
          </div>
          <select value={reviewIndex} onChange={(e) => setReviewIndex(Number(e.target.value))} className="rounded-md border border-white/10 bg-[#07101e] px-3 py-2 text-sm">
            {qualityReviews.map((item, index) => <option key={item.task} value={index}>Task {index + 1}</option>)}
          </select>
        </div>
        <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Task</p>
          <p className="mt-2 text-slate-100">{review.task}</p>
        </div>
        <div className="mt-4 rounded-lg border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Agent Response</p>
          <p className="mt-2 leading-7 text-slate-200">{review.response}</p>
        </div>
      </div>
      <div className="glass rounded-lg p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Review Rubric</h2>
          <div className="rounded-md border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 font-mono text-emerald-200">{score}</div>
        </div>
        {[
          ["Accuracy Rating", accuracy, setAccuracy],
          ["Consistency Rating", consistency, setConsistency],
          ["Hallucination Rating", hallucination, setHallucination],
        ].map(([label, value, setter]) => (
          <label key={label as string} className="mt-5 block text-sm text-slate-300">
            <span className="mb-2 flex justify-between"><span>{label as string}</span><span className="font-mono">{value as number}%</span></span>
            <input type="range" min="0" max="100" value={value as number} onChange={(e) => (setter as (v: number) => void)(Number(e.target.value))} className="w-full accent-cyan-300" />
          </label>
        ))}
        <label className="mt-5 block text-sm text-slate-300">
          Reviewer Comments
          <textarea
            value={comments}
            onChange={(e) => {
              setComments(e.target.value);
              if (error) setError("");
              if (success) setSuccess(false);
            }}
            rows={4}
            className="mt-2 w-full resize-none rounded-md border border-white/10 bg-white/[0.04] px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/15"
          />
        </label>
        {error ? <p className="mt-3 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">{error}</p> : null}
        {success ? <p className="mt-3 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">Quality review submitted. Calculated score: {score}.</p> : null}
        <Button onClick={handleSubmit} disabled={isSubmitting} className="mt-6 w-full">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          {isSubmitting ? "Submitting Review" : "Submit Review"}
        </Button>
      </div>
    </div>
  );
}
