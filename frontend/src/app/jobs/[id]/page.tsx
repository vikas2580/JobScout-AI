
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  Bookmark,
  MapPin,
  BriefcaseBusiness,
  Sparkles,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { jobs } from "@/data/jobs";
import { useSavedJobs } from "@/context/SavedJobsContext";

function JobDetailsContent() {
  const params = useParams();
  const job = jobs.find((item) => item.id === String(params.id));
  const { isSaved, toggleSave } = useSavedJobs();
  const saved = job ? isSaved(job.id) : false;

  return (
    <AppShell title="Job Details">
      <Link
        href="/jobs"
        className="mb-6 inline-flex items-center gap-2 text-sm text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to jobs
      </Link>

      {!job ? (
        <div className="rounded-2xl bg-white p-10 text-center">
          Job not found.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-xl font-bold text-indigo-700">
                {job.company[0]}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {job.title}
                </h1>
                <p className="mt-1 text-slate-500">{job.company}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500">
              <span className="flex gap-1">
                <MapPin size={16} />
                {job.location}
              </span>
              <span className="flex gap-1">
                <BriefcaseBusiness size={16} />
                {job.experience}
              </span>
              <span>{job.type}</span>
            </div>

            <hr className="my-7" />

            <h2 className="text-lg font-bold">Job description</h2>
            <p className="mt-3 leading-7 text-slate-600">
              {job.description}
            </p>

            <h2 className="mt-7 text-lg font-bold">Required skills</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>

            <h2 className="mt-7 text-lg font-bold">
              About this opportunity
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              This is a sample job listing for the JobScout AI frontend
              demonstration. Application submission will be enabled after
              backend integration.
            </p>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Salary range</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {job.salary}
            </p>

            <div className="my-5 rounded-xl bg-emerald-50 p-4">
              <div className="flex items-center gap-2 font-semibold text-emerald-700">
                <Sparkles size={17} />
                AI Match Score
              </div>
              <p className="mt-2 text-3xl font-bold text-emerald-700">
                {job.score}%
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Sample match score
              </p>
            </div>

            <button
              onClick={() => job && toggleSave(job.id)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <Bookmark
                size={17}
                fill={saved ? "currentColor" : "none"}
              />
              {saved ? "Saved" : "Save job"}
            </button>

            <button
              disabled
              className="mt-3 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white opacity-60"
            >
              Apply (coming soon)
            </button>
          </aside>
        </div>
      )}
    </AppShell>
  );
}

export default function JobDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading job details...
        </div>
      }
    >
      <JobDetailsContent />
    </Suspense>
  );
}
