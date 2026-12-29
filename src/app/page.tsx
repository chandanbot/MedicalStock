import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Phone, ShieldCheck, Stethoscope, Pill, FileCheck2, CalendarDays, ClipboardList, HeartPulse, Store, Navigation } from "lucide-react";
import PublicSiteShell from "@/components/public-site-shell";
import PublicImage from "@/components/public-image";
import { getPublicPharmacy, getPublicPharmacists, getLatestPublishedMedicines, getPublicLicence, openingHours, pharmacyAddress, pharmacyName } from "@/lib/public-pharmacy";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata("Home", "View your local pharmacy profile, registered pharmacist, published medicine availability and contact information.", "/");

export default async function HomePage() {
  const pharmacy = await getPublicPharmacy();
  const [people, stock, licence] = pharmacy ? await Promise.all([
    getPublicPharmacists(pharmacy.id), getLatestPublishedMedicines(pharmacy.id), getPublicLicence(pharmacy.id),
  ]) : [{ data: [] }, { publication: null, medicines: [] }, { data: null }];
  const pharmacist = people.data?.[0];
  const medicines = stock.medicines.slice(0, 3);
  const name = pharmacyName(pharmacy);
  const address = pharmacyAddress(pharmacy);
  const hasHours = Boolean(pharmacy?.opening_hours?.opening_time || pharmacy?.opening_hours?.closing_time);
  const directions = pharmacy?.google_maps_url || (address ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address) : "");
  return <PublicSiteShell pharmacy={pharmacy} active="/">
    <section className="pharmacy-hero">
      <div className="site-container hero-layout">
        <div className="hero-content">
          <span className="eyebrow"><i /> YOUR LOCAL PHARMACY</span>
          <h1>Your Health.<br /><em>Our Priority.</em></h1>
          <p className="hero-description">Discover pharmacy information, registered pharmacist details and published medicine availability at your local medical store.</p>
          <div className="hero-buttons">
            <Link href="/medicines" className="button-primary">Explore Medicines <ArrowRight size={17} /></Link>
            <Link href="/contact" className="button-outline">Contact Pharmacy</Link>
          </div>
          <div className="hero-assurances"><span><ShieldCheck size={16} /> Published store information</span><span><Clock3 size={16} /> Confirm availability directly</span></div>
        </div>
        <div className="hero-visual" aria-label="Pharmacy">
          {pharmacy?.banner_url
            ? <PublicImage src={pharmacy.banner_url} alt={name + " pharmacy"} className="public-store-banner" fallbackClassName="pharmacy-hero-illustration" />
            : <div className="pharmacy-hero-illustration"><div className="hero-image-topline"><span>CARE, CLOSE TO HOME</span><span><PlusIcon /></span></div><div className="hero-pharmacy-window"><div className="hero-window-cross">+</div><div className="hero-window-lines"><i /><i /><i /></div></div><div className="hero-product-row"><span><Pill /></span><span><HeartPulse /></span><span><ShieldCheck /></span></div><div className="hero-illustration-caption"><b>Here for your everyday health.</b><small>LOCAL PHARMACY · PERSONAL CARE</small></div><div className="hero-orbit hero-orbit-one" /><div className="hero-orbit hero-orbit-two" /></div>}
        </div>
      </div>
    </section>

    <section className="quick-info" aria-label="Pharmacy details">
      <div className="site-container quick-info-grid">
        <article><span className="quick-icon"><MapPin /></span><span><b>Visit our pharmacy</b><small>{address || "Store address will be available after profile publication."}</small></span></article>
        <article><span className="quick-icon"><Phone /></span><span><b>Call the pharmacy</b><small>{pharmacy?.phone || "Contact information is not available yet."}</small></span></article>
        <article><span className="quick-icon"><Clock3 /></span><span><b>Opening hours</b><small>{hasHours ? openingHours(pharmacy) : "Store timings have not been published yet."}</small></span></article>
      </div>
    </section>

    <section className="public-section overview-section">
      <div className="site-container overview-layout">
        <div className="overview-copy"><span className="section-eyebrow">A LITTLE ABOUT US</span><h2>{pharmacy?.display_name || pharmacy?.name || "Pharmacy profile is being prepared"}</h2><p>{pharmacy?.store_description || pharmacy?.public_description || "The pharmacy profile is being prepared. Published store information, timings and contact details will appear here once the owner completes the profile."}</p><Link href="/about" className="inline-link">Explore About Pharmacy <ArrowRight size={16} /></Link></div>
        <div className="overview-facts">
          <div><MapPin /><span><b>Store address</b><small>{address || "Address not published"}</small></span></div>
          <div><Clock3 /><span><b>Opening hours</b><small>{hasHours ? openingHours(pharmacy) : "Store timings have not been published yet."}</small></span></div>
          <div><FileCheck2 /><span><b>Licence information</b><small>{licence.data ? "Approved public licence details available" : "No approved public licence details yet"}</small></span></div>
        </div>
      </div>
    </section>

    <section className="public-section public-section-soft">
      <div className="site-container">
        <div className="section-heading-row"><div><span className="section-eyebrow">PROFESSIONAL CARE</span><h2>Meet the registered pharmacist</h2><p>Public professional details are shown only when approved for display.</p></div><Link href="/pharmacist" className="inline-link">View pharmacist profile <ArrowRight size={16} /></Link></div>
        {pharmacist ? <article className="pharmacist-feature">
          {pharmacist.photo_url ? <PublicImage src={pharmacist.photo_url} alt={pharmacist.full_name} className="pharmacist-feature-photo" fallbackClassName="pharmacist-feature-placeholder" kind="person" /> : <div className="pharmacist-feature-placeholder"><Stethoscope size={42} /></div>}
          <div><span className="verified-label"><ShieldCheck size={14} /> Public verified profile</span><h3>{pharmacist.full_name}</h3><p>{pharmacist.qualification || "Qualification not published"}</p><dl><div><dt>Registration number</dt><dd>{pharmacist.registration_number || "Not published"}</dd></div><div><dt>Registration council</dt><dd>{pharmacist.registration_council || pharmacist.council_name || "Not published"}</dd></div></dl><Link href="/pharmacist" className="button-outline">View Pharmacist Profile <ArrowRight size={15} /></Link></div>
        </article> : <div className="public-empty"><Stethoscope /><h3>Pharmacist profile not published yet</h3><p>Approved professional details will appear here when the pharmacy publishes a verified profile.</p><Link href="/pharmacist" className="inline-link">Pharmacist information <ArrowRight size={15} /></Link></div>}
      </div>
    </section>

    <section className="public-section">
      <div className="site-container">
        <div className="section-heading-row"><div><span className="section-eyebrow">LATEST MEDICINE AVAILABILITY</span><h2>Published medicine stock</h2><p>Browse the latest stock snapshot published by the pharmacy.</p></div><Link href="/medicines" className="inline-link">View all medicines <ArrowRight size={16} /></Link></div>
        {medicines.length ? <div className="medicine-preview-grid">{medicines.map(m => <article className="medicine-preview-card" key={m.id}><span className="medicine-preview-icon"><Pill /></span><div><h3>{m.medicine_name}</h3><p>{[m.brand_name, m.generic_name, m.strength, m.dosage_form].filter(Boolean).join(" · ") || "Medicine details not published"}</p><b className={"med-status " + m.availability_status}>{String(m.availability_status).replaceAll("_", " ")}</b></div></article>)}</div> : <div className="public-empty"><Pill /><h3>No published medicine list yet</h3><p>Medicine availability will appear after the pharmacy publishes a stock update.</p></div>}
        <div className="stock-meta-row"><span><CalendarDays size={15} /> Last stock publication: {stock.publication?.published_at ? new Date(stock.publication.published_at).toLocaleString("en-IN") : "No publication recorded yet"}</span><Link href="/stock-updates" className="inline-link">View stock updates <ArrowRight size={15} /></Link></div>
        <p className="stock-disclaimer">Medicine availability may change. Please contact the pharmacy to confirm availability before visiting.</p>
      </div>
    </section>

    <section className="public-section public-section-soft">
      <div className="site-container"><div className="section-heading-row"><div><span className="section-eyebrow">INFORMATION YOU CAN CHECK</span><h2>Clear information, in one place.</h2><p>Explore the pharmacy details that are available for public viewing.</p></div></div>
        <div className="trust-grid">
          <Link href="/pharmacist"><span><Stethoscope /></span><h3>Pharmacist information</h3><p>View approved professional profile and registration details, when published.</p><b>Meet the pharmacist <ArrowRight size={15} /></b></Link>
          <Link href="/medicines"><span><Pill /></span><h3>Published medicine stock</h3><p>Check the latest published availability snapshot. Stock is not reserved online.</p><b>Explore medicines <ArrowRight size={15} /></b></Link>
          <Link href="/contact"><span><Phone /></span><h3>Contact information</h3><p>Find the pharmacy's published phone number, timings and location.</p><b>Contact pharmacy <ArrowRight size={15} /></b></Link>
          <Link href="/about"><span><Store /></span><h3>Store information</h3><p>Read the pharmacy introduction and view available store details.</p><b>About the pharmacy <ArrowRight size={15} /></b></Link>
        </div>
      </div>
    </section>

    <section className="contact-cta-section"><div className="site-container contact-cta"><div><span className="section-eyebrow">NEED HELP FINDING US?</span><h2>Speak with your local pharmacy.</h2><p>Contact the store to confirm current medicine availability, opening hours or directions.</p></div><div className="hero-buttons"><Link href="/contact" className="button-primary">Contact Pharmacy <ArrowRight size={16} /></Link>{directions && <a href={directions} target="_blank" rel="noreferrer" className="button-light"><Navigation size={16} /> View Location</a>}</div></div></section>
  </PublicSiteShell>;
}

function PlusIcon() { return <span className="hero-cross-mark">+</span>; }
