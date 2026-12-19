import Image from "next/image";
import { UserRound } from "lucide-react";
import { getBoardMembers } from "@/lib/site-content";
import { MemberProfileButton } from "./member-profile-dialog";

const BOARD_PLACEHOLDERS = 4;
/**
 * Card widths: 2 per row on mobile, 3 on large screens (a short last row is
 * centred), and every member side by side in one row on extra-large screens.
 */
const CARD_WIDTH =
  "w-[calc(50%-0.5rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.1667rem)] xl:w-auto xl:min-w-0 xl:flex-1";

/**
 * Board member cards (portrait photo, name, role), shared by the About page
 * and the home page. Members come from the CMS (or content/members.ts when the
 * CMS has none); while there are none at all, labelled placeholder cards show.
 */
export async function BoardGrid({ headingLevel = "h3" }: { headingLevel?: "h3" | "h4" }) {
  const MEMBERS = await getBoardMembers();
  const H = headingLevel;
  return (
    <>
      <ul className="flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-7 xl:flex-nowrap xl:gap-5">
        {MEMBERS.length > 0
          ? MEMBERS.map((m) => (
              <li
                key={m.name}
                className={`${CARD_WIDTH} card-lift group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,59,43,0.08)] ring-1 ring-stone-200/70`}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F9F6]">
                  {m.photo ? (
                    <Image
                      src={m.photo}
                      alt={`Portrait of ${m.name}`}
                      fill
                      sizes="(min-width: 1280px) 200px, (min-width: 1024px) 33vw, 50vw"
                      className="object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <span
                      className="absolute inset-0 flex items-center justify-center font-serif text-5xl font-extrabold text-seda-deep/70"
                      aria-hidden="true"
                    >
                      {m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col items-center px-4 py-5 text-center sm:px-6 sm:py-6 xl:px-4">
                  <H className="font-serif text-lg font-extrabold leading-snug text-stone-900 sm:text-xl xl:text-lg">{m.name}</H>
                  <p className="mt-1.5 text-sm font-semibold text-seda-green sm:text-base">{m.role}</p>
                  {m.bio && <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-stone-700">{m.bio}</p>}
                  <MemberProfileButton member={m} />
                </div>
              </li>
            ))
          : Array.from({ length: BOARD_PLACEHOLDERS }, (_, i) => (
              <li key={i} className={`${CARD_WIDTH} overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-white`}>
                <div className="flex aspect-[4/5] items-center justify-center bg-[#F7F9F6] dark:bg-white/5">
                  <UserRound className="h-16 w-16 text-stone-400" strokeWidth={1.25} aria-hidden="true" />
                </div>
                <div className="p-5 text-center">
                  <p className="font-serif text-lg font-extrabold text-stone-600">Board member</p>
                  <p className="mt-1 text-sm text-stone-600">Profile to be confirmed</p>
                </div>
              </li>
            ))}
      </ul>
      {MEMBERS.length === 0 && (
        <p className="mt-6 text-sm text-stone-600">Board profiles will be published here once confirmed.</p>
      )}
    </>
  );
}
