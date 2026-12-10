"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  BriefcaseBusiness,
  Sparkles,
  FileText,
} from "lucide-react";
import AppShell from "@/components/AppShell";

const initial = [
  {
    id: 1,
    title: "New job matches found",
    body: "We found new opportunities that match your skills.",
    time: "Today",
    icon: BriefcaseBusiness,
    unread: true,
  },
  {
    id: 2,
    title: "Resume analysis reminder",
    body: "Review your resume to improve your ATS readiness.",
    time: "Yesterday",
    icon: FileText,
    unread: true,
  },
  {
    id: 3,
    title: "AI recommendations updated",
    body: "Your recommended opportunities have been refreshed.",
    time: "2 days ago",
    icon: Sparkles,
    unread: false,
  },
];

export default function NotificationsPage() {
  const [readIds, setReadIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("jobscout-read-notifications");

      if (stored) {
        const parsed: unknown = JSON.parse(stored);

        if (
          Array.isArray(parsed) &&
          parsed.every((id) => typeof id === "number")
        ) {
          setReadIds(parsed);
        }
      }
    } catch {
      console.error("Could not load notification status.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(
          "jobscout-read-notifications",
          JSON.stringify(readIds)
        );
      } catch {
        console.error("Could not save notification status.");
      }
    }
  }, [readIds, hydrated]);

  const markAsRead = (id: number) => {
    setReadIds((current) =>
      current.includes(id) ? current : [...current, id]
    );
  };

  const markAllAsRead = () => {
    setReadIds(initial.map((item) => item.id));
  };

  const unread = initial.filter((item) => !readIds.includes(item.id)).length;

  return (
    <AppShell title="Notifications">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Notifications
          </h1>
          <p className="mt-2 text-slate-500">
            Stay updated with your job search activity.
          </p>
        </div>

        <button
          onClick={markAllAsRead}
          disabled={!hydrated || unread === 0}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <CheckCheck size={17} />
          Mark all as read
        </button>
      </div>

      <div className="mb-5 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
        <Bell className="mr-2 inline" size={17} />
        {unread} unread notifications
      </div>

      <div className="space-y-3">
        {initial.map((item) => {
          const Icon = item.icon;
          const isUnread = !readIds.includes(item.id);

          return (
            <div
              key={item.id}
              className={`flex gap-4 rounded-2xl border bg-white p-5 ${
                isUnread ? "border-indigo-200" : "border-slate-200"
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={20} />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <span className="text-xs text-slate-400">{item.time}</span>
                </div>

                <p className="mt-1 text-sm text-slate-500">{item.body}</p>

                {isUnread && (
                  <button
                    onClick={() => markAsRead(item.id)}
                    className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Mark as read
                  </button>
                )}

                {!isUnread && (
                  <p className="mt-3 text-xs font-medium text-slate-400">
                    Read
                  </p>
                )}
              </div>

              {isUnread && (
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
              )}
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
