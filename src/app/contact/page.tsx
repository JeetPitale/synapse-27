import React from "react";
import Link from "next/link";
import { Mail, MapPin, Navigation } from "lucide-react";
import { InstagramIcon, YouTubeIcon } from "@/components/ui/BrandIcons";
import { prisma } from "@/lib/prisma";
import { getFestivalConfig } from "@/lib/config";
import { ContactBottleForm } from "@/components/contact/ContactBottleForm";

export const metadata = {
  title: "Contact — Send a Message in a Bottle",
  description:
    "Contact the Synapse ’27 organising desk, view campus directions to DA-IICT Gandhinagar, and read FAQs.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [faqs, cfg] = await Promise.all([
    prisma.faqItem.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    getFestivalConfig(),
  ]);

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Contact — Send a Message in a Bottle
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Harbour Desk &amp; Campus Directions
          </h1>
          <p className="mt-3 text-sm text-[#A89B85]">
            Reach out for participant support, event clarifications, or Royal Alliance
            sponsorship enquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactBottleForm />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#8B6239]/60 bg-[#10232D]/80 p-6">
              <h2 className="font-heading text-sm font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
                Campus Coordinates
              </h2>
              <p className="mt-3 font-semibold text-[#F3E9D2]">
                {cfg.universityName}
              </p>
              <p className="mt-1 flex items-start gap-2 text-sm text-[#A89B85]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <span>Near Indroda Circle, Gandhinagar, Gujarat 382007, India</span>
              </p>

              <div className="mt-4 space-y-2 border-t border-[#8B6239]/40 pt-4 text-xs text-[#D8C6A3]">
                <p className="flex items-start gap-2">
                  <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6A15B]" />
                  <span>
                    <strong>By Air:</strong> ~18 km from Sardar Vallabhbhai Patel
                    International Airport (AMD), Ahmedabad via SG Highway / Airport Road.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6A15B]" />
                  <span>
                    <strong>By Rail / Metro:</strong> Accessible from Gandhinagar Capital
                    Railway Station (~7 km) and Ahmedabad Junction (~25 km).
                  </span>
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`mailto:${cfg.sponsorshipEmail}`}
                  className="btn-galleon inline-flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C6A15B]" />
                  {cfg.sponsorshipEmail}
                </a>
                <Link
                  href="/sponsors"
                  className="rounded border border-[#8B6239]/60 px-3.5 py-2 text-xs font-semibold text-[#F3E9D2] hover:border-[#C6A15B]"
                >
                  Sponsorship Portal
                </Link>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <a
                  href={cfg.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#C6A15B] hover:underline"
                >
                  <InstagramIcon className="h-4 w-4" />
                  @synapsedaiict
                </a>
                <a
                  href={cfg.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#C6A15B] hover:underline"
                >
                  <YouTubeIcon className="h-4 w-4" />
                  @SynapseDAIICT
                </a>
              </div>
            </div>

            {/* Interactive Map Link Card */}
            <div className="rounded-2xl border border-[#8B6239]/60 bg-[#10232D]/70 p-6">
              <h3 className="font-heading text-sm font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
                Campus Directions
              </h3>
              <p className="mt-2 text-xs text-[#A89B85]">
                Navigate directly to Dhirubhai Ambani University (DA-IICT),
                Gandhinagar on OpenStreetMap or Google Maps.
              </p>
              <a
                href="https://www.openstreetmap.org/?mlat=23.1885&mlon=72.6289#map=16/23.1885/72.6289"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-galleon mt-4 inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                Open Campus Map (23.1885° N, 72.6289° E)
              </a>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <section className="mt-16">
          <h2 className="font-display text-2xl text-[#F3E9D2] sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/75 p-5"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C6A15B]">
                  {faq.category}
                </span>
                <h3 className="font-heading mt-1 text-base font-bold text-[#F3E9D2]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A89B85]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
