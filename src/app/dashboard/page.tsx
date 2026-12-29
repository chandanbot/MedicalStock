import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const { data: pharmacy } = await supabase
    .from("pharmacies")
    .select("id,name,slug,is_published")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  return <main className="section soft" style={{minHeight:"100vh"}}>
    <div className="container">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
        <a className="brand" href="/"><span className="mark">✚</span>MedicalStock</a>
        <form action="/auth/signout" method="post"><button className="secondary">Sign out</button></form>
      </div>
      <div className="heading" style={{marginTop:48}}><span className="tag">Owner dashboard</span><h1 style={{fontSize:42}}>Welcome back</h1><p>Signed in as {user.email}. Your pharmacy tools will appear here.</p></div>
      <div className="cards">
        <article className="card"><div className="symbol">🏪</div><h3>Store profile</h3><p>{pharmacy?.name ?? "No pharmacy profile created yet."}</p></article>
        <article className="card"><div className="symbol">💊</div><h3>Medicine catalogue</h3><p>Manage medicine names, categories and availability.</p></article>
        <article className="card"><div className="symbol">📊</div><h3>Stock updates</h3><p>Review and publish your latest stock information.</p></article>
      </div>
      {!pharmacy&&<div className="notice">Your account is signed in, but no pharmacy profile is linked yet. The next setup step will add the store profile creation workflow.</div>}
      <p style={{marginTop:24}}><Link href="/" className="secondary">View public website</Link></p>
    </div>
  </main>;
}
