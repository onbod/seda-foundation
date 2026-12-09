"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll-triggered entrance animations for the whole site.
 *
 * Progressive enhancement: content is visible in the HTML. Only once this
 * script runs does it hide elements that are still below the fold, then
 * reveals each one (once) as it enters the viewport. Elements already on
 * screen are never touched, so nothing flashes and nothing stays hidden if
 * JavaScript fails. Nothing runs when the visitor prefers reduced motion.
 *
 * Opt-outs: add data-reveal-skip to an element to leave it (and everything
 * inside it) alone. Add data-reveal to force an element to reveal as one block.
 */

/** Whole blocks that must animate as one unit (their insides never animate). */
const BLOCKS = [
  "[data-reveal]",
  '[aria-roledescription="carousel"]',
  "form",
  // Closed <details> never intersect, so their contents must not be hidden separately.
  "details",
  "iframe",
  "table",
].join(",");

/** Cards: children of grids, revealed with a small stagger. */
const CARDS = [".grid > *", "ul.flex > li", "ol > li"].join(",");

/** Text and media outside cards. */
const ITEMS = ["h1", "h2", "h3", "p", "blockquote", "figure", "img", ".btn", "dl"].join(",");

const SKIP = "[data-reveal-skip], #app-loader, header, [role='dialog'], [aria-hidden='true'], [hidden]";

const STAGGER_MS = 90;
const MAX_STAGGER_STEPS = 5;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;

    const roots = [document.getElementById("main"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el !== null,
    );
    if (roots.length === 0) return;

    const picked = new Set<Element>();
    const timers: number[] = [];

    const finish = (el: HTMLElement) => {
      el.classList.remove("rv", "rv-img", "rv-in");
      el.style.removeProperty("--rv-delay");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        // Stagger elements that enter together, per parent (e.g. a row of cards).
        const perParent = new Map<Element | null, number>();
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          const step = perParent.get(el.parentElement) ?? 0;
          perParent.set(el.parentElement, step + 1);
          const delay = Math.min(step, MAX_STAGGER_STEPS) * STAGGER_MS;
          el.style.setProperty("--rv-delay", `${delay}ms`);
          el.classList.add("rv-in");
          // Hand the element back to its own styles (hover zooms, transitions)
          // once the entrance is over.
          timers.push(window.setTimeout(() => finish(el), delay + 900));
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0 },
    );

    const isInsidePicked = (el: Element) => {
      for (let p = el.parentElement; p; p = p.parentElement) {
        if (picked.has(p)) return true;
        if (roots.includes(p)) return false;
      }
      return false;
    };

    const consider = (el: Element, kind: "block" | "card" | "item") => {
      if (!(el instanceof HTMLElement) || picked.has(el)) return;
      if (el.closest(SKIP) || isInsidePicked(el)) return;
      // Form controls stay put: never animate individual fields.
      if (kind !== "block" && el.closest("form")) return;
      const rect = el.getBoundingClientRect();
      // Empty or visually hidden (sr-only) elements.
      if (rect.width < 2 || rect.height < 2) return;
      // Already visible (or above): leave it alone.
      if (rect.top < window.innerHeight * 0.95) return;
      // The last strip of the page can never scroll far enough to trigger.
      const docTop = rect.top + window.scrollY;
      if (docTop > document.documentElement.scrollHeight - window.innerHeight * 0.1) return;
      const cs = getComputedStyle(el);
      // Elements positioned with transforms or sticky/fixed positioning would jump.
      if (cs.transform !== "none" || cs.position === "sticky" || cs.position === "fixed") return;
      picked.add(el);
      el.classList.add(el.tagName === "IMG" ? "rv-img" : "rv");
      observer.observe(el);
    };

    const scan = () => {
      for (const root of roots) {
        // Order matters: blocks and cards claim their contents first.
        root.querySelectorAll(BLOCKS).forEach((el) => consider(el, "block"));
        root.querySelectorAll(CARDS).forEach((el) => consider(el, "card"));
        root.querySelectorAll(ITEMS).forEach((el) => consider(el, "item"));
      }
    };

    // Wait a frame so layout (fonts, images with fixed sizes) has settled.
    const raf = requestAnimationFrame(scan);

    // Content added later (filters, pagination, client-loaded sections).
    let pending = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(scan);
    });
    roots.forEach((root) => mutations.observe(root, { childList: true, subtree: true }));

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      mutations.disconnect();
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      // Never leave anything hidden when leaving the page.
      picked.forEach((el) => finish(el as HTMLElement));
    };
  }, [pathname]);

  return null;
}
