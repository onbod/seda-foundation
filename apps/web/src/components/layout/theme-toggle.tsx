"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

/** Light/dark switch. The choice is saved and applied before paint by the root layout. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("seda-theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border border-seda-deep/20 bg-seda-deep/5 px-1 transition-colors dark:border-white/20 dark:bg-white/10"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full shadow transition-transform ${
          dark ? "translate-x-7 bg-seda-lime text-seda-deep" : "translate-x-0 bg-seda-lime text-seda-deep"
        }`}
      >
        {dark ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
      </span>
    </button>
  );
}
