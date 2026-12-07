import { useState, type ComponentType } from "react";

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

// Shows the image if it loads. If the file is missing or broken, shows a tidy
// branded panel in its place, carrying the same alt text for screen readers.
export function ImageSlot({
  src,
  alt,
  icon: Icon,
  ratio = "aspect-[4/3]",
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  icon: IconType;
  ratio?: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const frame = `relative w-full overflow-hidden rounded-xl border border-line ${ratio} ${className}`;

  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`${frame} grid place-items-center bg-[#EEF2FA]`}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#00A6FB,#00C853)]" />
        <span aria-hidden="true" className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-[#D5E3FC]" />
        <span className="relative grid h-16 w-16 place-items-center rounded-full bg-navy text-white">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </span>
      </div>
    );
  }

  return (
    <div className={`${frame} bg-cloud`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
