// app/layout.jsx
import "./globals.css";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SessionProvider from "@/components/providers/SessionProvider";
import { Syne, DM_Sans } from "next/font/google";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "NexMeet ⚡ — Video Meetings Reimagined",
  description:
    "Better than Google Meet. Native WebRTC, crystal-clear video, built-in scheduler, and real-time collaboration.",
  keywords: "video meeting, webrtc, nexmeet, online meeting, video call",
  authors: [{ name: "NexMeet" }],
  themeColor: "#08080f",
  openGraph: {
    title: "NexMeet ⚡",
    description: "Video Meetings Reimagined",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${syne.variable} ${dmSans.variable}`}>
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}