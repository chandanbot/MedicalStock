"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email,setEmail]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage("");
    try{
      const supabase=createClient();
      const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});
      if(error) throw error;
      setMessage("If an account exists for this email, a password reset link will be sent.");
    }catch(error){setMessage(error instanceof Error?error.message:"Unable to request password reset.");}
    finally{setBusy(false);}
  }
  return <main className="section soft" style={{minHeight:"100vh"}}><div className="container" style={{maxWidth:480}}>
    <Link className="brand" href="/"><span className="mark">✚</span>Medical Stock</Link>
    <section className="contact" style={{marginTop:28}}><h1 style={{fontSize:30,marginTop:0}}>Forgot password?</h1><p>Enter your account email and we’ll request a secure reset link.</p>
      <form onSubmit={submit} style={{display:"grid",gap:14,marginTop:22}}><label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} style={{display:"block",width:"100%",padding:12,marginTop:7,border:"1px solid #d8e6dd",borderRadius:10}}/></label><button className="btn" disabled={busy}>{busy?"Sending…":"Send reset link"}</button></form>
      {message&&<p role="status" style={{marginTop:16}}>{message}</p>}<p style={{marginTop:18}}><Link href="/login" style={{color:"#137a53",fontWeight:700}}>Back to login</Link></p>
    </section>
  </div></main>;
}
