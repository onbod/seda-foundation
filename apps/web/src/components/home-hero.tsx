import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { getCmsHeroSlides, type HeroSlide } from "@/lib/site-content";
import { ArrowRight, BookOpen, Play, HeartPulse, Sprout, UsersRound } from "lucide-react";

/**
 * Home hero: headline and actions on the left, a four-photo mosaic with
 * slanted dividers on the right, and a focus-area strip underneath.
 * Tile shapes are clip-path polygons in % of the mosaic box.
 */
const TILES = [
  {
    src: "/images/hero/seda-community-meeting.jpg",
    alt: "Community members and SEDA Foundation staff gathered behind a SEDA banner at a community meeting",
    clip: "polygon(0 0, 53.5% 0, 51% 51%, 0 51%)",
    sizes: "(min-width: 1024px) 34vw, 55vw",
    priority: true,
  },
  {
    src: "/images/field/school-visit-group.jpg",
    alt: "SEDA Foundation staff with pupils in green school uniforms during a school visit",
    clip: "polygon(54.5% 0, 100% 0, 100% 48%, 52.1% 48%)",
    sizes: "(min-width: 1024px) 30vw, 50vw",
    priority: true,
  },
  {
    src: "/images/focus-areas/energy.jpg",
    alt: "Technicians installing solar panels",
    clip: "polygon(0 52.5%, 50.8% 52.5%, 43.8% 100%, 0 100%)",
    sizes: "(min-width: 1024px) 32vw, 52vw",
    priority: false,
  },
  {
    src: "/images/hero/seda-presentation.jpg",
    alt: "SEDA Foundation staff presenting branded shirts and caps at a community meeting",
    clip: "polygon(52.2% 49.5%, 100% 49.5%, 100% 100%, 44.8% 100%)",
    sizes: "(min-width: 1024px) 34vw, 56vw",
    priority: false,
  },
];

/**
 * Slow zoom for images in the active slide. Zooms in over 5s; once the slide
 * has faded out (700ms) it snaps back unseen, ready for its next turn.
 */
const HERO_ZOOM =
  "transition-transform duration-0 delay-700 ease-out group-data-[zoom=in]/slide:scale-[1.08] group-data-[zoom=in]/slide:duration-[2500ms] group-data-[zoom=in]/slide:delay-0 motion-reduce:!scale-100 motion-reduce:!transition-none";

const SLIDE_GRID =
  "relative mx-auto grid w-full max-w-[90rem] flex-1 content-center items-center gap-10 px-10 pb-16 pt-10 sm:px-16 lg:grid-cols-12 lg:gap-8 lg:px-20 lg:pb-[13rem] xl:px-24 lg:pt-8";

/** Slides 2 and 3: SEDA's own photos, each with its own message. */
const STORY_SLIDES: HeroSlide[] = [
  {
    src: "/images/field/community-gathering.jpg",
    alt: "Parents, carers and pupils gathered for a SEDA Foundation community meeting",
    title: "Listening First.",
    highlight: "Building Together.",
    body: "Every programme begins in the community. We sit down with parents, pupils and local leaders so that what we build answers the needs they name.",
    primary: { label: "Get Involved", href: "/get-involved" },
    secondary: { label: "Our Approach", href: "/our-work" },
  },
  {
    src: "/images/hero/seda-presentation.jpg",
    alt: "SEDA Foundation staff presenting branded shirts and caps at a community meeting",
    position: "object-[50%_30%]",
    title: "Hand in Hand",
    highlight: "With Local Leaders.",
    body: "Lasting change is built on trust. We work alongside elders, families and community leaders to bring education, empowerment and opportunity where they are needed most.",
    primary: { label: "Partner With Us", href: "/get-involved" },
    secondary: { label: "About SEDA", href: "/about" },
  },
  {
    src: "/images/field/pupils-seda-banner.jpg",
    alt: "Pupils holding SEDA signs with SEDA Foundation staff in front of the SEDA banner at their school",
    position: "object-[50%_78%]",
    // title: "Learning Today.",
    highlight: "Leading Tomorrow.",
    body: "We support schools and pupils across Sierra Leone so that every child has the chance to learn, grow and shape the future of their community.",
    primary: { label: "Education Programme", href: "/our-work/education" },
    secondary: { label: "Sponsor a Child", href: "/child-sponsorship" },
  },
  {
    src: "/images/gallery/classroom-pupils-books.jpg",
    alt: "Two pupils in green uniforms holding new exercise books and learning materials at their desk",
    position: "object-[50%_45%]",
    // title: "The Tools",
    highlight: "To Learn.",
    body: "Exercise books, learning materials and support in the classroom: simple things that keep children in school and help them thrive.",
    primary: { label: "Donate Now", href: "/donate" },
    secondary: { label: "See the Gallery", href: "/gallery" },
  },
  {
    src: "/images/field/outreach-mother-child.jpg",
    alt: "SEDA Foundation team members greeting a mother carrying her baby during a community visit",
    position: "object-[55%_40%]",
    title: "Care Within",
    highlight: "Reach.",
    body: "Through health outreach and partnerships, we help mothers, children and families get the care and support they need, close to home.",
    primary: { label: "Health Programme", href: "/our-work/health" },
    secondary: { label: "Latest News", href: "/news" },
  },
  {
    src: "/images/gallery/village-meeting-shelter.jpg",
    alt: "Community members seated under a shelter for an open-air SEDA community meeting",
    position: "object-[50%_60%]",
    title: "Every Voice",
    highlight: "Counts.",
    body: "From village meetings to community halls, we bring people together so that decisions about development are made with the community, not for it.",
    primary: { label: "Social Services", href: "/our-work/social-services" },
    secondary: { label: "Get Involved", href: "/get-involved" },
  },
  {
    src: "/images/field/pupils-with-staff.jpg",
    alt: "Pupils in green school uniforms gathered with a SEDA Foundation staff member outside their school",
    position: "object-[50%_40%]",
    title: "Every Child",
    highlight: "Deserves a Chance.",
    body: "We visit schools across Sierra Leone to meet pupils and teachers, see what they need, and make sure our support reaches the classroom.",
    primary: { label: "Sponsor a Child", href: "/child-sponsorship" },
    secondary: { label: "Education Programme", href: "/our-work/education" },
  },
  {
    src: "/images/gallery/classroom-boy-reading.jpg",
    alt: "A young pupil in a green shirt reading a new book in class",
    position: "object-[40%_50%]",
    title: "Opening Books.",
    highlight: "Opening Doors.",
    body: "A book in a child's hands is the start of a bigger future. We provide reading materials that help pupils build confidence and skills.",
    primary: { label: "Donate Now", href: "/donate" },
    secondary: { label: "See the Gallery", href: "/gallery" },
  },
  {
    src: "/images/gallery/community-meal-children.jpg",
    alt: "Women and children sharing a meal together at a SEDA community gathering",
    position: "object-[50%_45%]",
    title: "Nourishing",
    highlight: "Families.",
    body: "Shared meals, care for children and support for mothers: we stand with families so that no one is left behind.",
    primary: { label: "Social Services", href: "/our-work/social-services" },
    secondary: { label: "Get Involved", href: "/get-involved" },
  },
  {
    src: "/images/gallery/women-community-meeting.jpg",
    alt: "A large group of women seated together at a SEDA community meeting in a hall",
    position: "object-[50%_55%]",
    title: "Strong Women.",
    highlight: "Strong Community.",
    body: "When women have a voice and the means to act, whole communities move forward. We bring women together to learn, plan and lead.",
    primary: { label: "Our Work", href: "/our-work" },
    secondary: { label: "Partner With Us", href: "/get-involved" },
  },
  {
    src: "/images/field/handover-smiles.jpg",
    alt: "A community elder and a SEDA Foundation representative smiling during a handover at a meeting",
    position: "object-[50%_35%]",
    title: "Delivering",
    highlight: "On Our Promise.",
    body: "Every handover is a promise kept. We work with local leaders to make sure support arrives where it is needed and is put to good use.",
    primary: { label: "About SEDA", href: "/about" },
    secondary: { label: "Latest News", href: "/news" },
  },
  {
    src: "/images/field/seda-team-group.jpg",
    alt: "Group photo of the SEDA Foundation team and partners standing together in a community hall",
    position: "object-[50%_55%]",
    title: "One Team.",
    highlight: "One Mission.",
    body: "Our staff, partners and volunteers share one goal: sustainable social and economic development for the people of Sierra Leone and Africa.",
    primary: { label: "Meet the Board", href: "/about#board" },
    secondary: { label: "Contact Us", href: "/contact" },
  },
];

const SLIDE_LABELS = [
  "Empowering community",
  "Listening first",
  "Hand in hand with local leaders",
  "Learning today, leading tomorrow",
  "The tools to learn",
  "Care within reach",
  "Every voice counts",
  "Every child deserves a chance",
  "Opening books, opening doors",
  "Nourishing families",
  "Strong women, strong community",
  "Delivering on our promise",
  "One team, one mission",
];

/** Bounding box of each tile (left, top, width, height in %) so each image only covers its own area. */
const BOXES = [
  { left: "0%", top: "0%", width: "53.5%", height: "51%" },
  { left: "52.1%", top: "0%", width: "47.9%", height: "48%" },
  { left: "0%", top: "52.5%", width: "50.8%", height: "47.5%" },
  { left: "44.8%", top: "49.5%", width: "55.2%", height: "50.5%" },
];

/**
 * Solar panel in Lucide's style (24px grid, round caps, stroke from props).
 * The installed lucide-react has no solar-panel icon; this matches its set.
 */
function SolarPanelIcon({ className, strokeWidth = 2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 10h14l3 8H1z" />
      <path d="M2.5 14h17M8 10l-1 8M14 10l1 8" />
      <path d="M11 18v4M8 22h6" />
      <circle cx="19" cy="4" r="1.5" />
      <path d="M19 .5v.5M22.5 4H22M16 4h-.5" />
    </svg>
  );
}

const FOCUS = [
  { label: "Agriculture", href: "/our-work/agriculture", Icon: Sprout },
  { label: "Education", href: "/our-work/education", Icon: BookOpen },
  { label: "Energy", href: "/our-work/energy", Icon: SolarPanelIcon },
  { label: "Health", href: "/our-work/health", Icon: HeartPulse },
  { label: "Social Services", href: "/our-work/social-services", Icon: UsersRound },
];

export async function HomeHero() {
  // Slides from the CMS when it has some; otherwise the bundled slides above.
  const storySlides = (await getCmsHeroSlides()) ?? STORY_SLIDES;
  const slideLabels = [SLIDE_LABELS[0], ...storySlides.map((s) => [s.title, s.highlight].filter(Boolean).join(" "))] as string[];
  return (
    // Scroll-reveal (desktop only, CSS sticky, no scroll hijacking):
    // - The wrapper holds the hero plus a 4.5rem spacer, so the hero stays
    //   pinned below the header for exactly 4.5rem of scrolling.
    // - The 15rem panel sits after the wrapper, pulled up 12rem: at rest its
    //   upper half shows at the bottom of the hero; during the pin it slides up
    //   over the hero's reserved bottom space (13rem) until fully visible.
    // - Its -7.5rem bottom margin pulls the About section up underneath it, so
    //   once the pin ends the panel straddles the hero/About boundary and both
    //   scroll on together. (About adds matching top padding on desktop.)
    // - Reduced motion: no pin, no spacer, the panel overlaps the hero by half.
    <>
    <div className="relative" data-reveal-skip>
    <section className="lg:sticky lg:top-24 lg:motion-reduce:static relative flex min-h-[calc(100svh-6rem)] lg:min-h-[calc(100svh-9rem)] flex-col overflow-hidden bg-gradient-to-br from-white via-[#F7F9F6] to-[#EEF4EC] transition-colors dark:from-seda-ink dark:via-seda-deep dark:to-seda-ink">
      {/* Soft green swooshes in the corners */}
      <svg className="pointer-events-none absolute bottom-0 left-0 h-24 w-56 text-dbc-green-100 dark:text-seda-lime/15" viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0C40 40 90 75 220 90H0z" fill="currentColor" />
      </svg>
      <svg className="pointer-events-none absolute bottom-0 right-0 h-16 w-64 text-dbc-green-200 dark:text-seda-lime/20" viewBox="0 0 260 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M260 0C190 30 120 50 0 60h260z" fill="currentColor" />
      </svg>

      <HeroCarousel labels={slideLabels}>
        <div className={SLIDE_GRID}>
        <div className="lg:col-span-5">
          <h1 data-hero-item style={{ "--i": 0 } as React.CSSProperties} className="font-serif text-[clamp(1.875rem,calc((100vw-5rem)/7.6),3rem)] font-extrabold leading-[1.02] tracking-tight text-seda-deep dark:text-white sm:text-6xl lg:text-[3.25rem] xl:text-[3.75rem] 2xl:text-7xl">
            Empowering Community.{" "}
            <span className="bg-[linear-gradient(transparent_62%,#8FEA20_62%,#8FEA20_90%,transparent_90%)] px-1 -mx-1 [box-decoration-break:clone] dark:bg-none dark:text-seda-lime">Transform</span> Lives.
          </h1>
          <svg data-hero-item style={{ "--i": 1 } as React.CSSProperties} className="mt-5 h-3 w-56 text-seda-lime" viewBox="0 0 220 12" fill="none" aria-hidden="true">
            <path d="M2 10C60 2 150 0 218 5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <p data-hero-item style={{ "--i": 1 } as React.CSSProperties} className="mt-8 max-w-lg text-lg leading-relaxed text-stone-700 dark:text-white/90 sm:text-xl">
            Promoting sustainable social and economic development through stronger
            communities, opportunities and partnerships across Africa.
          </p>
          <div data-hero-item style={{ "--i": 2 } as React.CSSProperties} className="mt-10 flex flex-wrap gap-4">
            <Link href="/donate" className="btn btn-primary btn-lg">
              Donate Now <ArrowRight className="btn-arrow" aria-hidden="true" />
            </Link>
            <Link href="/our-work" className="btn btn-secondary btn-lg">
              <Play strokeWidth={2.2} aria-hidden="true" /> Our Focus Areas
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div data-hero-media style={{ "--i": 1 } as React.CSSProperties} className="relative aspect-[1045/655] w-full">
            {TILES.map((t, i) => (
              <div
                key={t.src}
                className="absolute inset-0 overflow-hidden rounded-2xl"
                style={{ clipPath: t.clip }}
              >
                <div className="absolute" style={BOXES[i]}>
                  <Image src={t.src} alt={t.alt} fill sizes={t.sizes} priority={t.priority} className={`object-cover ${HERO_ZOOM}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

        {storySlides.map((slide, i) => (
          <div key={`${slide.src}-${i}`} className={SLIDE_GRID}>
            <div className="lg:col-span-5">
              <h2 className="font-serif text-[clamp(1.875rem,calc((100vw-5rem)/7.6),3rem)] font-extrabold leading-[1.02] tracking-tight text-seda-deep dark:text-white sm:text-6xl lg:text-[3.25rem] xl:text-[3.75rem] 2xl:text-7xl">
                {slide.title}
                {slide.highlight && (
                  <>
                    {slide.title && " "}
                    <span className="bg-[linear-gradient(transparent_62%,#8FEA20_62%,#8FEA20_90%,transparent_90%)] px-1 -mx-1 [box-decoration-break:clone] dark:bg-none dark:text-seda-lime">{slide.highlight}</span>
                  </>
                )}
              </h2>
              {slide.body && (
                <p className="mt-8 max-w-lg text-lg leading-relaxed text-stone-700 dark:text-white/90 sm:text-xl">{slide.body}</p>
              )}
              {(slide.primary || slide.secondary) && (
                <div className="mt-10 flex flex-wrap gap-4">
                  {slide.primary && (
                    <Link href={slide.primary.href} className="btn btn-primary btn-lg">
                      {slide.primary.label} <ArrowRight className="btn-arrow" aria-hidden="true" />
                    </Link>
                  )}
                  {slide.secondary && (
                    <Link href={slide.secondary.href} className="btn btn-secondary btn-lg">
                      {slide.secondary.label}
                    </Link>
                  )}
                </div>
              )}
            </div>
            <div className="lg:col-span-7">
              <div className="relative aspect-[1045/655] w-full overflow-hidden rounded-2xl shadow-[0_24px_60px_-30px_rgba(6,59,43,0.45)]">
                <Image src={slide.src} alt={slide.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className={`object-cover ${slide.position ?? ""} ${HERO_ZOOM}`}
                  style={slide.objectPosition ? { objectPosition: slide.objectPosition } : undefined} />
              </div>
            </div>
          </div>
        ))}
      </HeroCarousel>

    </section>
    <div className="hidden h-[4.5rem] lg:block lg:motion-reduce:hidden" aria-hidden="true" />
    </div>

    {/* Focus-area panel. Desktop: straddles the hero/About boundary. */}
    <nav aria-label="Focus areas" className="relative z-10 px-4 pb-8 pt-6 sm:px-6 lg:-mt-[12rem] lg:-mb-[7.5rem] lg:px-8 lg:pb-0 lg:pt-0 lg:motion-reduce:-mt-[7.5rem]">
      <ul className="mx-auto flex max-w-[90rem] flex-wrap justify-center gap-2 rounded-2xl border border-[#E3EFE7] bg-[#FFFFFF] p-3 shadow-[0_1px_2px_rgba(6,59,43,0.06),0_8px_24px_-16px_rgba(6,59,43,0.18)] sm:grid sm:grid-cols-5 sm:p-4 lg:h-[15rem] lg:px-8 dark:border-white/10 dark:bg-[#0E5240] dark:shadow-none">
        {FOCUS.map(({ label, href, Icon }) => (
          <li key={label} className="min-w-0 basis-[calc((100%-1rem)/3)] sm:basis-auto">
            <Link
              href={href}
              className="group flex h-full flex-col items-center justify-center gap-3 rounded-xl px-1 py-4 text-center sm:gap-4 sm:px-3 sm:py-6 outline-none transition-colors duration-200 hover:bg-[#147F47] focus-visible:bg-[#147F47] focus-visible:ring-2 focus-visible:ring-seda-sky focus-visible:ring-offset-2 lg:gap-5 dark:hover:bg-[#19A65A] dark:focus-visible:bg-[#19A65A]"
            >
              <Icon
                className="h-8 w-8 shrink-0 text-[#19A65A] transition-colors duration-200 group-hover:text-white group-focus-visible:text-white sm:h-10 sm:w-10 lg:h-12 lg:w-12 dark:text-seda-lime dark:group-hover:text-white dark:group-focus-visible:text-white"
                strokeWidth={1.5}
              />
              <span className="font-serif text-sm font-semibold leading-tight text-[#063B2B] transition-colors duration-200 group-hover:text-white group-focus-visible:text-white sm:text-base md:text-lg lg:text-xl dark:text-white">
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    </>
  );
}
