"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Bell, Mail, MessageSquare, ShieldCheck } from "lucide-react";

type SettingsData = {
  email: boolean;
  jobAlerts: boolean;
  product: boolean;
};

const defaultSettings: SettingsData = {
  email: true,
  jobAlerts: true,
  product: false,
};

type ToggleProps = {
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

function Toggle({ label, description, value, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="font-semibold text-slate-800">{label}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!value)}
        aria-pressed={value}
        aria-label={label}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          value ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            value ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [message, setMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("jobscout-settings");

      if (stored) {
        const parsed = JSON.parse(stored);

        if (
          parsed &&
          typeof parsed.email === "boolean" &&
          typeof parsed.jobAlerts === "boolean" &&
          typeof parsed.product === "boolean"
        ) {
          setSettings(parsed);
        }
      }
    } catch {
      console.error("Could not load settings.");
    } finally {
      setHydrated(true);
    }
  }, []);

  const updateSetting = (key: keyof SettingsData, value: boolean) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setMessage("");
  };

  const saveSettings = () => {
    try {
      localStorage.setItem("jobscout-settings", JSON.stringify(settings));
      setMessage("Preferences saved successfully.");
    } catch {
      setMessage("Unable to save preferences. Please check browser storage.");
    }
  };

  return (
    <AppShell title="Settings">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="mt-2 text-slate-500">
          Manage notifications and account preferences.
        </p>
      </div>

      <div className="max-w-3xl space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <Bell className="text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Notifications
            </h2>
          </div>

          <div className="mt-3 divide-y">
            <Toggle
              label="Email notifications"
              description="Receive updates and important account emails."
              value={settings.email}
              onChange={(value) => updateSetting("email", value)}
            />

            <Toggle
              label="Job alerts"
              description="Get notified about matching job opportunities."
              value={settings.jobAlerts}
              onChange={(value) => updateSetting("jobAlerts", value)}
            />

            <Toggle
              label="Product updates"
              description="Receive news about new JobScout AI features."
              value={settings.product}
              onChange={(value) => updateSetting("product", value)}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Privacy & Security
            </h2>
          </div>

          <p className="mt-3 text-sm text-slate-500">
            Your account security preferences will be managed here. Password
            and session controls will be connected with authentication APIs
            later.
          </p>

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <Mail size={16} />
              Email preferences
            </span>
            <span className="flex items-center gap-2">
              <MessageSquare size={16} />
              Alert preferences
            </span>
          </div>
        </section>

        <button
          onClick={saveSettings}
          disabled={!hydrated}
          className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Save preferences
        </button>

        {message && <p className="text-sm text-emerald-600">{message}</p>}
      </div>
    </AppShell>
  );
}
