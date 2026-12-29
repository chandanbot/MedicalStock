import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowUpRight, ClipboardList, LayoutDashboard, LogOut, Pill, Settings2, ShieldCheck, Store, UserRound, Stethoscope, Boxes , QrCode} from "lucide-react";

type PharmacyRecord = {
  id: string; name: string; slug: string; is_published: boolean; address: string | null;
  city: string | null; state: string | null; postal_code: string | null; phone: string | null;
};

export default async function OwnerDashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/owner/login");

  const { data: pharmacies, error: pharmacyError } = await supabase.from("pharmacies")
    .select("id,name,slug,is_published,address,city,state,postal_code,phone")
    .eq("owner_user_id", user.id).order("created_at", { ascending: true });

  const stores = (pharmacies ?? []) as PharmacyRecord[];

  const storeDetails = await Promise.all(stores.map(async (pharmacy) => {
    const [licenceResult, pharmacistResult, medicineResult] = await Promise.all([
      supabase.from("pharmacy_licences")
        .select("id,licence_number,licence_type,issued_on,valid_until,verification_status")
        .eq("pharmacy_id", pharmacy.id).order("created_at", { ascending: false }),
      supabase.from("pharmacists")
        .select("id,full_name,qualification,registration_number,council_name,is_profile_public")
        .eq("pharmacy_id", pharmacy.id).order("full_name"),
      supabase.from("medicines")
        .select("id,name,is_listed,medicine_stock(status,quantity,last_updated_at)")
        .eq("pharmacy_id", pharmacy.id).order("name")
    ]);
    return { pharmacy, licences: licenceResult.data ?? [], pharmacists: pharmacistResult.data ?? [], medicines: medicineResult.data ?? [],
      loadError: Boolean(licenceResult.error || pharmacistResult.error || medicineResult.error) };
  }));

  const totalMedicines = storeDetails.reduce((total, store) => total + store.medicines.length, 0);
  const totalPharmacists = storeDetails.reduce((total, store) => total + store.pharmacists.length, 0);

  return <main className="owner-dashboard-shell">
    <aside className="owner-sidebar">
      <Link href="/" className="site-brand sidebar-brand"><span className="brand-symbol"><Pill size={21}/></span><span>Medical<span>Stock</span><small>OWNER PORTAL</small></span></Link>
      <span className="sidebar-label">WORKSPACE</span>
      <nav className="sidebar-nav"><Link className="active" href="/owner/dashboard"><LayoutDashboard size={18}/> Overview</Link><Link href="/owner/dashboard/profile"><Store size={18}/> Medical Store Profile</Link><Link href="/owner/dashboard/medicines"><Pill size={18}/> Medicine Management</Link><Link href="/owner/dashboard/stock"><Boxes size={18}/> Stock Management</Link><Link href="/owner/dashboard/qr-code"><QrCode size={18}/> QR Code</Link><Link href="/dashboard"><Pill size={18}/> Store management</Link><Link href="/owner/dashboard/pharmacist"><Stethoscope size={18}/> Registered Pharmacist</Link><Link href="/dashboard"><Settings2 size={18}/> Store settings</Link></nav>
      <div className="sidebar-bottom"><div className="sidebar-security"><ShieldCheck size={18}/><span><b>Protected workspace</b><small>Signed in as owner</small></span></div><form action="/auth/signout" method="post"><button className="sidebar-signout" type="submit"><LogOut size={17}/> Sign out</button></form></div>
    </aside>
    <section className="owner-main">
      <header className="owner-topbar"><div><span className="section-eyebrow">OWNER WORKSPACE</span><h1>Dashboard overview</h1></div><div className="owner-user-chip"><span>{user.email?.slice(0,1).toUpperCase() ?? "O"}</span><small>{user.email}</small></div></header>
      <div className="owner-welcome"><div><span className="section-eyebrow">YOUR PHARMACY AT A GLANCE</span><h2>{stores.length ? `${stores.length} pharmacy profile${stores.length === 1 ? "" : "s"}` : "Welcome to Medical Stock"}</h2><p>Signed-in owner: {user.email || user.id}</p></div><Link href="/dashboard" className="button-primary">Manage pharmacy <ArrowUpRight size={16}/></Link></div>
      {pharmacyError && <p role="alert" className="owner-note">Pharmacy records could not be loaded. Please refresh or contact support.</p>}
      <div className="owner-stats">
        <article><span className="stat-icon green"><Store/></span><small>Your stores</small><b>{stores.length}</b><span>Owned pharmacy records</span></article>
        <article><span className="stat-icon blue"><Pill/></span><small>Medicine catalogue</small><b>{totalMedicines}</b><span>Actual saved medicine records</span></article>
        <article><span className="stat-icon purple"><UserRound/></span><small>Pharmacist profiles</small><b>{totalPharmacists}</b><span>Actual saved profiles</span></article>
      </div>
      {!stores.length && !pharmacyError && <section className="owner-next-step"><div className="next-step-icon"><ClipboardList/></div><div><span className="section-eyebrow">STORE SETUP</span><h3>Pharmacy profile: Not Added Yet</h3><p>Create your store profile in the existing management page. No demo store or sample records are shown here.</p><Link href="/dashboard" className="inline-link">Open store management <ArrowUpRight size={16}/></Link></div></section>}
      {storeDetails.map(({ pharmacy, licences, pharmacists, medicines, loadError }) => <section className="owner-store-card" key={pharmacy.id}>
        <div className="owner-store-heading"><div><span className="section-eyebrow">PHARMACY RECORD</span><h2>{pharmacy.name}</h2><p>{[pharmacy.address, pharmacy.city, pharmacy.state, pharmacy.postal_code].filter(Boolean).join(", ") || "Not Added Yet"}</p></div><span className="status">{pharmacy.is_published ? "Published" : "Not published"}</span></div>
        <div className="owner-detail-grid">
          <article><h3><Store size={17}/> Store details</h3><p><b>Address:</b> {[pharmacy.address, pharmacy.city, pharmacy.state, pharmacy.postal_code].filter(Boolean).join(", ") || "Not Added Yet"}</p><p><b>Phone:</b> {pharmacy.phone || "Not Added Yet"}</p><p><b>Public status:</b> {pharmacy.is_published ? "Published" : "Not published"}</p></article>
          <article><h3><ShieldCheck size={17}/> Licence information</h3>{licences.length ? licences.map((licence) => <div key={licence.id} className="owner-record"><p><b>Licence number:</b> {licence.licence_number}</p><p><b>Type:</b> {licence.licence_type || "Not Added Yet"}</p><p><b>Validity:</b> {licence.valid_until || "Not Added Yet"}</p><p><b>Verification:</b> {licence.verification_status}</p></div>) : <p>Not Added Yet</p>}<small>Private licence documents are not displayed here or on the public website.</small></article>
          <article><h3><UserRound size={17}/> Pharmacist information</h3>{pharmacists.length ? pharmacists.map((person) => <div key={person.id} className="owner-record"><p><b>{person.full_name}</b></p><p>{person.qualification || "Qualification: Not Added Yet"}</p><p>Registration: {person.registration_number || "Not Added Yet"}</p><p>Council: {person.council_name || "Not Added Yet"}</p><p>Public profile: {person.is_profile_public ? "Yes" : "No"}</p></div>) : <p>Not Added Yet</p>}</article>
        </div>
        <div className="owner-stock-section"><h3><Pill size={17}/> Medicine stock ({medicines.length})</h3>{medicines.length ? <div className="owner-stock-list">{medicines.map((medicine) => { const stock = Array.isArray(medicine.medicine_stock) ? medicine.medicine_stock[0] : medicine.medicine_stock; return <div key={medicine.id}><span><b>{medicine.name}</b><small>{medicine.is_listed ? "Listed" : "Hidden from public"}</small></span><span>Status: {stock?.status || "Not Added Yet"}<small>Quantity: {stock?.quantity === null || stock?.quantity === undefined ? "Not Added Yet" : stock.quantity}</small></span><span>Updated: {stock?.last_updated_at ? new Date(stock.last_updated_at).toLocaleString("en-IN") : "Not Added Yet"}</span></div>; })}</div> : <p>Not Added Yet</p>}</div>
        {loadError && <p role="alert" className="owner-load-warning">Some pharmacy details could not be loaded. Values above may be incomplete.</p>}
        <div className="owner-store-actions"><Link href={`/store/${pharmacy.slug}`} className="inline-link">View public page <ArrowUpRight size={16}/></Link><Link href="/dashboard" className="button-primary">Manage this pharmacy <ArrowUpRight size={16}/></Link></div>
      </section>)}
      <section className="owner-note"><ShieldCheck size={19}/><p><b>Account isolation.</b> Pharmacy records are selected using the authenticated Supabase user ID. Related records are loaded only for those pharmacy IDs; database RLS remains the final access-control layer.</p></section>
      <p className="owner-dashboard-foot">Medical Stock · Pharmacy management workspace</p>
    </section>
  </main>;
}
