/**
 * The featured video on the home page ("SEDA in Action" section).
 *
 * Put the video file in public/videos/ (MP4, H.264, ideally under ~30 MB)
 * and set `src` to its path, e.g. "/videos/seda-in-action.mp4".
 * While `src` is empty the section shows a "video coming soon" frame on the
 * local development site only, and is hidden in production.
 */
export const HOME_VIDEO = {
  src: "/videos/seda-in-action.mp4",
  /** Still shown before the video plays. */
  poster: "/images/field/seda-team-group.jpg",
  eyebrow: "SEDA in Action",
  title: "See how we work with communities across Sierra Leone",
  description:
    "Meet the SEDA team and the communities we serve, and see our programmes in agriculture, education, health, energy and social services on the ground.",
  /** Short description of the video for screen readers. */
  label: "Video about the SEDA Foundation's work",
};
