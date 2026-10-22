
import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import * as mammoth from "mammoth";
import { getGemini } from "@/lib/gemini";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_TEXT_CHARS = 50000;
const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

type EducationResult = {
  degree: string;
  institution: string;
  year: string;
  score: string;
};

type ExperienceResult = {
  role: string;
  company: string;
  duration: string;
  points: string[];
};

type ProjectResult = {
  name: string;
  tech: string;
  description: string;
  points: string[];
  impact: string;
};

type CertificationResult = {
  name: string;
  issuer: string;
  date: string;
};

type ImportedResumeResult = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  title: string;
  summary: string;
  education: EducationResult[];
  experience: ExperienceResult[];
  projects: ProjectResult[];
  skills: string[];
  certifications: CertificationResult[];
  achievements: string[];
};

const emptyResult = (): ImportedResumeResult => ({
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  title: "",
  summary: "",
  education: [],
  experience: [],
  projects: [],
  skills: [],
  certifications: [],
  achievements: [],
});

const cleanString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const cleanStringArray = (
  value: unknown,
  maxItems = 30,
): string[] =>
  Array.isArray(value)
    ? value
        .filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0,
        )
        .map((item) => item.trim())
        .slice(0, maxItems)
    : [];

const normalize = (value: string): string =>
  value.toLowerCase().replace(/\s+/g, " ").trim();

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};

function cleanResult(value: unknown): ImportedResumeResult {
  const source = asRecord(value);
  const empty = emptyResult();

  const education: EducationResult[] = Array.isArray(source.education)
    ? source.education.slice(0, 8).map((item) => {
        const row = asRecord(item);
        return {
          degree: cleanString(row.degree),
          institution: cleanString(row.institution),
          year: cleanString(row.year),
          score: cleanString(row.score),
        };
      }).filter((item) =>
        Boolean(item.degree || item.institution || item.year || item.score),
      )
    : [];

  const experience: ExperienceResult[] = Array.isArray(source.experience)
    ? source.experience.slice(0, 12).map((item) => {
        const row = asRecord(item);
        return {
          role: cleanString(row.role),
          company: cleanString(row.company),
          duration: cleanString(row.duration),
          points: cleanStringArray(row.points, 10),
        };
      }).filter((item) =>
        Boolean(
          item.role ||
          item.company ||
          item.duration ||
          item.points.length,
        ),
      )
    : [];

  const projects: ProjectResult[] = Array.isArray(source.projects)
    ? source.projects.slice(0, 12).map((item) => {
        const row = asRecord(item);
        const points = cleanStringArray(row.points, 10);
        const description =
          cleanString(row.description) || points.join("\n");

        return {
          name: cleanString(row.name),
          tech: cleanString(row.tech),
          description,
          points:
            points.length > 0
              ? points
              : description
                  .split(/\n+/)
                  .map((point) => point.trim())
                  .filter(Boolean)
                  .slice(0, 10),
          impact: cleanString(row.impact),
        };
      }).filter((item) =>
        Boolean(
          item.name ||
          item.tech ||
          item.description ||
          item.points.length ||
          item.impact,
        ),
      )
    : [];

  const certifications: CertificationResult[] = Array.isArray(
    source.certifications,
  )
    ? source.certifications.slice(0, 30).map((item) => {
        if (typeof item === "string") {
          return {
            name: item.trim(),
            issuer: "",
            date: "",
          };
        }

        const row = asRecord(item);
        return {
          name: cleanString(row.name),
          issuer: cleanString(row.issuer),
          date: cleanString(row.date),
        };
      }).filter((item) => Boolean(item.name || item.issuer || item.date))
    : [];

  return {
    fullName: cleanString(source.fullName),
    email: cleanString(source.email),
    phone: cleanString(source.phone),
    location: cleanString(source.location),
    linkedin: cleanString(source.linkedin),
    github: cleanString(source.github),
    portfolio: cleanString(source.portfolio),
    title: cleanString(source.title),
    summary: cleanString(source.summary),
    education,
    experience,
    projects,
    skills: cleanStringArray(source.skills, 40),
    certifications,
    achievements: cleanStringArray(source.achievements, 30),
  };
}

const EDUCATION_HEADINGS =
  /^(?:EDUCATION|ACADEMIC BACKGROUND|EDUCATIONAL QUALIFICATIONS)$/i;

const PROJECT_HEADINGS =
  /^(?:PROJECTS?|SELECTED PROJECTS|ACADEMIC PROJECTS|PERSONAL PROJECTS)$/i;

const EXPERIENCE_HEADINGS =
  /^(?:EXPERIENCE|WORK EXPERIENCE|PROFESSIONAL EXPERIENCE|INTERNSHIPS?|EMPLOYMENT HISTORY)$/i;

const SKILLS_HEADINGS =
  /^(?:SKILLS|TECHNICAL SKILLS|CORE SKILLS|KEY SKILLS|TECHNOLOGIES)$/i;

const CERTIFICATION_HEADINGS =
  /^(?:CERTIFICATIONS?|LICENSES|COURSES|TRAINING|INTERNSHIP AND TRAINING)$/i;

const ACHIEVEMENT_HEADINGS =
  /^(?:ACHIEVEMENTS?|AWARDS|HONORS|ACCOMPLISHMENTS)$/i;

const SUMMARY_HEADINGS =
  /^(?:SUMMARY|PROFESSIONAL SUMMARY|PROFILE|OBJECTIVE|CAREER OBJECTIVE)$/i;

const ALL_SECTION_HEADINGS = new RegExp(
  [
    EDUCATION_HEADINGS.source,
    PROJECT_HEADINGS.source,
    EXPERIENCE_HEADINGS.source,
    SKILLS_HEADINGS.source,
    CERTIFICATION_HEADINGS.source,
    ACHIEVEMENT_HEADINGS.source,
    SUMMARY_HEADINGS.source,
    /^(?:CONTACT|PERSONAL DETAILS|ADDITIONAL INFORMATION|EXTRACURRICULARS?|SOFT SKILLS)$/i.source,
  ].join("|"),
  "i",
);

const DATE_PATTERN =
  /\b(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+)?(?:19|20)\d{2}\b(?:\s*[-–—to]+\s*(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+)?(?:19|20)\d{2}|Present|Current)?/i;

const SCORE_PATTERN =
  /(?:CGPA|GPA|PERCENTAGE|PERCENT|SCORE|MARKS?)\s*[:|-]?\s*[0-9]+(?:\.[0-9]+)?\s*(?:\/\s*10(?:\.00)?|%|out of 10)?/i;

function splitLines(text: string): string[] {
  return text
    .replace(/\r/g, "")
    .replace(/\u0000/g, "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function extractEducationFallbacks(text: string): EducationResult[] {
  const lines = splitLines(text);
  const start = lines.findIndex((line) =>
    EDUCATION_HEADINGS.test(line.replace(/:$/, "").trim()),
  );

  if (start < 0) return [];

  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (ALL_SECTION_HEADINGS.test(lines[i].replace(/:$/, "").trim())) {
      end = i;
      break;
    }
  }

  const section = lines.slice(start + 1, end);
  const results: EducationResult[] = [];

  for (let i = 0; i < section.length; i++) {
    const line = section[i];
    const score = line.match(SCORE_PATTERN);
    const date = line.match(DATE_PATTERN);

    const degreeLine =
      /\b(B\.?E\.?|B\.?Tech|M\.?E\.?|M\.?Tech|B\.?Sc|M\.?Sc|BCA|MCA|MBA|Ph\.?D\.?|diploma|bachelor|master|degree)\b/i.test(line);

    if (degreeLine || score) {
      const previous = section[i - 1] || "";
      const next = section[i + 1] || "";
      const degree = degreeLine
        ? line.replace(SCORE_PATTERN, "").trim()
        : degreeLine && next
          ? next
          : "";

      const institution =
        previous && !SCORE_PATTERN.test(previous) && !DATE_PATTERN.test(previous)
          ? previous
          : next && !degreeLine
            ? next
            : "";

      results.push({
        degree,
        institution,
        year: date?.[0] || "",
        score: score?.[0] || "",
      });
    }
  }

  return results
    .filter((item) =>
      Boolean(item.degree || item.institution || item.year || item.score),
    )
    .slice(0, 8);
}

function mergeEducationWithSource(
  education: EducationResult[],
  sourceText: string,
): EducationResult[] {
  const fallback = extractEducationFallbacks(sourceText);
  if (!fallback.length) return education;

  const merged = education.map((item) => {
    const key = normalize(item.institution || item.degree);
    const source = fallback.find((candidate) => {
      const candidateKey = normalize(
        candidate.institution || candidate.degree,
      );
      return Boolean(
        key &&
        candidateKey &&
        (key === candidateKey ||
          key.includes(candidateKey) ||
          candidateKey.includes(key)),
      );
    });

    if (!source) return item;

    return {
      degree: item.degree || source.degree,
      institution: item.institution || source.institution,
      year: item.year || source.year,
      score: item.score || source.score,
    };
  });

  for (const candidate of fallback) {
    const key = normalize(candidate.institution || candidate.degree);
    const exists = merged.some((item) => {
      const current = normalize(item.institution || item.degree);
      return Boolean(
        key &&
        current &&
        (key === current || key.includes(current) || current.includes(key)),
      );
    });

    if (!exists) merged.push(candidate);
  }

  return merged.slice(0, 8);
}

function isInternshipOrTraining(text: string): boolean {
  return /\b(intern(ship)?|trainee|training|virtual intern|apprentice|industrial training)\b/i.test(
    text,
  );
}

function isLikelyProject(text: string): boolean {
  return /\b(project|platform|application|app|website|web app|dashboard|system|tool|portal|prototype|product)\b/i.test(
    text,
  );
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = normalize(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function removeDuplicateInternshipProjects(
  result: ImportedResumeResult,
): ImportedResumeResult {
  const experienceText = result.experience.map((item) =>
    normalize(
      [
        item.role,
        item.company,
        item.duration,
        ...item.points,
      ].join(" "),
    ),
  );

  result.projects = result.projects.filter((project) => {
    const projectText = normalize(
      [
        project.name,
        project.description,
        ...project.points,
      ].join(" "),
    );

    const labeledInternship = isInternshipOrTraining(project.name);

    const duplicatesExperience = experienceText.some((experience) => {
      if (!experience || !projectText) return false;

      const companyMatch =
        normalize(project.name).length > 0 &&
        experience.includes(normalize(project.name));

      const projectWords = projectText
        .split(/\W+/)
        .filter((word) => word.length > 4);

      const matchingWords = projectWords.filter((word) =>
        experience.includes(word),
      ).length;

      const similarity =
        projectWords.length > 0
          ? matchingWords / projectWords.length
          : 0;

      return companyMatch || similarity >= 0.75;
    });

    // Only remove a project when its name clearly labels it as training/
    // internship AND the content substantially overlaps an experience item.
    return !(labeledInternship && duplicatesExperience);
  });

  return result;
}

function isResumeLikeJson(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;

  return [
    "fullName",
    "summary",
    "education",
    "experience",
    "projects",
    "skills",
  ].some((key) => key in (value as Record<string, unknown>));
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const result = await extractText(pdf, { mergePages: true });
  return result.text;
}

async function extractTextFromFile(file: File): Promise<
  | { text: string; directJson?: never; image?: never }
  | { text: string; directJson: ImportedResumeResult; image?: never }
  | { text: string; image: { mimeType: string; data: string }; directJson?: never }
> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (SUPPORTED_IMAGE_TYPES.has(file.type)) {
    return {
      text: "",
      image: { mimeType: file.type, data: buffer.toString("base64") },
    };
  }

  if (name.endsWith(".txt") || name.endsWith(".md")) {
    return { text: new TextDecoder().decode(buffer) };
  }

  if (name.endsWith(".json")) {
    const text = new TextDecoder().decode(buffer);

    try {
      const parsed: unknown = JSON.parse(text);

      if (isResumeLikeJson(parsed)) {
        return {
          text,
          directJson: cleanResult(parsed),
        };
      }
    } catch {
      // Invalid JSON is handled as ordinary text below.
    }

    return { text };
  }

  if (name.endsWith(".pdf")) {
    return { text: await extractPdfText(buffer) };
  }

  if (name.endsWith(".docx")) {
    const parsed = await mammoth.extractRawText({ buffer });
    return { text: parsed.value };
  }

  throw new Error(
    "Unsupported file type. Upload PDF, DOCX, TXT, MD, JSON, JPG, PNG, WEBP or GIF.",
  );
}

function parseModelJson(raw: string): unknown {
  const trimmed = raw.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    // Some model responses may wrap JSON in a Markdown code fence.
  }

  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(withoutFence);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const profileRaw = formData.get("profile");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "No resume file was provided.",
        },
        { status: 400 },
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "The uploaded resume file is empty.",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: "Resume file is too large. Maximum size is 8 MB.",
        },
        { status: 413 },
      );
    }

    let profile: Record<string, unknown> = {};

    if (typeof profileRaw === "string" && profileRaw.trim()) {
      try {
        profile = asRecord(JSON.parse(profileRaw));
      } catch {
        profile = {};
      }
    }

    const extracted = await extractTextFromFile(file);
    const isImageImport = "image" in extracted && Boolean(extracted.image);

    if ("directJson" in extracted && extracted.directJson) {
      const result = removeDuplicateInternshipProjects(
        extracted.directJson,
      );

      return NextResponse.json({
        success: true,
        result,
        sourceText: extracted.text.slice(0, 15000),
        source: "json",
      });
    }

    const text = String(extracted.text || "")
      .replace(/\u0000/g, "")
      .trim()
      .slice(0, MAX_TEXT_CHARS);

    if (!isImageImport && !text) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No readable text was found. If this is a scanned PDF, upload a resume image instead.",
        },
        { status: 422 },
      );
    }

    const prompt = `
You are Velora's resume-import parser. Extract the uploaded resume into the exact JSON schema below.

CORE RULES
- Use only facts supported by the uploaded resume.
- Never invent dates, companies, roles, degrees, skills, URLs, achievements, technologies, or metrics.
- Preserve original wording and details wherever possible.
- Do not copy section headings into the user's data.
- Do not treat the profile context as evidence. It is not a source of resume facts.
- If a value is missing, use an empty string or an empty array.
- Return valid JSON only, without Markdown fences or commentary.

SECTION CLASSIFICATION
- Put paid work, employment, internships, and work placements in "experience".
- Put courses, workshops, and training programs in "certifications" when they are presented as courses/training rather than work experience.
- An explicitly labeled internship should normally be represented in "experience", not duplicated as a project.
- Put actual software, design, research, academic, or personal projects in "projects".
- Never turn an internship, training program, employer, course, or certification into a project merely because its description mentions AI, software, or technical work.
- Do not duplicate the same item in experience and projects.
- Keep soft skills and technical skills in "skills", not in achievements.
- Put awards, competition results, honors, and explicitly stated accomplishments in "achievements".

EXPERIENCE
- Preserve role, company/organization, dates, and every distinct responsibility or accomplishment.
- Keep bullets in "points". Do not merge unrelated bullets.
- If the title is missing, use an empty string instead of inventing one.
- An internship may be an experience entry even if it was virtual or project-based.

PROJECTS
- Preserve every actual project name and its associated technologies.
- Preserve each distinct source bullet as one "points" entry.
- If the resume has paragraphs, split them into distinct contributions only when the source clearly supports that separation.
- "description" should contain the project description or a newline-separated copy of its points.
- Put measurable outcomes in "impact" only when explicitly stated.
- Never use an internship description as a project just because it includes practical assignments.

EDUCATION
- Preserve institution, formal degree/qualification, dates, CGPA, GPA, percentage, and marks.
- Education entries must represent real qualifications only, not individual subjects, modules, coursework, or topics.
- Do not put subject names into the degree field unless the source explicitly identifies them as a formal qualification.
- If technical subjects or coursework are listed but are not qualifications, place them in skills when appropriate and supported by the resume. Do not hardcode specific subject names.
- Dates and scores may appear on adjacent or separate lines. Associate them carefully with the correct qualification.
- Never replace a missing date or score with a guess.

CERTIFICATIONS AND TRAINING
- Preserve the actual course/program/certification name, issuer, and date.
- Do not confuse the issuing organization with the candidate's employer.
- If an internship is the primary experience entry, do not create a duplicate certification unless the resume separately lists a certification.

SKILLS
- Extract explicitly listed skills and relevant technologies from the resume.
- Remove duplicates and section-heading labels.
- Do not add skills based only on the profile context.

CONTACT DETAILS
- Preserve email, phone, location, LinkedIn, GitHub, and portfolio URLs when present.
- Do not fabricate missing contact details.

Before returning JSON, check that every source section is classified correctly, project and experience bullets are preserved, education dates/scores are retained, and internships/training are not duplicated as projects.

Profile context (fallback context only; do not invent resume facts from it):
${JSON.stringify(
  {
    name: profile.name ?? "",
    email: profile.email ?? "",
    education: profile.education ?? "",
    specialization: profile.specialization ?? "",
    careerInterest: profile.careerInterest ?? "",
    skills: Array.isArray(profile.skills) ? profile.skills : [],
  },
  null,
  2,
)}

Required JSON schema:
${JSON.stringify(emptyResult(), null, 2)}

Each education item must contain:
{"degree":"","institution":"","year":"","score":""}

Each experience item must contain:
{"role":"","company":"","duration":"","points":[]}

Each project item must contain:
{"name":"","tech":"","description":"","points":[],"impact":""}

Each certification item must contain:
{"name":"","issuer":"","date":""}

${isImageImport ? "Inspect the attached resume image directly. Extract all readable text and preserve the original details. Do not guess unreadable information." : `Uploaded resume text:\n---BEGIN RESUME---\n${text}\n---END RESUME---`}
`;

    const gemini = getGemini();
    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let lastError: unknown = null;

    for (const model of models) {
      try {
        const response = await gemini.models.generateContent({
          model,
          contents: isImageImport
            ? [
                { text: prompt },
                { inlineData: extracted.image },
              ]
            : prompt,
          config: {
            responseMimeType: "application/json",
          },
        });

        if (!response.text) {
          throw new Error("Gemini returned an empty resume parsing response.");
        }

        const parsed = parseModelJson(response.text);
        const result = cleanResult(parsed);

        // Recover education dates/scores when they appear on separate lines.
        result.education = mergeEducationWithSource(
          result.education,
          text,
        );

        // A cautious safeguard against internship/training duplicates.
        removeDuplicateInternshipProjects(result);

        return NextResponse.json({
          success: true,
          result,
          sourceText: text.slice(0, 15000),
          source: isImageImport ? "image" : "parsed",
        });
      } catch (error) {
        lastError = error;
        console.error(`Resume parsing attempt failed for ${model}:`, error);
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Unable to parse the uploaded resume.");
  } catch (error) {
    console.error("Velora resume import error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unable to import this resume.";

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}
