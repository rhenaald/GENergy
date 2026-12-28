import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { GenbiProvider } from "@/context/GenbiContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GENergy",
  description:
    "Platform sistem informasi, absensi event, tugas, kolaborasi tim konten, leaderboard, dan rapor anggota GenBI Komisariat Universitas Siliwangi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col light-studio-bg text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <GenbiProvider>{children}</GenbiProvider>
      </body>
    </html>
  );
}
