import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, Phone, Pill, Plus, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { PublicPharmacy } from "@/lib/public-pharmacy";
import { openingHours, pharmacyAddress, pharmacyName } from "@/lib/public-pharmacy";
import { getPublicSiteUrl } from "@/lib/seo";
import PublicSiteNav from "./public-site-nav";
import PublicImage from "@/components/public-image";

const mainLinks = [{ href: "/", label: "Home" }, { href: "/about", label: "About Pharmacy" }, { href: "/pharmacist", label: "Pharmacist" }, { href: "/medicines", label: "Medicines" }];
const infoLinks = [{ href: "/licence", label: "Drug Licence" }, { href: "/stock-updates", label: "Stock Updates" }, { href: "/contact", label: "Contact" }];
const legalLinks = [{ href: "/privacy-policy", label: "Privacy Policy" }, { href: "/terms-and-conditions", label: "Terms and Conditions" }, { href: "/disclaimer", label: "Medical Disclaimer" }];

export default function PublicSiteShell({ pharmacy, active, children }: { pharmacy: PublicPharmacy | null; active: string; children: ReactNode }) {
  const name = pharmacyName(pharmacy);
  const address = pharmacyAddress(pharmacy);
  const base = getPublicSiteUrl();
  const hasLocation = Boolean(pharmacy?.google_maps_url || address);
  const directions = pharmacy?.google_maps_url || (address ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address) : "");
  const hasHours = Boolean(pharmacy?.opening_hours?.opening_time || pharmacy?.opening_hours?.closing_time);
  const structuredData = pharmacy ? { "@context": "https://schema.org", "@type": "Pharmacy", "name": name, "url": base?.toString(), "telephone": pharmacy.phone || undefined, "image": pharmacy.banner_url || pharmacy.logo_url || undefined, "address": address ? { "@type": "PostalAddress", "streetAddress": [pharmacy.shop_number, pharmacy.address, pharmacy.street_area].filter(Boolean).join(", "), "addressLocality": pharmacy.city || pharmacy.district || undefined, "addressRegion": pharmacy.state || undefined, "postalCode": pharmacy.postal_code || undefined, "addressCountry": "IN" } : undefined } : null;
  return (
    <main className="public-site">
      {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />}
      <PublicSiteNav pharmacy={pharmacy} active={active} />
      {children}
      <footer className="public-footer">
        <div className="site-container public-footer-grid">
          <div className="footer-brand-column">
            <Link href="/" className="site-brand footer-brand">
              <span className="brand-symbol">{pharmacy?.logo_url ? <PublicImage src={pharmacy.logo_url} alt="Pharmacy logo" className="public-store-logo" fallbackClassName="brand-image-fallback" /> : <><Pill size={22} /><Plus className="brand-plus" size={12} /></>}</span>
              <span className="brand-copy"><strong>{pharmacy?.display_name?.trim() || pharmacy?.name?.trim() || "Pharmacy profile setup"}</strong><small>{pharmacy ? "YOUR LOCAL PHARMACY" : "STORE NAME NOT PUBLISHED"}</small></span>
            </Link>
            <p>{pharmacy?.public_description || pharmacy?.store_description || "Pharmacy profile information, professional details and published medicine availability."}</p>
            {!pharmacy && <span className="footer-setup-note">Store details will appear after the owner publishes the pharmacy profile.</span>}
          </div>
          <div><h3>Explore</h3><div className="footer-links">{mainLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</div></div>
          <div><h3>Pharmacy information</h3><div className="footer-links">{infoLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</div></div>
          <div><h3>Legal information</h3><div className="footer-links">{legalLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</div></div>
        </div>
        <div className="site-container footer-visit-strip">
          <div><MapPin size={16} /><span><b>Address</b>{address || "Store address will be available after profile publication."}</span></div>
          <div><Phone size={16} /><span><b>Phone</b>{pharmacy?.phone || "Contact information is not available yet."}</span></div>
          <div><Clock3 size={16} /><span><b>Opening hours</b>{hasHours ? openingHours(pharmacy) : "Store timings have not been published yet."}</span></div>
          {hasLocation && directions && <a href={directions} target="_blank" rel="noreferrer">View location <ArrowUpRight size={14} /></a>}
        </div>
        <div className="site-container footer-bottom"><span>© {new Date().getFullYear()} {name}. All rights reserved.</span><Link href="/owner/login">Pharmacy owner login <ArrowUpRight size={13} /></Link></div>
        <div className="footer-disclaimer"><ShieldCheck size={14} /> Medicine availability can change. Contact the pharmacy to confirm stock before visiting. Website information is not a substitute for professional medical advice.</div>
      </footer>
    </main>
  );
}
