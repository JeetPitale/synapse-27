"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, LogIn } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        await refreshUser();
        if (
          ["SUPER_ADMIN", "EVENT_COORDINATOR", "FINANCE_TEAM", "CONTENT_MANAGER"].includes(
            data.user.role
          )
        ) {
          router.push("/admin");
        } else if (data.user.role === "CHECKIN_VOLUNTEER") {
          router.push("/checkin");
        } else {
          router.push("/portal");
        }
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-[#C6A15B]/55 bg-[#10232D]/90 p-8 shadow-2xl">
        <div className="text-center">
          <Compass className="mx-auto h-9 w-9 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2]">
            Board the Ship
          </h1>
          <p className="mt-1 text-xs text-[#A89B85]">
            Sign in to access My Voyage, registrations, and QR Boarding Passes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2.5 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
              >
                Password
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-[#C6A15B] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2.5 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded border border-[#742B2B] bg-[#742B2B]/35 px-3 py-2 text-xs text-[#F3E9D2]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-crimson inline-flex w-full items-center justify-center gap-2 rounded px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? "Verifying Credentials…" : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#A89B85]">
          New to Synapse ’27?{" "}
          <Link href="/auth/register" className="font-semibold text-[#C6A15B] hover:underline">
            Join the Crew
          </Link>
        </p>
      </div>
    </div>
  );
}
