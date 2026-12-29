import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, LayoutDashboard, LogOut, Pill, ShieldCheck, Store, Stethoscope, Boxes , QrCode} from "lucide-react";
import MedicalStoreProfileForm from "./profile-form";

export default async function MedicalStoreProfilePage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/owner/login");

  const { data: pharmacy, error } = await supabase.from("pharmacies")
    .select("id,name,slug,display_name,owner_full_name,phone,alternate_phone,email_address,address,shop_number,street_area,city,district,state,postal_code,google_maps_url,logo_url,banner_url,opening_hours,weekly_off,public_description,store_description")
    .eq("owner_user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("Your pharmacy profile could not be loaded. Please refresh and try again.");

  const { data: licence } = pharmacy
    ? await supabase.from("pharmacy_licences")
        .select("id,licence_number,licence_type,licence_holder_name,issued_on,valid_until,document_path")
        .eq("pharmacy_id", pharmacy.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };

  return <main className="owner-dashboard-shell">
    <aside className="owner-sidebar">
      <Link href="/" className="site-brand sidebar-brand"><span className="brand-symbol"><Pill size={21}/></span><span>Medical<span>Stock</span><small>OWNER PORTAL</small></span></Link>
      <span className="sidebar-label">WORKSPACE</span>
      <nav className="sidebar-nav">
        <Link href="/owner/dashboard"><LayoutDashboard size={18}/> Overview</Link>
        <Link className="active" href="/owner/dashboard/profile"><Store size={18}/> Medical Store Profile</Link>
        <Link href="/owner/dashboard/medicines"><Pill size={18}/> Medicine Management</Link><Link href="/owner/dashboard/stock"><Boxes size={18}/> Stock Management</Link><Link href="/owner/dashboard/qr-code"><QrCode size={18}/> QR Code</Link><Link href="/dashboard"><Pill size={18}/> Store management</Link>
        <Link href="/owner/dashboard/pharmacist"><Stethoscope size={18}/> Registered Pharmacist</Link>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-security"><ShieldCheck size={18}/><span><b>Protected workspace</b><small>Signed in as owner</small></span></div>
        <form action="/auth/signout" method="post"><button className="sidebar-signout" type="submit"><LogOut size={17}/> Sign out</button></form>
      </div>
    </aside>
    <section className="owner-main profile-main">
      <header className="owner-topbar"><div><span className="section-eyebrow">OWNER WORKSPACE</span><h1>Medical Store Profile</h1></div><Link href="/owner/dashboard" className="profile-back-link"><ArrowLeft size={15}/> Dashboard</Link></header>
      <div className="profile-page-intro"><span className="section-eyebrow">STORE IDENTITY & DETAILS</span><h2>Manage your pharmacy profile</h2><p>Update the information customers see on your public pharmacy page. Licence details and documents remain private.</p></div>
      <MedicalStoreProfileForm pharmacy={pharmacy} licence={licence} ownerEmail={user.email ?? "Owner account"}/>
      <p className="owner-dashboard-foot">Medical Stock · Pharmacy profile management</p>
    </section>
  </main>;
}
