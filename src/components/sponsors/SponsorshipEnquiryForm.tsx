"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function SponsorshipEnquiryForm() {
  const [contactName, setContactName] = useState("");
  const [organisationName, setOrganisationName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredTier, setPreferredTier] = useState("Title Sponsor");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries/sponsorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName,
          organisationName,
          email,
          phone,
          preferredTier,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit sponsorship enquiry.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Network error while sending enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-xl border border-[#C6A15B] bg-[#10232D] p-6">
        <div className="flex items-center gap-2 text-[#C6A15B]">
          <CheckCircle2 className="h-6 w-6" />
          <h3 className="font-heading text-lg font-bold text-[#F3E9D2]">
            Alliance Proposal Received
          </h3>
        </div>
        <p className="mt-2 text-sm text-[#D8C6A3]">
          Thank you! Our Sponsorship Team has logged your enquiry and will respond via{" "}
          <span className="text-[#C6A15B]">jeetpitale.synapse@gmail.com</span>.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#C6A15B]/50 bg-[#10232D]/90 p-6 shadow-xl"
    >
      <h3 className="font-display text-xl text-[#F3E9D2]">
        Sponsorship Enquiry Form
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sp-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Contact Name
          </label>
          <input
            id="sp-name"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="sp-org"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Organisation / Brand
          </label>
          <input
            id="sp-org"
            required
            value={organisationName}
            onChange={(e) => setOrganisationName(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sp-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Official Email
          </label>
          <input
            id="sp-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="sp-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Phone (Optional)
          </label>
          <input
            id="sp-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="sp-tier"
          className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
        >
          Preferred Partnership Tier
        </label>
        <select
          id="sp-tier"
          value={preferredTier}
          onChange={(e) => setPreferredTier(e.target.value)}
          className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
        >
          <option>Title Sponsor</option>
          <option>Co-Title Sponsor</option>
          <option>Platinum Partner</option>
          <option>Associate Sponsor</option>
          <option>Custom Partner Category</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="sp-msg"
          className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
        >
          Proposal / Activation Interests
        </label>
        <textarea
          id="sp-msg"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
        />
      </div>

      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <p className="rounded border border-[#742B2B] bg-[#742B2B]/30 px-3 py-2 text-xs text-[#F3E9D2]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-crimson inline-flex w-full items-center justify-center gap-2 rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Sending Proposal…" : "Submit Sponsorship Enquiry"}
      </button>
    </form>
  );
}
