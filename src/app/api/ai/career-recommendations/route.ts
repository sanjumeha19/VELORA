import { NextResponse } from "next/server";
import { getGemini } from "@/lib/gemini";
import { buildAiCareerContext } from "@/data/career-taxonomy";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isTemporaryGeminiError = (error: unknown) => {
  if (!error || typeof error !== "object") return false;

  const status =
    "status" in error ? (error as { status?: number }).status : undefined;

  return status === 503 || status === 429;
};

const emptyKeywords = (): Record<"Personal" | "Summary" | "Education" | "Experience" | "Projects" | "Skills" | "Certifications" | "Additional", string[]> => ({
  Personal: [],
  Summary: [],
  Education: [],
  Experience: [],
  Projects: [],
  Skills: [],
  Certifications: [],
  Additional: [],
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const profile = body.profile ?? {};
    const resume = body.resume ?? {};
    const mode = typeof body.mode === 'string' ? body.mode : 'standard';
    const requestedTarget = typeof body.target === 'string' ? body.target.trim() : '';
    const sourceText = typeof body.sourceText === 'string' ? body.sourceText.slice(0, 15000) : '';

    const currentResumeSkills = Array.isArray(resume.skills)
      ? resume.skills.filter(Boolean)
      : [];

    const authoritativeTarget = requestedTarget || profile.specialization || profile.careerInterest || resume.title || 'Entry-level professional';
    const contextProfile = { ...profile, specialization: authoritativeTarget, careerInterest: authoritativeTarget };
    const careerContext = buildAiCareerContext(contextProfile, currentResumeSkills);

    if (mode === 'summary-only') {
      const target = authoritativeTarget;
      const summaryPrompt = `
You are Velora, an AI resume assistant. Generate a fresh alternative resume summary.
AUTHORITATIVE TARGET ROLE: ${target}
VARIATION TOKEN: ${String(body.variation ?? Date.now())}
PROFILE FACTS: ${JSON.stringify(profile, null, 2)}
ACTIVE RESUME FACTS: ${JSON.stringify(resume, null, 2)}
Rules:
- Stay strictly within the authoritative target role; never switch domains.
- Use only facts in the supplied profile/resume. Never invent experience, achievements, employers or qualifications.
- Generate a meaningfully different phrasing from a generic template: vary the opening and sentence structure while preserving the same facts and role.
- For students/freshers, describe learning and relevant interests honestly.
- Return only JSON: { "summarySuggestion": "..." }
`;
      const gemini = getGemini();
      let response = null;
      let lastError: unknown = null;
      for (const model of ['gemini-3.5-flash-lite', 'gemini-3.8-flash']) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            response = await gemini.models.generateContent({ model, contents: summaryPrompt, config: { responseMimeType: 'application/json', temperature: 0.9 } });
            break;
          } catch (error) {
            lastError = error;
            if (!isTemporaryGeminiError(error)) throw error;
            if (attempt < 2) await sleep(1500);
          }
        }
        if (response) break;
      }
      if (!response) throw lastError ?? new Error('All Gemini models failed');
      if (!response.text) throw new Error('Gemini returned an empty response');
      const raw = JSON.parse(response.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
      return NextResponse.json({ success: true, result: { summarySuggestion: typeof raw.summarySuggestion === 'string' ? raw.summarySuggestion.trim() : '' } });
    }

    if (mode === 'new-version') {
      const target = authoritativeTarget;
      const newVersionPrompt = `
You are Velora, an AI career assistant helping create a NEW resume version for a specific target role.

TARGET ROLE / DOMAIN (AUTHORITATIVE — NEVER OVERRIDE):
${target}
The target role above is explicitly selected for this resume version. It overrides any conflicting profile specialization, career interest, old resume title or previous AI result. Never switch domains.

USER PROFILE:
${JSON.stringify(profile, null, 2)}

NEW RESUME SO FAR:
${JSON.stringify(resume, null, 2)}

This is a brand-new role-specific resume version. Identity and education may be available, but role-specific skills, summary, projects and experience can be blank because the user will enter them.

Return ONLY valid JSON:
{
  "summarySuggestion": "",
  "technicalSkills": [],
  "professionalSkills": [],
  "recommendedTools": [],
  "missedResumeKeywords": {
    "Personal": [], "Summary": [], "Education": [], "Experience": [],
    "Projects": [], "Skills": [], "Certifications": [], "Additional": []
  }
}

Rules:
1. Analyze the target role clearly and recommend only genuinely relevant skills.
2. technicalSkills = core technical skills, technologies, methods and role knowledge expected for this target.
3. professionalSkills = non-technical capabilities relevant to the target.
4. recommendedTools = practical tools/platforms used for this role.
5. Do not assume the user has projects or experience in this new domain.
6. Never invent employers, projects, certifications, years of experience or achievements.
7. The summarySuggestion must be a realistic editable starter summary for a candidate who will add role-specific evidence later. Do not fabricate experience.
8. Keep technicalSkills to at most 8, professionalSkills to at most 6 and recommendedTools to at most 6.
9. Keep the summary concise enough for a resume (roughly 2-4 lines).
10. Return role-specific missing keywords for the sections where they are relevant, even if this new version is mostly blank; do not invent personal facts or credentials. For blank sections, return a small set of useful target-role keywords the user can consider adding only when they have evidence.
`;

      const gemini = getGemini();
      const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
      let response = null;
      let lastError: unknown = null;
      for (const model of models) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            response = await gemini.models.generateContent({ model, contents: newVersionPrompt, config: { responseMimeType: 'application/json', temperature: 0.85 } });
            break;
          } catch (error) {
            lastError = error;
            if (!isTemporaryGeminiError(error)) throw error;
            if (attempt < 2) await sleep(1500);
          }
        }
        if (response) break;
      }
      if (!response) throw lastError ?? new Error('All Gemini models failed');
      if (!response.text) throw new Error('Gemini returned an empty response');
      const raw = JSON.parse(response.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
      return NextResponse.json({ success: true, result: {
        summarySuggestion: typeof raw.summarySuggestion === 'string' ? raw.summarySuggestion.trim() : '',
        technicalSkills: Array.isArray(raw.technicalSkills) ? raw.technicalSkills.filter(Boolean).slice(0, 8) : [],
        professionalSkills: Array.isArray(raw.professionalSkills) ? raw.professionalSkills.filter(Boolean).slice(0, 6) : [],
        recommendedTools: Array.isArray(raw.recommendedTools) ? raw.recommendedTools.filter(Boolean).slice(0, 6) : [],
        missedResumeKeywords: Object.fromEntries(['Personal','Summary','Education','Experience','Projects','Skills','Certifications','Additional'].map((section) => [section, Array.isArray(raw.missedResumeKeywords?.[section]) ? raw.missedResumeKeywords[section].filter(Boolean).slice(0, 5) : []])),
      }});
    }

    const prompt = `
You are Velora, an AI career assistant working inside a resume builder.

Analyze the user's FULL current profile and FULL current resume, including imported summary, education, experience, projects, skills, certifications and achievements.
AUTHORITATIVE TARGET ROLE: ${requestedTarget || profile.specialization || profile.careerInterest || resume.title || 'Entry-level professional'}
This target role is authoritative. Never switch to a different domain because of other profile fields or imported resume title.
The goal is to identify useful missing items without repeating what the user already has.

CAREER CONTEXT:
${JSON.stringify(careerContext, null, 2)}

CURRENT RESUME (structured fields):
${JSON.stringify(resume, null, 2)}

EXTRACTED ORIGINAL RESUME TEXT (when available; use it to catch content that parsing may have missed):
${sourceText || '(No separate extracted source text was supplied.)'}

Return ONLY valid JSON with exactly this structure:

{
  "technicalSkills": [],
  "professionalSkills": [],
  "recommendedTools": [],
  "missedResumeKeywords": {
    "Personal": [],
    "Summary": [],
    "Education": [],
    "Experience": [],
    "Projects": [],
    "Skills": [],
    "Certifications": [],
    "Additional": []
  }
}

RULES:
1. Compare the user's saved profile skills AND current resume.skills before recommending anything.
2. Never repeat a skill that the user already clearly has in either place.
3. technicalSkills must contain only role-relevant technical capabilities: languages, frameworks, libraries, platforms, technical methods, engineering concepts, or technical practices.
4. professionalSkills must contain only non-technical workplace capabilities: communication, teamwork, collaboration, stakeholder communication, documentation, presentation, ownership, leadership, problem solving, etc.
5. Do not put languages, frameworks, libraries, tools, or technical concepts into professionalSkills.
6. Do not put soft skills into technicalSkills.
7. recommendedTools must be practical role-relevant tools or platforms that are not already clearly demonstrated by the user.
8. Keep technicalSkills and professionalSkills concise and focused. Return at most 5 items in each category.
9. For missedResumeKeywords, evaluate EACH resume section separately.
10. A keyword should be included only when it is relevant to the user's selected specialization AND it is missing or weakly represented in that specific section.
11. Do not copy the same generic keyword into every section. Section keywords must fit the actual section's purpose.
12. Personal keywords can include role/title/contact-link terms only when relevant and missing; do not invent personal facts.
13. Summary keywords should describe role focus, domain strengths, and relevant capabilities that are missing from the summary.
14. Education keywords should reflect relevant degree, specialization, academic focus, coursework, or academic evidence only when appropriate.
15. Experience keywords should reflect responsibilities, technical contribution, collaboration, ownership, measurable outcomes, and relevant methods that fit the user's actual experience.
16. Projects keywords should reflect technologies, architecture, implementation, testing, performance, deployment, accessibility, or other technical/project evidence relevant to the user's actual projects.
17. Skills keywords should contain useful role-specific skills that are missing from the resume's Skills section.
18. Certifications keywords should be relevant credential/topic wording only when the section needs it.
19. Additional keywords should fit achievements, leadership, awards, activities, or supporting evidence only when applicable.
20. Never invent employers, metrics, projects, certifications, degrees, or experiences.
21. Prefer practical, resume-friendly wording over long phrases.
22. Do not include explanations or interview topics in this response.
23. Also return summarySuggestion: a concise, role-specific summary based only on supplied facts. It may be generated as a new alternative each analysis, but must remain in the authoritative target domain and must not invent experience.
24. If resume content is present, analyze all sections and return actual role-specific missing keywords. If content is absent, return a few sensible target-role keywords for Summary and Skills only, and do not claim that an empty resume was fully analyzed.
`;

    const gemini = getGemini();

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

    let response = null;
    let lastError: unknown = null;

    for (const model of models) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          console.log(`Trying Gemini model: ${model} (attempt ${attempt})`);

          response = await gemini.models.generateContent({
            model,
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              temperature: 0.75,
            },
          });

          break;
        } catch (error) {
          lastError = error;
          console.error(
            `Gemini error with ${model}, attempt ${attempt}:`,
            error
          );

          if (!isTemporaryGeminiError(error)) {
            throw error;
          }

          if (attempt < 2) {
            await sleep(1500);
          }
        }
      }

      if (response) break;
    }

    if (!response) {
      throw lastError ?? new Error("All Gemini models failed");
    }

    const text = response.text;

    if (!text) {
      throw new Error("Gemini returned an empty response");
    }

    const raw = JSON.parse(text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));

    const technicalSkills = Array.isArray(raw.technicalSkills)
      ? raw.technicalSkills.filter(Boolean).slice(0, 5)
      : [];

    const professionalSkills = Array.isArray(raw.professionalSkills)
      ? raw.professionalSkills.filter(Boolean).slice(0, 5)
      : [];

    const recommendedTools = Array.isArray(raw.recommendedTools)
      ? raw.recommendedTools.filter(Boolean).slice(0, 6)
      : [];

    const keywordSections = [
      "Personal",
      "Summary",
      "Education",
      "Experience",
      "Projects",
      "Skills",
      "Certifications",
      "Additional",
    ] as const;

    const missedResumeKeywords = emptyKeywords();

    for (const section of keywordSections) {
      const sectionValue = raw.missedResumeKeywords?.[section];
      missedResumeKeywords[section] = Array.isArray(sectionValue)
        ? sectionValue
            .filter(Boolean)
            .slice(0, 5)
        : [];
    }

    return NextResponse.json({
      success: true,
      result: {
        technicalSkills,
        professionalSkills,
        recommendedTools,
        missedResumeKeywords,
        summarySuggestion: typeof raw.summarySuggestion === 'string' ? raw.summarySuggestion.trim() : '',
      },
    });
  } catch (error) {
    console.error("Career recommendation AI error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown server error";

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
