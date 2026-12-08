import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Heart, BookOpen, Users } from "lucide-react";
import { ThankYouStatus } from "@/components/thank-you-status";

export const metadata: Metadata = {
  title: "Thank You",
  description: "Thank you for supporting Dream Big for Children.",
  robots: { index: false, follow: true },
};

export default function ThankYouPage() {
  return (
    <section className="bg-dbc-earth-50 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
          <Heart className="h-8 w-8" fill="currentColor" aria-hidden="true" />
        </div>
        <h1 className="text-display-lg mt-6 text-balance font-serif text-dbc-green-950">
          Thank you for standing with the children of Bo District
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          Thank you for supporting children and communities through Dream Big
          for Children. Your generosity helps children in Bo District learn, stay
          safe and thrive.
        </p>

        <Suspense fallback={null}>
          <ThankYouStatus />
        </Suspense>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            { icon: BookOpen, label: "Read stories", href: "/stories" },
            { icon: Users, label: "Explore programmes", href: "/our-work" },
            { icon: Heart, label: "Give again", href: "/donate" },
          ].map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex flex-col items-center gap-2 rounded-lg border border-stone-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <a.icon className="h-6 w-6 text-dbc-green-700" aria-hidden="true" />
              <span className="text-sm font-semibold text-dbc-green-950">{a.label}</span>
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="mt-10 inline-flex min-h-[44px] items-center text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900"
        >
          ← Back to homepage
        </Link>
      </div>
    </section>
  );
}
