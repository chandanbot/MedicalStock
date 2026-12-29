"use client";

import { FormEvent,useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage(){
 const router=useRouter();
 const [password,setPassword]=useState("");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage("");
  try{
   const supabase=createClient();
   const {error}=await supabase.auth.updateUser({password});
   if(error) throw error;
   setMessage("Password updated. Redirecting to your dashboard…");
   setTimeout(()=>router.push("/dashboard"),1000);
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to update password. Open the latest reset link from your email.");}
  finally{setBusy(false);}
 }
 return <main className="section soft" style={{minHeight:"100vh"}}><div className="container" style={{maxWidth:480}}>
  <Link className="brand" href="/"><span className="mark">✚</span>Medical Stock</Link>
  <section className="contact" style={{marginTop:28}}><h1 style={{fontSize:30,marginTop:0}}>Set a new password</h1><p>Choose a strong password for your owner account.</p>
   <form onSubmit={submit} style={{display:"grid",gap:14,marginTop:22}}><label>New password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} style={{display:"block",width:"100%",padding:12,marginTop:7,border:"1px solid #d8e6dd",borderRadius:10}}/></label><button className="btn" disabled={busy}>{busy?"Updating…":"Update password"}</button></form>
   {message&&<p role="status" style={{marginTop:16}}>{message}</p>}
  </section>
 </div></main>;
}
