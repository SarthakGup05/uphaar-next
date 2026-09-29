"use client";

export default function imageKitLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src[0] === "/") src = src.slice(1);
  const params = [`w-${width}`];
  // Default quality to 80 if not specified to save bandwidth
  params.push(`q-${quality || 80}`);
  const paramsString = params.join(",");
  const urlEndpoint =
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ||
    "https://ik.imagekit.io/uphaar";

  // Clean the endpoint to ensure no trailing slash
  const cleanEndpoint = urlEndpoint.endsWith("/")
    ? urlEndpoint.slice(0, -1)
    : urlEndpoint;

  // Check if the image source is hosted on ImageKit
  if (src.startsWith(cleanEndpoint)) {
    const parts = src.split(cleanEndpoint);
    return `${cleanEndpoint}/tr:${paramsString}${parts[1]}`;
  }

  // Handle Unsplash images by dynamically replacing or appending width
  if (src.includes("images.unsplash.com")) {
    const url = new URL(src);
    url.searchParams.set("w", width.toString());
    url.searchParams.set("q", (quality || 80).toString());
    return url.toString();
  }

  // Ensure root-relative paths for local assets
  const cleanSrc = src.startsWith("http") || src.startsWith("/") ? src : `/${src}`;
  return cleanSrc;
}
