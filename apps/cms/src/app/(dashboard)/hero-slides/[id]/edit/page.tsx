"use client";

import { useEffect, useState } from "react";
import { heroSlidesApi } from "@/lib/admin-api";
import { EntityForm } from "@/components/admin/entity-form";
import { HERO_SLIDE_FIELDS } from "@/lib/content-fields";

export default function EditHeroSlidePage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      heroSlidesApi.get(p.id).then(setInitial).catch((e) => setError(e.message));
    });
  }, [params]);
  if (error) return <p className="text-red-600">{error}</p>;
  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return (
    <EntityForm title={`Edit: ${initial.title}`} fields={HERO_SLIDE_FIELDS} initial={initial} backHref="/hero-slides"
      onSubmit={(d) => heroSlidesApi.update(id, d)} />
  );
}
