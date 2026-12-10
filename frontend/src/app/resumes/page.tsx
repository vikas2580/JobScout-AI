
"use client";

import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import * as mammoth from "mammoth";

import { useRef, useState } from "react";
import { usePersistentResumes } from "@/hooks/usePersistentResumes";
import AppShell from "@/components/AppShell";
import {
  UploadCloud,
  FileText,
  Download,
  Trash2,
  Star,
  Search,
  Sparkles,
  CheckCircle2,
  MoreVertical,
  X,
  Eye,
  FileUp,
  ChartNoAxesCombined,
  BrainCircuit,
  BriefcaseBusiness,
  Target,
} from "lucide-react";

type Resume = {
  id: number;
  name: string;
  size: string;
  date: string;
  score: number;
  isDefault: boolean;
  file?: File;
};

const initialResumes: Resume[] = [
  {
    id: 1,
    name: "Vikas_Chaurasiya_Resume.pdf",
    size: "245 KB",
    date: "Dec 08, 2026",
    score: 86,
    isDefault: true,
  },
  {
    id: 2,
    name: "Full_Stack_Developer_Resume.pdf",
    size: "198 KB",
    date: "Dec 05, 2026",
    score: 78,
    isDefault: false,
  },
];


const SKILL_CATALOG = [
  "Ruby", "Ruby on Rails", "JavaScript", "TypeScript", "React",
  "Next.js", "Node.js", "Python", "Django", "FastAPI", "Java",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "AWS", "Azure",
  "Docker", "Kubernetes", "Git", "REST API", "GraphQL",
  "Machine Learning", "Deep Learning", "Generative AI", "RAG",
  "LangChain", "HTML", "CSS", "Tailwind CSS", "RSpec", "Pytest"
];

async function extractResumeText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const fileName = file.name.toLowerCase();

  if (file.type === "application/pdf" || fileName.endsWith(".pdf")) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
    }).promise;

    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      const pageText = content.items
        .filter((item): item is typeof item & { str: string } => "str" in item)
        .map((item) => item.str)
        .join(" ");

      pages.push(pageText);
    }

    return pages.join("\n");
  }

  if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    fileName.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  throw new Error("Unsupported file format. Please upload a PDF or DOCX file.");
}

function analyzeResumeText(text: string) {
  const normalized = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean);
  const skills = SKILL_CATALOG.filter((skill) =>
    normalized.includes(skill.toLowerCase())
  );

  const sections = [
    { name: "Contact information", found: /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text) },
    { name: "Professional experience", found: /experience|employment|work history/i.test(text) },
    { name: "Education", found: /education|academic|qualification/i.test(text) },
    { name: "Skills", found: /skills|technical expertise|competencies/i.test(text) },
    { name: "Projects", found: /projects|portfolio|key assignments/i.test(text) },
  ];

  const actionVerbs = [
    "developed", "built", "implemented", "designed", "managed",
    "created", "improved", "optimized", "led", "delivered",
    "automated", "integrated", "maintained", "deployed"
  ];

  const actionVerbCount = actionVerbs.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, "i").test(text)
  ).length;

  const sectionScore = sections.filter((section) => section.found).length * 10;
  const skillScore = Math.min(skills.length * 2, 20);
  const contactScore = sections[0].found ? 10 : 0;
  const actionScore = Math.min(actionVerbCount * 2, 10);
  const lengthScore = words.length >= 250 && words.length <= 1000 ? 10 :
    words.length >= 150 ? 6 : 2;

  const score = Math.min(
    100,
    sectionScore + skillScore + contactScore + actionScore + lengthScore
  );

  const suggestions = sections
    .filter((section) => !section.found)
    .map((section) => `Add a clear ${section.name} section.`);

  if (words.length < 250) {
    suggestions.push("Add more relevant details about your experience and projects.");
  }
  if (actionVerbCount < 3) {
    suggestions.push("Use more action verbs to describe your achievements.");
  }
  if (skills.length < 5) {
    suggestions.push("Include more relevant technical skills that match your target role.");
  }

  return {
    score,
    skills,
    sections,
    suggestions,
    wordCount: words.length,
    actionVerbCount,
    text,
  };
}

function calculateJobMatch(resumeText: string, jobDescription: string) {
  const normalize = (value: string) => value.toLowerCase();
  const jobKeywords = SKILL_CATALOG.filter((skill) =>
    normalize(jobDescription).includes(normalize(skill))
  );

  const resume = normalize(resumeText);
  const matched = jobKeywords.filter((skill) =>
    resume.includes(normalize(skill))
  );
  const missing = jobKeywords.filter((skill) => !resume.includes(normalize(skill)));

  const score = jobKeywords.length
    ? Math.round((matched.length / jobKeywords.length) * 100)
    : 0;

  return { score, matched, missing, total: jobKeywords.length };
}

export default function ResumesPage() {
  const [resumes, setResumes, resumesLoaded] = usePersistentResumes<Resume[]>(initialResumes);
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<number | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [showJobMatch, setShowJobMatch] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [analysisResult, setAnalysisResult] = useState<ReturnType<typeof analyzeResumeText> | null>(null);
  const [jobMatchResult, setJobMatchResult] = useState<ReturnType<typeof calculateJobMatch> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedAnalysisResume = resumes.find(
    (resume) => resume.id === selectedAnalysisId
  );

  const openAnalysis = async (id: number) => {
    const resume = resumes.find((item) => item.id === id);

    setSelectedAnalysisId(id);
    setShowJobMatch(false);
    setJobDescription("");
    setJobMatchResult(null);
    setAnalysisResult(null);
    setAnalysisError("");

    if (!resume?.file) {
      setAnalysisError("This sample resume has no uploaded file. Upload your own PDF or DOCX to analyze its contents.");
      return;
    }

    setAnalysisLoading(true);

    try {
      const extractedText = await extractResumeText(resume.file);

      if (!extractedText.trim()) {
        throw new Error("No readable text was found. If this is a scanned PDF, OCR support will be needed.");
      }

      const result = analyzeResumeText(extractedText);
      setAnalysisResult(result);
      setResumes((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, score: result.score } : item
        )
      );
    } catch (error) {
      setAnalysisError(
        error instanceof Error ? error.message : "Could not analyze this resume."
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;

    const validFiles = Array.from(files).filter((file) => {
      const valid = file.type === "application/pdf" ||
        file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

      if (!valid) setMessage("Only PDF and DOCX files are supported.");
      if (file.size > 5 * 1024 * 1024) {
        setMessage("File size must be less than 5 MB.");
        return false;
      }
      return valid;
    });

    const newResumes = validFiles.map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      size: `${(file.size / 1024).toFixed(0)} KB`,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
      score: 0,
      isDefault: false,
      file,
    }));

    if (newResumes.length) {
      setResumes((prev) => [...newResumes, ...prev]);
      setMessage(`${newResumes.length} resume(s) added successfully.`);
    }
  };

  const deleteResume = (id: number) => {
    setResumes((prev) => {
      const remaining = prev.filter((resume) => resume.id !== id);
      if (prev.find((resume) => resume.id === id)?.isDefault && remaining.length) {
        remaining[0].isDefault = true;
      }
      return remaining;
    });
  };

  const setDefault = (id: number) => {
    setResumes((prev) =>
      prev.map((resume) => ({ ...resume, isDefault: resume.id === id }))
    );
  };

  const previewResume = (resume: Resume) => {
    if (resume.file && resume.file.type === "application/pdf") {
      const url = URL.createObjectURL(resume.file);
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    setMessage("Preview is available for uploaded PDF files only.");
  };

  const filteredResumes = resumes.filter((resume) =>
    resume.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell title="My Resumes">
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-600">Workspace / Resumes</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              My Resumes
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your resumes and prepare for your next opportunity.
            </p>
          </div>

          <button
            onClick={() => inputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            <UploadCloud size={18} /> Upload Resume
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          multiple
          className="hidden"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        {message && (
          <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700">
            {message}
            <button onClick={() => setMessage("")}><X size={16} /></button>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Total Resumes</span>
              <FileText className="text-indigo-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{resumes.length}</p>
            <p className="mt-1 text-xs text-slate-400">Uploaded documents</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Default Resume</span>
              <Star className="text-amber-500" size={21} />
            </div>
            <p className="mt-3 text-lg font-bold text-slate-900">Selected</p>
            <p className="mt-1 text-xs text-slate-400">Used for job matching</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Average AI Score</span>
              <Sparkles className="text-violet-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {resumes.length
                ? Math.round(resumes.reduce((sum, item) => sum + item.score, 0) / resumes.length)
                : 0}%
            </p>
            <p className="mt-1 text-xs text-slate-400">Demo score, not live analysis</p>
          </div>
        </section>

        <section
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
            dragging
              ? "border-indigo-500 bg-indigo-50"
              : "border-indigo-200 bg-white"
          }`}
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileUp size={28} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Drop your resume here
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Upload PDF or DOCX files. Maximum file size: 5 MB.
          </p>
          <button
            onClick={() => inputRef.current?.click()}
            className="mt-5 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse Files
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your Documents</h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage your uploaded resumes.
              </p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search resumes..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 sm:w-64"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {filteredResumes.map((resume) => (
              <div
                key={resume.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-indigo-200 hover:bg-slate-50 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
                    <FileText size={24} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-slate-800">
                        {resume.name}
                      </h3>
                      {resume.isDefault && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {resume.size} · Uploaded {resume.date}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                    <Sparkles size={14} />
                    {resume.score ? `${resume.score}% AI Score` : "Not analyzed"}
                  </div>
                  <button
                    onClick={() => openAnalysis(resume.id)}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    title="Analyze resume"
                  >
                    <Sparkles size={15} />
                    Analyze
                  </button>
                  <button
                    title="Preview"
                    onClick={() => previewResume(resume)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-white hover:text-indigo-600"
                  >
                    <Eye size={17} />
                  </button>
                  <button
                    title="Set as default"
                    onClick={() => setDefault(resume.id)}
                    className={`rounded-lg border p-2 ${
                      resume.isDefault
                        ? "border-amber-200 bg-amber-50 text-amber-500"
                        : "border-slate-200 text-slate-400 hover:text-amber-500"
                    }`}
                  >
                    <Star size={17} fill={resume.isDefault ? "currentColor" : "none"} />
                  </button>
                  <button
                    title="Delete"
                    onClick={() => deleteResume(resume.id)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}

            {filteredResumes.length === 0 && (
              <div className="py-12 text-center">
                <FileText className="mx-auto text-slate-300" size={36} />
                <p className="mt-3 font-medium text-slate-700">No resumes found</p>
                <p className="mt-1 text-sm text-slate-400">
                  Try another search or upload a resume.
                </p>
              </div>
            )}
          </div>
        </section>

        {selectedAnalysisResume && (
          <section className="space-y-6 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm md:p-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <div className="flex items-center gap-2 text-indigo-600">
                  <Sparkles size={20} />
                  <span className="text-sm font-semibold">AI Resume Analysis</span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selectedAnalysisResume.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Sample analysis preview. Actual AI analysis will be enabled after backend integration.
                </p>
              </div>
              <button
                onClick={() => setSelectedAnalysisId(null)}
                className="w-fit rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Close analysis
              </button>
            </div>

            {analysisLoading && (
              <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
                Extracting text and analyzing your uploaded resume...
              </div>
            )}
            {analysisError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                {analysisError}
              </div>
            )}
            {analysisResult && (
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span>{analysisResult.wordCount} words extracted</span>
                <span>{analysisResult.sections.filter((section) => section.found).length}/5 resume sections detected</span>
                <span>{analysisResult.actionVerbCount} action verbs detected</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-indigo-50 p-5">
                <div className="flex items-center gap-2 text-indigo-700">
                  <ChartNoAxesCombined size={19} />
                  <span className="text-sm font-semibold">Sample ATS Score</span>
                </div>
                <p className="mt-3 text-4xl font-bold text-indigo-700">{analysisResult ? `${analysisResult.score}/100` : "--/100"}</p>
                <p className="mt-2 text-xs text-indigo-600">
                  Calculated from extracted resume text using a rule-based checklist.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 text-slate-700">
                  <BrainCircuit size={19} />
                  <span className="text-sm font-semibold">Skills detected (sample)</span>
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900">{analysisResult?.skills.length ?? 0}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Skills found in the uploaded document.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 text-slate-700">
                  <Target size={19} />
                  <span className="text-sm font-semibold">Improvement areas</span>
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900">{analysisResult?.suggestions.length ?? 0}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Suggestions based on the extracted document.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900">Skills overview (sample)</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {analysisResult?.skills.length ? analysisResult.skills.map((skill) => (
                    <span key={skill} className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                      {skill}
                    </span>
                  )) : (
                    <p className="text-sm text-slate-500">No catalogued skills detected in the extracted text.</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900">Suggested improvement areas (sample)</h3>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  {analysisResult?.suggestions.map((suggestion) => (
                    <li key={suggestion} className="flex gap-2">
                      <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
                      {suggestion}
                    </li>
                  ))}
                  {analysisResult && analysisResult.suggestions.length === 0 && (
                    <li className="text-emerald-700">No basic checklist gaps detected. Review the resume manually before applying.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness size={19} className="text-indigo-600" />
                <h3 className="font-semibold text-slate-900">Job Description Matching</h3>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Paste a job description to preview the matching interface.
              </p>
              <textarea
                value={jobDescription}
                onChange={(event) => {
                  setJobDescription(event.target.value);
                  setShowJobMatch(false);
                }}
                rows={5}
                placeholder="Paste the job description here..."
                className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
              />
              <button
                disabled={!jobDescription.trim()}
                onClick={() => {
                  if (!analysisResult) return;
                  setJobMatchResult(calculateJobMatch(analysisResult.text, jobDescription));
                  setShowJobMatch(true);
                }}
                className="mt-3 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Preview sample match
              </button>

              {showJobMatch && (
                <div className="mt-4 rounded-xl bg-violet-50 p-4">
                  <p className="font-semibold text-violet-800">
                    Keyword match: {jobMatchResult?.score ?? 0}%
                  </p>
                  <p className="mt-1 text-xs text-violet-700">
                    Matched {jobMatchResult?.matched.length ?? 0} of {jobMatchResult?.total ?? 0} recognized technical keywords. This is a keyword comparison, not an AI suitability assessment.
                  </p>
                  {jobMatchResult && jobMatchResult.matched.length > 0 && (
                    <p className="mt-3 text-sm text-violet-800">
                      **Matched:** {jobMatchResult.matched.join(", ")}
                    </p>
                  )}
                  {jobMatchResult && jobMatchResult.missing.length > 0 && (
                    <p className="mt-2 text-sm text-violet-800">
                      **Not found in resume:** {jobMatchResult.missing.join(", ")}
                    </p>
                  )}
                  {jobMatchResult && jobMatchResult.total === 0 && (
                    <p className="mt-2 text-sm text-violet-800">
                      No recognized technical keywords were found in this job description.
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={20} />
              <h2 className="text-lg font-bold">Your next step: AI-powered resume insights</h2>
            </div>
            <p className="mt-2 max-w-xl text-sm text-indigo-100">
              This page currently shows sample analysis data. Real PDF/DOCX parsing, ATS scoring, skill extraction and job matching require backend AI integration.
            </p>
          </div>
          <span className="w-fit rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold">
            Demo mode
          </span>
        </section>
      </div>
    </AppShell>
  );
}
