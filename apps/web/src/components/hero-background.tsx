"use client";

import { useEffect, useState } from "react";

const IMAGES = [
  "/images/HeaderImage1.jpeg",
  "/images/HeaderImage2.jpg",
  "/images/HeroImage3.jpg",
];

export function HeroBackground() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % IMAGES.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {IMAGES.map((src, i) => (
        <div
          key={src}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
            i === index ? "opacity-85" : "opacity-0"
          }`}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/40 to-dbc-green-900/10" />
    </div>
  );
}
