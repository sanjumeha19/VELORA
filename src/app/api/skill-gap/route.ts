import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(
    { error: 'Use POST with JSON body to run skill-gap analysis or chat.' },
    { status: 405 }
  );
}

type SkillGapRequest = {
  mode?: 'full' | 'chat';
  stream?: string;
  specialization?: string;
  skills?: string[];
  requiredSkills?: string[];
  resumeText?: string;
  education?: string;
  experience?: string;
  projectsCount?: number;
  question?: string;
};

type MastersTrack = {
  badge: string;
  title: string;
  regions: string;
  exams: string;
  focus: string;
  prep: string;
};

type SkillGapResponse = {
  readinessScore: number;
  careerLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  projectsDetected: number;
  bars: { label: string; pct: number }[];
  strong: string[];
  improve: string[];
  missing: string[];
  additional: string[];
  priority: { name: string; note: string }[];
  salaryRange: string;
  mastersTracks: MastersTrack[];
  aiReply: string;
  providerUsed: 'gemini' | 'groq';
  modelUsed: string;
};

function deriveCareerLevel(score: number): 'Beginner' | 'Intermediate' | 'Advanced' {
  if (score >= 85) return 'Advanced';
  if (score >= 45) return 'Intermediate';
  return 'Beginner';
}

function sanitizeModelName(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .replace(/^models\//i, '')
    .replace(/^(?:gemini-)+/i, 'gemini-');
  return cleaned || fallback;
}

function cleanStringArray(input: unknown, limit = 16, seen?: Set<string>): string[] {
  if (!Array.isArray(input)) return [];
  const localSeen = seen ?? new Set<string>();
  const out: string[] = [];
  for (const item of input) {
    if (typeof item !== 'string') continue;
    const val = item.trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (localSeen.has(key)) continue;
    localSeen.add(key);
    out.push(val);
    if (out.length >= limit) break;
  }
  return out;
}

function clampProjectsCount(value: unknown, fallback = 0): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return Math.max(0, Math.min(20, Math.round(fallback)));
  return Math.max(0, Math.min(20, Math.round(num)));
}

function parseJsonObject(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  const fenced = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(fenced) as Record<string, unknown>;
  } catch {
    const start = fenced.indexOf('{');
    const end = fenced.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      return JSON.parse(fenced.slice(start, end + 1)) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

function normalizePayload(
  raw: Record<string, unknown>,
  requestProjectsCount: number,
  stream: string,
  role: string,
  providerUsed: 'gemini' | 'groq',
  modelUsed: string
): SkillGapResponse {
  const seen = new Set<string>();
  const strong = cleanStringArray(raw.strong, 16, seen);
  const improve = cleanStringArray(raw.improve, 16, seen);
  const missing = cleanStringArray(raw.missing, 16, seen);
  const additional = cleanStringArray(raw.additional, 16, seen);

  const detectedFromModel = clampProjectsCount(raw.projectsDetected, -1);
  const projectsDetected =
    requestProjectsCount > 0
      ? clampProjectsCount(requestProjectsCount, 0)
      : detectedFromModel >= 0
        ? detectedFromModel
        : 0;

  const totalReq = Math.max(1, strong.length + improve.length + missing.length);
  const roleMatchPct = Math.round(((strong.length + improve.length * 0.5) / totalReq) * 100);
  const projectPct = Math.min(100, projectsDetected * 25);
  const extraPct = Math.min(100, additional.length * 20);
  const coreStreamFitPct = Math.min(100, Math.round(roleMatchPct * 0.85 + extraPct * 0.15));
  const gapPct = Math.max(0, 100 - roleMatchPct);
  const computedScore = Math.max(0, Math.min(100, Math.round(roleMatchPct * 0.8 + projectPct * 0.2)));

  const rawScore =
    typeof raw.readinessScore === 'number' && Number.isFinite(raw.readinessScore)
      ? Math.max(0, Math.min(100, Math.round(raw.readinessScore)))
      : computedScore;

  const readinessScore = Math.abs(rawScore - computedScore) > 30 ? computedScore : rawScore;
  const careerLevel = deriveCareerLevel(readinessScore);

  const priority = Array.isArray(raw.priority)
    ? raw.priority
        .map((p) => {
          if (!p || typeof p !== 'object') return null;
          const obj = p as Record<string, unknown>;
          const name = typeof obj.name === 'string' ? obj.name.trim() : '';
          const note = typeof obj.note === 'string' ? obj.note.trim() : '';
          return name ? { name, note: note || 'High-impact role skill' } : null;
        })
        .filter((x): x is { name: string; note: string } => Boolean(x))
        .slice(0, 3)
    : [];

  const mastersTracks = Array.isArray(raw.mastersTracks)
    ? raw.mastersTracks
        .map((t) => {
          if (!t || typeof t !== 'object') return null;
          const obj = t as Record<string, unknown>;
          const title = typeof obj.title === 'string' ? obj.title.trim() : '';
          if (!title) return null;
          return {
            badge: typeof obj.badge === 'string' ? obj.badge.trim() : 'Track',
            title,
            regions: typeof obj.regions === 'string' ? obj.regions.trim() : 'India · Global',
            exams: typeof obj.exams === 'string' ? obj.exams.trim() : 'GATE / GRE / IELTS',
            focus: typeof obj.focus === 'string' ? obj.focus.trim() : 'Domain specialization',
            prep: typeof obj.prep === 'string' ? obj.prep.trim() : 'Projects & fundamentals'
          };
        })
        .filter((x): x is MastersTrack => Boolean(x))
        .slice(0, 3)
    : [];

  return {
    readinessScore,
    careerLevel,
    projectsDetected,
    bars: [
      { label: 'Role Skill Match', pct: roleMatchPct },
      { label: 'Core Stream Fit', pct: coreStreamFitPct },
      { label: 'Extra Toolkit', pct: extraPct },
      { label: 'Project Proof', pct: projectPct },
      { label: 'Coverage Gap', pct: gapPct }
    ],
    strong,
    improve,
    missing,
    additional,
    priority,
    salaryRange:
      typeof raw.salaryRange === 'string' && raw.salaryRange.trim()
        ? raw.salaryRange.trim()
        : '₹3.5–12 LPA',
    mastersTracks,
    aiReply:
      typeof raw.aiReply === 'string' && raw.aiReply.trim()
        ? raw.aiReply.trim()
        : `Evaluated your resume for ${stream} · ${role}.`,
    providerUsed,
    modelUsed
  };
}

function buildFullPrompt(body: SkillGapRequest): string {
  const stream = body.stream || 'CSE';
  const role = body.specialization || 'Software Developer';
  const requiredSkills = cleanStringArray(body.requiredSkills, 20);
  const existingSkills = cleanStringArray(body.skills, 20);
  const resumeText = (body.resumeText || '').slice(0, 4500);

  return [
    'You are Velora, a career skill-gap analyst. Return ONLY valid JSON (no markdown fences).',
    'Rules: Never duplicate the same skill across strong, improve, missing, and additional. Count distinct projects in the resume into projectsDetected (0-20). Keep lists concise.',
    `Stream: ${stream} | Role: ${role} | Edu: ${body.education || 'BE'} | Exp: ${body.experience || 'Fresher'} | Projects: ${body.projectsCount ?? 0}`,
    `Required Skills: ${requiredSkills.join(', ') || 'Role-standard skills'}`,
    `Known Skills: ${existingSkills.join(', ') || 'None'}`,
    `Resume: ${resumeText || '(No resume text provided)'}`,
    'JSON shape:',
    JSON.stringify({
      readinessScore: 0,
      careerLevel: 'Beginner',
      projectsDetected: 0,
      strong: ['string'],
      improve: ['string'],
      missing: ['string'],
      additional: ['string'],
      priority: [{ name: 'string', note: 'short reason' }],
      salaryRange: '₹4–12 LPA',
      mastersTracks: [
        {
          badge: 'string',
          title: 'string',
          regions: 'string',
          exams: 'string',
          focus: 'string',
          prep: 'string'
        }
      ],
      aiReply: 'concise summary and top next step'
    })
  ].join('\n');
}

function buildChatPrompt(body: SkillGapRequest): string {
  const stream = body.stream || 'CSE';
  const role = body.specialization || 'Software Developer';
  const skills = cleanStringArray(body.skills, 20);
  const resumeText = (body.resumeText || '').slice(0, 2500);

  return [
    'You are Velora AI Assistant. Answer concisely and practically in 2-4 sentences.',
    `Stream: ${stream} · Role: ${role} · Education: ${body.education || 'BE'} · Experience: ${body.experience || 'Fresher'}`,
    `Known Skills: ${skills.join(', ') || 'None listed'}`,
    `Question: ${body.question || 'Give next skill advice.'}`,
    `Resume Excerpt: ${resumeText || '(None uploaded yet; answer generally for the stream and role)'}`
  ].join('\n');
}

type ProviderCallResult =
  | { ok: true; text?: string; parsed?: Record<string, unknown> }
  | { ok: false; status: number; error: string };

async function callGemini(
  apiKey: string,
  model: string,
  prompt: string,
  jsonMode: boolean,
  timeoutMs: number,
  maxOutputTokens: number
): Promise<ProviderCallResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {})
        }
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        (data as { error?: { message?: string } })?.error?.message ||
        `Gemini ${model} failed (${res.status})`;
      return { ok: false, status: res.status, error: message };
    }

    const parts =
      (data as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> })
        ?.candidates?.[0]?.content?.parts || [];
    const text = parts.map((p) => p.text || '').join('\n').trim();

    if (!jsonMode) return { ok: true, text };

    const parsed = parseJsonObject(text);
    if (!parsed) return { ok: false, status: 502, error: `Invalid JSON from ${model}` };
    return { ok: true, parsed };
  } catch (err) {
    const isTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    return {
      ok: false,
      status: isTimeout ? 504 : 502,
      error: isTimeout ? `Timeout after ${timeoutMs}ms` : err instanceof Error ? err.message : 'Fetch error'
    };
  }
}

async function callGroq(
  apiKey: string,
  model: string,
  prompt: string,
  jsonMode: boolean,
  timeoutMs: number,
  maxCompletionTokens: number
): Promise<ProviderCallResult> {
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model,
        temperature: 0.25,
        max_completion_tokens: maxCompletionTokens,
        messages: [{ role: 'user', content: prompt }],
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {})
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        (data as { error?: { message?: string } })?.error?.message ||
        `Groq ${model} failed (${res.status})`;
      return { ok: false, status: res.status, error: message };
    }

    const text =
      (data as { choices?: Array<{ message?: { content?: string } }> })
        ?.choices?.[0]?.message?.content?.trim() || '';

    if (!jsonMode) return { ok: true, text };

    const parsed = parseJsonObject(text);
    if (!parsed) return { ok: false, status: 502, error: `Invalid JSON from ${model}` };
    return { ok: true, parsed };
  } catch (err) {
    const isTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    return {
      ok: false,
      status: isTimeout ? 504 : 502,
      error: isTimeout ? `Timeout after ${timeoutMs}ms` : err instanceof Error ? err.message : 'Fetch error'
    };
  }
}

function hasValidSkills(parsed: Record<string, unknown> | undefined): boolean {
  if (!parsed) return false;
  return ['strong', 'improve', 'missing', 'additional'].some(
    (k) => cleanStringArray(parsed[k]).length > 0
  );
}

function mapErrorStatus(status: number): number {
  if (status === 401 || status === 403) return 401;
  if (status === 429) return 429;
  if (status === 400) return 400;
  if (status === 504) return 504;
  return 502;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SkillGapRequest;
    const isChat = body.mode === 'chat';
    const stream = (body.stream || 'CSE').trim().toUpperCase();
    const role = (body.specialization || 'Software Developer').trim();
    const projectsCount = Math.max(0, Number(body.projectsCount) || 0);
    const prompt = isChat ? buildChatPrompt(body) : buildFullPrompt(body);

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (!geminiKey && !groqKey) {
      return NextResponse.json(
        { error: 'Neither GEMINI_API_KEY nor GROQ_API_KEY is configured' },
        { status: 500 }
      );
    }

    const geminiModel = sanitizeModelName(
      process.env.GEMINI_PRIMARY_MODEL || process.env.GEMINI_MODEL || '',
      'gemini-3.8-flash'
    );
    const groqModel = (process.env.GROQ_MODEL || '').trim() || 'openai/gpt-oss-120b';

    const timeoutMs = isChat ? 25000 : 35000;
    const maxTokens = isChat ? 800 : 4096;

    const errors: string[] = [];
    let lastStatus = 502;

    if (geminiKey) {
      const gemResult = await callGemini(geminiKey, geminiModel, prompt, !isChat, timeoutMs, maxTokens);
      if (gemResult.ok && (isChat || hasValidSkills(gemResult.parsed))) {
        if (isChat) {
          return NextResponse.json({
            aiReply: gemResult.text || 'No response.',
            providerUsed: 'gemini',
            modelUsed: geminiModel
          });
        }
        return NextResponse.json(
          normalizePayload(gemResult.parsed ?? {}, projectsCount, stream, role, 'gemini', geminiModel)
        );
      }
      lastStatus = gemResult.ok ? 502 : gemResult.status;
      errors.push(
        gemResult.ok
          ? `gemini/${geminiModel}: No skills in response`
          : `gemini/${geminiModel}: ${gemResult.error}`
      );
    }

    if (groqKey) {
      const groqResult = await callGroq(groqKey, groqModel, prompt, !isChat, timeoutMs, maxTokens);
      if (groqResult.ok && (isChat || hasValidSkills(groqResult.parsed))) {
        if (isChat) {
          return NextResponse.json({
            aiReply: groqResult.text || 'No response.',
            providerUsed: 'groq',
            modelUsed: groqModel
          });
        }
        return NextResponse.json(
          normalizePayload(groqResult.parsed ?? {}, projectsCount, stream, role, 'groq', groqModel)
        );
      }
      lastStatus = groqResult.ok ? 502 : groqResult.status;
      errors.push(
        groqResult.ok
          ? `groq/${groqModel}: No skills in response`
          : `groq/${groqModel}: ${groqResult.error}`
      );
    }

    return NextResponse.json(
      { error: errors.join(' | ') || 'AI providers unavailable' },
      { status: mapErrorStatus(lastStatus) }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}


