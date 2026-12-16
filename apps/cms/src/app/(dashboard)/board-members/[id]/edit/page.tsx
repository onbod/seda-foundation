"use client";

import { useEffect, useState } from "react";
import { boardMembersApi } from "@/lib/admin-api";
import { EntityForm } from "@/components/admin/entity-form";
import { BOARD_MEMBER_FIELDS, boardMemberFromForm, boardMemberToForm } from "@/lib/content-fields";

export default function EditBoardMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      boardMembersApi.get(p.id).then((m) => setInitial(boardMemberToForm(m))).catch((e) => setError(e.message));
    });
  }, [params]);
  if (error) return <p className="text-red-600">{error}</p>;
  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return (
    <EntityForm title={`Edit: ${initial.name}`} fields={BOARD_MEMBER_FIELDS} initial={initial} backHref="/board-members"
      onSubmit={(d) => boardMembersApi.update(id, boardMemberFromForm(d))} />
  );
}
