"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { CheckCircle2, Anchor, Users, AlertTriangle } from "lucide-react";

interface Props {
  eventId: string;
  eventTitle: string;
  participationType: string;
  minTeamSize: number;
  maxTeamSize: number;
  registrationOpen: boolean;
  spotsRemaining: number;
  waitlistEnabled: boolean;
}

export function EventRegisterPanel({
  eventId,
  eventTitle,
  participationType,
  minTeamSize,
  maxTeamSize,
  registrationOpen,
  spotsRemaining,
  waitlistEnabled,
}: Props) {
  const { user, loading } = useAuth();
  const defaultMode =
    participationType === "TEAM" ? "CREATE_TEAM" : "INDIVIDUAL";

  const [mode, setMode] = useState<"INDIVIDUAL" | "CREATE_TEAM" | "JOIN_TEAM">(
    defaultMode
  );
  const [teamName, setTeamName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [memberEmailsRaw, setMemberEmailsRaw] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{
    status: string;
    inviteCode?: string;
    teamName?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const memberEmails = memberEmailsRaw
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          mode,
          teamName: mode === "CREATE_TEAM" ? teamName : undefined,
          inviteCode: mode === "JOIN_TEAM" ? inviteCode : undefined,
          memberEmails: mode === "CREATE_TEAM" ? memberEmails : undefined,
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setSuccess({
          status: data.registration.status,
          inviteCode: data.registration.team?.inviteCode,
          teamName: data.registration.team?.name,
        });
      }
    } catch {
      setError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!registrationOpen) {
    return (
      <div
        id="register-panel"
        className="rounded-xl border border-[#742B2B] bg-[#30241C]/70 p-6 text-sm text-[#F3E9D2]"
      >
        <p className="font-heading font-bold text-[#C6A15B]">
          Registrations Currently Closed
        </p>
        <p className="mt-1 text-xs text-[#A89B85]">
          Please check announcements or contact the event coordinator for updates.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        id="register-panel"
        className="rounded-xl border border-[#8B6239]/50 bg-[#10232D] p-6 text-sm text-[#A89B85]"
      >
        Checking your crew credentials…
      </div>
    );
  }

  if (!user) {
    return (
      <div
        id="register-panel"
        className="rounded-xl border border-[#C6A15B]/60 bg-[#10232D] p-6"
      >
        <h3 className="font-heading text-lg font-bold text-[#F3E9D2]">
          Join the Crew to Register
        </h3>
        <p className="mt-2 text-sm text-[#A89B85]">
          Sign in or register for a Synapse ID to enlist in {eventTitle}.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/auth/login"
            className="btn-galleon rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="btn-crimson rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
          >
            Get Synapse ID
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div
        id="register-panel"
        className="rounded-xl border border-[#C6A15B] bg-[#10232D] p-6"
      >
        <div className="flex items-center gap-2 text-[#C6A15B]">
          <CheckCircle2 className="h-6 w-6" />
          <h3 className="font-heading text-lg font-bold text-[#F3E9D2]">
            Registration {success.status}!
          </h3>
        </div>
        <p className="mt-2 text-sm text-[#D8C6A3]">
          Your Synapse ID (<span className="font-mono">{user.synapseId}</span>) is
          logged for <strong>{eventTitle}</strong>.
        </p>
        {success.inviteCode && (
          <div className="mt-4 rounded border border-[#C6A15B]/50 bg-[#080F16] p-3 text-xs">
            <p className="text-[#A89B85]">
              Crew: <strong className="text-[#F3E9D2]">{success.teamName}</strong>
            </p>
            <p className="mt-1 text-[#A89B85]">
              Share Crew Invite Code:{" "}
              <code className="rounded bg-[#30241C] px-2 py-0.5 font-mono text-[#C6A15B]">
                {success.inviteCode}
              </code>
            </p>
          </div>
        )}
        <Link
          href="/portal"
          className="btn-galleon mt-5 inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
        >
          <Anchor className="h-3.5 w-3.5 text-[#C6A15B]" />
          Open My Voyage Dashboard
        </Link>
      </div>
    );
  }

  return (
    <form
      id="register-panel"
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[#C6A15B]/60 bg-[#10232D] p-6 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg font-bold text-[#F3E9D2]">
          Enlist for This Event
        </h3>
        <span className="rounded bg-[#30241C] px-2.5 py-0.5 text-[11px] font-mono text-[#C6A15B]">
          {user.synapseId}
        </span>
      </div>

      {spotsRemaining <= 0 && (
        <div className="flex items-start gap-2 rounded border border-[#C6A15B]/50 bg-[#30241C] p-3 text-xs text-[#F3E9D2]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
          <span>
            {waitlistEnabled
              ? "Primary slots are full. Submitting now places you on the official waitlist."
              : "Event capacity is full."}
          </span>
        </div>
      )}

      {/* Participation Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {(participationType === "INDIVIDUAL" || participationType === "BOTH") && (
          <button
            type="button"
            onClick={() => setMode("INDIVIDUAL")}
            className={`rounded px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
              mode === "INDIVIDUAL"
                ? "bg-[#C6A15B] text-[#080F16]"
                : "border border-[#8B6239]/50 text-[#F3E9D2]"
            }`}
          >
            Solo Entry
          </button>
        )}
        {(participationType === "TEAM" || participationType === "BOTH") && (
          <>
            <button
              type="button"
              onClick={() => setMode("CREATE_TEAM")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                mode === "CREATE_TEAM"
                  ? "bg-[#C6A15B] text-[#080F16]"
                  : "border border-[#8B6239]/50 text-[#F3E9D2]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Create Crew ({minTeamSize}–{maxTeamSize})
            </button>
            <button
              type="button"
              onClick={() => setMode("JOIN_TEAM")}
              className={`rounded px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                mode === "JOIN_TEAM"
                  ? "bg-[#C6A15B] text-[#080F16]"
                  : "border border-[#8B6239]/50 text-[#F3E9D2]"
              }`}
            >
              Join via Code
            </button>
          </>
        )}
      </div>

      {mode === "CREATE_TEAM" && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="teamName"
              className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
            >
              Crew / Team Name
            </label>
            <input
              id="teamName"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Black Pearl Navigators"
              className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="memberEmails"
              className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
            >
              Invite Crew Emails (optional, comma-separated)
            </label>
            <input
              id="memberEmails"
              value={memberEmailsRaw}
              onChange={(e) => setMemberEmailsRaw(e.target.value)}
              placeholder="teammate1@college.edu, teammate2@college.edu"
              className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
            />
          </div>
        </div>
      )}

      {mode === "JOIN_TEAM" && (
        <div>
          <label
            htmlFor="inviteCode"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Crew Invite Code
          </label>
          <input
            id="inviteCode"
            required
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="CREW-XXXXXX"
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 font-mono text-sm uppercase text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="notes"
          className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
        >
          Notes / Performance Link (Optional)
        </label>
        <input
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any special requirements or portfolio link"
          className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="rounded border border-[#742B2B] bg-[#742B2B]/30 px-3 py-2 text-xs text-[#F3E9D2]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-crimson w-full rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] disabled:opacity-60"
      >
        {submitting ? "Dispatching Log…" : "Confirm Registration"}
      </button>
    </form>
  );
}
