import type { Metadata } from "next";
export function getPublicSiteUrl(): URL | undefined {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  if (!configured) return undefined;
  try { return new URL(configured); } catch { return undefined; }
}
export function publicPageMetadata(title: string, description: string, path: string): Metadata {
  const canonical = path;
  const url = getPublicSiteUrl();
  const fullTitle = `${title} | Medical Stock`;
  return {
    title: fullTitle, description, alternates: url ? { canonical: new URL(path, url).toString() } : undefined,
    openGraph: { type: "website", title: fullTitle, description, url: url ? new URL(path, url).toString() : undefined, siteName: "Medical Stock", locale: "en_IN" },
    twitter: { card: "summary", title: fullTitle, description },
    robots: { index: true, follow: true },
  };
}