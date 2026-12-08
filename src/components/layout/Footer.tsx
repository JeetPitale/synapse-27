import React from "react";
import Link from "next/link";
import { Anchor, Mail, MapPin } from "lucide-react";
import { InstagramIcon, YouTubeIcon } from "@/components/ui/BrandIcons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[#8B6239]/50 bg-gradient-to-b from-[#080F16] via-[#0c1923] to-[#1a130d] text-[#F3E9D2]">
      {/* Lantern Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,rgba(198,161,91,0.16),transparent_70%)]"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & University */}
          <div>
            <div className="flex items-center gap-3">
              <span className="animate-lantern flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B]/70 bg-[#30241C] text-[#C6A15B]">
                <Anchor className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl tracking-[0.12em] text-[#F3E9D2]">
                  SYNAPSE ’27
                </h2>
                <p className="font-decorative text-xs text-[#C6A15B]">
                  Pirates of the Caribbean
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#A89B85]">
              Annual Techno-Cultural Festival of{" "}
              <strong className="text-[#F3E9D2]">
                Dhirubhai Ambani University (DA-IICT)
              </strong>
              , Gandhinagar, Gujarat, India.
            </p>
            <p className="mt-2 text-xs text-[#C6A15B]">
              Proposed Dates: 4–7 March 2027 (Four Days)
            </p>
          </div>

          {/* Quick Voyage Links */}
          <div>
            <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Voyage Navigation
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#A89B85]">
              <li>
                <Link href="/about" className="hover:text-[#F3E9D2]">
                  About — The Legend
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-[#F3E9D2]">
                  Events — Treasure Islands
                </Link>
              </li>
              <li>
                <Link href="/pronites" className="hover:text-[#F3E9D2]">
                  Pronites — Captain’s Nights
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="hover:text-[#F3E9D2]">
                  Schedule — Voyage Map
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#F3E9D2]">
                  Gallery — Captain’s Memories
                </Link>
              </li>
            </ul>
          </div>

          {/* Crew & Alliance */}
          <div>
            <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Crew &amp; Alliance
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#A89B85]">
              <li>
                <Link href="/auth/register" className="hover:text-[#F3E9D2]">
                  Join the Crew (Register)
                </Link>
              </li>
              <li>
                <Link href="/passes" className="hover:text-[#F3E9D2]">
                  Boarding Passes
                </Link>
              </li>
              <li>
                <Link href="/sponsors" className="hover:text-[#F3E9D2]">
                  Sponsors — Royal Alliance
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-[#F3E9D2]">
                  Meet the Crew
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F3E9D2]">
                  Message in a Bottle (Contact)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Harbour Desk
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#A89B85]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <span>Near Indroda Circle, Gandhinagar, Gujarat 382007</span>
              </p>
              <a
                href="mailto:jeetpitale.synapse@gmail.com"
                className="flex items-center gap-2 hover:text-[#F3E9D2]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#C6A15B]" />
                <span>jeetpitale.synapse@gmail.com</span>
              </a>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://www.instagram.com/synapsedaiict/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Synapse Instagram"
                  className="rounded-full border border-[#8B6239]/60 bg-[#10232D] p-2 text-[#C6A15B] hover:border-[#C6A15B]"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
                <a
                  href="https://www.youtube.com/@SynapseDAIICT"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Synapse YouTube"
                  className="rounded-full border border-[#8B6239]/60 bg-[#10232D] p-2 text-[#C6A15B] hover:border-[#C6A15B]"
                >
                  <YouTubeIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="rope-divider my-8" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-[#A89B85] sm:flex-row">
          <p className="font-decorative text-sm italic text-[#C6A15B]">
            “Every Legend Begins With a Voyage.”
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/legal/privacy" className="hover:text-[#F3E9D2]">
              Privacy Policy
            </Link>
            <Link href="/legal/terms" className="hover:text-[#F3E9D2]">
              Terms &amp; Conditions
            </Link>
            <Link href="/legal/refund-cancellation" className="hover:text-[#F3E9D2]">
              Refund &amp; Cancellation
            </Link>
          </div>
          <p>© 2027 Synapse, DA-IICT Gandhinagar. Original festival platform.</p>
        </div>
      </div>
    </footer>
  );
}
