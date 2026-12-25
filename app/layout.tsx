import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import BackgroundMusic from "@/components/BackgroundMusic";
import NatalAtmosphere from "@/components/NatalAtmosphere";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hkbpimmanuelkemang.web.id"),
  title: "HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci",
  description:
    "Portal resmi HKBP Immanuel Kemang, Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan. Informasi Jadwal Ibadah, Warta Jemaat, Wijik, Galeri, dan Permohonan Doa.",
  icons: {
    icon: [{ url: "/images/favicon-hkbp.png?v=4", type: "image/png" }],
    shortcut: "/images/favicon-hkbp.png?v=4",
    apple: "/images/favicon-hkbp.png?v=4",
  },
  openGraph: {
    title: "HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci",
    description:
      "Jadwal Ibadah, Warta Jemaat, Daftar Wijik, Galeri Kegiatan, dan Permohonan Doa HKBP Immanuel Kemang.",
    url: "https://hkbpimmanuelkemang.web.id",
    siteName: "HKBP Immanuel Kemang",
    images: [
      {
        url: "/images/gereja.jpg",
        width: 1200,
        height: 630,
        alt: "Gedung Gereja HKBP Immanuel Kemang",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
};

const churchJsonLd = {
  "@context": "https://schema.org",
  "@type": "Church",
  name: "HKBP Immanuel Kemang",
  description:
    "Huria Kristen Batak Protestan Immanuel Kemang – Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan.",
  url: "https://hkbpimmanuelkemang.web.id",
  logo: "https://hkbpimmanuelkemang.web.id/images/logo-hkbp.png",
  image: "https://hkbpimmanuelkemang.web.id/images/gereja.jpg",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kemang, Pangkalan Kuras",
    addressRegion: "Riau",
    addressCountry: "ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(churchJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== "undefined" && "serviceWorker" in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(registrations) {
                  for (var i = 0; i < registrations.length; i++) {
                    registrations[i].unregister();
                  }
                });
              }
            `,
          }}
        />
        <NatalAtmosphere />
        {children}
        <BackgroundMusic />
        <WhatsAppFloat />
        <ScrollToTop />
        <Analytics />
      </body>
    </html>
  );
}