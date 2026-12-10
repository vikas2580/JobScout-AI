"use client";

import { useEffect, useState } from "react";
import { UserRound, Save } from "lucide-react";
import AppShell from "@/components/AppShell";

type ProfileData = {
  name: string;
  email: string;
  role: string;
  location: string;
};

const defaultProfile: ProfileData = {
  name: "Vikas Chaurasiya",
  email: "vikas@example.com",
  role: "Full Stack Developer",
  location: "Indore, India",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [message, setMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("jobscout-profile");

      if (stored) {
        const parsed = JSON.parse(stored);
        if (
          parsed &&
          typeof parsed.name === "string" &&
          typeof parsed.email === "string" &&
          typeof parsed.role === "string" &&
          typeof parsed.location === "string"
        ) {
          setProfile(parsed);
        }
      }
    } catch {
      console.error("Could not load profile data.");
    } finally {
      setHydrated(true);
    }
  }, []);

  const updateField = (field: keyof ProfileData, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
    setMessage("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      localStorage.setItem("jobscout-profile", JSON.stringify(profile));
      setMessage("Profile changes saved successfully.");
    } catch {
      setMessage("Unable to save profile. Please check browser storage.");
    }
  };

  return (
    <AppShell title="Profile">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-2 text-slate-500">
          Manage your professional information.
        </p>
      </div>

      <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="mb-7 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <UserRound size={30} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">{profile.name}</h2>
            <p className="text-sm text-slate-500">Job seeker profile</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Full name
            <input
              value={profile.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Email address
            <input
              type="email"
              value={profile.email}
              onChange={(e) => updateField("email", e.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Professional title
            <input
              value={profile.role}
              onChange={(e) => updateField("role", e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Location
            <input
              value={profile.location}
              onChange={(e) => updateField("location", e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!hydrated}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save size={17} />
              Save changes
            </button>

            {message && (
              <p className="mt-3 text-sm text-emerald-600">{message}</p>
            )}
          </div>
        </form>
      </div>
    </AppShell>
  );
}
