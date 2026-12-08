export function SectionHeading({
  title,
  description,
  align = "left",
  dark = false,
}: {
  title: string;
  description?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2
        className={`text-balance font-serif text-3xl/[1.15] sm:text-4xl/[1.15] lg:text-[2.75rem]/[1.12] ${
          dark ? "text-white" : "text-dbc-green-950"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-dbc-earth-100" : "text-stone-600"}`}>
          {description}
        </p>
      )}
    </div>
  );
}
