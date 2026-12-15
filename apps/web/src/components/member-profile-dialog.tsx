"use client";

import { useId, useRef } from "react";
import Image from "next/image";
import { ArrowRight, Quote, X } from "lucide-react";
import type { Member } from "@/content/members";

/**
 * "Read more" link on a board member card, opening the member's full profile
 * in a modal dialog (same <dialog> pattern as the pledge form).
 */
export function MemberProfileButton({ member }: { member: Member }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const profile = member.profile;
  if (!profile) return null;

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        className="mt-auto inline-flex pt-4 items-center gap-1.5 rounded-md text-sm font-semibold text-seda-green underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky"
      >
        Read more<span className="sr-only"> about {member.name}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        className="m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-hidden rounded-2xl bg-[#ffffff] p-0 text-left text-seda-deep shadow-2xl backdrop:bg-seda-deep/60 backdrop:backdrop-blur-sm dark:bg-seda-ink dark:text-white"
      >
        <div className="grid max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[18rem_1fr] md:grid-rows-1">
          {/* Portrait and name */}
          <div className="relative bg-seda-deep text-white">
            {member.photo && (
              <div className="relative hidden aspect-[4/5] md:block md:h-full md:aspect-auto">
                <Image
                  src={member.photo}
                  alt={`Portrait of ${member.name}`}
                  fill
                  sizes="288px"
                  className="object-cover object-[center_20%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-seda-deep via-seda-deep/30 to-transparent" aria-hidden="true" />
              </div>
            )}
            <div className="flex items-center gap-4 p-5 md:absolute md:inset-x-0 md:bottom-0 md:block md:p-6">
              {member.photo && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-white/30 md:hidden">
                  <Image src={member.photo} alt="" fill sizes="64px" className="object-cover object-[center_20%]" />
                </div>
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-seda-lime">{member.role}</p>
                <h2 id={titleId} className="mt-1 font-serif text-2xl font-extrabold leading-tight">
                  {member.name}
                </h2>
              </div>
            </div>
          </div>

          {/* Profile text */}
          <div className="relative overflow-y-auto p-6 sm:p-8 md:max-h-[calc(100dvh-2rem)]">
            <button
              type="button"
              onClick={close}
              aria-label="Close profile"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg text-seda-deep hover:bg-[#EEF6F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky dark:text-white dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>

            {profile.tagline && (
              <p className="pr-10 font-serif text-xl font-bold leading-snug text-seda-deep sm:text-2xl dark:text-white">
                {profile.tagline}
              </p>
            )}
            <div className="mt-2 h-1 w-12 rounded-full bg-seda-green" aria-hidden="true" />

            <div className="mt-6 space-y-7">
              {profile.sections.map((s, i) => (
                <section key={i}>
                  {s.kicker && (
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-seda-green">{s.kicker}</p>
                  )}
                  {s.title && <h3 className="mt-1 font-serif text-lg font-extrabold leading-snug">{s.title}</h3>}
                  {s.quote ? (
                    <blockquote className="relative mt-3 rounded-xl bg-[#EEF6F1] p-5 pl-12 dark:bg-white/[0.06]">
                      <Quote className="absolute left-4 top-5 h-5 w-5 text-seda-green" aria-hidden="true" />
                      {s.paragraphs.map((p, j) => (
                        <p key={j} className="font-serif text-base italic leading-relaxed text-stone-800 dark:text-white/90">
                          {p}
                        </p>
                      ))}
                    </blockquote>
                  ) : (
                    <div className="mt-2 space-y-3">
                      {s.paragraphs.map((p, j) => (
                        <p key={j} className="leading-relaxed text-stone-700 dark:text-white/80">
                          {p}
                        </p>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
