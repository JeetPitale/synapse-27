"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor, Compass, Menu, Shield, UserCheck, X, LogOut } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

const NAV_ITEMS = [
  { href: "/", label: "Home", subtitle: "The Black Pearl" },
  { href: "/about", label: "About", subtitle: "The Legend" },
  { href: "/events", label: "Events", subtitle: "Treasure Islands" },
  { href: "/pronites", label: "Pronites", subtitle: "Captain’s Nights" },
  { href: "/schedule", label: "Schedule", subtitle: "The Voyage Map" },
  { href: "/passes", label: "Passes", subtitle: "Boarding Passes" },
  { href: "/sponsors", label: "Sponsors", subtitle: "Royal Alliance" },
  { href: "/team", label: "Team", subtitle: "Meet the Crew" },
  { href: "/contact", label: "Contact", subtitle: "Message in a Bottle" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isStaff =
    user &&
    ["SUPER_ADMIN", "EVENT_COORDINATOR", "FINANCE_TEAM", "CONTENT_MANAGER"].includes(
      user.role
    );
  const isCheckinStaff =
    user &&
    ["CHECKIN_VOLUNTEER", "EVENT_COORDINATOR", "SUPER_ADMIN"].includes(user.role);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || pathname !== "/"
          ? "border-b border-[#8B6239]/40 bg-[#080F16]/92 shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-md"
          : "bg-gradient-to-b from-[#080F16]/85 via-[#080F16]/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Synapse Crest */}
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-md focus-visible:outline-[#C6A15B]"
          aria-label="Synapse 27 Home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B]/70 bg-[#10232D] text-[#C6A15B] shadow-inner transition-transform duration-300 group-hover:rotate-45">
            <Compass className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-sm tracking-[0.12em] text-[#F3E9D2] sm:text-lg sm:tracking-[0.14em]">
              SYNAPSE ’27
            </span>
            <span className="font-decorative block text-[10px] tracking-wider text-[#C6A15B] sm:text-[11px]">
              Pirates of the Caribbean
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded px-2.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "border-b-2 border-[#C6A15B] text-[#C6A15B]"
                    : "text-[#F3E9D2]/85 hover:text-[#C6A15B]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth / Portal / Admin CTAs */}
        <div className="flex items-center gap-2">
          {isCheckinStaff && (
            <Link
              href="/checkin"
              className="hidden items-center gap-1.5 rounded border border-[#8B6239]/70 bg-[#10232D] px-2.5 py-1.5 text-xs font-medium text-[#C6A15B] hover:border-[#C6A15B] sm:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Gate
            </Link>
          )}
          {isStaff && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded border border-[#C6A15B]/70 bg-[#30241C] px-2.5 py-1.5 text-xs font-medium text-[#F3E9D2] hover:bg-[#3e2e24] sm:inline-flex"
            >
              <Shield className="h-3.5 w-3.5 text-[#C6A15B]" />
              Admin
            </Link>
          )}

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/portal"
                className="btn-galleon inline-flex items-center gap-2 rounded px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em]"
              >
                <Anchor className="h-3.5 w-3.5 text-[#C6A15B]" />
                My Voyage
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                aria-label="Sign out"
                className="rounded border border-[#8B6239]/50 p-1.5 text-[#A89B85] hover:border-[#C6A15B] hover:text-[#F3E9D2]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/auth/login"
                className="rounded px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F3E9D2] hover:text-[#C6A15B]"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="btn-crimson rounded px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em]"
              >
                Join the Crew
              </Link>
            </div>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-treasure-drawer"
            aria-label={mobileOpen ? "Close navigation map" : "Open navigation map"}
            className="inline-flex items-center justify-center rounded border border-[#C6A15B]/60 bg-[#10232D] p-2 text-[#C6A15B] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Unfolded Treasure Map Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-treasure-drawer"
          className="parchment-surface border-t-2 border-[#8B6239] shadow-2xl xl:hidden"
        >
          <div className="mx-auto max-w-7xl px-4 py-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#8B6239]/40 pb-2">
              <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#30241C]">
                Voyage Navigation Chart
              </span>
              <span className="font-decorative text-xs text-[#742B2B]">
                4–7 March 2027
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded border px-3 py-2.5 transition-colors ${
                      active
                        ? "border-[#742B2B] bg-[#30241C] text-[#F3E9D2]"
                        : "border-[#8B6239]/35 bg-[#F3E9D2]/55 text-[#21160f] hover:bg-[#F3E9D2]/85"
                    }`}
                  >
                    <span className="font-heading text-sm font-semibold">
                      {item.label}
                    </span>
                    <span
                      className={`font-decorative text-xs ${
                        active ? "text-[#C6A15B]" : "text-[#742B2B]"
                      }`}
                    >
                      {item.subtitle}
                    </span>
                  </Link>
                );
              })}
              <Link
                href="/gallery"
                className="flex items-center justify-between rounded border border-[#8B6239]/35 bg-[#F3E9D2]/55 px-3 py-2.5 text-[#21160f]"
              >
                <span className="font-heading text-sm font-semibold">Gallery</span>
                <span className="font-decorative text-xs text-[#742B2B]">
                  Captain’s Memories
                </span>
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#8B6239]/40 pt-3">
              {user ? (
                <>
                  <Link
                    href="/portal"
                    className="btn-galleon rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    My Voyage ({user.synapseId})
                  </Link>
                  {isCheckinStaff && (
                    <Link
                      href="/checkin"
                      className="rounded border border-[#30241C] bg-[#30241C] px-3 py-2 text-xs font-semibold text-[#F3E9D2]"
                    >
                      Gate Check-In
                    </Link>
                  )}
                  {isStaff && (
                    <Link
                      href="/admin"
                      className="rounded border border-[#742B2B] bg-[#742B2B] px-3 py-2 text-xs font-semibold text-[#F3E9D2]"
                    >
                      Admin Deck
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="rounded border border-[#30241C]/40 px-3 py-2 text-xs font-semibold text-[#30241C]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/register"
                    className="btn-crimson rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    Join the Crew
                  </Link>
                  <Link
                    href="/auth/login"
                    className="rounded border border-[#30241C] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#30241C]"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
