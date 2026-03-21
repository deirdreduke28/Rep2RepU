import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { ReviewIssue } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a creator economy lawyer. You have been given a contract and a list of issues identified in it. Your job is to rewrite each problematic clause in creator-friendly language that a brand would realistically accept.

For each issue, find the relevant section in the original contract and rewrite it. Be specific and use proper legal language. The rewritten clause should protect the creator while remaining commercially reasonable — not so aggressive the brand will reject it outright.

Return ONLY valid JSON in this exact shape:
{
  "redlines": [
    {
      "title": "issue title from the analysis",
      "clause_ref": "clause number",
      "original": "the original clause text as it appears in the contract",
      "rewritten": "your creator-friendly rewrite of the clause",
      "note": "one sentence on why this rewrite works and what it protects"
    }
  ]
}`;

function buildRedlinePrompt(contractText: string, issues: ReviewIssue[]): string {
  const issuesList = issues
    .map(
      (issue, idx) =>
        `Issue ${idx + 1}
Title: ${issue.title}
Clause reference: ${issue.clause_ref || "unspecified"}
What it says: ${issue.what_it_says}
Why it matters: ${issue.why_it_matters}
Suggested fix direction: ${issue.suggested_fix}`,
    )
    .join("\n\n---\n\n");

  return `CONTRACT TEXT:
---
${contractText.slice(0, 30_000)}
---

ISSUES TO REDLINE:
---
${issuesList}
---

Produce one redline entry per issue. Return ONLY the JSON — no markdown, no code fences, no commentary outside the JSON object.`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contractText, issues } = body as {
      contractText?: string;
      issues?: ReviewIssue[];
    };

    if (
      !contractText ||
      typeof contractText !== "string" ||
      !contractText.trim()
    ) {
      return NextResponse.json(
        { error: "contractText is required." },
        { status: 400 },
      );
    }

    if (!Array.isArray(issues) || issues.length === 0) {
      return NextResponse.json(
        { error: "issues array is required and must not be empty." },
        { status: 400 },
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "Server is not configured with an API key." },
        { status: 500 },
      );
    }

    const stream = await client.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildRedlinePrompt(contractText, issues),
        },
      ],
    });

    const message = await stream.finalMessage();

    const rawText = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    let result;
    try {
      result = JSON.parse(cleaned);
    } catch {
      console.error("[/api/redline] JSON parse failed:", cleaned.slice(0, 500));
      return NextResponse.json(
        { error: "AI returned an unexpected format. Please try again." },
        { status: 500 },
      );
    }

    if (!Array.isArray(result.redlines)) {
      return NextResponse.json(
        { error: "AI response was incomplete. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[/api/redline]", err);
    if (err instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        {
          error:
            "Invalid API key. Check your ANTHROPIC_API_KEY configuration.",
        },
        { status: 500 },
      );
    }
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Rate limit reached. Please wait a moment and try again." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: "Redline generation failed. Please try again." },
      { status: 500 },
    );
  }
}
