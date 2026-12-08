import React from "react";

export const metadata = {
  title: "Privacy Policy",
  description: "Data privacy policy for Synapse ’27 at DA-IICT Gandhinagar.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <span className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
          Legal &amp; Data Privacy
        </span>
        <h1 className="font-display text-3xl text-[#F3E9D2] sm:text-4xl">
          Privacy Policy
        </h1>
        <div className="space-y-4 rounded-2xl border border-[#8B6239]/50 bg-[#10232D]/75 p-6 text-sm leading-relaxed text-[#D8C6A3]">
          <p>
            Synapse ’27, organised at Dhirubhai Ambani University (DA-IICT),
            Gandhinagar, collects only essential participant information required for
            event registration, campus entry security, and pass verification (name,
            email address, mobile number, college/university, course, year of study,
            and city).
          </p>
          <p>
            Payment instruments such as card numbers, CVVs, or UPI PINs are never
            stored on Synapse ’27 servers. All financial transactions are processed
            through PCI-DSS compliant payment gateways (such as Razorpay).
          </p>
          <p>
            Personal contact details of organising team members are published only with
            explicit consent. For data correction or deletion requests, contact{" "}
            <span className="text-[#C6A15B]">jeetpitale.synapse@gmail.com</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
