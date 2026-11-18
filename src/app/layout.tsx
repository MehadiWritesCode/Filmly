// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

/*
 * Filmly - Movie & TV Show Discovery Application
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * Licensed under GNU AGPL-3.0-only.
 * See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Filmly - Discover Movies & TV Shows",
  description:
    "Explore millions of movies and TV shows with detailed information, ratings from IMDB, reviews, cast, and more. Your ultimate movie database.",
  keywords: [
    "movies",
    "tv shows",
    "ratings",
    "imdb",
    "tmdb",
    "film reviews",
    "actor information",
    "movie database",
  ],
  authors: [{ name: "Filmly Team" }],
  creator: "Filmly",
  publisher: "Filmly",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://Filmly.app",
    siteName: "Filmly",
    title: "Filmly - Discover Movies & TV Shows",
    description:
      "Explore millions of movies and TV shows with detailed information, ratings, and more.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Filmly - Movie Database",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Filmly - Discover Movies & TV Shows",
    description:
      "Explore millions of movies and TV shows with detailed information, ratings, and more.",
    images: ["/twitter-image.jpg"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "dark",
  themeColor: "#0a0e27",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#0a0e27" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <div className="relative min-h-screen">
            {/* Main content */}
            <main className="flex-1">{children}</main>

            {/* Global notification container (optional) */}
            <div id="notifications" />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
