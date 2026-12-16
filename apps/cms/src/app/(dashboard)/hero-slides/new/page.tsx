"use client";

import { heroSlidesApi } from "@/lib/admin-api";
import { EntityForm } from "@/components/admin/entity-form";
import { HERO_SLIDE_FIELDS, NEW_DEFAULTS } from "@/lib/content-fields";

export default function NewHeroSlidePage() {
  return (
    <EntityForm title="New Hero Slide" fields={HERO_SLIDE_FIELDS} initial={NEW_DEFAULTS} backHref="/hero-slides"
      onSubmit={(d) => heroSlidesApi.create(d)} />
  );
}
