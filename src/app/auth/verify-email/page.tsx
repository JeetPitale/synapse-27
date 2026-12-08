"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";

function VerifyRunner() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState<"loading" | "ok" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "" : "Verification token missing."
  );

  useEffect(() => {
    if (!token) return;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) {
          setState("ok");
          setMessage(`Email verified for Synapse ID ${d.synapseId}!`);
        } else {
          setState("error");
          setMessage(d.error || "Verification failed.");
        }
      })
      .catch(() => {
        setState("error");
        setMessage("Network error.");
      });
  }, [token]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#C6A15B]/55 bg-[#10232D] p-8 text-center shadow-2xl">
      {state === "loading" && <p className="text-sm text-[#A89B85]">Verifying email…</p>}
      {state === "ok" && (
        <>
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2]">Email Verified</h1>
          <p className="mt-2 text-sm text-[#D8C6A3]">{message}</p>
          <Link href="/portal" className="btn-crimson mt-5 inline-block rounded px-5 py-2.5 text-xs font-semibold uppercase">
            Go to My Voyage
          </Link>
        </>
      )}
      {state === "error" && (
        <>
          <AlertTriangle className="mx-auto h-10 w-10 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2]">Verification Issue</h1>
          <p className="mt-2 text-sm text-[#A89B85]">{message}</p>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24 pb-16">
      <Suspense fallback={<div className="text-sm text-[#A89B85]">Loading…</div>}>
        <VerifyRunner />
      </Suspense>
    </div>
  );
}
