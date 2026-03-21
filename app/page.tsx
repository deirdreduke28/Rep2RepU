"use client";

import { useState, useRef, useCallback } from "react";
import type {
  ReviewResult,
  RedlineResult,
  ReviewIssue,
  AcceptableItem,
  Redline,
  DealType,
  CreatorPosition,
} from "@/lib/types";
import { DEAL_TYPES, CREATOR_POSITIONS } from "@/lib/types";

// ─── Shared primitives ────────────────────────────────────────────

function Spinner({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function SectionLabel({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: "red" | "orange" | "green";
}) {
  const dot: Record<string, string> = {
    red: "bg-primary",
    orange: "bg-orange-500",
    green: "bg-green-600",
  };
  const badge: Record<string, string> = {
    red: "bg-red-100 text-red-700",
    orange: "bg-orange-100 text-orange-700",
    green: "bg-green-100 text-green-700",
  };
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot[color]}`} />
      <span className="text-xs font-bold uppercase tracking-widest text-dark">{label}</span>
      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge[color]}`}>
        {count}
      </span>
    </div>
  );
}

function IssueCard({ issue, accent }: { issue: ReviewIssue; accent: string }) {
  return (
    <div className={`bg-white rounded-xl border border-accent border-l-4 ${accent} p-5 space-y-3`}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold text-dark text-sm leading-snug">{issue.title}</h4>
        {issue.clause_ref && (
          <span className="flex-shrink-0 text-[11px] font-medium text-dark-muted bg-accent/60 px-2 py-0.5 rounded">
            {issue.clause_ref}
          </span>
        )}
      </div>
      <div className="space-y-0.5">
        <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest">
          What it says
        </p>
        <p className="text-sm text-dark leading-relaxed">{issue.what_it_says}</p>
      </div>
      <div className="space-y-0.5">
        <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest">
          Why it matters
        </p>
        <p className="text-sm text-dark leading-relaxed">{issue.why_it_matters}</p>
      </div>
      <div className="bg-green-50 border border-green-200 rounded-lg p-3 space-y-0.5">
        <p className="text-[10px] font-bold text-green-700 uppercase tracking-widest">
          Suggested fix
        </p>
        <p className="text-sm text-green-900 leading-relaxed">{issue.suggested_fix}</p>
      </div>
    </div>
  );
}

function AcceptableCard({ item }: { item: AcceptableItem }) {
  return (
    <div className="bg-white rounded-xl border border-accent border-l-4 border-l-green-500 px-5 py-4 flex items-start gap-3">
      <svg className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      <div>
        <p className="text-sm font-semibold text-dark">{item.title}</p>
        {item.note && <p className="text-sm text-dark-muted mt-0.5">{item.note}</p>}
      </div>
    </div>
  );
}

function RedlineCard({ redline }: { redline: Redline }) {
  return (
    <div className="bg-white rounded-xl border border-accent overflow-hidden">
      <div className="px-5 py-3 bg-accent/30 border-b border-accent flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-dark">{redline.title}</span>
        {redline.clause_ref && (
          <span className="flex-shrink-0 text-[11px] font-medium text-dark-muted bg-white border border-accent px-2 py-0.5 rounded">
            {redline.clause_ref}
          </span>
        )}
      </div>
      <div className="divide-y divide-accent">
        <div className="px-5 py-4 bg-red-50/60 space-y-1">
          <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Original</p>
          <p className="text-sm text-red-800 line-through decoration-red-400 leading-relaxed">
            {redline.original}
          </p>
        </div>
        <div className="px-5 py-4 bg-green-50/60 space-y-1">
          <p className="text-[10px] font-bold text-green-700 uppercase tracking-widest">Rewritten</p>
          <p className="text-sm text-green-900 leading-relaxed">{redline.rewritten}</p>
        </div>
        {redline.note && (
          <div className="px-5 py-3">
            <p className="text-xs text-dark-muted italic">{redline.note}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────

export default function Home() {
  // Form state
  const [contractText, setContractText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [dealType, setDealType] = useState<DealType>("Brand Partnership/Sponsorship");
  const [creatorPosition, setCreatorPosition] = useState<CreatorPosition>("The creator/talent");
  const [extraContext, setExtraContext] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // Result state
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
  const [redlineResult, setRedlineResult] = useState<RedlineResult | null>(null);

  // Loading / error state
  const [isReviewing, setIsReviewing] = useState(false);
  const [isRedlining, setIsRedlining] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [redlineError, setRedlineError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File handling ──────────────────────────────────────────────

  const processFile = useCallback(async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "txt" && ext !== "docx") {
      setReviewError("Only .docx and .txt files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setReviewError("File must be under 10 MB.");
      return;
    }
    setReviewError(null);
    setReviewResult(null);
    setRedlineResult(null);

    try {
      let text = "";
      if (ext === "txt") {
        text = await file.text();
      } else {
        // .docx — use mammoth browser build client-side
        const arrayBuffer = await file.arrayBuffer();
        const mammoth = await import("mammoth");
        // mammoth exports vary; handle both ESM default and CJS shapes
        const extractor =
          typeof mammoth.extractRawText === "function"
            ? mammoth.extractRawText
            : (mammoth as unknown as { default: typeof mammoth }).default
                .extractRawText;
        const result = await extractor({ arrayBuffer });
        text = result.value;
      }
      setContractText(text);
      setFileName(file.name);
    } catch {
      setReviewError("Could not read the file. Please try another file or paste the text directly.");
    }
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const clearFile = () => {
    setFileName(null);
    setContractText("");
    setReviewResult(null);
    setRedlineResult(null);
    setReviewError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Run review ─────────────────────────────────────────────────

  async function runReview() {
    if (!contractText.trim() || isReviewing) return;
    setReviewError(null);
    setReviewResult(null);
    setRedlineResult(null);
    setIsReviewing(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractText,
          contractType: dealType,
          creatorPosition,
          extraContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Review failed.");
      setReviewResult(data as ReviewResult);
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : "Review failed. Please try again.");
    }
    setIsReviewing(false);
  }

  // ── Generate redlines ──────────────────────────────────────────

  async function runRedlines() {
    if (!reviewResult || !contractText || isRedlining) return;
    setRedlineError(null);
    setIsRedlining(true);
    try {
      const issues = [...reviewResult.must_fix, ...reviewResult.should_fix];
      const res = await fetch("/api/redline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText, issues }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Redline generation failed.");
      setRedlineResult(data as RedlineResult);
    } catch (err: unknown) {
      setRedlineError(err instanceof Error ? err.message : "Redline generation failed.");
    }
    setIsRedlining(false);
  }

  // ── Copy redlines ──────────────────────────────────────────────

  function copyRedlines() {
    if (!redlineResult) return;
    const text = redlineResult.redlines
      .map(
        (r) =>
          `${r.title}${r.clause_ref ? ` (${r.clause_ref})` : ""}\n\nORIGINAL:\n${r.original}\n\nREWRITTEN:\n${r.rewritten}${r.note ? `\n\nNOTE: ${r.note}` : ""}`,
      )
      .join("\n\n" + "─".repeat(60) + "\n\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const charCount = contractText.length;
  const canReview = charCount > 0 && !isReviewing;

  // ── Render ─────────────────────────────────────────────────────

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* ════════════════ LEFT PANEL ════════════════ */}
      <aside className="w-[390px] flex-shrink-0 bg-white border-r border-accent flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 px-6 pt-6 pb-5 border-b border-accent">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="9" y1="13" x2="15" y2="13" />
                <line x1="9" y1="17" x2="15" y2="17" />
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-dark text-lg tracking-tight">creator commerce</span>
              <span className="text-[11px] font-semibold text-primary bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                Contract Review
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* File upload zone */}
          <div>
            <label className="block text-xs font-bold text-dark-muted uppercase tracking-widest mb-2">
              Upload contract
            </label>
            {fileName ? (
              <div className="flex items-center gap-3 bg-accent/30 border border-accent rounded-xl px-4 py-3">
                <svg className="w-4 h-4 text-primary flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <span className="text-sm text-dark font-medium truncate flex-1">{fileName}</span>
                <button
                  onClick={clearFile}
                  className="text-dark-muted hover:text-primary transition-colors flex-shrink-0"
                  aria-label="Remove file"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ) : (
              <div
                className={`border-2 border-dashed rounded-xl px-4 py-6 text-center cursor-pointer transition-all duration-150 ${
                  dragActive
                    ? "border-primary bg-red-50"
                    : "border-accent-dark/50 bg-accent/10 hover:border-primary/50 hover:bg-accent/20"
                }`}
                onDrop={onDrop}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".docx,.txt"
                  className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }}
                />
                <svg className="w-6 h-6 text-dark-muted mx-auto mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 16 12 12 8 16" />
                  <line x1="12" y1="12" x2="12" y2="21" />
                  <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                </svg>
                <p className="text-sm text-dark-muted">
                  Drop file or{" "}
                  <span className="text-primary font-medium underline underline-offset-2">browse</span>
                </p>
                <p className="text-xs text-dark-muted/70 mt-0.5">.docx or .txt · max 10 MB</p>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-accent" />
            <span className="text-[11px] text-dark-muted font-medium">or paste below</span>
            <div className="flex-1 h-px bg-accent" />
          </div>

          {/* Text paste area */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-dark-muted uppercase tracking-widest">
                Contract text
              </label>
              <span className={`text-[11px] font-medium tabular-nums ${charCount > 0 ? "text-primary" : "text-dark-muted/60"}`}>
                {charCount > 0 ? `${charCount.toLocaleString()} chars` : "0 chars"}
              </span>
            </div>
            <textarea
              value={contractText}
              onChange={(e) => {
                setContractText(e.target.value);
                if (fileName && e.target.value !== contractText) setFileName(null);
              }}
              placeholder="Paste contract text here…"
              rows={8}
              className="w-full border border-accent rounded-xl px-3 py-2.5 text-sm text-dark bg-accent/10 placeholder:text-dark-muted/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none leading-relaxed font-mono"
            />
          </div>

          {/* Deal type */}
          <div>
            <label className="block text-xs font-bold text-dark-muted uppercase tracking-widest mb-2">
              Deal type
            </label>
            <select
              value={dealType}
              onChange={(e) => setDealType(e.target.value as DealType)}
              className="w-full border border-accent rounded-xl px-3 py-2.5 text-sm text-dark bg-accent/10 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            >
              {DEAL_TYPES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* You are */}
          <div>
            <label className="block text-xs font-bold text-dark-muted uppercase tracking-widest mb-2">
              You are
            </label>
            <select
              value={creatorPosition}
              onChange={(e) => setCreatorPosition(e.target.value as CreatorPosition)}
              className="w-full border border-accent rounded-xl px-3 py-2.5 text-sm text-dark bg-accent/10 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            >
              {CREATOR_POSITIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Extra context */}
          <div>
            <label className="block text-xs font-bold text-dark-muted uppercase tracking-widest mb-2">
              Extra context{" "}
              <span className="normal-case font-normal text-dark-muted/60">(optional)</span>
            </label>
            <textarea
              value={extraContext}
              onChange={(e) => setExtraContext(e.target.value)}
              placeholder="e.g. I have 500k followers, this is a 3-month exclusive, fee is £8,000…"
              rows={3}
              className="w-full border border-accent rounded-xl px-3 py-2.5 text-sm text-dark bg-accent/10 placeholder:text-dark-muted/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* Sticky footer: run button + error */}
        <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-accent space-y-3">
          {reviewError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-xs text-red-800">
              <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {reviewError}
            </div>
          )}
          <button
            onClick={runReview}
            disabled={!canReview}
            className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark disabled:bg-accent disabled:cursor-not-allowed disabled:text-dark-muted/50 text-white font-semibold py-3 rounded-xl text-sm transition-colors duration-150 shadow-sm"
          >
            {isReviewing ? (
              <>
                <Spinner size={15} />
                Reading your contract…
              </>
            ) : (
              <>
                run review
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ════════════════ RIGHT PANEL ════════════════ */}
      <main className="flex-1 h-full overflow-y-auto">
        {/* ── Empty state ── */}
        {!isReviewing && !reviewResult && (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center">
              <span className="text-3xl font-bold text-dark-muted/40">?</span>
            </div>
            <div>
              <p className="font-semibold text-dark-muted">No contract loaded yet</p>
              <p className="text-sm text-dark-muted/60 mt-1">
                Upload a file or paste contract text, then hit run review.
              </p>
            </div>
          </div>
        )}

        {/* ── Loading state ── */}
        {isReviewing && (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <Spinner size={32} className="text-primary" />
            <p className="text-sm font-medium text-dark-muted">Reading your contract…</p>
          </div>
        )}

        {/* ── Results ── */}
        {!isReviewing && reviewResult && (
          <div className="max-w-3xl mx-auto py-8 px-6 space-y-6">

            {/* Summary bar */}
            <div className="bg-primary rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-bold text-white text-base leading-snug">
                {reviewResult.contract_name}
              </h2>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
                  <span className="w-2 h-2 rounded-full bg-red-300 inline-block" />
                  {reviewResult.must_fix.length} must fix
                </span>
                <span className="text-white/30">·</span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
                  <span className="w-2 h-2 rounded-full bg-orange-300 inline-block" />
                  {reviewResult.should_fix.length} should fix
                </span>
                <span className="text-white/30">·</span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
                  <span className="w-2 h-2 rounded-full bg-green-300 inline-block" />
                  {reviewResult.acceptable.length} acceptable
                </span>
              </div>
            </div>

            {/* Overall assessment */}
            <div className="bg-white rounded-xl border border-accent border-l-4 border-l-primary p-5">
              <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-2">
                Overall assessment
              </p>
              <p className="text-sm text-dark leading-relaxed">{reviewResult.overall_verdict}</p>
            </div>

            {/* Must fix */}
            {reviewResult.must_fix.length > 0 && (
              <div>
                <SectionLabel label="Must fix" count={reviewResult.must_fix.length} color="red" />
                <div className="space-y-3">
                  {reviewResult.must_fix.map((issue, i) => (
                    <IssueCard key={i} issue={issue} accent="border-l-primary" />
                  ))}
                </div>
              </div>
            )}

            {/* Should fix */}
            {reviewResult.should_fix.length > 0 && (
              <div>
                <SectionLabel label="Should fix" count={reviewResult.should_fix.length} color="orange" />
                <div className="space-y-3">
                  {reviewResult.should_fix.map((issue, i) => (
                    <IssueCard key={i} issue={issue} accent="border-l-orange-400" />
                  ))}
                </div>
              </div>
            )}

            {/* Acceptable */}
            {reviewResult.acceptable.length > 0 && (
              <div>
                <SectionLabel label="Acceptable" count={reviewResult.acceptable.length} color="green" />
                <div className="space-y-2">
                  {reviewResult.acceptable.map((item, i) => (
                    <AcceptableCard key={i} item={item} />
                  ))}
                </div>
              </div>
            )}

            {/* Generate redlines button */}
            {(reviewResult.must_fix.length + reviewResult.should_fix.length) > 0 && (
              <div className="pt-2">
                {redlineError && (
                  <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-800 mb-3">
                    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {redlineError}
                  </div>
                )}
                <button
                  onClick={runRedlines}
                  disabled={isRedlining}
                  className="flex items-center gap-2 bg-primary hover:bg-primary-dark disabled:bg-accent disabled:cursor-not-allowed disabled:text-dark-muted/50 text-white font-semibold px-5 py-3 rounded-xl text-sm transition-colors duration-150 shadow-sm"
                >
                  {isRedlining ? (
                    <>
                      <Spinner size={14} />
                      Generating redlines…
                    </>
                  ) : (
                    <>
                      Generate Redlined Contract
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Redline results */}
            {redlineResult && redlineResult.redlines.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-dark">Redlined Clauses</h3>
                    <p className="text-xs text-dark-muted mt-0.5">
                      {redlineResult.redlines.length} clause{redlineResult.redlines.length !== 1 ? "s" : ""} rewritten
                    </p>
                  </div>
                  <button
                    onClick={copyRedlines}
                    className="flex items-center gap-2 text-sm font-medium border border-accent hover:border-primary hover:text-primary text-dark-muted px-4 py-2 rounded-xl transition-colors duration-150"
                  >
                    {copied ? (
                      <>
                        <svg className="w-3.5 h-3.5 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        Copy all redlines
                      </>
                    )}
                  </button>
                </div>
                <div className="space-y-3">
                  {redlineResult.redlines.map((r, i) => (
                    <RedlineCard key={i} redline={r} />
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}
