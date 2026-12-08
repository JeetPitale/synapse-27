"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Unable to reset password.");
    else setStatus("Password updated! You can now sign in.");
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#C6A15B]/55 bg-[#10232D] p-8 shadow-2xl">
      <h1 className="font-display text-center text-2xl text-[#F3E9D2]">
        Set New Password
      </h1>
      {status ? (
        <div className="mt-5 text-center">
          <p className="text-sm text-[#C6A15B]">{status}</p>
          <Link
            href="/auth/login"
            className="btn-crimson mt-4 inline-block rounded px-5 py-2 text-xs font-semibold uppercase"
          >
            Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (min 8 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2.5 text-sm text-[#F3E9D2]"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            className="btn-crimson w-full rounded px-4 py-3 text-xs font-semibold uppercase tracking-wider"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24 pb-16">
      <Suspense fallback={<div className="text-sm text-[#A89B85]">Loading…</div>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
