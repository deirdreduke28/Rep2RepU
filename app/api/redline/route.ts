import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { ReviewIssue } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert entertainment and creator economy attorney. Your task is to rewrite problematic contract clauses in creator-friendly language that:

1. Protects the creator's interests and IP rights
2. Is clear, plain-English, and fair to both parties
3. Addresses the specific concern raised in each flagged issue
4. Maintains legal enforceability while removing one-sided terms
5. Preserves the original commercial intent while making it more equitable

You always return valid JSON with no markdown formatting, no code blocks, and no extra text outside the JSON.`;

function buildRedlinePrompt(contractText: string, issues: ReviewIssue[]): string {
  const issuesList = issues
    .map(
      (issue, idx) =>
        `Issue ${idx + 1}: ${issue.title}
Clause reference: ${issue.clause_ref || "unspecified"}
What it says: "${issue.what_it_says}"
Why it matters: ${issue.why_it_matters}
Suggested direction: ${issue.suggested_fix}`,
    )
    .join("\n\n---\n\n");

  return `Here is the original contract for context:
---
${contractText.slice(0, 30_000)}
---

The following clauses have been flagged as problematic:

${issuesList}

For each issue, rewrite the clause in creator-friendly language. Return a JSON response with EXACTLY this structure:
{
  "redlines": [
    {
      "id": "<matching issue id>",
      "original": "<the exact original clause text>",
      "rewritten": "<your improved, creator-friendly rewrite>",
      "explanation": "<1-2 sentence plain-English explanation of what changed and why it protects the creator>"
    }
  ]
}

Rules:
- Match each redline to its issue using the id field
- Keep rewrites concise — aim for roughly the same length as the original
- Use plain English, avoid legalese where possible
- The rewrite must still be commercially workable for both parties
- Do not add new obligations that weren't in the original
- Each explanation must directly state the benefit to the creator`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contractText, issues } = body as {
      contractText?: string;
      issues?: ReviewIssue[];
    };

    if (!contractText || typeof contractText !== "string" || !contractText.trim()) {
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
      model: "claude-opus-4-6",
      max_tokens: 4096,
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
        { error: "Invalid API key. Check your ANTHROPIC_API_KEY configuration." },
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
