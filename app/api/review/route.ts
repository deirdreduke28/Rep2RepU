import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 120;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert entertainment and creator economy attorney with 15+ years of experience reviewing influencer contracts, brand partnerships, talent agreements, and creator commerce deals.

Your role is to protect creators and influencers by identifying unfair, one-sided, or risky clauses. You have deep expertise in:
- Exclusivity and non-compete provisions
- IP ownership and content licensing
- Payment terms, kill fees, and reversion rights
- Indemnification and liability clauses
- Moral rights and approval rights
- Social media and platform-specific terms
- Influencer FTC disclosure obligations

You always return valid JSON with no markdown formatting, no code blocks, and no extra text outside the JSON.`;

function buildReviewPrompt(contractText: string, dealType: string, role: string): string {
  return `Review the following contract from the perspective of a ${role}.

Deal Type: ${dealType}
Reviewing As: ${role}

CONTRACT TEXT:
---
${contractText}
---

Analyse this contract thoroughly and return a JSON response with EXACTLY this structure (no extra keys, no markdown):
{
  "summary": "A 2-3 sentence plain-English summary of what this contract is about and its overall fairness.",
  "riskScore": <integer 1-10 where 1=very creator-friendly, 10=extremely risky>,
  "riskLevel": "<Low|Medium|High|Critical>",
  "issues": [
    {
      "id": "<unique string like 'issue_1'>",
      "clause": "<exact verbatim excerpt from the contract that is problematic, max 300 chars>",
      "issue": "<clear explanation of why this clause is problematic for the ${role}, and what risk it creates>",
      "severity": "<low|medium|high>",
      "location": "<section or clause reference if identifiable, else empty string>"
    }
  ],
  "recommendations": [
    "<actionable recommendation 1>",
    "<actionable recommendation 2>"
  ]
}

Rules:
- riskScore: 1-3 = Low, 4-6 = Medium, 7-8 = High, 9-10 = Critical
- Include 3-10 issues maximum, focusing on the most impactful ones
- Each clause excerpt must be verbatim from the contract
- Recommendations should be specific and actionable
- If no issues are found, return an empty issues array and a low riskScore`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contractText, dealType, role } = body as {
      contractText?: string;
      dealType?: string;
      role?: string;
    };

    if (!contractText || typeof contractText !== "string" || !contractText.trim()) {
      return NextResponse.json(
        { error: "contractText is required." },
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
          content: buildReviewPrompt(
            contractText,
            dealType ?? "Brand Partnership",
            role ?? "Creator / Influencer",
          ),
        },
      ],
    });

    const message = await stream.finalMessage();

    const rawText = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    // Strip any accidental markdown code fences
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    let result;
    try {
      result = JSON.parse(cleaned);
    } catch {
      console.error("[/api/review] JSON parse failed:", cleaned.slice(0, 500));
      return NextResponse.json(
        { error: "AI returned an unexpected format. Please try again." },
        { status: 500 },
      );
    }

    // Validate required fields
    if (
      typeof result.summary !== "string" ||
      typeof result.riskScore !== "number" ||
      !Array.isArray(result.issues)
    ) {
      return NextResponse.json(
        { error: "AI response was incomplete. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[/api/review]", err);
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
      { error: "Review failed. Please try again." },
      { status: 500 },
    );
  }
}
