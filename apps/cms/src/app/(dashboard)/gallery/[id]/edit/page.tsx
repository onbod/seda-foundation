"use client";

import { useEffect, useState } from "react";
import { galleryPhotosApi } from "@/lib/admin-api";
import { EntityForm } from "@/components/admin/entity-form";
import { GALLERY_PHOTO_FIELDS } from "@/lib/content-fields";

export default function EditGalleryPhotoPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      galleryPhotosApi.get(p.id).then(setInitial).catch((e) => setError(e.message));
    });
  }, [params]);
  if (error) return <p className="text-red-600">{error}</p>;
  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return (
    <EntityForm title="Edit Gallery Photo" fields={GALLERY_PHOTO_FIELDS} initial={initial} backHref="/gallery"
      onSubmit={(d) => galleryPhotosApi.update(id, d)} />
  );
}
