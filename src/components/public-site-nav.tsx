"use client";
import Link from "next/link";
import {useState} from "react";
import {Menu,X,Pill} from "lucide-react";
import type {PublicPharmacy} from "@/lib/public-pharmacy";
const links=[["/","Home"],["/about","About Pharmacy"],["/pharmacist","Pharmacist"],["/medicines","Medicines"],["/licence","Licence"],["/stock-updates","Stock Updates"],["/contact","Contact"]] as const;
export default function PublicSiteNav({pharmacy,active}:{pharmacy:PublicPharmacy|null;active:string}){
 const [open,setOpen]=useState(false);const name=pharmacy?.display_name||pharmacy?.name||"Your Pharmacy";
 return <header className="public-header"><div className="site-container header-inner"><Link href="/" className="site-brand" onClick={()=>setOpen(false)}><span className="brand-symbol">{pharmacy?.logo_url?<img src={pharmacy.logo_url} alt="" className="public-store-logo"/>:<Pill size={22}/>}</span><span>{name}<small>REGISTERED MEDICAL STORE</small></span></Link><button className="public-menu-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X size={22}/>:<Menu size={22}/>}</button><nav className={"public-nav "+(open?"is-open":"")} aria-label="Main navigation">{links.map(([href,label])=><Link key={href} href={href} aria-current={active===href?"page":undefined} className={active===href?"active":""} onClick={()=>setOpen(false)}>{label}</Link>)}</nav></div></header>;
}
