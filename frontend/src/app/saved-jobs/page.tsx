"use client";

import AppShell from "@/components/AppShell";
import JobCard from "@/components/JobCard";
import { jobs } from "@/data/jobs";
import { useSavedJobs } from "@/context/SavedJobsContext";
import { Bookmark } from "lucide-react";

export default function SavedJobsPage() {
  const { savedIds, toggleSave } = useSavedJobs();

  const list = jobs.filter((job) => savedIds.includes(job.id));

  return (
    <AppShell title="Saved Jobs">
      <div className="mb-7">
        <p className="text-sm font-semibold text-indigo-600">YOUR SHORTLIST</p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Saved Jobs
        </h1>

        <p className="mt-2 text-slate-500">
          Keep track of opportunities you want to explore.
        </p>
      </div>

      <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Bookmark size={17} />
        {list.length} saved opportunities
      </div>

      {list.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              saved
              onSave={toggleSave}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Bookmark className="mx-auto text-slate-300" size={36} />

          <h2 className="mt-3 font-semibold text-slate-800">
            No saved jobs yet
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Browse jobs and save the ones you like.
          </p>
        </div>
      )}
    </AppShell>
  );
}
