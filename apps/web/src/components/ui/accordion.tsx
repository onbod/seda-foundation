"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface AccordionItem {
  title: string;
  body: React.ReactNode;
}

export function Accordion({ items, dark = false }: { items: AccordionItem[]; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-4">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={item.title}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              dark
                ? "border-dbc-green-800 bg-dbc-green-900/60"
                : "border-stone-200 bg-white"
            } ${isOpen ? (dark ? "border-dbc-gold-500/50" : "border-dbc-green-600/40") : ""}`}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              id={`acc-btn-${i}`}
              aria-controls={`acc-panel-${i}`}
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
            >
              <span className="flex items-center gap-4">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-sm font-bold ${
                    dark
                      ? "bg-dbc-gold-500 text-dbc-green-950"
                      : "bg-dbc-green-100 text-dbc-green-800"
                  }`}
                >
                  {i + 1}
                </span>
                <span
                  className={`font-serif text-lg font-semibold ${
                    dark ? "text-white" : "text-dbc-green-950"
                  }`}
                >
                  {item.title}
                </span>
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                  dark ? "text-dbc-gold-300" : "text-stone-400"
                } ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div
                id={`acc-panel-${i}`}
                role="region"
                aria-labelledby={`acc-btn-${i}`}
                hidden={!isOpen}
                className="overflow-hidden"
              >
                <div className={`px-5 pb-6 sm:px-6 sm:pl-[4.25rem] text-sm leading-relaxed ${dark ? "text-dbc-earth-100" : "text-stone-600"}`}>
                  {item.body}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
