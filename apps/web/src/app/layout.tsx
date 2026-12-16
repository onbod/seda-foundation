import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { TopBar } from "@/components/layout/top-bar";
import { Footer } from "@/components/layout/footer";
import { AppLoader } from "@/components/layout/app-loader";
import { AnalyticsTracker } from "@/components/layout/analytics-tracker";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { ScrollReveal } from "@/components/layout/scroll-reveal";
import { api } from "@/lib/api";
import {
  SITE_NAME,
  SITE_SHORT_NAME,
  SITE_URL,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  SITE_KEYWORDS,
  LOGO_SRC,
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
} from "@/lib/site";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Manrope({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600", "700", "800"], display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#063B2B",
};

export async function generateMetadata(): Promise<Metadata> {
  let title = DEFAULT_TITLE;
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
    title: { default: title, template: `%s | ${SITE_SHORT_NAME} Foundation` },
    description,
    keywords: SITE_KEYWORDS,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "Non-profit organisation",
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    // Google Search Console "HTML tag" verification: set GOOGLE_SITE_VERIFICATION
    // to the content="..." value Google gives you (not needed for DNS verification).
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
      : {}),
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

/** Structured data so Google can show SEDA as an organisation (knowledge panel, sitelinks). */
const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: [SITE_SHORT_NAME, "SEDA Foundation", "Social and Economic Development for Africa"],
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}${LOGO_SRC}` },
      image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      description: DEFAULT_DESCRIPTION,
      foundingDate: "2016",
      email: CONTACT_EMAIL,
      telephone: CONTACT_PHONE,
      address: {
        "@type": "PostalAddress",
        streetAddress: CONTACT_ADDRESS[0],
        addressLocality: "Freetown",
        addressCountry: "SL",
      },
      areaServed: [
        { "@type": "Country", name: "Sierra Leone" },
        { "@type": "Place", name: "Africa" },
      ],
      knowsAbout: ["Agriculture", "Education", "Renewable energy", "Healthcare", "Social services", "Community development"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "SEDA Foundation",
      alternateName: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
  ],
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
        <AnalyticsTracker />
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
