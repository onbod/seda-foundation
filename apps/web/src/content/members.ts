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
  {
    name: "Dr Yusmelis Gonzalez",
    role: "Board Member",
    photo: "/images/members/yusmelis-gonzalez-profile.jpg",
    bio: "Italian businesswoman, international investment strategist and philanthropist.",
    profile: {
      tagline: "Business leader and humanitarian committed to children, women and families in Sierra Leone.",
      sections: [
        {
          paragraphs: [
            "Yusmelis Gonzalez is an Italian businesswoman, international investment strategist and philanthropist.",
            "Madam Yusmelis Gonzalez is a Milan- and London-based professional with experience in renewable energy, real estate and international investment.",
          ],
        },
        {
          kicker: "Business",
          title: "Investment and enterprise",
          paragraphs: [
            "She has served as Chief International Development Officer and is presently the owner of YGA Investment Group Holdings, based in London, UK.",
            "Yusmelis Gonzalez is the proactive CEO of SocolDex Limited and YGA Investment Group, operating in Sierra Leone since 2016.",
          ],
        },
        {
          kicker: "Humanitarian work",
          title: "Children, mothers and families",
          paragraphs: [
            "Madam Gonzalez is known for her commitment to humanitarian service through her support for vulnerable children, lactating mothers and families across Sierra Leone.",
            "Her role in the fight against COVID-19 in Sierra Leone has been widely noted in the Sierra Leonean media.",
            "In 2025, her efforts to combat the devastating effects of kush abuse among young people have been of great importance.",
            "Her love for children and women in Africa makes her unique in the non-governmental organisation sector in Sierra Leone and across Africa.",
          ],
        },
      ],
    },
  },
  {
    name: "Michele Maria Valenti",
    role: "Board Member",
    photo: "/images/members/michele-maria-valenti.jpg",
    bio: "European-African diplomat, Special Envoy and philanthropist working on Africa–Europe relations.",
    profile: {
      tagline: "Known as L'Architecte d'Afrique and L'Homme des Présidents.",
      sections: [
        {
          paragraphs: [
            "Ambassador Michele Maria Valenti is a prominent figure in Sierra Leone and West Africa as a European-African diplomat, Special Envoy and philanthropist working on Africa–Europe relations.",
            "In the complex geopolitical landscape of modern Africa, where global powers and emerging actors vie for influence, few figures have shaped the continent's future with the same discretion and effectiveness. Known as L'Architecte d'Afrique or L'Homme des Présidents, Valenti is a critical reference point for African political leaders navigating the web of international dynamics. Despite his low public profile, his influence behind the scenes remains crucial in negotiations that affect Africa's stability and growth.",
          ],
        },
        {
          kicker: "The approach",
          title: "Autonomy, integration and sustainable development",
          paragraphs: [
            "Africa's growing prominence has attracted the attention of the United States, China, the European Union and Russia, all seeking strategic partnerships, natural resources and control over critical infrastructure. The challenge for Africa is to keep its political and economic autonomy while engaging with these powers.",
            "Valenti has worked tirelessly to help African leaders avoid the pitfalls of economic neocolonialism and financial dependency. His approach rests on three pillars:",
            "Autonomy in decision-making: advisory support for African nations to negotiate fair deals with global powers.",
            "Regional integration: agreements between African nations that strengthen intra-African trade and cooperation.",
            "Sustainable development: long-term growth projects that foster independence without exploitation.",
          ],
        },
        {
          kicker: "Behind the scenes",
          title: "A trusted mediator",
          paragraphs: [
            "What sets Valenti apart is his ability to engage with all African leaders, whether in government or in opposition. Over the years he has built an extensive network that lets him mediate between differing political and strategic visions, often behind the scenes.",
            "His work has helped broker trade agreements between African states and global powers, ease diplomatic tensions between neighbouring countries and bring partners together on critical infrastructure. Although rarely cited in official statements, those in Africa's political circles understand that his involvement signifies balance, stability and long-term foresight.",
          ],
        },
        {
          kicker: "Long-term strategy",
          title: "Building a self-sufficient Africa",
          paragraphs: [
            "African governments often face decisions that shape their economic and political futures: choosing investments, negotiating with major powers and building infrastructure without compromising sovereignty. Valenti has guided countries towards infrastructure financing on favourable terms, international cooperation agreements that respect local needs and priorities, and dialogue platforms where African states and global partners can engage constructively.",
            "His goal is clear: a self-sufficient, resilient Africa that leads its own development, free of external aid that carries hidden agendas.",
          ],
        },
        {
          kicker: "Stability and security",
          title: "Economic diplomacy as prevention",
          paragraphs: [
            "Valenti recognises that development cannot flourish in unstable environments. He has facilitated collaboration between African governments and international organisations on managing strategic resources in unstable regions, preventing economic crises that can trigger internal conflict, and putting in place development policies that ease social tensions.",
            "Although he has never publicly engaged in defence or intelligence matters, his work in fostering stability has been pivotal where economic diplomacy serves as a safeguard against conflict.",
          ],
        },
        {
          kicker: "Looking ahead",
          paragraphs: [
            "His discreet yet highly effective approach has made him one of the most influential figures in African geopolitics. As Africa's future is forged in the choices made today, Michele Maria Valenti remains a key architect of that future, working towards a continent of sovereignty, growth and stability.",
          ],
        },
      ],
    },
  },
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
    photo: "/images/members/mandla-gama-portrait.jpg",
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
  {
    name: "Nicole Hardemon",
    role: "Board Member",
    photo: "/images/members/nicole-hardemon.jpg",
    bio: "American international business leader and advocate for Africa's economic growth and development.",
    profile: {
      tagline: "International trade, business development and strategic partnerships for Africa.",
      sections: [
        {
          paragraphs: [
            "Madam Nicole Hardemon is a Board Member of the Social and Economic Development for Africa Foundation (SEDA).",
            "Madam Nicole Hardemon is also an American citizen, international business leader and advocate for Africa's economic growth and development. She brings valuable experience in international trade, business development and strategic partnerships, with a strong commitment to supporting initiatives that promote sustainable economic opportunities across the African continent.",
          ],
        },
        {
          kicker: "Experience",
          title: "Trade, investment and people",
          paragraphs: [
            "Over the years, she has contributed to various business development initiatives and worked with several institutions to advance trade, investment and strategic business interests in Africa.",
            "Her support has also extended to youth development, particularly in education, as well as initiatives aimed at promoting women's empowerment and improving livelihoods.",
          ],
        },
        {
          kicker: "At SEDA",
          title: "Partnership as a driver of development",
          paragraphs: [
            "As a Board Member of the Social and Economic Development for Africa Foundation (SEDA), Madam Hardemon brings her international experience, business connections and commitment to development to the Foundation's mission of advancing social and economic opportunities across Africa.",
            "Her involvement reflects her belief in the importance of international collaboration, strategic partnerships and investment in people as essential drivers of Africa's development.",
          ],
        },
      ],
    },
  },
];
