import React from "react";

export const metadata = {
  title: "Refund & Cancellation Policy",
  description: "Official refund and cancellation guidelines for Synapse ’27.",
};

export default function RefundCancellationPage() {
  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <span className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
          Legal &amp; Ticketing Policy
        </span>
        <h1 className="font-display text-3xl text-[#F3E9D2] sm:text-4xl">
          Refund &amp; Cancellation Policy
        </h1>
        <div className="space-y-4 rounded-2xl border border-[#8B6239]/50 bg-[#10232D]/75 p-6 text-sm leading-relaxed text-[#D8C6A3]">
          <p>
            Participants may cancel free event registrations through their My Voyage
            dashboard prior to event deadlines, freeing capacity for waitlisted crews.
          </p>
          <p>
            Paid Boarding Passes (once officially released by the Organising Committee)
            are generally non-refundable except in the case of duplicate payment
            deductions or official event cancellation. Reconciled duplicate charges are
            refunded to the original payment source within 7–10 business days.
          </p>
          <p>
            For payment reconciliation queries, include your Order Code and Synapse ID
            when writing to{" "}
            <span className="text-[#C6A15B]">jeetpitale.synapse@gmail.com</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
