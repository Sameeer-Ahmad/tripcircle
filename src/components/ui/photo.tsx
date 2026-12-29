"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

const wikiWidths = [330, 500, 960, 1280, 1920];
const largestWidth = "/1920px-";

function getWikiAddress({ src, width }: ImageLoaderProps) {
  const wikiWidth = wikiWidths.find((size) => size >= width) ?? 1920;
  return src.replace(largestWidth, `/${wikiWidth}px-`);
}

type PhotoProps = Omit<ImageProps, "src" | "loader"> & { src: string };

export function Photo({ src, alt, ...props }: PhotoProps) {
  const isFromWiki = src.startsWith("https://");

  return (
    <Image
      src={src}
      alt={alt}
      loader={isFromWiki ? getWikiAddress : undefined}
      {...props}
    />
  );
}
