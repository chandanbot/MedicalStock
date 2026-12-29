"use client";

import { useState } from "react";
import { Store, UserRound } from "lucide-react";

export default function PublicImage({ src, alt, className, fallbackClassName, kind = "store" }: { src: string | null | undefined; alt: string; className?: string; fallbackClassName?: string; kind?: "store" | "person" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className={fallbackClassName || className || "public-image-fallback"} role="img" aria-label={alt}>
      {kind === "person" ? <UserRound aria-hidden="true" /> : <Store aria-hidden="true" />}
    </div>;
  }
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
