/**
 * SEDA board members shown in the "Our Board Members" section of the About page.
 *
 * Add only people SEDA has confirmed for publication, with their consent.
 * Put each photo in public/images/members/ (e.g. firstname-lastname.jpg,
 * square or portrait, at least 600px wide) and reference it as
 * "/images/members/firstname-lastname.jpg". Leave `photo` out to show initials.
 *
 * While this list is empty, the section shows clearly labelled placeholder
 * cards ("Profile to be confirmed"), never invented names or photos.
 */
export interface ProfileSection {
  /** Small uppercase label, e.g. "The beginning". */
  kicker?: string;
  /** Section heading, e.g. "From humble roots to global reach". */
  title?: string;
  paragraphs: string[];
  /** Written in the member's own voice: shown as a quotation. */
  quote?: boolean;
}

export interface Member {
  name: string;
  /** Official board position, e.g. "Board Chair". */
  role: string;
  photo?: string;
  /** One or two sentences, shown on the card. */
  bio?: string;
  /** Full profile, opened from the card's "Read more". */
  profile?: {
    tagline?: string;
    sections: ProfileSection[];
  };
}

export const MEMBERS: Member[] = [
  {
    name: "Alhaji Sesay",
    role: "Chairman",
    photo: "/images/members/alhaji-sesay-2026.jpg",
    bio: "Entrepreneur, investor and philanthropist building enterprises that uplift communities.",
    profile: {
      tagline: "A life devoted to vision, discipline & legacy.",
      sections: [
        {
          paragraphs: [
            "Alhaji Abu Sesay is a name that resonates with vision, integrity, and purpose. As an accomplished entrepreneur, investor, and philanthropist, his journey reflects decades of building enterprises that bridge continents and uplift communities.",
          ],
        },
        {
          kicker: "The beginning",
          title: "From humble roots to global reach",
          paragraphs: [
            "Born and raised in West Africa, Alhaji Abu Sesay's early years were shaped by faith, family, and a deep belief in education. From modest beginnings, he learned the values of discipline, perseverance, and ambition — qualities that would later define his approach to business and life.",
          ],
        },
        {
          kicker: "The philosophy",
          title: "Principles before profit",
          quote: true,
          paragraphs: [
            "My work is guided by a simple principle: build with integrity, lead with humility, and invest in people before profit. Every venture, every relationship, every decision must serve a purpose larger than the moment it lives in.",
          ],
        },
        {
          kicker: "The vision",
          title: "An Africa built by Africans",
          quote: true,
          paragraphs: [
            "I believe Africa's future will be authored on her own terms — through homegrown enterprise, education, and the courageous leadership of her sons and daughters. The work of my life is to contribute, in whatever measure I can, to making that future inevitable.",
          ],
        },
      ],
    },
  },
  { name: "Yusmeli Gonzalez", role: "Board Member", photo: "/images/members/yusmeli-gonzalez-2026.jpg" },
  { name: "Michele Maria Valenti", role: "Board Member", photo: "/images/members/michele-maria-valenti.jpg" },
  {
    name: "Oliviero Armezzani",
    role: "Board Member",
    photo: "/images/members/oliviero-armezzani.jpg",
    bio: "Rome-based entrepreneur and investor; Co-Founder of YGA Investment Group.",
    profile: {
      tagline: "Graduated in Engineering, Master in International Marketing.",
      sections: [
        {
          paragraphs: [
            "Oliviero Armezzani is an entrepreneur, investor and business leader with experience on five continents, presently based in Rome, Italy.",
            "He is the Co-Founder and Board Member of YGA Investment Group, and Senior Advisor of Quadrivio and Eos Energy Funds, which globally manage US$10 billion in private equity investments.",
          ],
        },
        {
          kicker: "Career",
          title: "Renewable energy, defence, technology and telecommunications",
          paragraphs: [
            "He has a long career as a top executive in leading companies in renewable energy, defence, industrial technology and telecommunications. He held the role of Managing Director and Board Member of Convert S.p.A., one of the world's leading solar businesses, then led its sale to Valmont Industries, a US-listed group.",
            "Before Convert, he held senior executive management roles at Siemens AG, where he led its building safety, security and technology businesses and its industrial offering to telecom and real estate companies. For Finmeccanica, presently Leonardo, he also led companies in satellite and digital communications and held senior international and marketing roles.",
          ],
        },
        {
          kicker: "Today",
          paragraphs: [
            "Today he is President of RCM, a leading company in the solar business, and is a main shareholder and board member in food services and artificial intelligence.",
          ],
        },
      ],
    },
  },
  {
    name: "Mandla Reginald Gama",
    role: "Board Member",
    photo: "/images/members/mandla-gama-profile.jpg",
    bio: "More than 25 years in human capital, business development, project management and law, across South Africa and Africa.",
    profile: {
      tagline: "LLB (UNISA), B-Tech in Human Resources Management, SAP Certified HR Solution Consultant.",
      sections: [
        {
          paragraphs: [
            "Mandla Gama has more than 25 years of experience in human capital, business development, project management and law. He has worked in the public sector, in corporate South Africa and across Africa.",
          ],
        },
        {
          kicker: "Law and business development",
          title: "From the boardroom to the courtroom",
          paragraphs: [
            "Most recently he was a Legal Practitioner at Thibedi Ramasehla Attorneys. He spent several years at Afrirent (Pty) Ltd, where he held the roles of Business Development Executive and Human Resources Executive.",
            "As Business Development Executive and West Africa Regional Representative at Guma Group, he managed key accounts, contracts, budgets and service delivery against SLAs.",
          ],
        },
        {
          kicker: "Strategic HR",
          title: "Leading people and transformation",
          paragraphs: [
            "His earlier career was in strategic HR. He was Regional HR Manager at the South African Revenue Service (SARS), where he led transformation, talent and succession planning, employment equity and policy work across several provinces.",
            "He also held HR leadership roles at Coca-Cola Fortune, Edcon and Johnson Controls. At Gijima he was Account and Service Delivery Manager, working where HR and ICT meet (SAP systems).",
          ],
        },
        {
          kicker: "Education",
          paragraphs: [
            "He holds an LLB from UNISA, a B-Tech in Human Resources Management from Technikon Witwatersrand (now the University of Johannesburg) and an SAP certification in HR. He has also completed the SARS and Gijima Management Development Programmes, and is now an SAP Certified HR Solution Consultant.",
          ],
        },
      ],
    },
  },
];
