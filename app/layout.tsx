import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Instrument_Serif } from "next/font/google";
import "./globals.css";

const ar = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600"], variable: "--f-ar", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--f-serif", display: "swap" });

export const metadata: Metadata = {
  title: "مرسم كُن",
  description: "نظام تشغيل وكالات التسويق مع استوديو إعلانات",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "مرسم كُن", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#08090a", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ar.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
