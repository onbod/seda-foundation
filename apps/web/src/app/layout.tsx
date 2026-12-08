import type { Metadata, Viewport } from "next";
import { Roboto, Anton } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { api } from "@/lib/api";
import { SITE_NAME, SITE_URL, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE } from "@/lib/site";

const sans = Roboto({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "700"], display: "swap" });
const display = Anton({ subsets: ["latin"], variable: "--font-display", weight: "400", display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b211a",
};

export async function generateMetadata(): Promise<Metadata> {
  let title: string = SITE_NAME;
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
    icons: { icon: "/images/logo.jpeg", apple: "/images/logo.jpeg" },
    // The template must apply whether or not the CMS answers, so every page
    // title carries the organisation's name.
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_GB",
      title,
      description,
      images: [{ url: DEFAULT_OG_IMAGE, width: 1920, height: 1080, alt: "Children supported by Dream Big for Children in Bo District" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE] },
  };
}

/** Organisation details as published on the Contact page. */
const organizationLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.jpeg`,
  description: DEFAULT_DESCRIPTION,
  email: "dreambigforchildren@gmail.com",
  telephone: "+23276762965",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Simbaru-2, Hanci Road",
    addressLocality: "Bo",
    addressCountry: "SL",
  },
  areaServed: "Bo District, Sierra Leone",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-dbc-gold-500 px-4 py-3 font-semibold text-dbc-green-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to main content
        </a>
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
