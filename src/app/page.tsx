import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ArrowRight, Clock3, MapPin, Phone, ShieldCheck, Pill, HeartPulse, UserRound, ChevronRight } from "lucide-react";

type PublicPharmacy = {
  id: string; name: string; display_name: string | null; slug: string; logo_url: string | null; banner_url: string | null; shop_number: string | null; street_area: string | null; district: string | null; weekly_off: string | null; address: string | null; city: string | null;
  state: string | null; postal_code: string | null; phone: string | null;
  opening_hours: { opening_time?: string | null; closing_time?: string | null } | null; public_description: string | null; store_description: string | null;
};

export default async function HomePage() {
  let pharmacies: PublicPharmacy[] = [];
  let pharmacists: { id: string; pharmacy_id: string; full_name: string; qualification: string | null;
    registration_number: string | null; council_name: string | null; registration_council: string | null;
    photo_url: string | null; availability_note: string | null; working_days: string | null;
    working_hours: string | null; current_availability: string | null; verification_status: string;
  }[] = [];
  let medicines: { id: string; pharmacy_id: string; medicine_name: string; brand_name: string | null; generic_name: string | null; strength: string | null; dosage_form: string | null; availability_status: string; last_updated_at: string }[] = [];

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.from("pharmacies")
        .select("id,name,display_name,slug,logo_url,banner_url,shop_number,street_area,district,weekly_off,address,city,state,postal_code,phone,opening_hours,public_description,store_description")
        .eq("is_published", true).order("name");
      pharmacies = (data ?? []) as PublicPharmacy[];
      if (pharmacies.length) {
        const ids = pharmacies.map((pharmacy) => pharmacy.id);
        const [peopleResult, publicationResult] = await Promise.all([
          supabase.from("pharmacists").select("id,pharmacy_id,full_name,qualification,registration_number,council_name,registration_council,photo_url,availability_note,working_days,working_hours,current_availability,verification_status")
            .in("pharmacy_id", ids).eq("is_profile_public", true).eq("verification_status", "verified").order("full_name"),
          supabase.from("medicine_publication_history").select("id,pharmacy_id,published_at").in("pharmacy_id", ids).order("published_at", {ascending:false})
        ]);
        pharmacists = peopleResult.data ?? [];
        const latest = new Map<string,string>();
        for (const publication of publicationResult.data ?? []) if (!latest.has(publication.pharmacy_id)) latest.set(publication.pharmacy_id, publication.id);
        const publicationIds = Array.from(latest.values());
        if (publicationIds.length) {
          const {data:publishedItems} = await supabase.from("medicine_publication_items")
            .select("id,pharmacy_id,medicine_name,brand_name,generic_name,strength,dosage_form,availability_status,last_updated_at")
            .in("publication_id", publicationIds).order("medicine_name");
          medicines = publishedItems ?? [];
        }
      }
    } catch {
      // Keep a truthful empty state if Supabase is not configured or unavailable.
    }
  }

  const firstPharmacy = pharmacies[0];
  const firstPharmacists = firstPharmacy ? pharmacists.filter((person) => person.pharmacy_id === firstPharmacy.id) : [];
  const firstMedicines = firstPharmacy ? medicines.filter((medicine) => medicine.pharmacy_id === firstPharmacy.id) : [];

  return <main>
    <header className="public-header"><div className="site-container header-inner">
      <Link href="/" className="site-brand"><span className="brand-symbol">{firstPharmacy?.logo_url ? <img src={firstPharmacy.logo_url} alt="" className="public-store-logo"/> : <Pill size={22}/>}</span><span>Medical<span>Stock</span><small>YOUR LOCAL PHARMACY</small></span></Link>
      <nav className="public-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="#about">About Pharmacy</Link><Link href="#pharmacist">Pharmacist</Link><Link href="#stock">Medicine Stock</Link><Link href="#contact">Contact</Link></nav>
      <Link href="/owner/login" className="header-owner">Owner Login <ArrowRight size={15}/></Link>
    </div></header>

    <section className="pharmacy-hero"><div className="site-container hero-layout">
      <div className="hero-content"><span className="eyebrow"><i/> PUBLISHED PHARMACY INFORMATION</span><h1>{firstPharmacy ? <>Care for your health.<br/><em>{firstPharmacy.display_name || firstPharmacy.name}</em></> : <>Care for your health.<br/><em>Close to home.</em></>}</h1>
        <p className="hero-description">{firstPharmacy?.store_description || firstPharmacy?.public_description || "Find pharmacy information, public pharmacist profiles and listed medicine information shared by participating stores."}</p>
        <div className="hero-buttons"><Link href="#stock" className="button-primary">Explore medicine stock <ArrowRight size={17}/></Link><Link href="#contact" className="button-outline">Contact pharmacy</Link></div>
        <div className="hero-assurances"><span><ShieldCheck size={17}/> Public store information</span><span><HeartPulse size={17}/> Confirm availability directly</span></div>
      </div>
      <div className="hero-visual" aria-label="Pharmacy store banner">{firstPharmacy?.banner_url ? <img src={firstPharmacy.banner_url} alt="" className="public-store-banner"/> : <><div className="hero-circle circle-large"/><div className="hero-circle circle-small"/><div className="hero-cross">✚</div>
        <div className="hero-card-product product-carton"><Pill size={37}/><b>HEALTH<br/>ESSENTIALS</b><small>PHARMACY CARE</small></div>
        <div className="hero-card-product product-bottle"><span>VITA</span><small>WELLNESS</small></div><div className="hero-card-product product-pack"><b>ORS</b><small>HYDRATION</small></div>
        <div className="hero-sticker"><HeartPulse size={19}/><b>Your health<br/>matters</b></div></>}</div>
    </div></section>

    <section className="quick-info"><div className="site-container quick-info-grid">
      <div><MapPin/><span><b>Visit our pharmacy</b><small>{firstPharmacy ? [firstPharmacy.shop_number,firstPharmacy.address,firstPharmacy.street_area,firstPharmacy.city,firstPharmacy.district,firstPharmacy.state,firstPharmacy.postal_code].filter(Boolean).join(", ") || "Not Added Yet" : "No published pharmacy yet"}</small></span></div>
      <div><Clock3/><span><b>Opening hours</b><small>{firstPharmacy?.opening_hours && (firstPharmacy.opening_hours.opening_time || firstPharmacy.opening_hours.closing_time) ? `${firstPharmacy.opening_hours.opening_time || "Not Added Yet"} – ${firstPharmacy.opening_hours.closing_time || "Not Added Yet"}${firstPharmacy.weekly_off ? ` · Off: ${firstPharmacy.weekly_off}` : ""}` : "Not Added Yet"}</small></span></div>
      <div><Phone/><span><b>Call the pharmacy</b><small>{firstPharmacy?.phone || "Not Added Yet"}</small></span></div>
    </div></section>

    <section className="public-section" id="about"><div className="site-container about-layout">
      <div className="section-copy"><span className="section-eyebrow">ABOUT THE PHARMACY</span><h2>{firstPharmacy?.display_name || firstPharmacy?.name || "Your neighbourhood health partner."}</h2>
        <p>{firstPharmacy?.store_description || firstPharmacy?.public_description || "Store information will appear here when a pharmacy owner publishes a public profile."}</p>
        <p className="placeholder-note">{firstPharmacy ? "Only information from a published pharmacy profile is displayed." : "No published public pharmacy profile is available yet."}</p>
        {firstPharmacy && <Link href={`/store/${firstPharmacy.slug}`} className="inline-link">View pharmacy page <ArrowRight size={16}/></Link>}
      </div>
      <div className="about-feature-list"><article><span><Pill/></span><div><h3>Medicine information</h3><p>Only listed catalogue items from published pharmacies appear here.</p></div></article><article><span><UserRound/></span><div><h3>Public pharmacist profiles</h3><p>Pharmacist details appear only when the pharmacy owner makes the profile public.</p></div></article><article><span><ShieldCheck/></span><div><h3>Store information</h3><p>Private records and licence documents are not displayed on public pages.</p></div></article></div>
    </div></section>

    <section className="public-section pharmacist-section" id="pharmacist"><div className="site-container">
      <div className="section-heading-row"><div><span className="section-eyebrow">MEET YOUR PHARMACIST</span><h2>Registered pharmacist team.</h2><p>Only profiles marked public and independently verified are displayed here.</p></div></div>
      {firstPharmacists.length ? <div className="public-pharmacist-grid">{firstPharmacists.map(person=><article className="public-pharmacist-card" key={person.id}>
        {person.photo_url ? <img className="public-pharmacist-photo" src={person.photo_url} alt={person.full_name}/> : <div className="public-pharmacist-photo placeholder"><UserRound size={36}/></div>}
        <div className="public-pharmacist-details"><span className="public-verified"><ShieldCheck size={14}/> Verified profile</span><h3>{person.full_name}</h3><p className="public-pharmacist-qualification">{person.qualification || "Qualification not provided"}</p>
          {person.registration_number && <p><b>Registration:</b> {person.registration_number}</p>}
          {(person.registration_council || person.council_name) && <p><b>Council:</b> {person.registration_council || person.council_name}</p>}
          {person.current_availability && <p><b>Availability:</b> {person.current_availability}</p>}
          {(person.working_days || person.working_hours) && <p><b>Working hours:</b> {[person.working_days,person.working_hours].filter(Boolean).join(" · ")}</p>}
        </div>
      </article>)}</div> : <div className="profile-placeholder"><UserRound size={18}/><span><b>Pharmacist information has not been added yet.</b><small>Only verified pharmacist profiles approved for public display will appear here.</small></span></div>}
    </div></section>

    <section className="public-section stock-section" id="stock"><div className="site-container">
      <div className="section-heading-row"><div><span className="section-eyebrow">MEDICINE STOCK PREVIEW</span><h2>Listed pharmacy medicines.</h2><p>Only actual listed catalogue records from published pharmacies are shown.</p></div><span className="sample-badge">LIVE PUBLIC DATA</span></div>
      {firstMedicines.length ? <div className="sample-medicine-grid">{firstMedicines.map((medicine) => {
        const stockLabel = medicine.availability_status === "in_stock" ? "In stock · Confirm with store" : medicine.availability_status === "low_stock" ? "Low stock · Confirm with store" : medicine.availability_status === "expired" ? "Expired" : "Out of stock";
        return <article className="sample-medicine-card" key={medicine.id}><div className="sample-product-art mint"><span><Pill size={30}/></span><small>MEDICINE</small></div><div className="sample-product-info"><span>{medicine.brand_name || medicine.generic_name || "Medicine"}</span><h3>{medicine.medicine_name}</h3><p>{[medicine.strength,medicine.dosage_form].filter(Boolean).join(" · ") || "Details: Not Added Yet"}</p><div className="sample-stock-label">{stockLabel}</div></div></article>;
      })}</div> : <div className="profile-placeholder"><Pill size={18}/><span><b>Not Added Yet</b><small>No public medicine listings are available for this pharmacy.</small></span></div>}
      <p className="stock-disclaimer">Medicine availability may change. Please contact the pharmacy to confirm availability before visiting. No online medicine ordering is available.</p>
      {firstPharmacy && <Link href={`/store/${firstPharmacy.slug}`} className="inline-link">View full medicine catalogue <ArrowRight size={16}/></Link>}
    </div></section>

    <section className="public-section contact-section" id="contact"><div className="site-container contact-panel">
      <div><span className="section-eyebrow">CONTACT YOUR PHARMACY</span><h2>We’re here to help.</h2><p>Contact details below come from the published pharmacy profile.</p></div>
      <div className="contact-placeholder-list"><p><MapPin/> <span>Store address <b>{firstPharmacy ? [firstPharmacy.shop_number,firstPharmacy.address,firstPharmacy.street_area,firstPharmacy.city,firstPharmacy.district,firstPharmacy.state,firstPharmacy.postal_code].filter(Boolean).join(", ") || "Not Added Yet" : "Not Added Yet"}</b></span></p><p><Phone/> <span>Phone number <b>{firstPharmacy?.phone || "Not Added Yet"}</b></span></p><p><Clock3/> <span>Opening hours <b>{firstPharmacy?.opening_hours && (firstPharmacy.opening_hours.opening_time || firstPharmacy.opening_hours.closing_time) ? `${firstPharmacy.opening_hours.opening_time || "Not Added Yet"} – ${firstPharmacy.opening_hours.closing_time || "Not Added Yet"}` : "Not Added Yet"}</b></span></p></div>
    </div></section>

    {pharmacies.length > 1 && <section className="public-section"><div className="site-container"><div className="section-heading-row"><div><span className="section-eyebrow">PUBLISHED PHARMACIES</span><h2>Find a pharmacy.</h2></div></div><div className="sample-medicine-grid">{pharmacies.map((pharmacy) => <article className="sample-medicine-card" key={pharmacy.id}><div className="sample-product-art mint"><span><Pill size={30}/></span><small>PHARMACY</small></div><div className="sample-product-info"><h3>{pharmacy.display_name || pharmacy.name}</h3><p>{[pharmacy.city,pharmacy.state].filter(Boolean).join(", ") || "Address: Not Added Yet"}</p><Link href={`/store/${pharmacy.slug}`} className="inline-link">View pharmacy <ArrowRight size={16}/></Link></div></article>)}</div></div></section>}

    <footer className="public-footer"><div className="site-container footer-content"><Link href="/" className="site-brand footer-brand"><span className="brand-symbol"><Pill size={21}/></span><span>Medical<span>Stock</span><small>YOUR LOCAL PHARMACY</small></span></Link><p>© {new Date().getFullYear()} Medical Stock. All rights reserved.</p><Link href="/owner/login">Pharmacy owner? <ChevronRight size={15}/></Link></div><div className="footer-disclaimer">Medicine information is for general reference only and is not medical advice. Always consult a qualified healthcare professional. Prescription medicines are supplied only in accordance with applicable rules.</div></footer>
  </main>;
}
