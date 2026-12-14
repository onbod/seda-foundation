/**
 * SEDA board members shown in the "Our Board Members" section of the About page.
 *
 * Add only people SEDA has confirmed for publication, with their consent.
 * Put each photo in public/images/members/ (e.g. firstname-lastname.jpg,
 * square or portrait, at least 600px wide) and reference it as
 * "/images/members/firstname-lastname.jpg". Leave `photo` out to show initials.
 *
 * While this list is empty, the section shows clearly labelled placeholder
 * cards ("Profile to be confirmed"), never invented names or photos.
 */
export interface Member {
  name: string;
  /** Official board position, e.g. "Board Chair". */
  role: string;
  photo?: string;
  /** One or two sentences, optional. */
  bio?: string;
}

export const MEMBERS: Member[] = [
  { name: "Alhaji Sesay", role: "Chairman", photo: "/images/members/alhaji-sesay-2026.jpg" },
  { name: "Michele Maria Valenti", role: "Board Member", photo: "/images/members/michele-maria-valenti.jpg" },
  { name: "Yusmeli Gonzalez", role: "Board Member", photo: "/images/members/yusmeli-gonzalez-2026.jpg" },
  { name: "Mandla Reginald Gama", role: "Board Member", photo: "/images/members/mandla-reginald-gama-2026.jpg" },
];
