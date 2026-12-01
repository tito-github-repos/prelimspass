import Providers from "./providers";
import SessionManager from "../components/SessionManager";
import "./globals.css";
import { Metadata } from "next";
import DisableCopy from "./components/DisableCopy";

export const metadata: Metadata = {
  title: "Prelimspass WriteRight Training",
  description:
    "Secure platform for students to take exams, analyze performance, and track progress efficiently.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};
export const viewport = "width=device-width, initial-scale=1";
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
          <DisableCopy />
          <SessionManager>{children}</SessionManager>
        </Providers>
      </body>
    </html>
  );
}