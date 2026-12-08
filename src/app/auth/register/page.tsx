"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Anchor, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export default function RegisterPage() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    mobile: "",
    college: "",
    course: "",
    yearOfStudy: "",
    city: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{
    synapseId: string;
    devVerificationUrl?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        await refreshUser();
        setCreated({
          synapseId: data.user.synapseId,
          devVerificationUrl: data.devVerificationUrl,
        });
      }
    } catch {
      setError("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24 pb-16">
        <div className="w-full max-w-lg rounded-2xl border border-[#C6A15B] bg-[#10232D] p-8 text-center shadow-2xl">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2]">
            Welcome Aboard, Voyager!
          </h1>
          <p className="mt-2 text-sm text-[#D8C6A3]">
            Your unique Synapse ’27 ID has been minted:
          </p>
          <p className="mt-3 inline-block rounded-lg border border-[#C6A15B] bg-[#080F16] px-5 py-2 font-mono text-xl font-bold text-[#C6A15B]">
            {created.synapseId}
          </p>
          <p className="mt-4 text-xs text-[#A89B85]">
            A verification link has been dispatched to your email address.
          </p>
          {created.devVerificationUrl && (
            <div className="mt-4 rounded border border-[#8B6239]/60 bg-[#080F16] p-3 text-xs">
              <p className="text-[#C6A15B]">Dev Verification Shortcut:</p>
              <Link
                href={created.devVerificationUrl.replace(/^https?:\/\/[^/]+/, "")}
                className="mt-1 inline-block break-all text-[#F3E9D2] underline"
              >
                Verify Email Now
              </Link>
            </div>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/portal"
              className="btn-crimson rounded px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
            >
              Open My Voyage
            </Link>
            <Link
              href="/events"
              className="btn-galleon rounded px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-28 pb-16">
      <div className="w-full max-w-2xl rounded-2xl border border-[#C6A15B]/55 bg-[#10232D]/90 p-8 shadow-2xl">
        <div className="text-center">
          <Anchor className="mx-auto h-9 w-9 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2] sm:text-3xl">
            Join the Crew
          </h1>
          <p className="mt-1 text-xs text-[#A89B85]">
            Register once to receive your Synapse ID for competitions and Boarding Passes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="r-name" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Full Name *
              </label>
              <input
                id="r-name"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="r-email" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Email Address *
              </label>
              <input
                id="r-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="r-pass" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Password (min 8 chars) *
              </label>
              <input
                id="r-pass"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="r-mobile" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Mobile Number
              </label>
              <input
                id="r-mobile"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="r-college" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                College / University
              </label>
              <input
                id="r-college"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="e.g. Dhirubhai Ambani University (DA-IICT)"
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="r-course" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Course / Discipline
              </label>
              <input
                id="r-course"
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                placeholder="e.g. B.Tech ICT"
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="r-year" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Year of Study
              </label>
              <select
                id="r-year"
                value={form.yearOfStudy}
                onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              >
                <option value="">Select Year</option>
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>Postgraduate / PhD</option>
              </select>
            </div>
            <div>
              <label htmlFor="r-city" className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                City
              </label>
              <input
                id="r-city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Gandhinagar"
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded border border-[#742B2B] bg-[#742B2B]/35 px-3 py-2 text-xs text-[#F3E9D2]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-crimson w-full rounded px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            {submitting ? "Minting Synapse ID…" : "Register & Generate Synapse ID"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#A89B85]">
          Already enlisted?{" "}
          <Link href="/auth/login" className="font-semibold text-[#C6A15B] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
