import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { AppWorker } from "@/components/app-worker";
import { StartupSplash } from "@/components/splash-screen";
export const metadata: Metadata = {
  title: {
    default: "YONK JAYA - Stok Rapi, Bengkel Lancar",
    template: "%s | YONK JAYA",
  },
  description:
    "Sistem manajemen Bengkel Terus Jaya Motor. Stok, lokasi, kasir, ongkos montir, dan analisis dalam satu tempat.",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#5b4ef5",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <a href="#main-content" className="skip-link">
          Lewati ke konten
        </a>
        {children}
        <StartupSplash />
        <AppWorker />
      </body>
    </html>
  );
}
