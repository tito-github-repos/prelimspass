//src\app\layout.tsx
import Providers from "./providers";
import SessionManager from "../components/SessionManager";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import DisableCopy from "./components/DisableCopy";

const SITE_URL = "https://www.prelimspass.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PrelimsPass | UPSC Prelims & Mains Practice",
    template: "%s | PrelimsPass",
  },
  description:
    "Practice UPSC Prelims mock tests and PYQs, and Mains answer writing with evaluation and 1-to-1 feedback. Track your performance and prepare with PrelimsPass.",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "PrelimsPass",
    title: "PrelimsPass | UPSC Prelims & Mains Practice",
    description:
      "UPSC Prelims mock tests and PYQs, plus Mains answer evaluation with 1-to-1 feedback.",
    locale: "en_IN",
    images: ["/Images/imagehero.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PrelimsPass | UPSC Prelims & Mains Practice",
    description:
      "UPSC Prelims mock tests and PYQs, plus Mains answer evaluation with 1-to-1 feedback.",
    images: ["/Images/imagehero.png"],
  },
  // No `icons` block: Next.js picks up src/app/favicon.ico automatically.
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body>
        <Providers>
          {/* <DisableCopy /> */}
          <SessionManager>{children}</SessionManager>
        </Providers>
      </body>
    </html>
  );
}