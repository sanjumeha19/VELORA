import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
  const groqKey = process.env.GROQ_API_KEY;
  const groqModel = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

  let geminiStatus = 'missing_key';
  let geminiDetail = '';

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Reply OK' }] }]
          })
        }
      );
      geminiStatus = String(res.status);
      const data = await res.json().catch(() => ({}));
      geminiDetail =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        data?.error?.message ||
        '';
    } catch (err) {
      geminiStatus = 'fetch_error';
      geminiDetail = err instanceof Error ? err.message : 'unknown';
    }
  }

  return NextResponse.json({
    gemini: { model: geminiModel, status: geminiStatus, detail: geminiDetail },
    groq: { model: groqModel, configured: Boolean(groqKey) }
  });
}
