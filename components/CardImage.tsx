"use client";

import Image from "next/image";
import { useState } from "react";
import { cardImageUrl, wikiRemoteUrl } from "@/lib/images";

export function CardImage({
  image,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  image: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [src, setSrc] = useState(cardImageUrl(image));
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center px-3 text-center text-[11px] leading-snug text-[var(--ink-muted)]">
        {alt}
      </div>
    );
  }

  return (
    <>
      {!loaded && <div className="card-image-skeleton" aria-hidden />}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-200`}
        unoptimized
        onLoad={() => setLoaded(true)}
        onError={() => {
          // Local miss → one-time remote fallback (dev / incomplete mirror)
          if (src.startsWith("/cards/")) {
            setSrc(wikiRemoteUrl(image));
            return;
          }
          setFailed(true);
        }}
      />
    </>
  );
}
