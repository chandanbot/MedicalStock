import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, LayoutDashboard, LogOut, Pill, ShieldCheck, Store, UserRound, Stethoscope, Boxes , QrCode} from "lucide-react";
import PharmacistManagement from "./pharmacist-management";

export default async function RegisteredPharmacistPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/owner/login");

  const { data: pharmacy, error: pharmacyError } = await supabase.from("pharmacies")
    .select("id,name,slug").eq("owner_user_id", user.id)
    .order("created_at", { ascending: true }).limit(1).maybeSingle();
  if (pharmacyError) throw new Error("Pharmacy information could not be loaded.");

  const { data: pharmacists, error: pharmacistError } = pharmacy
    ? await supabase.from("pharmacists").select("*").eq("pharmacy_id", pharmacy.id).order("full_name")
    : { data: [], error: null };
  if (pharmacistError) throw new Error("Pharmacist records could not be loaded.");

  return <main className="owner-dashboard-shell">
    <aside className="owner-sidebar">
      <Link href="/" className="site-brand sidebar-brand"><span className="brand-symbol"><Pill size={21}/></span><span>Medical<span>Stock</span><small>OWNER PORTAL</small></span></Link>
      <span className="sidebar-label">WORKSPACE</span>
      <nav className="sidebar-nav">
        <Link href="/owner/dashboard"><LayoutDashboard size={18}/> Overview</Link>
        <Link href="/owner/dashboard/profile"><Store size={18}/> Medical Store Profile</Link>
        <Link className="active" href="/owner/dashboard/pharmacist"><Stethoscope size={18}/> Registered Pharmacist</Link>
        <Link href="/owner/dashboard/medicines"><Pill size={18}/> Medicine Management</Link><Link href="/owner/dashboard/stock"><Boxes size={18}/> Stock Management</Link><Link href="/owner/dashboard/qr-code"><QrCode size={18}/> QR Code</Link><Link href="/dashboard"><Pill size={18}/> Store management</Link>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-security"><ShieldCheck size={18}/><span><b>Protected workspace</b><small>Signed in as owner</small></span></div>
        <form action="/auth/signout" method="post"><button className="sidebar-signout" type="submit"><LogOut size={17}/> Sign out</button></form>
      </div>
    </aside>
    <section className="owner-main profile-main">
      <header className="owner-topbar"><div><span className="section-eyebrow">OWNER WORKSPACE</span><h1>Registered Pharmacist</h1></div><Link href="/owner/dashboard" className="profile-back-link"><ArrowLeft size={15}/> Dashboard</Link></header>
      <div className="profile-page-intro"><span className="section-eyebrow">PROFESSIONAL TEAM RECORDS</span><h2>{pharmacy?.name ?? "Your pharmacy"}</h2><p>Add pharmacist credentials and employment details. Profiles appear publicly only after independent verification and owner approval for public display.</p></div>
      {pharmacy ? <PharmacistManagement pharmacyId={pharmacy.id} initialPharmacists={pharmacists ?? []}/> :
        <section className="pharmacist-empty"><UserRound size={34}/><h3>Medical store profile is not added yet.</h3><p>Create your pharmacy profile before registering pharmacists.</p><Link href="/owner/dashboard/profile" className="button-primary">Create store profile</Link></section>}
      <p className="owner-dashboard-foot">Medical Stock · Pharmacist management</p>
    </section>
  </main>;
}
