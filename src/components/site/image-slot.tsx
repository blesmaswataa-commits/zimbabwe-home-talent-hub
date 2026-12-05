import type { SitePhoto } from "@/lib/site-images";

export function ImageSlot({
  photo,
  width,
  height,
  priority = false,
  className = "",
  captionClassName = "bottom-2 right-2",
}: {
  photo: SitePhoto | null;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  captionClassName?: string;
}) {
  if (!photo) return <div className={`bg-slot-gradient ${className}`} aria-hidden="true" />;
  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <picture className="absolute inset-0 block size-full">
        {photo.mobile && <source media="(max-width: 640px)" srcSet={photo.mobile} />}
        <img
          src={photo.desktop}
          alt={photo.alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="block size-full object-cover object-center"
        />
      </picture>
      {photo.stock && (
        <span className={`absolute rounded-md bg-forest-deep/70 px-2 py-0.5 text-[10px] font-semibold text-navy-foreground ${captionClassName}`}>
          Illustrative photo
        </span>
      )}
    </div>
  );
}
