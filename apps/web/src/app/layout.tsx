import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { TopBar } from "@/components/layout/top-bar";
import { Footer } from "@/components/layout/footer";
import { AppLoader } from "@/components/layout/app-loader";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { ScrollReveal } from "@/components/layout/scroll-reveal";
import { api } from "@/lib/api";
import { SITE_NAME, SITE_SHORT_NAME, SITE_URL, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, LOGO_SRC } from "@/lib/site";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Manrope({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600", "700", "800"], display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#063B2B",
};

export async function generateMetadata(): Promise<Metadata> {
  let title = `${SITE_NAME} (${SITE_SHORT_NAME})`;
  let description = DEFAULT_DESCRIPTION;
  try {
    const settings = await api.settings.public();
    title = settings.seoTitle ?? title;
    description = settings.seoDescription ?? description;
  } catch {
    // CMS unreachable: fall back to the built-in defaults below.
  }
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    // The template must apply whether or not the CMS answers, so every page
    // title carries the organisation's name.
    title: { default: title, template: `%s | ${SITE_SHORT_NAME}` },
    description,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_GB",
      title,
      description,
      images: [{ url: DEFAULT_OG_IMAGE, width: 1920, height: 1080, alt: SITE_NAME }],
    },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE] },
  };
}

/** Public organisation details. Add email, telephone and address once SEDA confirms them. */
const organizationLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: SITE_NAME,
  alternateName: SITE_SHORT_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}${LOGO_SRC}`,
  description: DEFAULT_DESCRIPTION,
  areaServed: "Sierra Leone",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script
          // Apply the saved theme before first paint so there is no flash.
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("seda-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`#app-loader{display:none}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <AppLoader />
        <ScrollProgress />
        <ScrollReveal />
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-dbc-gold-500 px-4 py-3 font-semibold text-dbc-green-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to main content
        </a>
        <TopBar />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
      </body>
    </html>
  );
}
