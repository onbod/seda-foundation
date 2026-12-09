import { GraduationCap, HeartPulse, Newspaper, Sprout, Users, Zap } from "lucide-react";

const ICONS = {
  agriculture: Sprout,
  education: GraduationCap,
  energy: Zap,
  health: HeartPulse,
  "social-services": Users,
} as const;

/** Outline icon for a news category (focus-area slugs), with a generic fallback. */
export function CategoryIcon({ slug, className }: { slug: string | null; className?: string }) {
  const Icon = (slug && ICONS[slug as keyof typeof ICONS]) || Newspaper;
  return <Icon className={className} aria-hidden="true" />;
}
