"use client";

import { useId, useState } from "react";

/**
 * Paragraph that shows the first few lines of long text with a
 * "Read more" toggle. Short text is shown in full with no toggle.
 */
export function ExpandableText({
  text,
  className = "",
  minChars = 260,
}: {
  text: string;
  className?: string;
  /** Text longer than this gets the toggle. */
  minChars?: number;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const long = text.length > minChars;

  return (
    <div>
      <p id={id} className={`${className} ${long && !open ? "line-clamp-4" : ""}`}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="mt-2 text-sm font-bold text-seda-green underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
