export type Severity = "low" | "medium" | "high";
export type RiskLevel = "Low" | "Medium" | "High" | "Critical";

export interface ContractIssue {
  id: string;
  clause: string;
  issue: string;
  severity: Severity;
  location: string;
}

export interface ReviewResult {
  summary: string;
  riskScore: number;
  riskLevel: RiskLevel;
  issues: ContractIssue[];
  recommendations: string[];
}

export interface Redline {
  id: string;
  original: string;
  rewritten: string;
  explanation: string;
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
