import type { Metadata } from "next";
import { Roboto, Anton } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { api } from "@/lib/api";

const sans = Roboto({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "700"] });
const display = Anton({ subsets: ["latin"], variable: "--font-display", weight: "400" });

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await api.settings.public();
    return {
      icons: { icon: "/images/logo.jpeg" },
      title: {
        default: settings.seoTitle ?? "Dream Big for Children",
        template: "%s | Dream Big for Children",
      },
      description:
        settings.seoDescription ??
        "Dream Big for Children protects, educates and empowers children and communities in Bo District, Sierra Leone.",
    };
  } catch {
    return {
      icons: { icon: "/images/logo.jpeg" },
      title: "Dream Big for Children",
      description:
        "Dream Big for Children protects, educates and empowers children and communities in Bo District, Sierra Leone.",
    };
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
