import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AzEstetik Club",
  description: "AzEstetik Club İdarəetmə və Analitika Paneli",
  icons: {
    icon: [{ url: "/favicon-mark.svg?v=3", type: "image/svg+xml" }],
    shortcut: "/favicon-mark.svg?v=3",
    apple: "/favicon-mark.svg?v=3",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="az">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon-mark.svg?v=3" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{ fontFamily: "'Poppins', sans-serif" }}
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
