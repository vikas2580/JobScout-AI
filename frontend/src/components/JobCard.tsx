"use client";

import Link from "next/link";
import { Bookmark, MapPin, BriefcaseBusiness, Clock3 } from "lucide-react";

type Job = {
  id: string; title: string; company: string; location: string;
  type: string; salary: string; experience: string; skills: string[];
  score: number; posted: string; description: string;
};

export default function JobCard({
  job, saved, onSave
}: { job: Job; saved: boolean; onSave: (id: string) => void }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-700">{job.company[0]}</div>
          <div className="min-w-0">
            <Link href={`/jobs/${job.id}`} className="font-bold text-slate-900 hover:text-indigo-700">{job.title}</Link>
            <p className="text-sm text-slate-500">{job.company}</p>
          </div>
        </div>
        <button onClick={() => onSave(job.id)} aria-label="Save job" className={`rounded-lg border p-2 ${saved ? "border-indigo-200 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-400 hover:text-indigo-600"}`}>
          <Bookmark size={18} fill={saved ? "currentColor" : "none"}/>
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><MapPin size={14}/>{job.location}</span>
        <span className="flex items-center gap-1"><BriefcaseBusiness size={14}/>{job.experience}</span>
        <span className="flex items-center gap-1"><Clock3 size={14}/>{job.posted}</span>
      </div>
      <p className="mt-4 text-sm text-slate-600">{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">{job.skills.map(skill => <span key={skill} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600">{skill}</span>)}</div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div><p className="font-bold text-slate-900">{job.salary}</p><p className="text-xs text-slate-400">{job.type}</p></div>
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-700">{job.score}% match</span>
          <Link href={`/jobs/${job.id}`} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">View job</Link>
        </div>
      </div>
    </article>
  );
}
