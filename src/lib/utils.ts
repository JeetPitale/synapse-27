import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function toIstParts(dateInput: Date | string) {
  const raw = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  // Deterministic UTC+05:30 shift prevents Node vs Safari/Chrome Intl hydration mismatches
  const ist = new Date(raw.getTime() + 5.5 * 60 * 60 * 1000);
  const day = String(ist.getUTCDate()).padStart(2, "0");
  const month = MONTHS_SHORT[ist.getUTCMonth()];
  const year = ist.getUTCFullYear();
  const h24 = ist.getUTCHours();
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = String(h24 % 12 || 12).padStart(2, "0");
  const mins = String(ist.getUTCMinutes()).padStart(2, "0");
  return { day, month, year, h12, mins, ampm };
}

export function formatIstDateTime(dateInput: Date | string): string {
  const p = toIstParts(dateInput);
  return `${p.day} ${p.month} ${p.year}, ${p.h12}:${p.mins} ${p.ampm} IST`;
}

export function formatIstTime(dateInput: Date | string): string {
  const p = toIstParts(dateInput);
  return `${p.h12}:${p.mins} ${p.ampm} IST`;
}

export function formatInr(amountInr: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInr);
}
