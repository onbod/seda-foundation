export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <div className={`flex items-center gap-3 ${center ? "justify-center" : ""}`}>
          <span className={`h-px w-8 ${dark ? "bg-dbc-gold-400" : "bg-dbc-green-600"}`} />
          <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${dark ? "text-dbc-gold-300" : "text-dbc-green-700"}`}>
            {eyebrow}
          </p>
          {center && <span className="h-px w-8 bg-dbc-gold-400" />}
        </div>
      )}
      <h2
        className={`mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem] ${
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
