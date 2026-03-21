// ── Review API response shape ────────────────────────────────────

export interface ReviewIssue {
  title: string;
  clause_ref: string;
  what_it_says: string;
  why_it_matters: string;
  suggested_fix: string;
}

export interface AcceptableItem {
  title: string;
  note: string;
}

export interface ReviewResult {
  contract_name: string;
  overall_verdict: string;
  must_fix: ReviewIssue[];
  should_fix: ReviewIssue[];
  acceptable: AcceptableItem[];
}

// ── Redline API response shape ───────────────────────────────────

export interface Redline {
  title: string;
  clause_ref: string;
  original: string;
  rewritten: string;
  note: string;
}

export interface RedlineResult {
  redlines: Redline[];
}

export const DEAL_TYPES = [
  "Brand Partnership",
  "Sponsorship / Paid Post",
  "Affiliate Agreement",
  "Licensing / IP",
  "Management Contract",
  "Talent Agency",
  "Merchandise Collab",
  "Event Appearance",
  "Other",
] as const;

export const ROLES = [
  "Creator / Influencer",
  "Brand / Advertiser",
  "Talent Manager",
  "Legal Review",
] as const;

export type DealType = (typeof DEAL_TYPES)[number];
export type Role = (typeof ROLES)[number];
