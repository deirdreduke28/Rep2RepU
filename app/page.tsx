"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { ReviewResult, RedlineResult, DealType, Role } from "@/lib/types";
import { DEAL_TYPES, ROLES } from "@/lib/types";

// ─── Sub-components ───────────────────────────────────────────────

function RiskBadge({ level, score }: { level: string; score: number }) {
  const colorMap: Record<string, string> = {
    Low: "bg-green-100 text-green-800 border-green-300",
    Medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
    High: "bg-orange-100 text-orange-800 border-orange-300",
    Critical: "bg-red-100 text-red-900 border-red-400",
  };
  const ringColorMap: Record<string, string> = {
    Low: "#16a34a",
    Medium: "#d97706",
    High: "#ea580c",
    Critical: "#C8102E",
  };
  const color = ringColorMap[level] ?? "#C8102E";
  const circumference = 2 * Math.PI * 45;
  const dashOffset = circumference - (score / 10) * circumference;

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-24 h-24 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#E8D5B7"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 1s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold" style={{ color }}>
            {score}
          </span>
          <span className="text-[9px] text-dark-muted font-medium uppercase tracking-wider">
            /10
          </span>
        </div>
      </div>
      <div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${colorMap[level] ?? colorMap.High}`}
        >
          {level} Risk
        </span>
        <p className="text-sm text-dark-muted mt-1">
          {score <= 3
            ? "This contract looks relatively creator-friendly."
            : score <= 6
              ? "Some clauses warrant attention before signing."
              : score <= 8
                ? "Several concerning terms — negotiate before signing."
                : "High risk — seek legal counsel before proceeding."}
        </p>
      </div>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const classes: Record<string, string> = {
    high: "severity-high border px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide",
    medium:
      "severity-medium border px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide",
    low: "severity-low border px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide",
  };
  return (
    <span className={classes[severity] ?? classes.medium}>{severity}</span>
  );
}

function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      className="animate-spin"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────

export default function Home() {
  // Form state
  const [file, setFile] = useState<File | null>(null);
  const [dealType, setDealType] = useState<DealType>("Brand Partnership");
  const [role, setRole] = useState<Role>("Creator / Influencer");
  const [dragActive, setDragActive] = useState(false);

  // Results state
  const [contractText, setContractText] = useState<string>("");
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
  const [redlineResult, setRedlineResult] = useState<RedlineResult | null>(null);

  // Loading / error state
  const [parsing, setParsing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [redlining, setRedlining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redlineError, setRedlineError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Scroll to results when they arrive
  useEffect(() => {
    if (reviewResult && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [reviewResult]);

  // ── File handling ──────────────────────────────────────────────

  const handleFile = useCallback((f: File) => {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (ext !== "txt" && ext !== "docx") {
      setError("Please upload a .txt or .docx file.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("File size must be under 10 MB.");
      return;
    }
    setError(null);
    setFile(f);
    setReviewResult(null);
    setRedlineResult(null);
    setContractText("");
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile],
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };
  const onDragLeave = () => setDragActive(false);

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  // ── Run Review ─────────────────────────────────────────────────

  async function runReview() {
    if (!file) return;
    setError(null);
    setReviewResult(null);
    setRedlineResult(null);

    // Step 1: parse file
    setParsing(true);
    let text = "";
    try {
      const formData = new FormData();
      formData.append("file", file);
      const parseRes = await fetch("/api/parse", {
        method: "POST",
        body: formData,
      });
      if (!parseRes.ok) {
        const data = await parseRes.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to parse file.");
      }
      const parseData = await parseRes.json();
      text = parseData.text;
      setContractText(text);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to read file.");
      setParsing(false);
      return;
    }
    setParsing(false);

    // Step 2: review
    setReviewing(true);
    try {
      const reviewRes = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText: text, dealType, role }),
      });
      if (!reviewRes.ok) {
        const data = await reviewRes.json().catch(() => ({}));
        throw new Error(data.error ?? "Review failed. Please try again.");
      }
      const reviewData: ReviewResult = await reviewRes.json();
      setReviewResult(reviewData);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Review failed. Please try again.",
      );
    }
    setReviewing(false);
  }

  // ── Run Redlines ───────────────────────────────────────────────

  async function runRedlines() {
    if (!reviewResult || !contractText) return;
    setRedlineError(null);
    setRedlining(true);
    try {
      const res = await fetch("/api/redline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractText,
          issues: reviewResult.issues,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Redline generation failed.");
      }
      const data: RedlineResult = await res.json();
      setRedlineResult(data);
    } catch (err: unknown) {
      setRedlineError(
        err instanceof Error ? err.message : "Redline generation failed.",
      );
    }
    setRedlining(false);
  }

  const isLoading = parsing || reviewing;
  const canReview = file !== null && !isLoading;

  // ── Render ─────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ── */}
      <header className="border-b border-accent bg-background/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-dark tracking-tight leading-none">
                Creator Commerce
              </h1>
              <p className="text-[11px] text-dark-muted font-medium">
                Contract Review Tool
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-dark-muted">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse-slow inline-block" />
            AI-Powered by Claude
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* ── Hero ── */}
        <section className="text-center space-y-3 pt-2">
          <h2 className="text-3xl sm:text-4xl font-bold text-dark tracking-tight">
            Know what you&apos;re signing.
            <br />
            <span className="text-primary">Before you sign it.</span>
          </h2>
          <p className="text-dark-muted max-w-xl mx-auto text-base">
            Upload your brand deal, sponsorship or management contract and get
            an instant AI review with plain-English rewrites of every risky
            clause.
          </p>
        </section>

        {/* ── Upload card ── */}
        <section className="bg-white border border-accent rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          {/* Drop zone */}
          <div>
            <label className="block text-sm font-semibold text-dark mb-2">
              Contract file{" "}
              <span className="font-normal text-dark-muted">
                (.docx or .txt)
              </span>
            </label>
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                dragActive
                  ? "border-primary bg-red-50"
                  : file
                    ? "border-primary/40 bg-red-50/30"
                    : "border-accent-dark/50 bg-accent/20 hover:border-primary/40 hover:bg-accent/40"
              }`}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx,.txt"
                className="hidden"
                onChange={onFileInput}
              />
              {file ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#C8102E"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <p className="font-semibold text-dark text-sm">{file.name}</p>
                  <p className="text-xs text-dark-muted">
                    {(file.size / 1024).toFixed(1)} KB ·{" "}
                    <span
                      className="text-primary underline cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setReviewResult(null);
                        setRedlineResult(null);
                        setContractText("");
                        setError(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                    >
                      Remove
                    </span>
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center mx-auto">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#4a2a30"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="16 16 12 12 8 16" />
                      <line x1="12" y1="12" x2="12" y2="21" />
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                    </svg>
                  </div>
                  <p className="font-medium text-dark text-sm">
                    Drop your contract here, or{" "}
                    <span className="text-primary underline">browse</span>
                  </p>
                  <p className="text-xs text-dark-muted">
                    Supports .docx and .txt · Max 10 MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-dark mb-2">
                Deal type
              </label>
              <select
                value={dealType}
                onChange={(e) => setDealType(e.target.value as DealType)}
                className="w-full border border-accent-dark/50 rounded-lg px-3 py-2.5 text-sm bg-accent/20 text-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
              >
                {DEAL_TYPES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark mb-2">
                Reviewing as
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full border border-accent-dark/50 rounded-lg px-3 py-2.5 text-sm bg-accent/20 text-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-800">
              <svg
                className="w-4 h-4 mt-0.5 flex-shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={runReview}
            disabled={!canReview}
            className="w-full bg-primary hover:bg-primary-dark disabled:bg-accent-dark/40 disabled:cursor-not-allowed text-white disabled:text-dark-muted/60 font-semibold py-3 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
          >
            {parsing ? (
              <>
                <Spinner size={16} />
                Parsing contract…
              </>
            ) : reviewing ? (
              <>
                <Spinner size={16} />
                Analysing with AI…
              </>
            ) : (
              <>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Run Review
              </>
            )}
          </button>
        </section>

        {/* ── Results ── */}
        {reviewResult && (
          <section ref={resultsRef} className="space-y-6 animate-slide-up">
            {/* Risk summary */}
            <div className="bg-white border border-accent rounded-2xl shadow-sm p-6 sm:p-8">
              <h3 className="text-xs font-semibold text-dark-muted uppercase tracking-widest mb-5">
                Risk Assessment
              </h3>
              <RiskBadge
                level={reviewResult.riskLevel}
                score={reviewResult.riskScore}
              />
              <div className="mt-5 pt-5 border-t border-accent">
                <h4 className="text-xs font-semibold text-dark-muted uppercase tracking-widest mb-2">
                  Summary
                </h4>
                <p className="text-sm text-dark leading-relaxed">
                  {reviewResult.summary}
                </p>
              </div>
              {reviewResult.recommendations.length > 0 && (
                <div className="mt-4 pt-4 border-t border-accent">
                  <h4 className="text-xs font-semibold text-dark-muted uppercase tracking-widest mb-2">
                    Recommendations
                  </h4>
                  <ul className="space-y-1.5">
                    {reviewResult.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-dark">
                        <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Issues */}
            {reviewResult.issues.length > 0 && (
              <div className="bg-white border border-accent rounded-2xl shadow-sm p-6 sm:p-8">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-xs font-semibold text-dark-muted uppercase tracking-widest">
                    Flagged Clauses
                  </h3>
                  <span className="text-xs bg-accent px-2.5 py-1 rounded-full font-medium text-dark-muted">
                    {reviewResult.issues.length} issue
                    {reviewResult.issues.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="space-y-4">
                  {reviewResult.issues.map((issue, idx) => (
                    <div
                      key={issue.id}
                      className="border border-accent rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-dark-muted w-5">
                            {idx + 1}
                          </span>
                          <SeverityBadge severity={issue.severity} />
                        </div>
                        {issue.location && (
                          <span className="text-xs text-dark-muted bg-accent/50 px-2 py-0.5 rounded">
                            {issue.location}
                          </span>
                        )}
                      </div>
                      <blockquote className="contract-text bg-accent/30 rounded-lg p-3 text-dark border-l-2 border-primary/30">
                        {issue.clause}
                      </blockquote>
                      <p className="text-sm text-dark leading-relaxed">
                        {issue.issue}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Redline trigger */}
            {reviewResult.issues.length > 0 && (
              <div className="bg-white border border-accent rounded-2xl shadow-sm p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-dark">
                      Generate Creator-Friendly Rewrites
                    </h3>
                    <p className="text-sm text-dark-muted mt-1">
                      Get plain-English alternatives for every flagged clause
                      that protect your interests.
                    </p>
                  </div>
                  <button
                    onClick={runRedlines}
                    disabled={redlining}
                    className="flex-shrink-0 bg-primary hover:bg-primary-dark disabled:bg-accent-dark/40 disabled:cursor-not-allowed text-white disabled:text-dark-muted/60 font-semibold px-5 py-2.5 rounded-xl text-sm transition-all duration-200 flex items-center gap-2 shadow-sm"
                  >
                    {redlining ? (
                      <>
                        <Spinner size={14} />
                        Rewriting…
                      </>
                    ) : (
                      <>
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Redline Clauses
                      </>
                    )}
                  </button>
                </div>

                {redlineError && (
                  <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-800">
                    <svg
                      className="w-4 h-4 mt-0.5 flex-shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {redlineError}
                  </div>
                )}
              </div>
            )}

            {/* Redline results */}
            {redlineResult && redlineResult.redlines.length > 0 && (
              <div className="bg-white border border-accent rounded-2xl shadow-sm p-6 sm:p-8 animate-slide-up">
                <h3 className="text-xs font-semibold text-dark-muted uppercase tracking-widest mb-5">
                  Redlined Clauses
                </h3>
                <div className="space-y-6">
                  {redlineResult.redlines.map((r, idx) => {
                    const issue = reviewResult.issues.find(
                      (i) => i.id === r.id,
                    );
                    return (
                      <div
                        key={r.id}
                        className="border border-accent rounded-xl overflow-hidden"
                      >
                        <div className="bg-accent/30 px-4 py-2.5 flex items-center justify-between border-b border-accent">
                          <span className="text-xs font-semibold text-dark-muted uppercase tracking-wide">
                            Issue {idx + 1}
                          </span>
                          {issue && <SeverityBadge severity={issue.severity} />}
                        </div>
                        <div className="divide-y divide-accent">
                          <div className="p-4 space-y-1.5">
                            <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                              Original
                            </p>
                            <p className="contract-text text-dark/70 bg-red-50/50 rounded p-2.5 line-through decoration-red-400/50">
                              {r.original}
                            </p>
                          </div>
                          <div className="p-4 space-y-1.5">
                            <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                              Suggested Rewrite
                            </p>
                            <p className="contract-text text-dark bg-green-50/50 rounded p-2.5 border border-green-200">
                              {r.rewritten}
                            </p>
                          </div>
                          <div className="p-4 bg-accent/10">
                            <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-1">
                              Why this helps you
                            </p>
                            <p className="text-sm text-dark leading-relaxed">
                              {r.explanation}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── Footer ── */}
        <footer className="text-center py-6 border-t border-accent text-xs text-dark-muted space-y-1">
          <p>
            Creator Commerce is an AI-powered tool and does not constitute
            legal advice.
          </p>
          <p>Always consult a qualified attorney before signing any contract.</p>
        </footer>
      </main>
    </div>
  );
}
