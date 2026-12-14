"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const IMAGES = [
  "/images/hero/africa-landscape.jpg",
  "/images/field/school-distribution.jpg",
  "/images/hero/farming-community.jpg",
];

export function HeroBackground() {
  const [index, setIndex] = useState(0);
  // Only the first slide is needed for the initial paint; the others are
  // mounted once the page has loaded so they don't compete with it.
  const [mounted, setMounted] = useState(1);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mountRest = () => setMounted(IMAGES.length);
    if (document.readyState === "complete") setTimeout(mountRest, 1200);
    else window.addEventListener("load", () => setTimeout(mountRest, 1200), { once: true });

    if (reduceMotion.matches) return;
    const t = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % IMAGES.length);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  // Until every slide is mounted, keep showing the first one.
  const active = index < mounted ? index : 0;

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {IMAGES.slice(0, mounted).map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="100vw"
          priority={i === 0}
          quality={70}
          className={`object-cover transition-opacity duration-1000 ${
            i === active ? "opacity-85" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/40 to-dbc-green-900/10" />
    </div>
  );
}
