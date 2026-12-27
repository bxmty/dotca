"use client";

import Image from "next/image";
import { useState } from "react";

// Decorative, so a cover that fails to load takes its whole panel with it.
export default function BlogCover({ src }: { src: string }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) return null;

  return (
    <div className="relative aspect-[5/2] w-full overflow-hidden border-y border-rule bg-cell">
      <Image
        src={src}
        alt=""
        fill
        className="object-cover"
        preload
        sizes="100vw"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
