"use client";

import { galleryPhotosApi } from "@/lib/admin-api";
import { EntityForm } from "@/components/admin/entity-form";
import { GALLERY_PHOTO_FIELDS, NEW_DEFAULTS } from "@/lib/content-fields";

export default function NewGalleryPhotoPage() {
  return (
    <EntityForm title="Add Gallery Photo" fields={GALLERY_PHOTO_FIELDS} initial={{ ...NEW_DEFAULTS, category: "Community" }}
      backHref="/gallery" onSubmit={(d) => galleryPhotosApi.create(d)} />
  );
}
