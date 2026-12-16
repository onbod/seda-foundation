import { redirect } from "next/navigation";

/** Administrators are now added and edited in a dialog on the Admins page. */
export default function Page() {
  redirect("/users");
}
