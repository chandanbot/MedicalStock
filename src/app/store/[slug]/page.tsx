import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MedicineSearch from "./medicine-search";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({params}:PageProps):Promise<Metadata>{
  const {slug}=await params;
  const supabase=await createClient();
  const {data}=await supabase.from("pharmacies").select("name,public_description").eq("slug",slug).eq("is_published",true).maybeSingle();
  return publicPageMetadata(data?.name ? data.name+" Pharmacy" : "Pharmacy Information",data?.public_description||"View published pharmacy information and medicine availability.",`/store/${encodeURIComponent(slug)}`);
}

export default async function PublicPharmacyPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: pharmacy } = await supabase
    .from("pharmacies")
    .select("id,name,slug,address,city,state,postal_code,phone,opening_hours,public_description,updated_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!pharmacy) notFound();

  const { data: pharmacists } = await supabase.from("pharmacists")
    .select("id,full_name,qualification,registration_number,council_name,registration_council,photo_url,availability_note,working_days,working_hours,current_availability,verification_status")
    .eq("pharmacy_id", pharmacy.id).eq("is_profile_public", true).eq("verification_status", "verified").order("full_name");

  const { data: publication } = await supabase.from("medicine_publication_history")
    .select("id,published_at").eq("pharmacy_id",pharmacy.id).order("published_at",{ascending:false}).limit(1).maybeSingle();
  const { data: medicines } = publication ? await supabase.from("medicine_publication_items")
    .select("id,medicine_name,brand_name,generic_name,manufacturer,strength,dosage_form,category,availability_status,last_updated_at")
    .eq("publication_id",publication.id).order("medicine_name") : {data:[]};
  const lastUpdated = publication?.published_at ? new Date(publication.published_at).getTime() : 0;

  return <>
    <header><div className="container nav">
      <Link className="brand" href="/"><span className="mark">✚</span>MedicalStock</Link>
      <a className="secondary" href="#contact">Contact store</a>
    </div></header>
    <main>
      <section className="hero"><div className="container hero-grid">
        <div><span className="tag">Local pharmacy</span><h1>{pharmacy.name}</h1>
          <p>{pharmacy.public_description || "Your neighbourhood pharmacy. Contact the store to confirm medicine availability and opening hours."}</p>
          <div className="actions"><a className="btn" href="#medicines">Check medicine list</a>{pharmacy.phone && <a className="secondary" href={`tel:${pharmacy.phone}`}>Call pharmacy</a>}</div>
        </div>
        <aside className="hero-card"><div className="symbol">🏥</div><h2>Store information</h2>
          <p>{[pharmacy.address,pharmacy.city,pharmacy.state,pharmacy.postal_code].filter(Boolean).join(", ") || "Address not provided"}</p>
          {pharmacy.phone && <p style={{marginTop:12}}>Phone: {pharmacy.phone}</p>}
        </aside>
      </div></section>
      <section className="section soft" id="pharmacists"><div className="container">
        <div className="heading"><h2>Verified pharmacist information</h2><p>Only profiles marked public and verified are displayed. Confirm availability directly with the store.</p></div>
        {pharmacists?.length ? <div className="cards">{pharmacists.map(person=><article className="card" key={person.id}>{person.photo_url ? <img src={person.photo_url} alt={person.full_name+" — registered pharmacist"} loading="lazy" decoding="async" style={{width:76,height:76,borderRadius:"50%",objectFit:"cover"}}/> : <div className="symbol">👨‍⚕️</div>}<h3>{person.full_name}</h3><p>{[person.qualification,person.registration_number && `Registration: ${person.registration_number}`,person.registration_council || person.council_name].filter(Boolean).join(" · ") || "Professional details not provided"}</p>{person.current_availability && <p>Availability: {person.current_availability}</p>}{(person.working_days || person.working_hours) && <p>Working hours: {[person.working_days,person.working_hours].filter(Boolean).join(" · ")}</p>}</article>)}</div> : <p className="notice">Pharmacist information has not been added yet.</p>}
      </div></section>
      <section className="section" id="medicines"><div className="container">
        <div className="heading"><h2>Medicine availability</h2><p>Search the store&apos;s public medicine catalogue. Availability can change; contact the pharmacy before visiting.</p></div>
        <MedicineSearch medicines={(medicines ?? []).map(item => ({id:item.id,name:item.medicine_name,brand:item.brand_name,generic:item.generic_name,manufacturer:item.manufacturer,strength:item.strength,form:item.dosage_form,category:item.category,status:item.availability_status,lastUpdated:item.last_updated_at}))}/>
        <div className="notice">Medicine availability may change. Please contact the pharmacy to confirm availability before visiting. No online medicine ordering is available. Prescription medicines are dispensed only in accordance with applicable Indian requirements.</div>
        {lastUpdated > 0 && <p style={{color:"#66756e",fontSize:12,marginTop:14}}>Last published stock update: {new Date(lastUpdated).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p>}
      </div></section>
      <section className="section soft" id="contact"><div className="container contact-grid">
        <div className="heading"><h2>Contact {pharmacy.name}</h2><p>Confirm stock, prices and opening hours directly with the pharmacy.</p></div>
        <article className="contact"><h3>Store contact</h3>
          <p>{[pharmacy.address,pharmacy.city,pharmacy.state,pharmacy.postal_code].filter(Boolean).join(", ") || "Address not provided"}</p>
          {pharmacy.phone && <p style={{marginTop:10}}>Phone: <a href={`tel:${pharmacy.phone}`}>{pharmacy.phone}</a></p>}
          
        </article>
      </div></section>
    </main>
    <footer className="footer"><div className="container footer-row"><span>Powered by MedicalStock</span><span>Medicine information is subject to confirmation by the pharmacy.</span></div><nav className="footer-legal-links" aria-label="Legal links"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-and-conditions">Terms and Conditions</Link><Link href="/disclaimer">Medical Disclaimer</Link><Link href="/contact">Contact</Link></nav></footer>
  </>;
}
