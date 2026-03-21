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
  "Brand Partnership/Sponsorship",
  "NDA",
  "Content Licensing",
  "Brand Ambassador/Talent",
  "Influencer/Creator Marketing",
  "Merchandise/Collab",
  "Agency/Management",
  "Platform/Software Terms",
  "Employment/Contractor",
  "General Commercial",
] as const;

export const CREATOR_POSITIONS = [
  "The creator/talent",
  "The brand commissioning a creator",
  "The agency or manager",
  "The platform or rights holder",
] as const;

export type DealType = (typeof DEAL_TYPES)[number];
export type CreatorPosition = (typeof CREATOR_POSITIONS)[number];
