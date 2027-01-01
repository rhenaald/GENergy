import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Inter } from "next/font/google";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/toast";
import { GenbiProvider } from "@/context/GenbiContext";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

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
      className={cn("h-full", "antialiased", plusJakarta.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col light-studio-bg text-foreground selection:bg-accent selection:text-accent-foreground">
        <ProgressProvider>
          <QueryProvider>
            <GenbiProvider>{children}</GenbiProvider>
            <Toaster />
          </QueryProvider>
        </ProgressProvider>
      </body>
    </html>
  );
}
