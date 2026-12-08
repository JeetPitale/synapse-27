import React from "react";

export const metadata = {
  title: "Terms & Conditions",
  description: "Participation terms and code of conduct for Synapse ’27.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <span className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
          Legal &amp; Governance
        </span>
        <h1 className="font-display text-3xl text-[#F3E9D2] sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <div className="space-y-4 rounded-2xl border border-[#8B6239]/50 bg-[#10232D]/75 p-6 text-sm leading-relaxed text-[#D8C6A3]">
          <p>
            Participation in Synapse ’27 events and Pronites at Dhirubhai Ambani
            University (DA-IICT) is subject to valid college/university photo
            identification and a verified Synapse ID or QR Boarding Pass.
          </p>
          <p>
            Boarding passes and event registrations are strictly non-transferable.
            Duplicate QR entry attempts are logged and refused at campus gates.
          </p>
          <p>
            Event schedules, venues, and rules published prior to official committee
            lock may be updated by the Organising Committee. Official updates appear on
            the Schedule and Announcements boards.
          </p>
        </div>
      </div>
    </div>
  );
}
