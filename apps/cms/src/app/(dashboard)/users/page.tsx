"use client";

import { useCallback, useEffect, useState } from "react";
import { usersApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { CrudList, StatusBadge, formatDate } from "@/components/admin/crud-list";

const ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE", "AUTHOR", "VIEWER"];

export default function UsersPage() {
  return (
    <CrudList
      title="Users"
      description="Manage CMS users and roles."
      newHref="/users/new"
      editBase="/users"
      onDelete={usersApi.remove}
      fetcher={(p) => usersApi.list(p)}
      columns={[
        { key: "name", label: "Name", render: (r: any) => <span className="font-medium">{r.name}</span> },
        { key: "email", label: "Email" },
        { key: "roles", label: "Roles", render: (r: any) => (r.roles ?? []).map((role: string) => <StatusBadge key={role} status={role === "SUPER_ADMIN" ? "ACTIVE" : "PENDING"} />) },
        { key: "isActive", label: "Active", render: (r: any) => <StatusBadge status={r.isActive ? "ACTIVE" : "ARCHIVED"} /> },
        { key: "lastLoginAt", label: "Last login", render: (r: any) => formatDate(r.lastLoginAt) || "—" },
      ]}
    />
  );
}
