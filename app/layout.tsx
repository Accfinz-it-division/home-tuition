import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SocialButtons } from "@/components/shared/social-buttons";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Home Tuition — Sri Lanka's Trusted Online Tuition",
  description: "Live online tuition for Grade 1-13, O/L, A/L & Government Exams",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.variable}>
        <ThemeProvider>
          {children}
          <SocialButtons />
        </ThemeProvider>
      </body>
    </html>
  );
}