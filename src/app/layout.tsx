import type { Metadata } from "next";
import {
  Cinzel,
  Cinzel_Decorative,
  DM_Sans,
  IM_Fell_English_SC,
} from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CinematicLoader } from "@/components/layout/CinematicLoader";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-cinzel-decorative",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const imFell = IM_Fell_English_SC({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-im-fell",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SYNAPSE ’27 — Pirates of the Caribbean | Dhirubhai Ambani University (DA-IICT)",
    template: "%s | SYNAPSE ’27 — Pirates of the Caribbean",
  },
  description:
    "Synapse ’27 (Proposed: 4–7 March 2027) is the annual techno-cultural festival of Dhirubhai Ambani University (DA-IICT), Gandhinagar, Gujarat, featuring the Pirates of the Caribbean theme.",
  openGraph: {
    title: "SYNAPSE ’27 — Pirates of the Caribbean",
    description:
      "Beyond the Horizon. Beyond the Ordinary. Annual Techno-Cultural Festival of Dhirubhai Ambani University (DA-IICT), Gandhinagar.",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/hero-galleon-fallback.jpg",
        width: 1408,
        height: 768,
        alt: "Synapse 27 Pirates of the Caribbean Galleon Ship",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SYNAPSE ’27 — Pirates of the Caribbean",
    description: "4–7 March 2027 • Dhirubhai Ambani University (DA-IICT), Gandhinagar",
    images: ["/images/hero-galleon-fallback.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzelDecorative.variable} ${cinzel.variable} ${imFell.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen bg-[#080F16] text-[#F3E9D2] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-[#C6A15B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#080F16]"
        >
          Skip to main content
        </a>
        <AuthProvider>
          <CinematicLoader />
          <Navbar />
          <main id="main-content" className="min-h-screen">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
