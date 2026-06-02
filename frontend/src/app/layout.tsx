import type { Metadata } from "next";
import "@/styles/globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "StreamFlix - Movie & TV Streaming Discovery",
  description: "Discover movies and TV series with personalized recommendations",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
