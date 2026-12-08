"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Ticket,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatInr } from "@/lib/utils";

interface PassItem {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  benefits: unknown;
  priceInr: number;
  totalQuota: number;
  soldCount: number;
  validDays: string;
  isApproved: boolean;
  isActive: boolean;
}

interface Props {
  passes: PassItem[];
  passesPubliclyEnabled: boolean;
}

export function BoardingPassesClient({ passes, passesPubliclyEnabled }: Props) {
  const { user } = useAuth();
  const [checkoutPass, setCheckoutPass] = useState<PassItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [method, setMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [mintedTickets, setMintedTickets] = useState<
    Array<{ ticketCode: string; passCategory: { name: string } }>
  >([]);

  const startBooking = async (simulateFailure = false) => {
    if (!checkoutPass) return;
    setError("");
    setProcessing(true);

    try {
      const idempotencyKey = `idem_${checkoutPass.id}_${Date.now()}`;
      const orderRes = await fetch("/api/passes/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passCategoryId: checkoutPass.id,
          quantity,
          idempotencyKey,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Unable to initialize order.");
        setProcessing(false);
        return;
      }

      if (orderData.sandboxMode) {
        const verifyRes = await fetch("/api/passes/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentOrderId: orderData.order.id,
            razorpayOrderId: orderData.order.razorpayOrderId,
            method,
            simulateFailure,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) {
          setError(verifyData.error || "Payment failed.");
        } else {
          setMintedTickets(verifyData.tickets || []);
        }
      } else {
        setError(
          "Live Razorpay Checkout requires loading https://checkout.razorpay.com/v1/checkout.js in production."
        );
      }
    } catch {
      setError("Network error during checkout.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-10">
      {!passesPubliclyEnabled && (
        <div className="rounded-xl border border-[#C6A15B]/60 bg-[#30241C]/80 p-5 text-sm text-[#F3E9D2]">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#C6A15B]" />
            <div>
              <p className="font-heading font-bold text-[#C6A15B]">
                Committee Pricing &amp; Pass Release Pending
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#D8C6A3]">
                Per Synapse ’27 policy, ticket prices and pass benefits are not
                published until formally approved by the Organising Committee. Once an
                administrator approves a pass category in the Admin Deck, Razorpay
                (UPI / Cards / Net Banking) booking activates automatically here.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {passes.map((pass) => {
          const benefits = Array.isArray(pass.benefits)
            ? (pass.benefits as string[])
            : [];
          const canPurchase =
            passesPubliclyEnabled &&
            pass.isApproved &&
            pass.isActive &&
            pass.soldCount < pass.totalQuota;

          return (
            <article
              key={pass.id}
              className="parchment-surface relative flex flex-col justify-between rounded-2xl border-2 border-[#8B6239] p-6 shadow-2xl"
            >
              {/* Wax Seal Stamp */}
              <span
                aria-hidden="true"
                className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#C6A15B] bg-[#742B2B] font-display text-xs font-bold text-[#F3E9D2] shadow-md"
              >
                S27
              </span>

              <div>
                <span className="font-heading text-[11px] font-bold uppercase tracking-[0.22em] text-[#742B2B]">
                  {pass.subtitle}
                </span>
                <h2 className="font-display mt-1 pr-14 text-2xl font-bold text-[#21160f]">
                  {pass.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#574131]">
                  Validity: {pass.validDays}
                </p>

                <div className="my-4 border-y border-[#8B6239]/40 py-3">
                  {pass.isApproved && passesPubliclyEnabled ? (
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-3xl font-bold text-[#742B2B]">
                        {formatInr(pass.priceInr)}
                      </span>
                      <span className="text-xs font-medium text-[#3a281d]">
                        {pass.totalQuota - pass.soldCount} passes remaining
                      </span>
                    </div>
                  ) : (
                    <p className="font-heading text-sm font-bold uppercase tracking-wider text-[#742B2B]">
                      Awaiting Organising Committee Approval
                    </p>
                  )}
                </div>

                <p className="text-sm text-[#3a281d]">{pass.description}</p>

                <ul className="mt-4 space-y-1.5 text-xs text-[#21160f]">
                  {benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#742B2B]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-2">
                {canPurchase ? (
                  user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutPass(pass);
                        setMintedTickets([]);
                        setError("");
                      }}
                      className="btn-crimson inline-flex w-full items-center justify-center gap-2 rounded px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
                    >
                      <Ticket className="h-4 w-4" />
                      Book Boarding Pass
                    </button>
                  ) : (
                    <Link
                      href="/auth/login"
                      className="btn-galleon inline-flex w-full items-center justify-center gap-2 rounded px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
                    >
                      Sign In to Book Pass
                    </Link>
                  )
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded border border-[#8B6239]/40 bg-[#30241C]/20 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#574131]"
                  >
                    Committee Release Pending
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Razorpay Sandbox / Checkout Drawer */}
      {checkoutPass && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Boarding Pass Checkout"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#080F16]/85 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#C6A15B]/70 bg-[#10232D] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#8B6239]/40 pb-3">
              <div>
                <h3 className="font-display text-xl text-[#F3E9D2]">
                  {checkoutPass.name}
                </h3>
                <p className="text-xs text-[#C6A15B]">
                  Secured Razorpay Payment Gateway (Sandbox Ready)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPass(null)}
                className="rounded border border-[#8B6239]/50 px-2.5 py-1 text-xs text-[#A89B85] hover:text-[#F3E9D2]"
              >
                Close
              </button>
            </div>

            {mintedTickets.length > 0 ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-2 text-[#C6A15B]">
                  <CheckCircle2 className="h-6 w-6" />
                  <h4 className="font-heading text-lg font-bold text-[#F3E9D2]">
                    Boarding Pass Issued!
                  </h4>
                </div>
                <p className="text-xs text-[#D8C6A3]">
                  Your cryptographically signed QR ticket(s) are ready in your My
                  Voyage dashboard:
                </p>
                <div className="space-y-2">
                  {mintedTickets.map((t) => (
                    <div
                      key={t.ticketCode}
                      className="flex items-center justify-between rounded border border-[#C6A15B]/50 bg-[#080F16] px-4 py-2.5 font-mono text-sm text-[#C6A15B]"
                    >
                      <span>{t.ticketCode}</span>
                      <span className="text-xs text-[#A89B85]">
                        {t.passCategory.name}
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/portal"
                  className="btn-crimson inline-flex w-full items-center justify-center gap-2 rounded px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                >
                  View QR Tickets in My Voyage
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between rounded border border-[#8B6239]/40 bg-[#080F16] px-4 py-3 text-sm">
                  <span>Quantity</span>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="rounded border border-[#8B6239]/60 bg-[#10232D] px-2.5 py-1 text-sm text-[#F3E9D2]"
                  >
                    {[1, 2, 3, 4, 5].map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]">
                    Payment Method
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      { id: "upi", label: "UPI", icon: Smartphone },
                      { id: "card", label: "Debit / Credit", icon: CreditCard },
                      { id: "netbanking", label: "Net Banking", icon: ShieldCheck },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setMethod(m.id as "upi" | "card" | "netbanking")
                        }
                        className={`flex flex-col items-center gap-1 rounded border p-2.5 text-xs ${
                          method === m.id
                            ? "border-[#C6A15B] bg-[#30241C] text-[#F3E9D2]"
                            : "border-[#8B6239]/50 bg-[#080F16] text-[#A89B85]"
                        }`}
                      >
                        <m.icon className="h-4 w-4 text-[#C6A15B]" />
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#8B6239]/40 pt-3 text-base font-bold">
                  <span>Total Payable</span>
                  <span className="font-display text-xl text-[#C6A15B]">
                    {formatInr(checkoutPass.priceInr * quantity)}
                  </span>
                </div>

                {error && (
                  <p className="rounded border border-[#742B2B] bg-[#742B2B]/30 px-3 py-2 text-xs text-[#F3E9D2]">
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => startBooking(false)}
                    className="btn-crimson w-full rounded px-4 py-3 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
                  >
                    {processing ? "Verifying Transaction…" : "Complete Payment"}
                  </button>
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => startBooking(true)}
                    className="rounded border border-[#8B6239]/50 px-4 py-2 text-[11px] text-[#A89B85] hover:text-[#F3E9D2]"
                  >
                    Simulate Failed Payment (Sandbox Test)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
