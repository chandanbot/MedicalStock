"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, Pill, ShieldCheck } from "lucide-react";

export default function OwnerLoginPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.replace("/owner/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="owner-auth-page">
    <div className="owner-auth-top"><Link href="/" className="site-brand"><span className="brand-symbol"><Pill size={22}/></span><span>Medical<span>Stock</span><small>PHARMACY MANAGEMENT</small></span></Link><Link href="/" className="back-home"><ArrowLeft size={15}/> Back to website</Link></div>
    <div className="owner-auth-layout">
      <section className="owner-auth-intro"><span className="section-eyebrow">PHARMACY OWNER PORTAL</span><h1>Your pharmacy.<br/><em>Managed simply.</em></h1><p>Sign in to manage your store profile, pharmacist information and medicine stock.</p><div className="auth-trust"><ShieldCheck/><span>Secure sign-in powered by your configured Supabase Auth project.</span></div></section>
      <section className="owner-auth-card"><div className="auth-icon"><LockKeyhole size={23}/></div><span className="section-eyebrow">WELCOME BACK</span><h2>Owner sign in</h2><p>Enter your registered owner account details.</p>
        <form onSubmit={handleSubmit} className="owner-login-form">
          <label>Email address<span className="input-with-icon"><Mail size={17}/><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></span></label>
          <label>Password<span className="input-with-icon"><LockKeyhole size={17}/><input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/></span></label>
          <button className="button-primary owner-submit" disabled={busy} type="submit">{busy?"Signing in…":"Sign in to dashboard"} <ArrowRight size={17}/></button>
        </form>
        {message&&<p role="alert" className="auth-message">{message}</p>}
        <div className="auth-help"><span>New owner account setup is handled through the existing authentication process.</span><Link href="/login">Open account registration / recovery</Link></div>
      </section>
    </div>
    <p className="auth-footnote">Your account is authenticated by Supabase. This page does not create a demo session or bypass authentication.</p>
  </main>;
}
