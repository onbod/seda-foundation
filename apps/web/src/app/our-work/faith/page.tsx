import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Faith, Unity & Community Development",
  description:
    "DBC's faith and unity work nurtures spiritual growth, religious harmony and community development across Sierra Leone.",
  path: "/our-work/faith",
});

export default function FaithPage() {
  return (
    <ProgrammePage
      heroImage={{ src: "/images/Impact101.jpg", position: "object-[50%_40%]" }}
      title="Faith, Unity & Community Development"
      intro="Sustainable development is about more than services. It is about nurturing moral values, strong character and spiritual growth."
      sections={[
        {
          heading: "Faith and community development",
          image: { src: "/images/Devp101.jpg", alt: "Community gathering" },
          body: (
            <>
              <p>
                Dream Big for Children believes that sustainable development
                involves more than providing education, healthcare, and economic
                opportunities. It also includes nurturing moral values, strong
                character, and spiritual growth. We believe that children, parents,
                and communities should have the opportunity to know God, as faith
                can inspire hope, responsibility, compassion, and positive
                transformation.
              </p>
              <p>
                Sierra Leone is internationally recognized for its religious
                tolerance and peaceful coexistence. Christians and Muslims have
                lived side by side for generations, sharing communities,
                celebrating together, and supporting one another during times of
                need. The people of Sierra Leone take great pride in their
                national unity, which often transcends religious differences.
              </p>
              <p>
                In many communities where both Christianity and Islam are
                practiced, belief in God serves as a unifying force. This shared
                faith helps promote peace, strengthen relationships, encourage
                mutual respect, and support community development.
              </p>
            </>
          ),
        },
        {
          heading: "Why we began",
          hideAccent: true,
          center: true,
          body: (
            <>
              <p>
                In 2025, DBC observed that some rural communities lacked access
                to places of worship and faith-based activities. In several
                communities, Christians had no church where they could gather
                regularly for worship, fellowship, and spiritual growth. As a
                result, DBC began exploring partnerships with local churches and
                ministry organizations to support both spiritual and community
                development initiatives.
              </p>
              <p>
                Through these partnerships, church leaders can help teach biblical
                values, develop community leadership, strengthen families,
                mentor young people, and encourage positive social change. DBC
                believes that faith-based organizations can play an important
                role in building strong, resilient, and peaceful communities.
              </p>
            </>
          ),
        },
        {
          heading: "Majama Community",
          image: { src: "/images/Devp102.jpg", alt: "Worship gathering in Majama Community" },
          body: (
            <>
              <p>
                One example of this work is in Majama Community, where DBC began
                its engagement in 2025. The community is home to people from
                different religious backgrounds, including Muslims, Christians,
                and individuals with no religious affiliation. Although Christians
                lived in the community, there was no church building where they
                could gather for worship and fellowship.
              </p>
              <p>
                In response, DBC started working with local leaders and ministry
                partners to explore opportunities for church planting alongside
                community development activities. The goal is not only to provide
                a place of worship but also to create a center for community
                support, leadership development, youth engagement, and social
                outreach.
              </p>
              <p>
                DBC respects the religious beliefs of all people and welcomes
                individuals from every faith background. Participation in
                religious activities is always voluntary. Our mission is to
                promote peace, understanding, and cooperation among all members
                of the community.
              </p>
            </>
          ),
        },
        {
          heading: "A story of unity",
          hideAccent: true,
          center: true,
          body: (
            <>
              <p>
                In 2026, Dream Big for Children invited the New Harvest Global
                Ministries Support Department to visit Majama Community to
                discuss how the community could collaborate with the ministry in
                establishing a church and supporting faith-based community
                development initiatives.
              </p>
              <p>
                During the visit, meetings were held with community leaders,
                elders, youth representatives, and other stakeholders to explore
                opportunities for church planting and spiritual growth within the
                community. The ministry encouraged interested residents to begin
                regular worship gatherings and Bible study sessions as a
                foundation for developing a local Christian fellowship.
              </p>
              <p>
                What made this experience particularly meaningful was the positive
                response from the community. Although many of the community
                stakeholders were Muslims, they warmly welcomed the visitors and
                viewed the initiative as an opportunity to learn more about
                Christian beliefs, traditions, and practices. Community members
                participated respectfully in discussions and expressed their
                support for religious coexistence and mutual understanding.
              </p>
              <p>
                The spirit of unity demonstrated by the people of Majama reflects
                Sierra Leone's long-standing tradition of religious tolerance and
                peaceful coexistence. As relationships grew stronger, Muslim
                community members offered practical support to their Christian
                neighbors by helping identify and prepare a location where
                Christians could gather for worship and fellowship.
              </p>
              <p>
                This remarkable act of cooperation highlighted the strong bonds
                that exist between people of different faiths in Sierra Leone. It
                demonstrated that communities can work together in peace and
                respect while supporting one another's spiritual and social
                development.
              </p>
            </>
          ),
        },
        {
          heading: "Our commitment",
          hideAccent: true,
          center: true,
          wide: true,
          body: (
            <p className="mx-auto max-w-3xl">
              Dream Big for Children remains committed to promoting community
              development, religious harmony, and opportunities for all people to
              grow in faith, understanding, and mutual respect. At Dream Big for
              Children, we believe that strong communities are built through
              faith, service, unity, and love. By working together across
              religious and cultural differences, we can create lasting change
              and a brighter future for children and families throughout Sierra
              Leone.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Help us do more",
        description: "Your support helps us reach more children and families across Bo District.",
        linkText: "Donation",
        linkHref: "/donate",
      }}
    />
  );
}
