import { ImagePlus } from "lucide-react";

export function ImageFrame({
  label = "Add image",
  hint,
  className = "",
  aspect = "aspect-[4/3]",
  fill = false,
}: {
  label?: string;
  hint?: string;
  className?: string;
  aspect?: string;
  fill?: boolean;
}) {
  return (
    <div
      className={`flex ${fill ? "h-full w-full" : aspect} w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 text-center ${className}`}
    >
      <ImagePlus className="h-8 w-8 text-stone-400" />
      <div>
        <p className="text-sm font-medium text-stone-500">{label}</p>
        {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
      </div>
    </div>
  );
}
