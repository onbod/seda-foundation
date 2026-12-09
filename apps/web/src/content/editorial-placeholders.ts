import type { CategoryDto, NewsDto, StoryDto } from "@dbc/types";

/**
 * STARTER NEWS AND STORIES
 * ------------------------
 * Real articles about Dream Big for Children's work, written only from facts
 * already published on this website (the About, Health & Well-being and
 * Faith, Unity & Community Development pages). Nothing here is invented: no
 * new events, quotes, figures or dates. Where the source gives only a month
 * or a year, `precision` makes the site show just that.
 *
 * They are shown only while the CMS has nothing published for that section.
 * As soon as one article is published in the CMS, CMS content replaces these.
 * To switch them off completely, set SHOW_PLACEHOLDERS to false.
 *
 * Because they disappear once CMS content exists, these pages are kept out of
 * search engines and the sitemap. To make an article permanent, re-create it
 * in the CMS (Stories or News → New) using the text below.
 */
export const SHOW_PLACEHOLDERS = false;

// ─── Categories ──────────────────────────────────────────────────────────────

const cat = (id: string, name: string, slug: string): CategoryDto => ({
  id,
  name,
  slug,
  description: null,
  createdAt: "2026-01-01T00:00:00.000Z",
});

const PROGRAMME = cat("st-nc-1", "Programme updates", "programme-updates");
const PARTNERS = cat("st-nc-2", "Partnerships", "partnerships");
const ANNOUNCE = cat("st-nc-3", "Announcements", "announcements");
export const NEWS_CATEGORIES: CategoryDto[] = [ANNOUNCE, PARTNERS, PROGRAMME];

const FAITH = cat("st-sc-1", "Faith & unity", "faith-unity");
const HEALTH = cat("st-sc-2", "Health", "health");
const OUR_STORY = cat("st-sc-3", "Our story", "our-story");
export const STORY_CATEGORIES: CategoryDto[] = [FAITH, HEALTH, OUR_STORY];

// ─── Builder ─────────────────────────────────────────────────────────────────

interface Seed {
  slug: string;
  title: string;
  summary: string;
  body: string;
  image: string;
  imageAlt: string;
  caption?: string;
  category: CategoryDto;
  /** ISO date, with `precision` saying how much of it is known. Omit if undated. */
  date?: string;
  precision?: "month" | "year";
  featured?: boolean;
}

function build<T extends NewsDto | StoryDto>(kind: "news" | "stories", seeds: Seed[]) {
  return seeds.map((s, i) => {
    const iso = s.date ? `${s.date}T00:00:00.000Z` : null;
    return {
      id: `st-${kind}-${i + 1}`,
      title: s.title,
      slug: s.slug,
      summary: s.summary,
      body: s.body.trim(),
      featuredImageId: null,
      featuredImageUrl: s.image,
      featuredImageAlt: s.imageAlt,
      featuredImageCaption: s.caption ?? null,
      featuredImageWidth: null,
      featuredImageHeight: null,
      socialImageId: null,
      socialImageUrl: null,
      authorId: null,
      authorName: null,
      categoryId: s.category.id,
      categoryName: s.category.name,
      categorySlug: s.category.slug,
      tags: [],
      status: "PUBLISHED",
      isFeatured: Boolean(s.featured),
      publishedAt: iso,
      scheduledAt: null,
      seoTitle: null,
      seoDescription: null,
      createdAt: iso ?? "2026-01-01T00:00:00.000Z",
      updatedAt: iso,
      newer: null,
      older: null,
      datePrecision: s.precision,
    } as unknown as T & { datePrecision?: "month" | "year" };
  });
}

// ─── News (newest first) ─────────────────────────────────────────────────────

export const NEWS_PLACEHOLDERS = build<NewsDto>("news", [
  {
    slug: "new-harvest-global-ministries-visits-majama-community",
    title: "New Harvest Global Ministries visits Majama Community",
    summary:
      "Dream Big for Children invited the New Harvest Global Ministries Support Department to Majama to discuss establishing a church and supporting faith-based community development.",
    image: "/images/Impact101.jpg",
    imageAlt: "Dream Big for Children team and community members in Bo District",
    category: PARTNERS,
    date: "2026-01-01",
    precision: "year",
    body: `
<p>In 2026, Dream Big for Children invited the New Harvest Global Ministries Support Department to visit Majama Community to discuss how the community could collaborate with the ministry in establishing a church and supporting faith-based community development initiatives.</p>
<p>During the visit, meetings were held with community leaders, elders, youth representatives, and other stakeholders to explore opportunities for church planting and spiritual growth within the community. The ministry encouraged interested residents to begin regular worship gatherings and Bible study sessions as a foundation for developing a local Christian fellowship.</p>
<h2>A warm welcome</h2>
<p>Although many of the community stakeholders were Muslims, they warmly welcomed the visitors and viewed the initiative as an opportunity to learn more about Christian beliefs, traditions, and practices. Community members participated respectfully in discussions and expressed their support for religious coexistence and mutual understanding.</p>
<p>Dream Big for Children respects the religious beliefs of all people and welcomes individuals from every faith background. Participation in religious activities is always voluntary.</p>
<p><a href="/stories/a-story-of-unity-in-majama">Read the full story of unity in Majama</a> or learn more about our <a href="/our-work/faith">Faith, Unity &amp; Community Development</a> work.</p>`,
  },
  {
    slug: "community-health-programme-early-results",
    title: "Community health programme: our impact so far",
    summary:
      "Still in its early stages, our community health programme has reached 4 communities and provided medical care to more than 500 people.",
    image: "/images/Health103.jpg",
    imageAlt: "Community members at a health outreach event",
    category: PROGRAMME,
    body: `
<p>Although our community health programme is still in its early stages, it has already made a meaningful difference in the lives of many families. Through the dedication of our volunteers, the commitment of our healthcare partners, and the generosity of our supporters, we have been able to bring essential healthcare services closer to people who need them most.</p>
<h2>The programme so far</h2>
<ul>
<li><strong>4</strong> communities reached</li>
<li><strong>500+</strong> people received medical care</li>
<li><strong>35</strong> healthcare professionals and volunteers</li>
<li><strong>Hundreds</strong> of medicines and medical supplies distributed</li>
</ul>
<p>These numbers represent far more than statistics. They represent children who received treatment, mothers who found support, older people who received medical attention, and families who returned home with renewed hope. Every outreach strengthens our commitment to serving communities with compassion, dignity, and respect.</p>
<h2>What the outreaches provide</h2>
<ul>
<li>Free medical consultations, health check-ups, and treatment for common illnesses.</li>
<li>Maternal and child healthcare services to help reduce preventable illnesses and deaths among mothers and children.</li>
<li>Essential medicines and basic medical supplies for people who cannot afford them.</li>
<li>Health education on disease prevention, personal hygiene, nutrition, sanitation, and healthy living.</li>
<li>Safe male circumcision services for eligible children, performed by qualified medical professionals.</li>
<li>Referrals for patients with serious medical conditions to appropriate health facilities.</li>
</ul>
<p>Learn more about our <a href="/our-work/health">Health &amp; Well-being programme</a>.</p>`,
  },
  {
    slug: "dream-big-for-children-expands-into-community-health",
    title: "Dream Big for Children expands into community health",
    summary:
      "In December 2025, Dream Big for Children decided to build partnerships in the health sector, in response to what families told us about the cost of and distance to care.",
    image: "/images/Health101.jpg",
    imageAlt: "Community health outreach",
    category: PROGRAMME,
    date: "2025-12-01",
    precision: "month",
    featured: true,
    body: `
<p>In December 2025, Dream Big for Children made an important decision to expand its work by building partnerships in the health sector. This decision was not based on a strategic plan alone; it was inspired by the real experiences and needs of the people we serve.</p>
<p>During our regular community visits and outreach activities, we spent time listening to women, parents, caregivers, older persons, and community leaders. Again and again, we heard the same concern: access to healthcare was becoming one of the greatest challenges facing families living in underserved communities.</p>
<h2>Our approach</h2>
<p>Dream Big for Children decided to establish partnerships with healthcare providers and medical professionals who share our commitment to serving vulnerable communities. Our goal is to bring healthcare services closer to the people, especially those living in remote areas where access to medical care is limited.</p>
<p>Through these partnerships, we aim to organise community medical outreaches, provide health education, distribute essential medicines, support disease prevention, and connect patients with appropriate healthcare services when further treatment is needed.</p>
<h2>Why it matters</h2>
<p>While we had always focused on education, child protection, agriculture, and community development, we recognised that children cannot learn well when they are sick, and families cannot build better lives without access to basic healthcare. Health and education go hand in hand, and supporting one without the other leaves many needs unmet.</p>
<p>Community health is not simply a new programme. It is a natural extension of our mission to improve lives, protect children, and create opportunities for every family to live healthier, safer, and more hopeful lives.</p>
<p><a href="/stories/listening-to-families-about-healthcare">Read what families told us</a> and see our <a href="/news/community-health-programme-early-results">impact so far</a>.</p>`,
  },
  {
    slug: "volunteers-and-partners-wanted-for-community-health",
    title: "Health volunteers and partners wanted",
    summary:
      "We welcome doctors, nurses, pharmacists, community health workers, storytellers, donors and partner organisations to help bring healthcare closer to families.",
    image: "/images/Health102.jpg",
    imageAlt: "Healthcare professional with community members",
    category: ANNOUNCE,
    body: `
<p>Dream Big for Children believes that lasting change happens when people come together to serve others. While our organisation is committed to improving access to healthcare, proper nutrition, and child well-being, we cannot do this work alone.</p>
<h2>Volunteer</h2>
<p>We welcome doctors, nurses, pharmacists, laboratory technicians, community health workers, students, community organisers, and individuals who are passionate about serving others. Your knowledge, skills, and time can make a real difference in the lives of vulnerable families.</p>
<h2>Become a partner</h2>
<p>We welcome partnerships with hospitals, clinics, pharmacies, businesses, non-governmental organisations, faith-based organisations, and development partners who are committed to improving community health.</p>
<h2>Help tell our story</h2>
<p>Not everyone can volunteer as a healthcare professional, but everyone has something valuable to contribute. If you have experience in photography, videography, journalism, graphic design, or social media, you can help document our work and share the stories of the communities we serve.</p>
<h2>Make a donation</h2>
<p>Your financial support helps us purchase essential medicines, medical supplies, hygiene kits, medical equipment, and other resources needed to organise community health outreaches.</p>
<p><a href="/contact">Contact us</a> to volunteer or partner with us, or <a href="/donate">make a donation</a>.</p>`,
  },
  {
    slug: "faith-and-community-development-in-majama",
    title: "Dream Big for Children begins work in Majama Community",
    summary:
      "In 2025, DBC began working with local leaders and ministry partners in Majama, a community with no church building where Christians could gather.",
    image: "/images/Devp101.jpg",
    imageAlt: "Community gathering",
    category: PROGRAMME,
    date: "2025-01-01",
    precision: "year",
    body: `
<p>Majama Community, where Dream Big for Children began its engagement in 2025, is home to people from different religious backgrounds, including Muslims, Christians, and individuals with no religious affiliation. Although Christians lived in the community, there was no church building where they could gather for worship and fellowship.</p>
<p>In response, DBC started working with local leaders and ministry partners to explore opportunities for church planting alongside community development activities. The goal is not only to provide a place of worship but also to create a center for community support, leadership development, youth engagement, and social outreach.</p>
<p>DBC respects the religious beliefs of all people and welcomes individuals from every faith background. Participation in religious activities is always voluntary. Our mission is to promote peace, understanding, and cooperation among all members of the community.</p>
<p>Learn more about our <a href="/our-work/faith">Faith, Unity &amp; Community Development</a> work.</p>`,
  },
]);

// ─── Stories (newest first) ──────────────────────────────────────────────────

export const STORY_PLACEHOLDERS = build<StoryDto>("stories", [
  {
    slug: "a-story-of-unity-in-majama",
    title: "A story of unity in Majama",
    summary:
      "When Christians in Majama had nowhere to worship, their Muslim neighbours helped find and prepare a place for them to gather.",
    image: "/images/Devp102.jpg",
    imageAlt: "Worship gathering in Majama Community",
    caption: "Worship gathering in Majama Community.",
    category: FAITH,
    date: "2026-01-01",
    precision: "year",
    featured: true,
    body: `
<p>Majama is home to Muslims, Christians, and people with no religious affiliation. Although Christians lived in the community, there was no church building where they could gather for worship and fellowship.</p>
<p>In 2026, Dream Big for Children invited the New Harvest Global Ministries Support Department to visit Majama Community to discuss how the community could collaborate with the ministry in establishing a church and supporting faith-based community development initiatives.</p>
<h2>A meaningful response</h2>
<p>What made this experience particularly meaningful was the positive response from the community. Although many of the community stakeholders were Muslims, they warmly welcomed the visitors and viewed the initiative as an opportunity to learn more about Christian beliefs, traditions, and practices. Community members participated respectfully in discussions and expressed their support for religious coexistence and mutual understanding.</p>
<p>The spirit of unity demonstrated by the people of Majama reflects Sierra Leone's long-standing tradition of religious tolerance and peaceful coexistence. As relationships grew stronger, Muslim community members offered practical support to their Christian neighbors by helping identify and prepare a location where Christians could gather for worship and fellowship.</p>
<p>This remarkable act of cooperation highlighted the strong bonds that exist between people of different faiths in Sierra Leone. It demonstrated that communities can work together in peace and respect while supporting one another's spiritual and social development.</p>
<h2>Our commitment</h2>
<p>At Dream Big for Children, we believe that strong communities are built through faith, service, unity, and love. By working together across religious and cultural differences, we can create lasting change and a brighter future for children and families throughout Sierra Leone.</p>`,
  },
  {
    slug: "listening-to-families-about-healthcare",
    title: "“Again and again, we heard the same concern”: what families told us about healthcare",
    summary:
      "Mothers, parents and community leaders told us how cost and distance kept their children from treatment. Their experiences changed the direction of our work.",
    image: "/images/Health104.jpg",
    imageAlt: "Families travelling to reach healthcare",
    category: HEALTH,
    date: "2025-12-01",
    precision: "month",
    body: `
<p>During our regular community visits and outreach activities, we spent time listening to women, parents, caregivers, older persons, and community leaders. Again and again, we heard the same concern: access to healthcare was becoming one of the greatest challenges facing families living in underserved communities.</p>
<p>Many mothers shared painful stories about their children becoming sick and not receiving medical attention on time because they simply could not afford the cost of treatment. Some explained that even when medicine was available, they did not have enough money to buy it. Whenever possible, we used our limited resources to provide financial support so that parents could purchase medicine for their children. Although this brought temporary relief to some families, we soon realised that giving money alone was not enough to solve the problem.</p>
<h2>The distance to care</h2>
<p>As we continued speaking with community members, another serious challenge became clear. Many villages are located far from the nearest health facility. Some families are forced to travel 10 to 15 miles before reaching a hospital or clinic. For pregnant women, young children, older persons, and people living with disabilities, this journey is not only difficult but also dangerous. During the rainy season, poor road conditions make travelling even more challenging, and many people choose to remain at home even when they urgently need medical care.</p>
<p>We also met parents who delayed seeking treatment because they feared they would not be able to pay for consultations, medicines, or transportation. In many cases, illnesses that could have been treated early became more serious because families had no choice but to wait.</p>
<blockquote><p>Healthcare should not depend on where someone lives or how much money they have.</p></blockquote>
<h2>Changing the way we work</h2>
<p>These conversations changed the way we looked at our work. When a child is sick, they are unable to attend school regularly. Parents often have to stop working to care for their children or spend their limited income on medical expenses instead of food, education, or other basic needs.</p>
<p>In many of the communities we serve, including Kapakoya, limited access to healthcare, poverty, and low levels of health education continue to contribute to poor health outcomes. In December 2025, we decided to respond by building partnerships in the health sector and bringing care closer to home.</p>
<p><a href="/news/dream-big-for-children-expands-into-community-health">Read how we expanded into community health</a>.</p>`,
  },
  {
    slug: "how-dream-big-for-children-began",
    title: "How Dream Big for Children began",
    summary:
      "Founder Mohamed Gbenga started by supporting children in his own family and community, giving his lunch and class fees so others could get treatment and learn.",
    image: "/images/child-birthday.jpg",
    imageAlt: "Children, young people and volunteers holding balloons and signs, including one reading Children must go to school",
    caption: "Celebrating Dream Big for Children's second anniversary.",
    category: OUR_STORY,
    body: `
<p>Dream Big for Children was founded by Mohamed Gbenga, a determined and compassionate young man currently pursuing a Bachelor of Science degree in Economics at Njala University in Sierra Leone. The organisation's mission is to uplift deprived and vulnerable children across the country by providing them with essential care, protection, and education.</p>
<p>According to reports, there are over 20,000 children vulnerable and homeless since after the civil war and the outbreak of the Ebola Virus Disease and other natural disasters. Mohamed was deeply moved by this news and began supporting children within his extended family and community. He also extended livelihood assistance to struggling families and empowered young people, especially girls, to access education.</p>
<h2>A bold step</h2>
<p>Witnessing the harsh living conditions in rural communities (lack of basic necessities, children dropping out of school, inadequate roads, unemployment, and high maternal mortality rates) compelled Mohamed to take a bold step toward helping families and children.</p>
<p>Mohamed selflessly allocates his lunch and class fees to provide families and young individuals with medical treatment and educational materials. He also raises awareness about family planning, emphasises the importance of girl child education, and discourages early marriages and teenage pregnancies.</p>
<blockquote><p>No child in Bo District should have to choose between school and survival. That's why we exist.</p><cite>Mohamed Gbenga, Founder &amp; Executive Director</cite></blockquote>
<p>One notable act of kindness was when he bought crutches for a disabled child whose crutches were broken and bought slippers for her. This act shows his dedication and compassion towards helping the children in his community.</p>
<h2>Becoming an organisation</h2>
<p>Fueled by his commitment to children's welfare, Mohamed officially established Dream Big for Children as a non-governmental organisation. The organisation focuses on alternative care for children, child protection, child justice, health, education, and sustainable agriculture.</p>
<p>Dream Big for Children continues to make a positive impact, one child at a time, as it strives to create a brighter future for Sierra Leone's youth.</p>
<p><a href="/about">Learn more about us</a>.</p>`,
  },
  {
    slug: "why-we-began-faith-and-community-work",
    title: "Why we began our faith and community work",
    summary:
      "In 2025 we saw that some rural communities had no place to worship. Here is why we believe faith, unity and development belong together.",
    image: "/images/Devp101.jpg",
    imageAlt: "Community gathering",
    category: FAITH,
    date: "2025-01-01",
    precision: "year",
    body: `
<p>Dream Big for Children believes that sustainable development involves more than providing education, healthcare, and economic opportunities. It also includes nurturing moral values, strong character, and spiritual growth. We believe that children, parents, and communities should have the opportunity to know God, as faith can inspire hope, responsibility, compassion, and positive transformation.</p>
<h2>What we saw</h2>
<p>In 2025, DBC observed that some rural communities lacked access to places of worship and faith-based activities. In several communities, Christians had no church where they could gather regularly for worship, fellowship, and spiritual growth. As a result, DBC began exploring partnerships with local churches and ministry organizations to support both spiritual and community development initiatives.</p>
<p>Through these partnerships, church leaders can help teach biblical values, develop community leadership, strengthen families, mentor young people, and encourage positive social change.</p>
<h2>A shared tradition</h2>
<p>Sierra Leone is internationally recognized for its religious tolerance and peaceful coexistence. Christians and Muslims have lived side by side for generations, sharing communities, celebrating together, and supporting one another during times of need. In many communities where both Christianity and Islam are practiced, belief in God serves as a unifying force. This shared faith helps promote peace, strengthen relationships, encourage mutual respect, and support community development.</p>
<p><a href="/stories/a-story-of-unity-in-majama">Read the story of unity in Majama</a>.</p>`,
  },
]);
