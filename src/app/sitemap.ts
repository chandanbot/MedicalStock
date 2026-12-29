import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/seo";
const paths=["/","/about","/pharmacist","/medicines","/licence","/stock-updates","/contact","/privacy-policy","/terms-and-conditions","/disclaimer"];
export default function sitemap():MetadataRoute.Sitemap{
 const base=getPublicSiteUrl()??new URL("http://localhost:3000");
 return paths.map(path=>({url:new URL(path,base).toString(),lastModified:new Date(),changeFrequency:path==="/medicines"||path==="/stock-updates"?"daily":"monthly",priority:path==="/" ? 1 : path==="/medicines"||path==="/contact" ? 0.8 : 0.6}));
}