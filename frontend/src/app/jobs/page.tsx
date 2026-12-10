"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  BriefcaseBusiness,
  RotateCcw,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import JobCard from "@/components/JobCard";
import { jobs } from "@/data/jobs";
import { useSavedJobs } from "@/context/SavedJobsContext";

type SortOption = "newest" | "salary-high" | "match-high";

function getSalaryValue(salary: string) {
  const values = salary.match(/\d+(?:\.\d+)?/g)?.map(Number) || [];
  return values.length ? Math.max(...values) : 0;
}

function getExperienceRange(experience: string) {
  const values = experience.match(/\d+/g)?.map(Number) || [];
  return {
    minimum: values[0] ?? 0,
    maximum: values[1] ?? values[0] ?? 0,
  };
}

function getPostedDays(posted: string) {
  if (posted.toLowerCase() === "today") return 0;
  const match = posted.match(/\d+/);
  return match ? Number(match[0]) : 999;
}

export default function JobsPage() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("all");
  const [type, setType] = useState("all");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minimumSalary, setMinimumSalary] = useState("0");
  const [experience, setExperience] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("match-high");

  const { isSaved, toggleSave } = useSavedJobs();

  const locations = useMemo(
    () => [...new Set(jobs.map((job) => job.location))],
    []
  );

  const jobTypes = useMemo(
    () => [...new Set(jobs.map((job) => job.type))],
    []
  );

  const filtered = useMemo(() => {
    const result = jobs.filter((job) => {
      const text = [
        job.title,
        job.company,
        job.location,
        job.type,
        job.salary,
        job.experience,
        job.description,
        ...job.skills,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(query.trim().toLowerCase());

      const matchesLocation =
        location === "all" || job.location === location;

      const matchesType = type === "all" || job.type === type;

      const matchesRemote = !remoteOnly || job.location === "Remote";

      const matchesSalary =
        getSalaryValue(job.salary) >= Number(minimumSalary);

      const range = getExperienceRange(job.experience);

      let matchesExperience = true;

      if (experience === "0-2") {
        matchesExperience = range.minimum <= 2;
      } else if (experience === "2-4") {
        matchesExperience = range.maximum >= 2 && range.minimum <= 4;
      } else if (experience === "3-5") {
        matchesExperience = range.maximum >= 3 && range.minimum <= 5;
      } else if (experience === "5+") {
        matchesExperience = range.maximum >= 5;
      }

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesRemote &&
        matchesSalary &&
        matchesExperience
      );
    });

    return result.sort((a, b) => {
      if (sortBy === "salary-high") {
        return getSalaryValue(b.salary) - getSalaryValue(a.salary);
      }

      if (sortBy === "newest") {
        return getPostedDays(a.posted) - getPostedDays(b.posted);
      }

      return b.score - a.score;
    });
  }, [
    query,
    location,
    type,
    remoteOnly,
    minimumSalary,
    experience,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery("");
    setLocation("all");
    setType("all");
    setRemoteOnly(false);
    setMinimumSalary("0");
    setExperience("all");
    setSortBy("match-high");
  };

  const activeFilters = [
    location !== "all",
    type !== "all",
    remoteOnly,
    minimumSalary !== "0",
    experience !== "all",
  ].filter(Boolean).length;

  return (
    <AppShell title="Find Jobs">
      <div className="space-y-6">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            OPPORTUNITIES
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Find your next opportunity
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Discover jobs that match your skills, experience and career goals.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex items-center gap-2">
            <Search size={19} className="text-indigo-600" />
            <h2 className="font-bold text-slate-900">Search opportunities</h2>
          </div>

          <div className="relative mt-4">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={19}
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search job title, company, skill or keyword..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={19} className="text-indigo-600" />
              <h2 className="font-bold text-slate-900">Advanced filters</h2>
              {activeFilters > 0 && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                  {activeFilters} active
                </span>
              )}
            </div>

            <button
              onClick={resetFilters}
              className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <RotateCcw size={15} />
              Reset all filters
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                <MapPin size={14} />
                Location
              </label>
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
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
              <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                <BriefcaseBusiness size={14} />
                Employment type
              </label>
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All employment types</option>
                {jobTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Minimum salary (LPA)
              </label>
              <select
                value={minimumSalary}
                onChange={(event) => setMinimumSalary(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="0">Any salary</option>
                <option value="5">₹5 LPA or more</option>
                <option value="8">₹8 LPA or more</option>
                <option value="10">₹10 LPA or more</option>
                <option value="12">₹12 LPA or more</option>
                <option value="15">₹15 LPA or more</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Experience
              </label>
              <select
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">Any experience</option>
                <option value="0-2">0–2 years</option>
                <option value="2-4">2–4 years</option>
                <option value="3-5">3–5 years</option>
                <option value="5+">5+ years</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Sort jobs by
              </label>
              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="match-high">Highest match</option>
                <option value="newest">Newest first</option>
                <option value="salary-high">Highest salary</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(event) => setRemoteOnly(event.target.checked)}
                className="h-4 w-4 accent-indigo-600"
              />
              <span>
                <span className="block font-semibold">Remote jobs only</span>
                <span className="text-xs text-slate-400">
                  Show remote opportunities
                </span>
              </span>
            </label>
          </div>
        </section>

        <section>
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Available opportunities
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Showing {filtered.length} of {jobs.length} sample jobs
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
              Demo job listings
            </span>
          </div>

          {filtered.length > 0 ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {filtered.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  saved={isSaved(job.id)}
                  onSave={toggleSave}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Search className="mx-auto text-slate-300" size={38} />
              <h3 className="mt-3 font-semibold text-slate-800">
                No jobs found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search terms or filters.
              </p>
              <button
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
