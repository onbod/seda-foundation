/**
 * Home hero carousel slides bundled with the site (after the fixed first
 * slide). The website shows the CMS's slides when it has some; these are the
 * fallback and the starting data copied into the CMS by
 * `pnpm --filter @dbc/database seed:site-content`.
 */
export interface HeroSlide {
  src: string;
  alt: string;
  /** Tailwind object-position class (bundled slides). */
  position?: string;
  /** CSS object-position value (CMS slides), e.g. "50% 40%". */
  objectPosition?: string;
  eyebrow?: string;
  title?: string;
  highlight?: string;
  body?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}

/** Slides 2 and 3: SEDA's own photos, each with its own message. */
export const STORY_SLIDES: HeroSlide[] = [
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
