"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import JobCard from "@/components/JobCard";
import { jobs } from "@/data/jobs";
import { useSavedJobs } from "@/context/SavedJobsContext";
import {
  Sparkles,
  Search,
  SlidersHorizontal,
  Target,
  BriefcaseBusiness,
  Bookmark,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
} from "lucide-react";

type Job = (typeof jobs)[number];

const PROFILE_SKILLS = [
  "Ruby on Rails",
  "React",
  "TypeScript",
  "Python",
  "FastAPI",
  "PostgreSQL",
  "AWS",
  "LLM",
  "RAG",
  "Redis",
  "Node.js",
  "REST API",
  "Docker",
  "RSpec",
  "OpenAI",
];

function normalizeSkill(skill: string) {
  const value = skill.toLowerCase().trim();

  const aliases: Record<string, string> = {
    "react.js": "react",
    "ruby": "ruby on rails",
    "rails": "ruby on rails",
    "tailwind": "tailwind css",
    "rest apis": "rest api",
    "open ai": "openai",
  };

  return aliases[value] || value;
}

function getSkillMatch(job: Job) {
  const profile = PROFILE_SKILLS.map(normalizeSkill);
  const required = job.skills.map(normalizeSkill);

  const matched = job.skills.filter((skill) =>
    profile.includes(normalizeSkill(skill))
  );

  const missing = job.skills.filter(
    (skill) => !profile.includes(normalizeSkill(skill))
  );

  const score = required.length
    ? Math.round((matched.length / required.length) * 100)
    : 0;

  return { score, matched, missing };
}

function matchesExperience(experience: string, filter: string) {
  if (filter === "all") return true;

  const numbers = experience.match(/\d+/g)?.map(Number) || [];
  if (!numbers.length) return false;

  const minimum = numbers[0];
  const maximum = numbers[1] ?? minimum;

  if (filter === "2-4") return maximum >= 2 && minimum <= 4;
  if (filter === "3-5") return maximum >= 3 && minimum <= 5;
  if (filter === "5+") return maximum >= 5;

  return true;
}

export default function RecommendationsPage() {
  const { savedIds, toggleSave } = useSavedJobs();

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("all");
  const [jobType, setJobType] = useState("all");
  const [experience, setExperience] = useState("all");
  const [minimumMatch, setMinimumMatch] = useState("0");
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  const locations = useMemo(
    () => [...new Set(jobs.map((job) => job.location))],
    []
  );

  const jobTypes = useMemo(
    () => [...new Set(jobs.map((job) => job.type))],
    []
  );

  const recommendations = useMemo(() => {
    return jobs
      .map((job) => ({
        job,
        ...getSkillMatch(job),
      }))
      .filter(({ job, score }) => {
        const query = search.toLowerCase().trim();

        const matchesSearch =
          !query ||
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.location.toLowerCase().includes(query) ||
          job.skills.some((skill) => skill.toLowerCase().includes(query));

        const matchesLocation =
          location === "all" ||
          job.location.toLowerCase() === location.toLowerCase();

        const matchesType = jobType === "all" || job.type === jobType;

        const matchesScore = score >= Number(minimumMatch);

        return (
          matchesSearch &&
          matchesLocation &&
          matchesType &&
          matchesExperience(job.experience, experience) &&
          matchesScore
        );
      })
      .sort((a, b) => b.score - a.score);
  }, [search, location, jobType, experience, minimumMatch]);

  const averageMatch = recommendations.length
    ? Math.round(
        recommendations.reduce((sum, item) => sum + item.score, 0) /
          recommendations.length
      )
    : 0;

  const strongMatches = recommendations.filter(
    (item) => item.score >= 70
  ).length;

  const resetFilters = () => {
    setSearch("");
    setLocation("all");
    setJobType("all");
    setExperience("all");
    setMinimumMatch("0");
  };

  return (
    <AppShell title="AI Recommendations">
      <div className="space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white md:p-8">
          <div className="flex items-center gap-2">
            <Sparkles size={23} />
            <span className="text-sm font-semibold text-indigo-100">
              PERSONALIZED CAREER MATCHES
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold md:text-3xl">
            AI Job Recommendations
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
            Discover opportunities that match your technical skills,
            experience and career interests.
          </p>

          <p className="mt-4 text-xs text-indigo-200">
            Current recommendations use a local skill profile and sample job
            listings. Live AI recommendations will be connected through the
            backend later.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Matching Jobs</span>
              <BriefcaseBusiness className="text-indigo-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {recommendations.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Based on active filters
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Average Skill Match</span>
              <Target className="text-emerald-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {averageMatch}%
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Across filtered jobs
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Saved Jobs</span>
              <Bookmark className="text-violet-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {savedIds.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Your shortlisted opportunities
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={19} className="text-indigo-600" />
              <h2 className="font-bold text-slate-900">Find your best match</h2>
            </div>

            <button
              onClick={resetFilters}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Reset filters
            </button>
          </div>

          <div className="relative mt-5">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search job title, company, location or skill..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Location
              </label>
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All locations</option>
                {locations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Job Type
              </label>
              <select
                value={jobType}
                onChange={(event) => setJobType(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All job types</option>
                {jobTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Experience
              </label>
              <select
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All experience levels</option>
                <option value="2-4">2–4 years</option>
                <option value="3-5">3–5 years</option>
                <option value="5+">5+ years</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Minimum Skill Match
              </label>
              <select
                value={minimumMatch}
                onChange={(event) => setMinimumMatch(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="0">Any match</option>
                <option value="40">40% or higher</option>
                <option value="60">60% or higher</option>
                <option value="80">80% or higher</option>
              </select>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Recommended for you
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Sorted by matching technical skills.
              </p>
            </div>

            <span className="text-sm font-medium text-slate-500">
              {recommendations.length} opportunities found
            </span>
          </div>

          {recommendations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
              <Search className="mx-auto text-slate-300" size={35} />
              <h3 className="mt-3 font-semibold text-slate-800">
                No matching jobs found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filters.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {recommendations.map(({ job, score, matched, missing }) => {
                const cardJob = { ...job, score };
                const expanded = expandedJobId === job.id;

                return (
                  <div key={job.id} className="space-y-2">
                    <JobCard
                      job={cardJob}
                      saved={savedIds.includes(job.id)}
                      onSave={toggleSave}
                    />

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <button
                        onClick={() =>
                          setExpandedJobId(expanded ? null : job.id)
                        }
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2">
                          <Target size={16} className="text-indigo-600" />
                          Skill match breakdown
                        </span>
                        {expanded ? (
                          <ChevronUp size={17} />
                        ) : (
                          <ChevronDown size={17} />
                        )}
                      </button>

                      {expanded && (
                        <div className="grid gap-4 border-t border-slate-100 p-4 sm:grid-cols-2">
                          <div>
                            <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={15} />
                              Matched skills ({matched.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {matched.length ? (
                                matched.map((skill) => (
                                  <span
                                    key={skill}
                                    className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-700"
                                  >
                                    {skill}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-400">
                                  No matching skills found.
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-rose-700">
                              <XCircle size={15} />
                              Skills to develop ({missing.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {missing.length ? (
                                missing.map((skill) => (
                                  <span
                                    key={skill}
                                    className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700"
                                  >
                                    {skill}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-emerald-600">
                                  All listed job skills match your profile.
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-slate-400 sm:col-span-2">
                            Estimated skill coverage: {matched.length} of{" "}
                            {job.skills.length} required skills. This is a
                            local profile comparison, not a live AI assessment.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
