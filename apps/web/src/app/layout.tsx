import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { api } from "@/lib/api";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif" });

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await api.settings.public();
    return {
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
      title: "Dream Big for Children",
      description:
        "Dream Big for Children protects, educates and empowers children and communities in Bo District, Sierra Leone.",
    };
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
