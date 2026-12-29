import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/seo";
import { getPublicPharmacy } from "@/lib/public-pharmacy";
const paths=["/","/about","/pharmacist","/medicines","/licence","/stock-updates","/contact","/privacy-policy","/terms-and-conditions","/disclaimer"];
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=getPublicSiteUrl()??new URL("http://localhost:3000");
 const pharmacy=await getPublicPharmacy();
 const publicPaths=pharmacy?[...paths,`/store/${encodeURIComponent(pharmacy.slug)}`]:paths;
 return publicPaths.map(path=>({url:new URL(path,base).toString(),lastModified:new Date(),changeFrequency:path==="/medicines"||path==="/stock-updates"?"daily" as const:"monthly" as const,priority:path==="/" ? 1 : path==="/medicines"||path==="/contact" ? 0.8 : 0.6}));
}