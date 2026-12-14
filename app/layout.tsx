import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITLE = "M. Einstein Yudhistira — Software Engineer, AI Automation";
// samakan dengan caption hero di HomeClient.tsx
const DESCRIPTION =
  "I build AI agents and automation pipelines that turn ideas into working products.";
// gambar 1200x630 di public/og-image.jpg (dibuat dari foto + logo)
const OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "M. Einstein Yudhistira, Software Engineer — AI Automation",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.albertichal.my.id"),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "AlbertIchal",
  authors: [{ name: "M. Einstein Yudhistira", url: "https://github.com/Albertichal" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "AlbertIchal",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  // app/icon.png & app/apple-icon.png otomatis dipasang Next; favicon.ico tetap dipakai
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
