"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message || data.error);
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-[#C6A15B]/55 bg-[#10232D] p-8 shadow-2xl">
        <Compass className="mx-auto h-9 w-9 text-[#C6A15B]" />
        <h1 className="font-display mt-3 text-center text-2xl text-[#F3E9D2]">
          Recover Password
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2.5 text-sm text-[#F3E9D2]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="btn-crimson w-full rounded px-4 py-3 text-xs font-semibold uppercase tracking-wider"
          >
            {submitting ? "Dispatching…" : "Send Reset Link"}
          </button>
        </form>
        {message && (
          <p className="mt-4 rounded border border-[#C6A15B]/50 bg-[#080F16] p-3 text-xs text-[#D8C6A3]">
            {message}
          </p>
        )}
        {devResetUrl && (
          <Link
            href={devResetUrl.replace(/^https?:\/\/[^/]+/, "")}
            className="mt-3 block text-center text-xs text-[#C6A15B] underline"
          >
            Dev Reset Link
          </Link>
        )}
      </div>
    </div>
  );
}
