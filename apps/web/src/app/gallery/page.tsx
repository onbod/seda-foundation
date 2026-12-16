import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { PhotoGallery } from "@/components/photo-gallery";
import { getGalleryAlbums, getGalleryPhotos } from "@/lib/site-content";

export const metadata: Metadata = pageMetadata({
  title: "Photo Gallery: SEDA Foundation in Sierra Leone",
  description:
    "Photos of SEDA Foundation's work in Sierra Leone: school visits, health outreach, community meetings and the SEDA team in the field.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const photos = await getGalleryPhotos();
  const albums = await getGalleryAlbums(photos);
  return (
    <>
      <PageHero
        title="Gallery"
        description="Moments from our work with communities, schools and partners across Sierra Leone."
        image={{ src: "/images/field/pupils-seda-banner.jpg", position: "object-[50%_70%]" }}
      />
      <section className="bg-[#F7F9F6] py-16 sm:py-20" aria-labelledby="gallery-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div id="gallery-heading">
            <SectionHeading
              title="Our Work in Pictures"
              description="Select any photo to view it full screen. Use the arrows, your keyboard or a swipe to move between photos."
            />
          </div>
          <div className="mt-10">
            <PhotoGallery photos={photos} categories={albums} />
          </div>
        </div>
      </section>
    </>
  );
}
