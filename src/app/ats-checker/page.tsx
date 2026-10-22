"use client";

import { useRef, useState } from "react";
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Target,
  Sparkles,
  BriefcaseBusiness,
  ScanSearch,
  RefreshCw,
  Trash2,
  ChevronRight,
  ShieldCheck,
  FileCheck2,
  X,
} from "lucide-react";

type AnalysisCategory = {
  name: string;
  score: number;
  description: string;
};

export default function ATSCheckerPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState("");

  const categories: AnalysisCategory[] = [
    {
      name: "Formatting & readability",
      score: 88,
      description: "Your resume layout looks easy to scan.",
    },
    {
      name: "Skills & keywords",
      score: 72,
      description: "Some relevant skills may need stronger visibility.",
    },
    {
      name: "Experience & projects",
      score: 81,
      description: "Your experience could show more measurable impact.",
    },
    {
      name: "Resume sections",
      score: 90,
      description: "Most essential resume sections appear to be covered.",
    },
  ];

  const handleFile = (file?: File) => {
    setError("");
    setShowResults(false);

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!["pdf", "doc", "docx"].includes(extension || "")) {
      setError("Please upload a PDF, DOC, or DOCX resume.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Your file is larger than 10 MB. Please choose a smaller file.");
      return;
    }

    setResumeFile(file);
  };

  const handleAnalyze = () => {
    setError("");

    if (!resumeFile) {
      setError("Upload your resume before starting the check.");
      return;
    }

    setShowResults(true);
  };

  const handleReset = () => {
    setResumeFile(null);
    setJobDescription("");
    setShowResults(false);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatSize = (size: number) => {
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(0)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return "#527D62";
    if (score >= 60) return "#B58A43";
    return "#B85C55";
  };

  return (
    <main className="min-h-screen bg-[#F6F3EC] px-4 py-6 text-[#243B32] sm:px-6 lg:px-9 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page heading */}
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#66816F]">
              <ScanSearch size={16} />
              <span>Career tools</span>
              <ChevronRight size={14} />
              <span>ATS Checker</span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#20382F] sm:text-4xl">
              ATS Resume Checker
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#778078] sm:text-base">
              Check your resume, identify improvement areas, and prepare a
              stronger application for your target role.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-[#DDE5DB] bg-white px-4 py-2 text-xs font-medium text-[#527D62] sm:self-center">
            <ShieldCheck size={16} />
            <span>Resume review workspace</span>
          </div>
        </header>

        {/* Intro banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#203D32] p-6 text-white sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-1 -top-10 h-44 w-44 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-[#D9A7B3]/10 blur-2xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-[#E7E9D9]">
              <Sparkles size={14} />
              Make your resume work harder
            </div>

            <h2 className="max-w-xl text-2xl font-semibold leading-snug sm:text-3xl">
              A clearer resume starts with knowing what to improve.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
              Review formatting, skills, keywords, and essential sections in
              one place. Add a job description to tailor your review to a
              specific opportunity.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/75">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#C9DDBD]" />
                Resume quality review
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#C9DDBD]" />
                Keyword guidance
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#C9DDBD]" />
                Actionable feedback
              </span>
            </div>
          </div>
        </section>

        {/* Upload and job description */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="rounded-3xl border border-[#E8E4DA] bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0E8] text-[#527D62]">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Upload your resume</h2>
                    <p className="mt-0.5 text-xs text-[#8A918B]">
                      Start with your latest version
                    </p>
                  </div>
                </div>
              </div>

              {resumeFile && (
                <button
                  onClick={handleReset}
                  className="rounded-lg p-2 text-[#929990] transition hover:bg-[#F8F0EF] hover:text-[#B85C55]"
                  title="Remove resume and reset"
                  aria-label="Remove resume and reset"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />

            {!resumeFile ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  handleFile(event.dataTransfer.files?.[0]);
                }}
                className={`mt-6 flex min-h-60 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${
                  isDragging
                    ? "border-[#527D62] bg-[#EDF3EA]"
                    : "border-[#D8DED5] bg-[#FBFCF9] hover:border-[#8CA893] hover:bg-[#F5F8F2]"
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF0E8] text-[#527D62]">
                  <Upload size={25} />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#34493D]">
                  Drop your resume here or browse files
                </p>
                <p className="mt-2 text-xs text-[#8A918B]">
                  PDF, DOC, or DOCX · Maximum 10 MB
                </p>
                <span className="mt-5 rounded-xl bg-[#527D62] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#3F6650]">
                  Choose resume
                </span>
              </button>
            ) : (
              <div className="mt-6 rounded-2xl border border-[#D9E5D8] bg-[#F7FAF5] p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#527D62] shadow-sm">
                    <FileCheck2 size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#34493D]">
                      {resumeFile.name}
                    </p>
                    <p className="mt-1 text-xs text-[#899187]">
                      {formatSize(resumeFile.size)} · Ready for review
                    </p>
                  </div>

                  <CheckCircle2 size={20} className="shrink-0 text-[#527D62]" />
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 text-sm font-medium text-[#527D62] hover:underline"
                >
                  Replace file
                </button>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#EED8D4] bg-[#FCF4F2] p-3 text-sm text-[#A34F49]">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#929990]">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#78947D]" />
              <p>
                Your resume is selected in this page. Real file parsing and
                analysis will be connected in a later step.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E8E4DA] bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8EDEF] text-[#B77D8B]">
                <BriefcaseBusiness size={20} />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Target job description</h2>
                <p className="mt-1 text-xs leading-5 text-[#8A918B]">
                  Optional · Make the review role-specific
                </p>
              </div>
            </div>

            <label
              htmlFor="job-description"
              className="mt-6 block text-sm font-medium text-[#536258]"
            >
              Paste the job description
            </label>

            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste the job responsibilities, required skills, qualifications, and keywords here..."
              className="mt-2 min-h-48 w-full resize-y rounded-2xl border border-[#E1E4DC] bg-[#FCFCFA] p-4 text-sm leading-6 text-[#34493D] outline-none transition placeholder:text-[#B0B5AE] focus:border-[#8CA893] focus:ring-4 focus:ring-[#527D62]/10"
            />

            <div className="mt-3 flex items-center justify-between text-xs text-[#969D95]">
              <span>{jobDescription.trim().length} characters</span>
              {jobDescription.trim().length > 0 && (
                <button
                  onClick={() => setJobDescription("")}
                  className="font-medium text-[#8B777A] hover:text-[#B85C55]"
                >
                  Clear text
                </button>
              )}
            </div>

            <div className="mt-5 rounded-xl bg-[#F8F5EF] p-3 text-xs leading-5 text-[#817D70]">
              <Target size={15} className="mr-2 inline-block text-[#B58A43]" />
              Adding a job description will allow the future analysis to compare
              your resume against role-specific requirements.
            </div>
          </div>
        </section>

        {/* Primary action */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E4DA] bg-white p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h3 className="font-semibold text-[#34493D]">
              Ready to review your resume?
            </h3>
            <p className="mt-1 text-sm text-[#8A918B]">
              {resumeFile
                ? `Selected: ${resumeFile.name}`
                : "Upload a resume to continue."}
            </p>
          </div>

          <button
            onClick={handleAnalyze}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#527D62] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3F6650] focus:outline-none focus:ring-4 focus:ring-[#527D62]/20"
          >
            <ScanSearch size={18} />
            Preview checker results
            <ChevronRight size={17} />
          </button>
        </section>

        {/* Clearly marked demo results */}
        {showResults && (
          <section
            id="ats-results"
            className="scroll-mt-6 space-y-6"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#F8EDEF] px-3 py-1.5 text-xs font-medium text-[#A66F7D]">
                  <Sparkles size={14} />
                  UI preview
                </div>
                <h2 className="text-2xl font-semibold text-[#20382F]">
                  Your resume review
                </h2>
                <p className="mt-1 text-sm text-[#818A80]">
                  Example results only — these are not calculated from your file.
                </p>
              </div>

              <button
                onClick={() => setShowResults(false)}
                className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E1E4DC] bg-white px-4 py-2.5 text-sm font-medium text-[#617064] transition hover:bg-[#F8F9F5]"
              >
                <X size={16} />
                Hide preview
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Score card */}
              <div className="rounded-3xl border border-[#E8E4DA] bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-[#657267]">
                  Sample ATS readiness score
                </p>

                <div className="mt-7 flex justify-center">
                  <div
                    className="relative flex h-48 w-48 items-center justify-center rounded-full"
                    style={{
                      background:
                        "conic-gradient(#527D62 0deg 288deg, #E9EDE5 288deg 360deg)",
                    }}
                  >
                    <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-5xl font-semibold tracking-tight text-[#263D32]">
                        80
                      </span>
                      <span className="mt-1 text-xs text-[#8A918B]">
                        out of 100
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-[#EDF4EB] p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#527D62]">
                    <CheckCircle2 size={17} />
                    Good starting point
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#6F7F70]">
                    This is illustrative sample data. Your actual score will
                    require resume text extraction and analysis.
                  </p>
                </div>

                <p className="mt-4 text-center text-xs leading-5 text-[#9A9F96]">
                  No score can guarantee how a particular employer&apos;s ATS
                  will rank your application.
                </p>
              </div>

              {/* Breakdown */}
              <div className="rounded-3xl border border-[#E8E4DA] bg-white p-6 shadow-sm lg:col-span-2">
                <h3 className="text-lg font-semibold text-[#34493D]">
                  Score breakdown
                </h3>
                <p className="mt-1 text-sm text-[#8A918B]">
                  Example category scores
                </p>

                <div className="mt-7 space-y-6">
                  {categories.map((category) => (
                    <div key={category.name}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-[#526257]">
                          {category.name}
                        </span>
                        <span
                          className="text-sm font-semibold"
                          style={{ color: scoreColor(category.score) }}
                        >
                          {category.score}/100
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EDF0E9]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${category.score}%`,
                            backgroundColor: scoreColor(category.score),
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-[#929990]">
                        {category.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feedback cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-[#E8E4DA] bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2E8] text-[#527D62]">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#34493D]">
                      What looks good
                    </h3>
                    <p className="text-xs text-[#8A918B]">
                      Sample strengths
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-4">
                  {[
                    "Clear section headings can help readers find information.",
                    "Consistent formatting can improve readability.",
                    "Relevant project details can demonstrate practical skills.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-[#667268]">
                      <CheckCircle2 size={17} className="mt-1 shrink-0 text-[#719477]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-[#E8E4DA] bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF1E5] text-[#B58A43]">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#34493D]">
                      Areas to improve
                    </h3>
                    <p className="text-xs text-[#8A918B]">
                      Sample recommendations
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-4">
                  {[
                    "Add measurable outcomes to relevant project or experience bullets.",
                    "Compare your skills with the target job requirements.",
                    "Check that contact information and essential sections are present.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-[#667268]">
                      <AlertCircle size={17} className="mt-1 shrink-0 text-[#B58A43]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {jobDescription.trim() && (
              <div className="rounded-3xl border border-[#E8E4DA] bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8EDEF] text-[#B77D8B]">
                    <Target size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#34493D]">
                      Job description match
                    </h3>
                    <p className="mt-1 text-xs text-[#8A918B]">
                      {jobDescription.trim().length} characters entered
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-[#778078]">
                  Your job description has been saved in this page&apos;s current
                  state. Keyword extraction and resume-to-job comparison are
                  not connected yet, so no match percentage is shown.
                </p>
              </div>
            )}

            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#E8E4DA] bg-[#F1EEE5] p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <RefreshCw size={19} className="mt-0.5 text-[#66816F]" />
                <div>
                  <p className="text-sm font-semibold text-[#34493D]">
                    Ready to connect real analysis?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#818A80]">
                    The next step is extracting your uploaded resume text and
                    calculating results from its actual content.
                  </p>
                </div>
              </div>

              <button
                onClick={handleReset}
                className="shrink-0 rounded-xl border border-[#D9DCCF] bg-white px-4 py-2.5 text-sm font-medium text-[#536258] transition hover:bg-[#F9FAF6]"
              >
                Start over
              </button>
            </div>
          </section>
        )}

        <footer className="pb-3 pt-1 text-center text-xs leading-5 text-[#9A9F96]">
          Velora ATS Checker · A resume review tool, not a guarantee of hiring
          outcomes.
        </footer>
      </div>
    </main>
  );
}