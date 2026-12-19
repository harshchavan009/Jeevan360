import type { Metadata } from "next";
import {
  Inter,
  Manrope,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
} from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { ConsentBanner } from "@/components/ConsentBanner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

const notoGujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gujarati",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JEEVAN360 | Educational Life Insurance Protection Planner",
    template: "%s | JEEVAN360",
  },
  description:
    "Independent educational prototype for first-time Indian life insurance buyers. Estimate your protection gap, simulate household runway, decode policy PDFs, and learn in English, Hindi, or Gujarati.",
  openGraph: {
    title: "JEEVAN360 | Educational Life Insurance Protection Planner",
    description:
      "Transparent protection gap estimator, scenario simulator, policy PDF decoder, and multilingual assistant built for SBI Life IdeationX 3.0.",
    type: "website",
    locale: "en_IN",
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
      className={`${inter.variable} ${manrope.variable} ${notoDevanagari.variable} ${notoGujarati.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <LanguageProvider>
          {children}
          <ConsentBanner />
        </LanguageProvider>
      </body>
    </html>
  );
}
