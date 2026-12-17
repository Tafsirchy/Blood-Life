import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, Newsreader, Hind_Siliguri, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { LanguageProvider } from "@/lib/i18n/context";
import { Language } from "@/lib/i18n/dictionaries";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#dc2626",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "BLOOD&LIFE (ব্লাড অ্যান্ড লাইফ) — National Emergency Blood Dispatch Network",
  description:
    "Zero-cost digital blood donation and emergency life-saving network across all 64 districts in Bangladesh. Connecting voluntary donors with hospital ICUs in under 20 minutes.",
  keywords: [
    "blood donation",
    "blood and life",
    "blood&life",
    "blood lagbe",
    "ব্লাড অ্যান্ড লাইফ",
    "ব্লাড লাগবে",
    "emergency blood bangladesh",
    "blood donor search",
    "blood bank dhaka",
    "free blood donation",
  ],
  authors: [{ name: "BLOOD&LIFE Network" }],
  openGraph: {
    title: "BLOOD&LIFE (ব্লাড অ্যান্ড লাইফ) — National Emergency Blood Dispatch",
    description:
      "When seconds count, BLOOD&LIFE connects voluntary donors with emergency hospital patients within minutes.",
    url: "https://bloodandlife.org",
    siteName: "BLOOD&LIFE",
    locale: "bn_BD",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=5" },
      { url: "/icon.png?v=5", sizes: "512x512", type: "image/png" },
      { url: "/icon-512.png?v=5", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png?v=5", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get("blood_lagbe_lang")?.value as Language | undefined;
  const initialLanguage: Language = savedLang === "en" || savedLang === "bn" ? savedLang : "bn";

  return (
    <html
      lang={initialLanguage}
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${newsreader.variable} ${hindSiliguri.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-sans transition-colors duration-200">
        <ThemeProvider>
          <LanguageProvider initialLanguage={initialLanguage}>
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
