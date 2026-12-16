"use client";

import { heroSlidesApi } from "@/lib/admin-api";
import { CrudList } from "@/components/admin/crud-list";
import { StatusBadge } from "@/components/admin/page-header";
import { Thumb } from "@/components/admin/thumb";

export default function HeroSlidesPage() {
  return (
    <CrudList
      title="Hero Slides"
      description="Slides in the Home page carousel. The first slide (Empowering Community) is fixed; these follow it."
      newHref="/hero-slides/new"
      editBase="/hero-slides"
      onDelete={heroSlidesApi.remove}
      fetcher={(p) => heroSlidesApi.list(p)}
      columns={[
        { key: "imageUrl", label: "", render: (r: any) => <Thumb src={r.imageUrl} /> },
        { key: "title", label: "Headline", render: (r: any) => <span className="font-medium">{r.title} {r.highlight}</span> },
        { key: "eyebrow", label: "Label", render: (r: any) => r.eyebrow ?? "—" },
        { key: "displayOrder", label: "Order" },
        { key: "isActive", label: "On website", render: (r: any) => <StatusBadge status={r.isActive ? "ACTIVE" : "ARCHIVED"} /> },
      ]}
    />
  );
}
