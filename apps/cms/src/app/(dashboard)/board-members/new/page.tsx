"use client";

import { boardMembersApi } from "@/lib/admin-api";
import { EntityForm } from "@/components/admin/entity-form";
import { BOARD_MEMBER_FIELDS, NEW_DEFAULTS, boardMemberFromForm } from "@/lib/content-fields";

export default function NewBoardMemberPage() {
  return (
    <EntityForm title="New Board Member" fields={BOARD_MEMBER_FIELDS} initial={NEW_DEFAULTS} backHref="/board-members"
      onSubmit={(d) => boardMembersApi.create(boardMemberFromForm(d))} />
  );
}
