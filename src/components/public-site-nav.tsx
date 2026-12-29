"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Pill, Plus } from "lucide-react";
import DemoCartCount from "@/components/demo-cart-count";
import PublicImage from "@/components/public-image";
import type { PublicPharmacy } from "@/lib/public-pharmacy";

const links = [
  ["/", "Home"], ["/about", "About Pharmacy"], ["/pharmacist", "Pharmacist"],
  ["/medicines", "Medicines"], ["/licence", "Licence"],
  ["/stock-updates", "Stock Updates"], ["/contact", "Contact"],
] as const;

export default function PublicSiteNav({ pharmacy, active }: { pharmacy: PublicPharmacy | null; active: string }) {
  const [open, setOpen] = useState(false);
  const name = pharmacy?.display_name?.trim() || pharmacy?.name?.trim() || "";
  return (
    <header className="public-header">
      <div className="site-container header-inner">
        <Link href="/" className="site-brand" aria-label={name || "Pharmacy profile setup"} onClick={() => setOpen(false)}>
          <span className="brand-symbol">
            {pharmacy?.logo_url ? <PublicImage src={pharmacy.logo_url} alt="Pharmacy logo" className="public-store-logo" fallbackClassName="brand-image-fallback" /> : <><Pill size={23} strokeWidth={2.1} /><Plus className="brand-plus" size={12} strokeWidth={3} /></>}
          </span>
          <span className="brand-copy">
            <strong>{name || "Pharmacy profile setup"}</strong>
            <small>{(pharmacy as (PublicPharmacy & {is_demo?:boolean})|null)?.is_demo ? "DEMO WEBSITE" : name ? "YOUR LOCAL PHARMACY" : "STORE NAME NOT PUBLISHED"}</small>
          </span>
        </Link>
        <button className="public-menu-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(value => !value)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={"public-nav " + (open ? "is-open" : "")} aria-label="Main navigation">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined} className={active === href ? "active" : ""} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
      </div>
    </header>
  );
}
