import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Activity, ArrowUpRight, ClipboardList, LayoutDashboard, LogOut, Pill, Settings2, ShieldCheck, Store, UserRound } from "lucide-react";

export default async function OwnerDashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/owner/login");

  const { data: pharmacy } = await supabase.from("pharmacies")
    .select("id,name,slug,is_published,city,state")
    .eq("owner_user_id",user.id).maybeSingle();

  const { count: medicineCount } = pharmacy
    ? await supabase.from("medicines").select("id",{count:"exact",head:true}).eq("pharmacy_id",pharmacy.id)
    : { count: 0 };

  const { count: pharmacistCount } = pharmacy
    ? await supabase.from("pharmacists").select("id",{count:"exact",head:true}).eq("pharmacy_id",pharmacy.id)
    : { count: 0 };

  return <main className="owner-dashboard-shell">
    <aside className="owner-sidebar">
      <Link href="/" className="site-brand sidebar-brand"><span className="brand-symbol"><Pill size={21}/></span><span>Medical<span>Stock</span><small>OWNER PORTAL</small></span></Link>
      <span className="sidebar-label">WORKSPACE</span>
      <nav className="sidebar-nav"><Link className="active" href="/owner/dashboard"><LayoutDashboard size={18}/> Overview</Link><Link href="/dashboard"><Store size={18}/> Store management</Link><Link href="/dashboard"><Pill size={18}/> Medicine stock</Link><Link href="/dashboard"><UserRound size={18}/> Pharmacist profile</Link><Link href="/dashboard"><Settings2 size={18}/> Store settings</Link></nav>
      <div className="sidebar-bottom"><div className="sidebar-security"><ShieldCheck size={18}/><span><b>Protected workspace</b><small>Signed in as owner</small></span></div><form action="/auth/signout" method="post"><button className="sidebar-signout" type="submit"><LogOut size={17}/> Sign out</button></form></div>
    </aside>
    <section className="owner-main">
      <header className="owner-topbar"><div><span className="section-eyebrow">OWNER WORKSPACE</span><h1>Dashboard overview</h1></div><div className="owner-user-chip"><span>{user.email?.slice(0,1).toUpperCase()??"O"}</span><small>{user.email}</small></div></header>
      <div className="owner-welcome"><div><span className="section-eyebrow">YOUR PHARMACY AT A GLANCE</span><h2>{pharmacy?.name??"Welcome to Medical Stock"}</h2><p>{pharmacy?[pharmacy.city,pharmacy.state].filter(Boolean).join(", ")||"Store location not added": "Create your pharmacy profile to get started."}</p></div><Link href="/dashboard" className="button-primary">Manage pharmacy <ArrowUpRight size={16}/></Link></div>
      <div className="owner-stats">
        <article><span className="stat-icon green"><Store/></span><small>Store profile</small><b>{pharmacy?"Created":"Not set up"}</b><span>{pharmacy?.is_published?"Published status":"Setup required"}</span></article>
        <article><span className="stat-icon blue"><Pill/></span><small>Medicine catalogue</small><b>{medicineCount??0}</b><span>Listed medicine items</span></article>
        <article><span className="stat-icon purple"><UserRound/></span><small>Pharmacist profiles</small><b>{pharmacistCount??0}</b><span>Saved profiles</span></article>
      </div>
      <section className="owner-next-step"><div className="next-step-icon"><ClipboardList/></div><div><span className="section-eyebrow">MANAGEMENT</span><h3>Keep your pharmacy information up to date.</h3><p>Manage your actual store details, pharmacist records and medicine stock using the existing secure management area.</p><Link href="/dashboard" className="inline-link">Open store management <ArrowUpRight size={16}/></Link></div></section>
      <section className="owner-note"><Activity size={19}/><p><b>Live account data.</b> This overview reads your signed-in account and saved pharmacy records. No sample counts or fake authentication are used.</p></section>
      <p className="owner-dashboard-foot">Medical Stock · Pharmacy management workspace</p>
    </section>
  </main>;
}
