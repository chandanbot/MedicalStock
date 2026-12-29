import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/seo";
export default function robots():MetadataRoute.Robots{
 const base=getPublicSiteUrl();
 return {rules:{userAgent:"*",allow:"/",disallow:["/owner/","/dashboard","/api/","/auth/","/login","/owner/login","/forgot-password","/reset-password"]},...(base?{sitemap:new URL("/sitemap.xml",base).toString(),host:base.toString()}: {})};
}