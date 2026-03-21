import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const fileName = file.name.toLowerCase();
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let text = "";

    if (fileName.endsWith(".txt")) {
      text = buffer.toString("utf-8");
    } else if (fileName.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload .docx or .txt." },
        { status: 400 },
      );
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "The file appears to be empty or could not be read." },
        { status: 400 },
      );
    }

    // Trim to 100k chars to stay well within context limits
    const MAX_CHARS = 100_000;
    if (text.length > MAX_CHARS) {
      text = text.slice(0, MAX_CHARS) + "\n\n[... document truncated at 100,000 characters ...]";
    }

    return NextResponse.json({ text });
  } catch (err: unknown) {
    console.error("[/api/parse]", err);
    return NextResponse.json(
      { error: "Failed to parse file. Please try again." },
      { status: 500 },
    );
  }
}
