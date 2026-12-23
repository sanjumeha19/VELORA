import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_TEXT_CHARS = 15000;

export async function GET() {
  return NextResponse.json(
    { error: 'Use POST with multipart/form-data containing a resume file.' },
    { status: 405 }
  );
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractPrintableFallback(buffer: Buffer): string {
  const raw = buffer.toString('latin1');
  const textRuns = Array.from(raw.matchAll(/\(([^()\\]{2,200})\)/g))
    .map((m) => m[1])
    .join('\n');
  const cleaned = normalizeExtractedText(textRuns.replace(/\\([()\\])/g, '$1'));

  const wordCount = cleaned.split(/\s+/).filter((w) => /[a-zA-Z]{2,}/.test(w)).length;
  return wordCount >= 12 ? cleaned.slice(0, 12000) : '';
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing resume file' }, { status: 400 });
    }

    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.doc') || lowerName.endsWith('.docx')) {
      return NextResponse.json(
        { error: 'Word (.doc/.docx) files are not supported. Upload a PDF, .txt, or .md file.' },
        { status: 415 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: 'Resume file is empty (0 bytes)', fileName: file.name, text: '' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'Resume file is too large (max 10 MB)' },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');

    let text = '';

    if (isPdf) {
      try {
        const mod = (await import('pdf-parse')) as unknown as {
          PDFParse?: new (opts: { data: Buffer }) => {
            getText: () => Promise<{ text?: string }>;
            destroy: () => Promise<void>;
          };
          default?: (buf: Buffer) => Promise<{ text?: string }>;
        };
        let raw = '';
        if (mod.PDFParse) {
          const parser = new mod.PDFParse({ data: Buffer.from(buffer) });
          try {
            raw = (await parser.getText()).text || '';
          } finally {
            await parser.destroy();
          }
        } else if (mod.default) {
          raw = (await mod.default(buffer)).text || '';
        }
        text = normalizeExtractedText(raw);
      } catch (err) {
        console.error('pdf-parse failed:', err);
      }

      if (!text) {
        text = extractPrintableFallback(buffer);
      }
    } else {
      text = normalizeExtractedText(buffer.toString('utf8'));
    }

    return NextResponse.json({
      fileName: file.name,
      text: text.slice(0, MAX_TEXT_CHARS)
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to parse resume';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}