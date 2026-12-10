import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SavedJobsProvider } from "@/context/SavedJobsContext";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JobScout AI | Smart Job Search",
  description:
    "Find relevant jobs, manage your applications and discover opportunities with JobScout AI.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <SavedJobsProvider>{children}</SavedJobsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
