"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  FileText,
  Bookmark,
  TrendingUp,
  ArrowUpRight,
  BrainCircuit,
  MapPin,
  Clock,
  Sparkles,
  UploadCloud,
  ChevronRight,
  UserRound,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import { jobs } from "@/data/jobs";
import { useSavedJobs } from "@/context/SavedJobsContext";

export default function Dashboard() {
  const { savedIds } = useSavedJobs();
  const [name, setName] = useState("Vikas");
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );

    try {
      const stored = localStorage.getItem("jobscout-profile");
      if (stored) {
        const profile = JSON.parse(stored);
        if (typeof profile.name === "string" && profile.name.trim()) {
          setName(profile.name.trim().split(" ")[0]);
        }
      }
    } catch {
      console.error("Could not load profile name.");
    }
  }, []);

  const stats = [
    {
      label: "Available Demo Jobs",
      value: jobs.length.toString(),
      icon: BriefcaseBusiness,
      change: "Sample job listings",
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Saved Jobs",
      value: savedIds.length.toString(),
      icon: Bookmark,
      change: "Your shortlisted jobs",
      color: "text-violet-600 bg-violet-50",
    },
    {
      label: "Resume Score",
      value: "86%",
      icon: FileText,
      change: "Sample score · Demo",
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Interviews",
      value: "—",
      icon: TrendingUp,
      change: "Not connected yet",
      color: "text-orange-600 bg-orange-50",
    },
  ];

  return (
    <AppShell title="Dashboard">
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-slate-500">{today || "Your workspace"}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {name}! 👋
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Here is your career opportunity overview.
            </p>
          </div>

          <Link
            href="/resumes"
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
          >
            <UploadCloud size={18} />
            Upload Resume
          </Link>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{stat.label}</span>
                  <span className={`rounded-xl p-2 ${stat.color}`}>
                    <Icon size={20} />
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{stat.change}</p>
              </div>
            );
          })}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-700 to-blue-900 p-6 text-white sm:p-8">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-200">
              <Sparkles size={17} />
              AI POWERED CAREER INSIGHTS
            </div>

            <h2 className="mt-4 max-w-xl text-2xl font-bold sm:text-3xl">
              Your next opportunity is closer than you think.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100">
              Explore job listings, manage your resumes and discover
              opportunities that align with your technical skills.
            </p>

            <Link
              href="/recommendations"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-blue-50"
            >
              Explore AI Matches
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <BrainCircuit className="text-indigo-600" />
              <h2 className="font-bold text-slate-900">Resume Analysis</h2>
            </div>

            <div className="mt-7 flex items-center justify-center">
              <div className="flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-indigo-100 border-t-indigo-600">
                <div className="text-center">
                  <p className="text-4xl font-bold text-slate-900">86%</p>
                  <p className="text-xs text-slate-500">Demo score</p>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-sm text-slate-500">
              Live AI resume analysis will be available after backend
              integration.
            </p>

            <Link
              href="/resumes"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Manage Resumes
              <ChevronRight size={17} />
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="text-indigo-600" size={20} />
                <h2 className="text-lg font-bold text-slate-900">
                  Recommended Jobs
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Opportunities from the current demo job listings.
              </p>
            </div>

            <Link
              href="/jobs"
              className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View all jobs
              <ChevronRight size={17} />
            </Link>
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            {jobs.slice(0, 4).map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900">
                    {job.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">{job.company}</p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {job.type}
                    </span>
                    <span>{job.salary}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600">
                      {job.score}%
                    </p>
                    <p className="text-xs text-slate-500">Demo match score</p>
                  </div>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    View Job
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {jobs.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              No jobs available yet.
            </p>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Link
            href="/profile"
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm"
          >
            <span className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <UserRound size={22} />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-slate-900">
                Complete your profile
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Update your professional information.
              </span>
            </span>
            <ChevronRight className="text-slate-400" size={19} />
          </Link>

          <Link
            href="/saved-jobs"
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm"
          >
            <span className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Bookmark size={22} />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-slate-900">
                Your saved jobs
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Review your {savedIds.length} shortlisted opportunities.
              </span>
            </span>
            <ChevronRight className="text-slate-400" size={19} />
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
