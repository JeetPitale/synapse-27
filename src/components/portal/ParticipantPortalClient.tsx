"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  QrCode,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { formatInr, formatIstDateTime } from "@/lib/utils";

interface PortalData {
  user: {
    id: string;
    email: string;
    synapseId: string;
    emailVerified: boolean;
    role: string;
    profile: {
      fullName: string;
      mobile: string | null;
      college: string | null;
      course: string | null;
      yearOfStudy: string | null;
      city: string | null;
    } | null;
  };
  registrations: Array<{
    id: string;
    status: string;
    createdAt: string;
    event: {
      id: string;
      slug: string;
      title: string;
      venue: string;
      category: { islandName: string };
      schedules: Array<{ dayNumber: number; startTime: string }>;
    };
    team: {
      id: string;
      name: string;
      inviteCode: string;
      leaderId: string;
      members: Array<{
        id: string;
        email: string;
        roleLabel: string;
        status: string;
        user: { profile: { fullName: string } | null } | null;
      }>;
    } | null;
  }>;
  tickets: Array<{
    id: string;
    ticketCode: string;
    status: string;
    issuedAt: string;
    passCategory: { name: string; validDays: string };
  }>;
  payments: Array<{
    id: string;
    razorpayPaymentId: string | null;
    method: string | null;
    amountPaise: number;
    status: string;
    createdAt: string;
    paymentOrder: {
      orderCode: string;
      isSandbox: boolean;
      passCategory: { name: string };
    };
  }>;
  bookmarks: Array<{
    event: {
      id: string;
      slug: string;
      title: string;
      venue: string;
      schedules: Array<{ dayNumber: number; startTime: string }>;
    };
  }>;
  announcements: Array<{
    id: string;
    title: string;
    body: string;
    priority: string;
    publishedAt: string;
  }>;
}

export function ParticipantPortalClient({ initial }: { initial: PortalData }) {
  const [data, setData] = useState<PortalData>(initial);
  const [tab, setTab] = useState<
    "overview" | "events" | "passes" | "itinerary" | "profile"
  >("overview");
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [inviteInputs, setInviteInputs] = useState<Record<string, string>>({});
  const [profileForm, setProfileForm] = useState({
    fullName: initial.user.profile?.fullName || "",
    mobile: initial.user.profile?.mobile || "",
    college: initial.user.profile?.college || "",
    course: initial.user.profile?.course || "",
    yearOfStudy: initial.user.profile?.yearOfStudy || "",
    city: initial.user.profile?.city || "",
  });
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    initial.tickets.forEach(async (t) => {
      try {
        const res = await fetch(`/api/tickets/${t.ticketCode}/qr`);
        if (res.ok) {
          const json = await res.json();
          setQrMap((prev) => ({ ...prev, [t.ticketCode]: json.qrDataUrl }));
        }
      } catch {
        // ignore
      }
    });
  }, [initial.tickets]);

  const cancelRegistration = async (regId: string) => {
    const res = await fetch(`/api/registrations/${regId}/cancel`, {
      method: "POST",
    });
    if (res.ok) {
      setData((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === regId ? { ...r, status: "CANCELLED" } : r
        ),
      }));
      setStatusMessage("Registration cancelled.");
    }
  };

  const inviteTeammate = async (teamId: string) => {
    const email = inviteInputs[teamId]?.trim();
    if (!email) return;
    const res = await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId, email }),
    });
    const d = await res.json();
    if (res.ok) {
      setInviteInputs((prev) => ({ ...prev, [teamId]: "" }));
      setStatusMessage(`Invited ${email} to your crew.`);
      setData((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.team?.id === teamId
            ? {
                ...r,
                team: {
                  ...r.team,
                  members: [
                    ...r.team.members,
                    {
                      id: d.member.id,
                      email: d.member.email,
                      roleLabel: d.member.roleLabel,
                      status: d.member.status,
                      user: null,
                    },
                  ],
                },
              }
            : r
        ),
      }));
    } else {
      setStatusMessage(d.error || "Could not invite teammate.");
    }
  };

  const removeTeammate = async (teamId: string, memberId: string) => {
    const res = await fetch(`/api/teams?memberId=${memberId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setData((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.team?.id === teamId
            ? {
                ...r,
                team: {
                  ...r.team,
                  members: r.team.members.filter((m) => m.id !== memberId),
                },
              }
            : r
        ),
      }));
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setStatusMessage("Participant profile updated.");
    } else {
      setStatusMessage("Failed to update profile.");
    }
  };

  const activeRegs = data.registrations.filter((r) => r.status !== "CANCELLED");

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C6A15B]/60 bg-gradient-to-r from-[#10232D] to-[#1a130d] p-6 shadow-xl sm:flex-row sm:items-center">
        <div>
          <span className="font-heading text-xs font-bold uppercase tracking-[0.25em] text-[#C6A15B]">
            Participant Portal — My Voyage
          </span>
          <h1 className="font-display mt-1 text-2xl text-[#F3E9D2] sm:text-3xl">
            {data.user.profile?.fullName || data.user.email}
          </h1>
          <p className="mt-1 text-xs text-[#A89B85]">
            {data.user.profile?.college || "University Not Set"} •{" "}
            {data.user.email}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="rounded-lg border border-[#C6A15B] bg-[#080F16] px-4 py-2 text-center">
            <span className="block text-[10px] uppercase tracking-widest text-[#A89B85]">
              Synapse ID
            </span>
            <span className="font-mono text-lg font-bold text-[#C6A15B]">
              {data.user.synapseId}
            </span>
          </div>
          {!data.user.emailVerified && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Email verification pending
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#8B6239]/40 pb-3">
        {[
          { id: "overview", label: "Overview" },
          { id: "events", label: `Events & Crews (${activeRegs.length})` },
          { id: "passes", label: `Passes & QR (${data.tickets.length})` },
          { id: "itinerary", label: `Personal Schedule (${data.bookmarks.length})` },
          { id: "profile", label: "Profile" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              tab === t.id
                ? "bg-[#C6A15B] text-[#080F16]"
                : "border border-[#8B6239]/40 text-[#F3E9D2] hover:border-[#C6A15B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-[#C6A15B]/60 bg-[#10232D] px-4 py-3 text-xs text-[#F3E9D2]">
          <CheckCircle2 className="h-4 w-4 text-[#C6A15B]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-4 lg:col-span-7 sm:grid-cols-2">
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-5">
              <Anchor className="h-6 w-6 text-[#C6A15B]" />
              <p className="font-display mt-3 text-3xl text-[#F3E9D2]">
                {activeRegs.length}
              </p>
              <p className="text-xs text-[#A89B85]">Active Event Registrations</p>
            </div>
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-5">
              <QrCode className="h-6 w-6 text-[#C6A15B]" />
              <p className="font-display mt-3 text-3xl text-[#F3E9D2]">
                {data.tickets.length}
              </p>
              <p className="text-xs text-[#A89B85]">Active Boarding QR Passes</p>
            </div>
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-5">
              <Bookmark className="h-6 w-6 text-[#C6A15B]" />
              <p className="font-display mt-3 text-3xl text-[#F3E9D2]">
                {data.bookmarks.length}
              </p>
              <p className="text-xs text-[#A89B85]">Bookmarked Schedule Items</p>
            </div>
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-5">
              <CreditCard className="h-6 w-6 text-[#C6A15B]" />
              <p className="font-display mt-3 text-3xl text-[#F3E9D2]">
                {data.payments.length}
              </p>
              <p className="text-xs text-[#A89B85]">Payment Records</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-[#C6A15B]">
              <Bell className="h-4 w-4" />
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider">
                Important Announcements
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {data.announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-lg border border-[#8B6239]/40 bg-[#080F16]/80 p-3.5"
                >
                  <p className="font-semibold text-sm text-[#F3E9D2]">{a.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A89B85]">
                    {a.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-[#8B6239]/35 pt-3 text-xs text-[#A89B85]">
              Need help?{" "}
              <Link href="/contact" className="text-[#C6A15B] underline">
                Contact Harbour Desk
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB: EVENTS & CREWS */}
      {tab === "events" && (
        <div className="space-y-4">
          {data.registrations.length === 0 ? (
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/70 p-10 text-center">
              <p className="text-sm text-[#A89B85]">
                You haven’t registered for any events yet.
              </p>
              <Link
                href="/events"
                className="btn-crimson mt-4 inline-block rounded px-5 py-2.5 text-xs font-semibold uppercase"
              >
                Explore Treasure Islands
              </Link>
            </div>
          ) : (
            data.registrations.map((reg) => (
              <div
                key={reg.id}
                className="rounded-xl border border-[#8B6239]/60 bg-[#10232D]/85 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#C6A15B]">
                      {reg.event.category.islandName} • {reg.status}
                    </span>
                    <h3 className="font-heading mt-1 text-xl font-bold text-[#F3E9D2]">
                      <Link href={`/events/${reg.event.slug}`} className="hover:underline">
                        {reg.event.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-[#A89B85]">
                      {reg.event.venue}
                      {reg.event.schedules[0]
                        ? ` • ${formatIstDateTime(reg.event.schedules[0].startTime)}`
                        : ""}
                    </p>
                  </div>

                  {reg.status !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => cancelRegistration(reg.id)}
                      className="rounded border border-[#742B2B] px-3 py-1.5 text-xs font-semibold text-[#F3E9D2] hover:bg-[#742B2B]"
                    >
                      Cancel Entry
                    </button>
                  )}
                </div>

                {reg.team && (
                  <div className="mt-5 rounded-lg border border-[#8B6239]/40 bg-[#080F16]/85 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F3E9D2]">
                        <Users className="h-4 w-4 text-[#C6A15B]" />
                        Crew: {reg.team.name}
                      </span>
                      <span className="text-xs text-[#A89B85]">
                        Invite Code:{" "}
                        <code className="rounded bg-[#30241C] px-2 py-0.5 font-mono text-[#C6A15B]">
                          {reg.team.inviteCode}
                        </code>
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs">
                      {reg.team.members.map((m) => (
                        <li
                          key={m.id}
                          className="flex items-center justify-between rounded bg-[#10232D]/60 px-3 py-1.5"
                        >
                          <span>
                            {m.user?.profile?.fullName || m.email}{" "}
                            <span className="text-[#C6A15B]">({m.roleLabel})</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase text-[#A89B85]">
                              {m.status}
                            </span>
                            {reg.team?.leaderId === data.user.id &&
                              m.roleLabel !== "Captain" && (
                                <button
                                  type="button"
                                  onClick={() => removeTeammate(reg.team!.id, m.id)}
                                  aria-label={`Remove ${m.email}`}
                                  className="text-[#A89B85] hover:text-red-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                          </div>
                        </li>
                      ))}
                    </ul>

                    {reg.team.leaderId === data.user.id && (
                      <div className="mt-3 flex gap-2">
                        <input
                          type="email"
                          placeholder="Invite teammate email…"
                          value={inviteInputs[reg.team.id] || ""}
                          onChange={(e) =>
                            setInviteInputs((p) => ({
                              ...p,
                              [reg.team!.id]: e.target.value,
                            }))
                          }
                          className="flex-1 rounded border border-[#8B6239]/50 bg-[#10232D] px-3 py-1.5 text-xs text-[#F3E9D2]"
                        />
                        <button
                          type="button"
                          onClick={() => inviteTeammate(reg.team!.id)}
                          className="btn-galleon inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-semibold"
                        >
                          <UserPlus className="h-3.5 w-3.5 text-[#C6A15B]" />
                          Invite
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: PASSES & QR */}
      {tab === "passes" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {data.tickets.length === 0 ? (
              <div className="col-span-full rounded-xl border border-[#8B6239]/50 bg-[#10232D]/70 p-10 text-center">
                <p className="text-sm text-[#A89B85]">No boarding passes issued yet.</p>
                <Link
                  href="/passes"
                  className="btn-galleon mt-4 inline-block rounded px-5 py-2.5 text-xs font-semibold uppercase"
                >
                  View Boarding Passes
                </Link>
              </div>
            ) : (
              data.tickets.map((t) => (
                <div
                  key={t.id}
                  className="parchment-surface flex flex-col items-center rounded-2xl border-2 border-[#8B6239] p-6 text-center"
                >
                  <span className="rounded bg-[#742B2B] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F3E9D2]">
                    {t.status}
                  </span>
                  <h3 className="font-display mt-2 text-xl font-bold text-[#21160f]">
                    {t.passCategory.name}
                  </h3>
                  <p className="text-xs text-[#574131]">{t.passCategory.validDays}</p>

                  {qrMap[t.ticketCode] ? (
                    <img
                      src={qrMap[t.ticketCode]}
                      alt={`QR Code for ${t.ticketCode}`}
                      className="my-4 h-44 w-44 rounded-lg border-2 border-[#8B6239] bg-[#F3E9D2] p-1"
                    />
                  ) : (
                    <div className="my-4 flex h-44 w-44 items-center justify-center rounded-lg border border-[#8B6239]">
                      Loading QR…
                    </div>
                  )}

                  <p className="font-mono text-sm font-bold text-[#21160f]">
                    {t.ticketCode}
                  </p>
                  {qrMap[t.ticketCode] && (
                    <a
                      href={qrMap[t.ticketCode]}
                      download={`${t.ticketCode}.png`}
                      className="btn-galleon mt-4 inline-flex items-center gap-1.5 rounded px-4 py-2 text-xs font-semibold uppercase"
                    >
                      <Download className="h-3.5 w-3.5 text-[#C6A15B]" />
                      Download QR Pass
                    </a>
                  )}
                </div>
              ))
            )}
          </div>

          {data.payments.length > 0 && (
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-6">
              <h3 className="font-heading text-base font-bold text-[#C6A15B]">
                Payment History
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#8B6239]/40 text-[#A89B85]">
                    <tr>
                      <th className="py-2 pr-4">Order</th>
                      <th className="py-2 pr-4">Pass</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2 pr-4">Method</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8B6239]/25">
                    {data.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2 pr-4 font-mono">{p.paymentOrder.orderCode}</td>
                        <td className="py-2 pr-4">{p.paymentOrder.passCategory.name}</td>
                        <td className="py-2 pr-4">{formatInr(Math.round(p.amountPaise / 100))}</td>
                        <td className="py-2 pr-4 uppercase">{p.method || "sandbox"}</td>
                        <td className="py-2 text-[#C6A15B]">
                          {p.status} {p.paymentOrder.isSandbox ? "(Sandbox)" : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: PERSONALISED ITINERARY */}
      {tab === "itinerary" && (
        <div className="space-y-3">
          {data.bookmarks.length === 0 ? (
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/70 p-10 text-center">
              <p className="text-sm text-[#A89B85]">
                No bookmarked events yet. Use the Voyage Map schedule to bookmark
                competitions you want to follow.
              </p>
              <Link
                href="/schedule"
                className="btn-galleon mt-4 inline-block rounded px-5 py-2.5 text-xs font-semibold uppercase"
              >
                Open Voyage Map
              </Link>
            </div>
          ) : (
            data.bookmarks.map((b) => (
              <div
                key={b.event.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8B6239]/55 bg-[#10232D]/80 p-5"
              >
                <div>
                  <h3 className="font-heading text-base font-bold text-[#F3E9D2]">
                    {b.event.title}
                  </h3>
                  <p className="text-xs text-[#A89B85]">
                    {b.event.venue}
                    {b.event.schedules[0]
                      ? ` • Day ${b.event.schedules[0].dayNumber}: ${formatIstDateTime(b.event.schedules[0].startTime)}`
                      : ""}
                  </p>
                </div>
                <Link
                  href={`/events/${b.event.slug}`}
                  className="btn-galleon inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold uppercase"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                  View Event
                </Link>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: PROFILE */}
      {tab === "profile" && (
        <form
          onSubmit={saveProfile}
          className="max-w-2xl space-y-4 rounded-xl border border-[#8B6239]/60 bg-[#10232D]/85 p-6"
        >
          <h2 className="font-display text-xl text-[#F3E9D2]">
            Voyager Dossier
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase text-[#A89B85]">
                Full Name
              </label>
              <input
                required
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, fullName: e.target.value })
                }
                className="mt-1 w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#A89B85]">
                Mobile Number
              </label>
              <input
                value={profileForm.mobile}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, mobile: e.target.value })
                }
                className="mt-1 w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#A89B85]">
                College / University
              </label>
              <input
                value={profileForm.college}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, college: e.target.value })
                }
                className="mt-1 w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#A89B85]">
                Course
              </label>
              <input
                value={profileForm.course}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, course: e.target.value })
                }
                className="mt-1 w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#A89B85]">
                Year of Study
              </label>
              <input
                value={profileForm.yearOfStudy}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, yearOfStudy: e.target.value })
                }
                className="mt-1 w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#A89B85]">City</label>
              <input
                value={profileForm.city}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, city: e.target.value })
                }
                className="mt-1 w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn-crimson rounded px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
          >
            Save Profile
          </button>
        </form>
      )}
    </div>
  );
}
