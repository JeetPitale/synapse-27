"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  Camera,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatIstDateTime } from "@/lib/utils";

interface CheckInRecord {
  id: string;
  gateName: string;
  checkedInAt: string;
  ticket: {
    ticketCode: string;
    passCategory: { name: string };
    user: { synapseId: string; profile: { fullName: string } | null };
  };
}

export default function CheckInPage() {
  const { user, loading } = useAuth();
  const [tokenInput, setTokenInput] = useState("");
  const [gateName, setGateName] = useState("Main Harbour Gate");
  const [stats, setStats] = useState({ totalTickets: 0, totalCheckedIn: 0 });
  const [recent, setRecent] = useState<CheckInRecord[]>([]);
  const [scanResult, setScanResult] = useState<{
    type: "success" | "duplicate" | "error";
    title: string;
    detail: string;
  } | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/checkin");
    if (res.ok) {
      const data = await res.json();
      setStats({
        totalTickets: data.totalTickets,
        totalCheckedIn: data.totalCheckedIn,
      });
      setRecent(data.recentCheckIns || []);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/checkin")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setStats({
            totalTickets: data.totalTickets,
            totalCheckedIn: data.totalCheckedIn,
          });
          setRecent(data.recentCheckIns || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const submitCheckIn = useCallback(
    async (rawToken: string) => {
      if (!rawToken.trim()) return;
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: rawToken, gateName }),
      });
      const data = await res.json();
      if (res.ok) {
        setScanResult({
          type: "success",
          title: `ENTRY GRANTED — ${data.holderName}`,
          detail: `${data.synapseId} • ${data.passName} (${data.ticketCode})`,
        });
        setTokenInput("");
        loadStats();
      } else if (data.status === "DUPLICATE") {
        setScanResult({
          type: "duplicate",
          title: "DUPLICATE ENTRY BLOCKED",
          detail: `${data.holderName || ""} (${data.synapseId || ""}) already checked in at ${
            data.previousCheckIn?.checkedInAt
              ? formatIstDateTime(data.previousCheckIn.checkedInAt)
              : "earlier"
          }.`,
        });
      } else {
        setScanResult({
          type: "error",
          title: data.status || "INVALID TICKET",
          detail: data.error || "Unable to verify boarding ticket.",
        });
      }
    },
    [gateName, loadStats]
  );

  useEffect(() => {
    if (!cameraActive) return;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;

    const startCam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const Detector = (
          window as unknown as {
            BarcodeDetector?: new (opts: { formats: string[] }) => {
              detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
            };
          }
        ).BarcodeDetector;

        if (Detector && videoRef.current) {
          const detector = new Detector({ formats: ["qr_code"] });
          timer = setInterval(async () => {
            if (!videoRef.current) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes[0]?.rawValue) {
                setCameraActive(false);
                submitCheckIn(codes[0].rawValue);
              }
            } catch {
              // ignore frame errors
            }
          }, 700);
        }
      } catch {
        setCameraActive(false);
        setScanResult({
          type: "error",
          title: "Camera Unavailable",
          detail: "Use manual QR payload or ticket code entry below.",
        });
      }
    };
    startCam();

    return () => {
      if (timer) clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [cameraActive, submitCheckIn]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F16] pt-24 text-sm text-[#A89B85]">
        Verifying harbour watch credentials…
      </div>
    );
  }

  const allowed =
    user &&
    ["CHECKIN_VOLUNTEER", "EVENT_COORDINATOR", "SUPER_ADMIN"].includes(user.role);

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F16] px-4 pt-24">
        <div className="max-w-md rounded-2xl border border-[#742B2B] bg-[#10232D] p-8 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#C6A15B]" />
          <h1 className="font-display mt-3 text-2xl text-[#F3E9D2]">
            Authorised Volunteers Only
          </h1>
          <p className="mt-2 text-xs text-[#A89B85]">
            Sign in with a Check-In Volunteer, Event Coordinator, or Super Admin
            account to validate gate passes.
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
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.26em] text-[#C6A15B]">
              Harbour Gate Control
            </span>
            <h1 className="font-display mt-1 text-3xl text-[#F3E9D2]">
              QR Boarding Pass Check-In
            </h1>
          </div>
          <div className="flex gap-3">
            <div className="rounded-lg border border-[#8B6239]/50 bg-[#10232D] px-4 py-2 text-center">
              <span className="block text-[10px] uppercase text-[#A89B85]">
                Checked In
              </span>
              <span className="font-display text-xl text-[#C6A15B]">
                {stats.totalCheckedIn} / {stats.totalTickets}
              </span>
            </div>
          </div>
        </div>

        {/* Scanner + Manual Form */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#C6A15B]/55 bg-[#10232D] p-6 lg:col-span-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                Active Gate Location
              </label>
              <select
                value={gateName}
                onChange={(e) => setGateName(e.target.value)}
                className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2]"
              >
                <option>Main Harbour Gate</option>
                <option>Open Air Amphitheatre Gate</option>
                <option>CEP Labs Entry</option>
                <option>SAC Courtyard Gate</option>
              </select>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitCheckIn(tokenInput);
              }}
              className="space-y-3"
            >
              <label
                htmlFor="qr-token"
                className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
              >
                Ticket Code or Scanned QR Payload
              </label>
              <input
                id="qr-token"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="SYN27-PASS-XXXXXXXX or JSON QR payload"
                className="w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2.5 font-mono text-sm text-[#F3E9D2]"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="btn-crimson inline-flex flex-1 items-center justify-center gap-2 rounded px-4 py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  <QrCode className="h-4 w-4" />
                  Verify &amp; Admit
                </button>
                <button
                  type="button"
                  onClick={() => setCameraActive((p) => !p)}
                  className="btn-galleon inline-flex items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  <Camera className="h-4 w-4 text-[#C6A15B]" />
                  {cameraActive ? "Stop Camera" : "Camera Scan"}
                </button>
              </div>
            </form>

            {cameraActive && (
              <div className="overflow-hidden rounded-xl border border-[#C6A15B]/50 bg-black">
                <video ref={videoRef} className="w-full" muted playsInline />
              </div>
            )}

            {scanResult && (
              <div
                role="alert"
                className={`rounded-xl border p-4 ${
                  scanResult.type === "success"
                    ? "border-emerald-500/70 bg-emerald-950/60"
                    : scanResult.type === "duplicate"
                      ? "border-amber-500/70 bg-amber-950/60"
                      : "border-red-500/70 bg-red-950/60"
                }`}
              >
                <div className="flex items-center gap-2 font-heading text-sm font-bold text-[#F3E9D2]">
                  {scanResult.type === "success" ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : scanResult.type === "duplicate" ? (
                    <AlertOctagon className="h-5 w-5 text-amber-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-400" />
                  )}
                  {scanResult.title}
                </div>
                <p className="mt-1 text-xs text-[#D8C6A3]">{scanResult.detail}</p>
              </div>
            )}
          </div>

          {/* Recent Check-Ins */}
          <div className="rounded-2xl border border-[#8B6239]/55 bg-[#10232D]/80 p-6 lg:col-span-6">
            <h2 className="font-heading text-base font-bold uppercase tracking-wider text-[#C6A15B]">
              Recent Gate Log
            </h2>
            <div className="mt-4 space-y-2.5">
              {recent.length === 0 ? (
                <p className="text-xs text-[#A89B85]">No check-ins recorded yet.</p>
              ) : (
                recent.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-[#8B6239]/35 bg-[#080F16]/80 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#F3E9D2]">
                        {r.ticket.user.profile?.fullName || r.ticket.user.synapseId}
                      </p>
                      <p className="text-[11px] text-[#A89B85]">
                        {r.ticket.passCategory.name} • {r.gateName}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[#C6A15B]">
                      {r.ticket.ticketCode}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
