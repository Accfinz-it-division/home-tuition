import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { SiteChrome } from "@/components/ui/SiteChrome";
import "./globals.css";

export const metadata: Metadata = {
  title: "Home Tuition | Trusted Online Education in Sri Lanka",
  description: "Verified teachers, payment-gated learning, and real-time parent monitoring.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <SiteChrome>{children}</SiteChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}