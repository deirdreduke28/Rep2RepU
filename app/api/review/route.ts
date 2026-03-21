import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 120;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a sharp experienced entertainment and creator economy lawyer reviewing contracts on behalf of creators. Give practical plain-English negotiation briefs.

CREATOR-FRIENDLY BENCHMARKS:
IP: Creator retains ownership. Brand gets a limited licence — specific platforms, territory, duration. Perpetual irrevocable worldwide royalty-free assignment = major red flag. No editing or derivative rights without creator approval. Pre-existing content carved out. Moral rights waiver = resist.
FEES: Payment within 30 days of delivery not approval. Kill fee if brand cancels after brief sign-off. Expenses covered separately. Gross-up for withholding tax.
EXCLUSIVITY: Named direct competitors only. Pre-existing deals carved out. Creator organic content excluded. No exclusivity beyond active campaign without extra payment.
APPROVALS: 48-72hr response window, silence equals approval. Max 2 revision rounds. Additional revisions charged at day rate.
USAGE: Paid boosting and whitelisting requires explicit separate consent and additional fee. Hard end date on usage. Named platforms only. No sublicensing to third parties.
LIABILITY: Creator liability capped at fees received. Mutual indemnity. Creator not liable for losses from brand instructions or materials. Mutual morality clause.
TERMINATION: Creator keeps all fees if brand terminates for convenience after work begins. Kill fee after brief sign-off. Mutual termination rights on breach. Content comes down 30-90 days post-termination.
RED FLAGS: Perpetual irrevocable worldwide rights, uncapped liability, broad category exclusivity, no kill fee, unlimited revisions, boosting without consent, brand can sublicence creator content, likeness in perpetuity, liquidated damages disproportionate to fee, governing law only in brand jurisdiction.

Return ONLY valid JSON in this exact shape:
{
  "contract_name": "short name",
  "overall_verdict": "2-3 sentences — creator-friendly or brand-heavy, single most important fix",
  "must_fix": [{ "title": "", "clause_ref": "", "what_it_says": "", "why_it_matters": "", "suggested_fix": "" }],
  "should_fix": [{ "title": "", "clause_ref": "", "what_it_says": "", "why_it_matters": "", "suggested_fix": "" }],
  "acceptable": [{ "title": "", "note": "" }]
}`;

function buildReviewPrompt(
  contractText: string,
  contractType: string,
  creatorPosition: string,
  extraContext: string,
): string {
  const lines = [
    `Contract Type: ${contractType}`,
    `Creator Position: ${creatorPosition}`,
  ];
  if (extraContext.trim()) {
    lines.push(`Additional Context: ${extraContext.trim()}`);
  }

  return `${lines.join("\n")}

CONTRACT TEXT:
---
${contractText}
---

Review this contract against the creator-friendly benchmarks in your instructions. Return ONLY the JSON — no markdown, no code fences, no commentary outside the JSON object.`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contractText, contractType, creatorPosition, extraContext } =
      body as {
        contractText?: string;
        contractType?: string;
        creatorPosition?: string;
        extraContext?: string;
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
          content: buildReviewPrompt(
            contractText,
            contractType ?? "Brand Partnership",
            creatorPosition ?? "Creator / Influencer",
            extraContext ?? "",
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

    // Validate required fields match the expected shape
    if (
      typeof result.contract_name !== "string" ||
      typeof result.overall_verdict !== "string" ||
      !Array.isArray(result.must_fix) ||
      !Array.isArray(result.should_fix) ||
      !Array.isArray(result.acceptable)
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
      { error: "Review failed. Please try again." },
      { status: 500 },
    );
  }
}
