"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatInr, formatIstDateTime } from "@/lib/utils";

interface OverviewResponse {
  role: string;
  stats: {
    totalUsers: number;
    totalRegistrations: number;
    confirmedRegistrations: number;
    totalTickets: number;
    totalCheckIns: number;
    verifiedPaymentsCount: number;
    pendingPaymentsCount: number;
    sponsorshipEnquiriesCount: number;
    contactEnquiriesCount: number;
    totalCapacity: number;
    capturedRevenueInr: number | null;
  };
  events: Array<{
    id: string;
    slug: string;
    title: string;
    venue: string;
    maxParticipants: number;
    registrationOpen: boolean;
    isArchived: boolean;
    isDemoData: boolean;
    category: { name: string };
    _count: { registrations: number };
  }>;
  categories: Array<{ id: string; name: string; islandName: string }>;
  artists: Array<{
    id: string;
    nightNumber: number;
    nightDateLabel: string;
    stageName: string;
    isRevealed: boolean;
    genre: string | null;
    bio: string | null;
    passCtaEnabled: boolean;
  }>;
  passCategories: Array<{
    id: string;
    name: string;
    priceInr: number;
    totalQuota: number;
    soldCount: number;
    isApproved: boolean;
    isActive: boolean;
  }>;
  sponsors: Array<{
    id: string;
    name: string;
    tier: string;
    websiteUrl: string | null;
    isApproved: boolean;
  }>;
  committees: Array<{ id: string; name: string }>;
  teamProfiles: Array<{
    id: string;
    name: string;
    designation: string;
    committee: { name: string };
  }>;
  announcements: Array<{ id: string; title: string; body: string; priority: string }>;
  faqs: Array<{ id: string; question: string; answer: string; category: string }>;
  galleryAssets: Array<{ id: string; title: string; category: string; url: string }>;
  config: {
    proposedDatesLabel: string;
    tagline: string;
    passesPubliclyEnabled: boolean;
    pronitesNotice: string;
  } | null;
  recentRegistrations: Array<{
    id: string;
    status: string;
    event: { title: string };
    user: { synapseId: string; email: string; profile: { fullName: string } | null };
    team: { name: string } | null;
  }>;
  recentPayments: Array<{
    id: string;
    amountPaise: number;
    status: string;
    method: string | null;
    user: { synapseId: string };
    paymentOrder: { orderCode: string; isSandbox: boolean; passCategory: { name: string } };
  }>;
  sponsorshipEnquiries: Array<{
    id: string;
    contactName: string;
    organisationName: string;
    email: string;
    preferredTier: string;
    message: string;
    status: string;
  }>;
  contactEnquiries: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    category: string;
    message: string;
    status: string;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    actor: { email: string; synapseId: string } | null;
  }>;
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [tab, setTab] = useState<
    "overview" | "events" | "artists" | "passes" | "sponsors" | "content" | "ops"
  >("overview");
  const [toast, setToast] = useState("");

  // Quick creation forms
  const [newEvent, setNewEvent] = useState({
    title: "",
    categoryId: "",
    shortDescription: "",
    fullDescription: "",
    rules: "",
    venue: "OAT, DA-IICT",
    maxParticipants: 100,
    participationType: "INDIVIDUAL",
  });
  const [newSponsor, setNewSponsor] = useState({
    name: "",
    tier: "ASSOCIATE",
    websiteUrl: "",
    logoUrl: "",
    description: "",
  });
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    body: "",
    priority: "NORMAL",
  });

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as OverviewResponse;
      setData(json);
      if (json.categories[0] && !newEvent.categoryId) {
        setNewEvent((p) => ({ ...p, categoryId: json.categories[0].id }));
      }
    }
  }, [newEvent.categoryId]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: OverviewResponse | null) => {
        if (active && json) {
          setData(json);
          if (json.categories[0]) {
            setNewEvent((p) => (p.categoryId ? p : { ...p, categoryId: json.categories[0].id }));
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const callManage = async (
    resource: string,
    action: "create" | "update" | "delete",
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    const res = await fetch("/api/admin/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource, action, data: payload }),
    });
    const json = await res.json();
    if (res.ok) {
      setToast(successMsg);
      loadOverview();
    } else {
      setToast(json.error || "Action failed.");
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F16] pt-24 text-sm text-[#A89B85]">
        Loading Admiral’s Bridge…
      </div>
    );
  }

  const isStaff =
    user &&
    ["SUPER_ADMIN", "EVENT_COORDINATOR", "FINANCE_TEAM", "CONTENT_MANAGER"].includes(
      user.role
    );

  if (!isStaff) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24">
        <div className="max-w-md rounded-2xl border border-[#742B2B] bg-[#10232D] p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2]">
            Organising Committee Only
          </h1>
          <p className="mt-2 text-xs text-[#A89B85]">
            Sign in with an authorised Admin, Event Coordinator, Finance, or Content
            Manager role.
          </p>
          <Link
            href="/auth/login"
            className="btn-crimson mt-5 inline-block rounded px-5 py-2.5 text-xs font-semibold uppercase"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-heading inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.26em] text-[#C6A15B]">
              <Shield className="h-3.5 w-3.5" />
              Command Deck • {data?.role || user.role}
            </span>
            <h1 className="font-display mt-1 text-3xl text-[#F3E9D2]">
              Synapse ’27 Admin Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadOverview}
              className="btn-galleon inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#C6A15B]" />
              Refresh
            </button>
            <a
              href="/api/admin/export?type=registrations"
              className="btn-galleon inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5 text-[#C6A15B]" />
              Export Registrations CSV
            </a>
            {data?.stats.capturedRevenueInr !== null && (
              <a
                href="/api/admin/export?type=payments"
                className="btn-galleon inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5 text-[#C6A15B]" />
                Export Payments CSV
              </a>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#8B6239]/40 pb-3">
          {[
            { id: "overview", label: "Overview" },
            { id: "events", label: "Events" },
            { id: "artists", label: "Pronites Artists" },
            { id: "passes", label: "Passes & Config" },
            { id: "sponsors", label: "Sponsors" },
            { id: "content", label: "Announcements & Content" },
            { id: "ops", label: "Registrations, Payments & Logs" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded px-3.5 py-2 text-xs font-semibold uppercase tracking-wider ${
                tab === t.id
                  ? "bg-[#C6A15B] text-[#080F16]"
                  : "border border-[#8B6239]/40 text-[#F3E9D2] hover:border-[#C6A15B]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {toast && (
          <div className="flex items-center justify-between rounded-lg border border-[#C6A15B] bg-[#10232D] px-4 py-2.5 text-xs text-[#F3E9D2]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#C6A15B]" />
              {toast}
            </span>
            <button
              type="button"
              onClick={() => setToast("")}
              className="text-[#A89B85] hover:text-[#F3E9D2]"
            >
              Dismiss
            </button>
          </div>
        )}

        {!data ? (
          <p className="text-sm text-[#A89B85]">Fetching live database metrics…</p>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { label: "Registered Users", val: data.stats.totalUsers },
                  { label: "Event Registrations", val: data.stats.totalRegistrations },
                  { label: "Confirmed Slots", val: data.stats.confirmedRegistrations },
                  { label: "Total Capacity", val: data.stats.totalCapacity },
                  { label: "Tickets Issued", val: data.stats.totalTickets },
                  { label: "Gate Check-Ins", val: data.stats.totalCheckIns },
                  { label: "Verified Payments", val: data.stats.verifiedPaymentsCount },
                  { label: "Pending Orders", val: data.stats.pendingPaymentsCount },
                  { label: "Sponsor Enquiries", val: data.stats.sponsorshipEnquiriesCount },
                  ...(data.stats.capturedRevenueInr !== null
                    ? [
                        {
                          label: "Verified Revenue",
                          val: formatInr(data.stats.capturedRevenueInr),
                        },
                      ]
                    : []),
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-[#8B6239]/55 bg-[#10232D]/85 p-5"
                  >
                    <p className="font-display text-2xl text-[#C6A15B]">{kpi.val}</p>
                    <p className="mt-1 text-xs text-[#A89B85]">{kpi.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* EVENTS TAB */}
            {tab === "events" && (
              <div className="space-y-8">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    callManage(
                      "event",
                      "create",
                      newEvent,
                      "New event added to Treasure Islands."
                    );
                    setNewEvent({
                      ...newEvent,
                      title: "",
                      shortDescription: "",
                      fullDescription: "",
                      rules: "",
                    });
                  }}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-[#8B6239]/60 bg-[#10232D] p-6 sm:grid-cols-2"
                >
                  <h2 className="font-heading col-span-full text-base font-bold text-[#C6A15B]">
                    Create New Event
                  </h2>
                  <input
                    required
                    placeholder="Event Title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <select
                    value={newEvent.categoryId}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, categoryId: e.target.value })
                    }
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.islandName}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Venue"
                    value={newEvent.venue}
                    onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Max Capacity"
                    value={newEvent.maxParticipants}
                    onChange={(e) =>
                      setNewEvent({
                        ...newEvent,
                        maxParticipants: Number(e.target.value),
                      })
                    }
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Short Description"
                    value={newEvent.shortDescription}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, shortDescription: e.target.value })
                    }
                    className="col-span-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    placeholder="Full Description & Rules"
                    value={newEvent.fullDescription}
                    onChange={(e) =>
                      setNewEvent({
                        ...newEvent,
                        fullDescription: e.target.value,
                        rules: e.target.value,
                      })
                    }
                    className="col-span-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="btn-crimson col-span-full inline-flex w-fit items-center gap-1.5 rounded px-5 py-2.5 text-xs font-semibold uppercase"
                  >
                    <Plus className="h-4 w-4" />
                    Publish Event
                  </button>
                </form>

                <div className="space-y-2.5">
                  {data.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8B6239]/45 bg-[#10232D]/80 p-4 text-xs"
                    >
                      <div>
                        <p className="font-heading text-sm font-bold text-[#F3E9D2]">
                          {ev.title}
                        </p>
                        <p className="text-[#A89B85]">
                          {ev.category.name} • {ev._count.registrations}/{ev.maxParticipants}{" "}
                          registered • {ev.venue}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            callManage(
                              "event",
                              "update",
                              { id: ev.id, registrationOpen: !ev.registrationOpen },
                              `Toggled registration for ${ev.title}`
                            )
                          }
                          className={`rounded px-3 py-1.5 font-semibold ${
                            ev.registrationOpen
                              ? "bg-emerald-900/70 text-emerald-200"
                              : "bg-red-900/70 text-red-200"
                          }`}
                        >
                          {ev.registrationOpen ? "Open" : "Closed"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            callManage(
                              "event",
                              "update",
                              { id: ev.id, isArchived: !ev.isArchived },
                              `Updated archive status for ${ev.title}`
                            )
                          }
                          className="rounded border border-[#8B6239]/50 px-3 py-1.5 text-[#A89B85] hover:text-[#F3E9D2]"
                        >
                          {ev.isArchived ? "Restore" : "Archive"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ARTISTS (PRONITES) TAB */}
            {tab === "artists" && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {data.artists.map((artist) => (
                  <div
                    key={artist.id}
                    className="space-y-3 rounded-xl border border-[#8B6239]/60 bg-[#10232D] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-sm font-bold text-[#C6A15B]">
                        Night 0{artist.nightNumber} ({artist.nightDateLabel})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          callManage(
                            "artist",
                            "update",
                            { id: artist.id, isRevealed: !artist.isRevealed },
                            `Night 0${artist.nightNumber} reveal toggled.`
                          )
                        }
                        className={`rounded px-3 py-1 text-xs font-semibold ${
                          artist.isRevealed
                            ? "bg-[#C6A15B] text-[#080F16]"
                            : "border border-[#8B6239] text-[#A89B85]"
                        }`}
                      >
                        {artist.isRevealed ? "Revealed Publicly" : "Coming Soon Placeholder"}
                      </button>
                    </div>
                    <input
                      defaultValue={artist.stageName}
                      onBlur={(e) =>
                        callManage(
                          "artist",
                          "update",
                          { id: artist.id, stageName: e.target.value },
                          "Artist stage name saved."
                        )
                      }
                      className="w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
                    />
                    <input
                      placeholder="Genre / Headliner subtitle"
                      defaultValue={artist.genre || ""}
                      onBlur={(e) =>
                        callManage(
                          "artist",
                          "update",
                          { id: artist.id, genre: e.target.value },
                          "Artist genre saved."
                        )
                      }
                      className="w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-xs text-[#F3E9D2]"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* PASSES & CONFIG TAB */}
            {tab === "passes" && (
              <div className="space-y-8">
                {data.config && (
                  <div className="rounded-xl border border-[#C6A15B]/55 bg-[#10232D] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="font-heading text-base font-bold text-[#C6A15B]">
                          Global Boarding Passes Gate
                        </h2>
                        <p className="text-xs text-[#A89B85]">
                          Enable only after Organising Committee approves final pass
                          categories &amp; pricing.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          callManage(
                            "config",
                            "update",
                            {
                              passesPubliclyEnabled: !data.config?.passesPubliclyEnabled,
                            },
                            "Public pass visibility updated."
                          )
                        }
                        className={`rounded px-4 py-2 text-xs font-semibold uppercase ${
                          data.config.passesPubliclyEnabled
                            ? "bg-emerald-800 text-emerald-100"
                            : "bg-[#742B2B] text-[#F3E9D2]"
                        }`}
                      >
                        {data.config.passesPubliclyEnabled
                          ? "Passes Live on Website"
                          : "Passes Hidden (Committee Pending)"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.passCategories.map((p) => (
                    <div
                      key={p.id}
                      className="space-y-3 rounded-xl border border-[#8B6239]/60 bg-[#10232D] p-5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-heading text-base font-bold text-[#F3E9D2]">
                          {p.name}
                        </h3>
                        <span className="text-[#C6A15B]">
                          Sold: {p.soldCount}/{p.totalQuota}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-[#A89B85]">Price (INR):</label>
                        <input
                          type="number"
                          defaultValue={p.priceInr}
                          onBlur={(e) =>
                            callManage(
                              "pass",
                              "update",
                              { id: p.id, priceInr: Number(e.target.value) },
                              `Updated ${p.name} price.`
                            )
                          }
                          className="w-28 rounded border border-[#8B6239]/50 bg-[#080F16] px-2.5 py-1 text-sm text-[#F3E9D2]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            callManage(
                              "pass",
                              "update",
                              {
                                id: p.id,
                                isApproved: !p.isApproved,
                                isActive: !p.isApproved,
                              },
                              `Updated approval for ${p.name}.`
                            )
                          }
                          className={`rounded px-3 py-1.5 font-semibold ${
                            p.isApproved && p.isActive
                              ? "bg-emerald-900 text-emerald-100"
                              : "border border-[#8B6239] text-[#A89B85]"
                          }`}
                        >
                          {p.isApproved && p.isActive
                            ? "Approved & Active"
                            : "Approve & Activate"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SPONSORS TAB */}
            {tab === "sponsors" && (
              <div className="space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    callManage(
                      "sponsor",
                      "create",
                      { ...newSponsor, isApproved: true },
                      "Sponsor published to Royal Alliance."
                    );
                    setNewSponsor({
                      name: "",
                      tier: "ASSOCIATE",
                      websiteUrl: "",
                      logoUrl: "",
                      description: "",
                    });
                  }}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-[#8B6239]/60 bg-[#10232D] p-6 sm:grid-cols-2"
                >
                  <h2 className="font-heading col-span-full text-base font-bold text-[#C6A15B]">
                    Add Approved Sponsor
                  </h2>
                  <input
                    required
                    placeholder="Brand / Sponsor Name"
                    value={newSponsor.name}
                    onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <select
                    value={newSponsor.tier}
                    onChange={(e) => setNewSponsor({ ...newSponsor, tier: e.target.value })}
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  >
                    <option value="TITLE">Title Sponsor</option>
                    <option value="CO_TITLE">Co-Title Sponsor</option>
                    <option value="PLATINUM">Platinum Partner</option>
                    <option value="ASSOCIATE">Associate Sponsor</option>
                    <option value="PARTNER">Approved Partner</option>
                  </select>
                  <input
                    placeholder="Official Website URL"
                    value={newSponsor.websiteUrl}
                    onChange={(e) =>
                      setNewSponsor({ ...newSponsor, websiteUrl: e.target.value })
                    }
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Logo URL (optional)"
                    value={newSponsor.logoUrl}
                    onChange={(e) =>
                      setNewSponsor({ ...newSponsor, logoUrl: e.target.value })
                    }
                    className="rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="btn-crimson w-fit rounded px-5 py-2 text-xs font-semibold uppercase"
                  >
                    Add Sponsor
                  </button>
                </form>

                <div className="space-y-2">
                  {data.sponsors.map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between rounded-lg border border-[#8B6239]/45 bg-[#10232D] px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#F3E9D2]">{sp.name}</span>{" "}
                        <span className="text-[#C6A15B]">({sp.tier})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          callManage("sponsor", "delete", { id: sp.id }, "Sponsor removed.")
                        }
                        className="text-red-300 hover:text-red-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ANNOUNCEMENTS & CONTENT TAB */}
            {tab === "content" && (
              <div className="space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    callManage(
                      "announcement",
                      "create",
                      newAnnouncement,
                      "Announcement published."
                    );
                    setNewAnnouncement({ title: "", body: "", priority: "NORMAL" });
                  }}
                  className="space-y-3 rounded-xl border border-[#8B6239]/60 bg-[#10232D] p-6"
                >
                  <h2 className="font-heading text-base font-bold text-[#C6A15B]">
                    Publish Announcement
                  </h2>
                  <input
                    required
                    placeholder="Announcement Title"
                    value={newAnnouncement.title}
                    onChange={(e) =>
                      setNewAnnouncement({ ...newAnnouncement, title: e.target.value })
                    }
                    className="w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    placeholder="Announcement message"
                    value={newAnnouncement.body}
                    onChange={(e) =>
                      setNewAnnouncement({ ...newAnnouncement, body: e.target.value })
                    }
                    className="w-full rounded border border-[#8B6239]/50 bg-[#080F16] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="btn-crimson rounded px-5 py-2 text-xs font-semibold uppercase"
                  >
                    Publish
                  </button>
                </form>

                <div className="space-y-2">
                  {data.announcements.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-start justify-between gap-4 rounded-lg border border-[#8B6239]/45 bg-[#10232D] p-4 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#F3E9D2]">{a.title}</p>
                        <p className="mt-1 text-[#A89B85]">{a.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          callManage(
                            "announcement",
                            "delete",
                            { id: a.id },
                            "Announcement removed."
                          )
                        }
                        className="text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* OPERATIONS & LOGS TAB */}
            {tab === "ops" && (
              <div className="space-y-8">
                <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/85 p-5">
                  <h2 className="font-heading text-base font-bold text-[#C6A15B]">
                    Recent Event Registrations
                  </h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#8B6239]/40 text-[#A89B85]">
                        <tr>
                          <th className="py-2 pr-3">Synapse ID</th>
                          <th className="py-2 pr-3">Participant</th>
                          <th className="py-2 pr-3">Event</th>
                          <th className="py-2 pr-3">Crew</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#8B6239]/25">
                        {data.recentRegistrations.map((r) => (
                          <tr key={r.id}>
                            <td className="py-2 pr-3 font-mono text-[#C6A15B]">
                              {r.user.synapseId}
                            </td>
                            <td className="py-2 pr-3">
                              {r.user.profile?.fullName || r.user.email}
                            </td>
                            <td className="py-2 pr-3">{r.event.title}</td>
                            <td className="py-2 pr-3">{r.team?.name || "Solo"}</td>
                            <td className="py-2">{r.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {data.sponsorshipEnquiries.length > 0 && (
                  <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/85 p-5">
                    <h2 className="font-heading text-base font-bold text-[#C6A15B]">
                      Sponsorship Enquiries
                    </h2>
                    <div className="mt-3 space-y-2 text-xs">
                      {data.sponsorshipEnquiries.map((s) => (
                        <div
                          key={s.id}
                          className="rounded border border-[#8B6239]/35 bg-[#080F16] p-3"
                        >
                          <p className="font-bold text-[#F3E9D2]">
                            {s.organisationName} — {s.preferredTier} ({s.status})
                          </p>
                          <p className="text-[#A89B85]">
                            {s.contactName} ({s.email}) • {s.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {data.auditLogs.length > 0 && (
                  <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/85 p-5">
                    <h2 className="font-heading text-base font-bold text-[#C6A15B]">
                      Security Audit Log
                    </h2>
                    <div className="mt-3 space-y-1.5 text-xs">
                      {data.auditLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-wrap justify-between border-b border-[#8B6239]/20 py-1.5"
                        >
                          <span>
                            <strong className="text-[#C6A15B]">{log.action}</strong> on{" "}
                            {log.entityType} by{" "}
                            {log.actor?.synapseId || log.actor?.email || "System"}
                          </span>
                          <span className="text-[#A89B85]">
                            {formatIstDateTime(log.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
