"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactBottleForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General Enquiry");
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
      const res = await fetch("/api/enquiries/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          category,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to dispatch message.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-[#C6A15B] bg-[#10232D] p-8">
        <div className="flex items-center gap-2 text-[#C6A15B]">
          <CheckCircle2 className="h-6 w-6" />
          <h3 className="font-heading text-xl font-bold text-[#F3E9D2]">
            Message Sealed &amp; Dispatched
          </h3>
        </div>
        <p className="mt-3 text-sm text-[#D8C6A3]">
          Your message in a bottle has reached the Synapse ’27 Harbour Desk. We will
          reply to your email shortly.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#C6A15B]/50 bg-[#10232D]/90 p-6 shadow-xl sm:p-8"
    >
      <h2 className="font-display text-2xl text-[#F3E9D2]">
        Dispatch a Message
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="c-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Name
          </label>
          <input
            id="c-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="c-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Email
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="c-cat"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Enquiry Category
          </label>
          <select
            id="c-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          >
            <option>General Enquiry</option>
            <option>Event Registration Support</option>
            <option>Boarding Passes &amp; Payments</option>
            <option>Sponsorship &amp; Partnerships</option>
            <option>Campus Hospitality</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="c-subject"
            className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
          >
            Subject
          </label>
          <input
            id="c-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="c-msg"
          className="block text-xs font-semibold uppercase tracking-wider text-[#D8C6A3]"
        >
          Message
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-sm text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none"
        />
      </div>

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
        {submitting ? "Dispatching…" : "Send Message in a Bottle"}
      </button>
    </form>
  );
}
