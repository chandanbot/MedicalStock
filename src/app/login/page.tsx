"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/dashboard` }
        });
        if (error) throw error;
        setMessage("Account request created. Check your email to verify your address, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Google sign-in could not start.");
      setBusy(false);
    }
  }

  return <main className="section soft" style={{minHeight:"100vh"}}>
    <div className="container" style={{maxWidth:480}}>
      <Link className="brand" href="/"><span className="mark">✚</span>Medical Stock</Link>
      <section className="contact" style={{marginTop:28}}>
        <h1 style={{fontSize:32,marginTop:0}}>{mode === "login" ? "Owner login" : "Create owner account"}</h1>
        <p>Sign in to manage your pharmacy website and medicine listings.</p>
        <form onSubmit={submit} style={{display:"grid",gap:14,marginTop:24}}>
          <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle}/></label>
          <label>Password<input required minLength={8} type="password" autoComplete={mode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle}/></label>
          <button className="btn" disabled={busy} type="submit">{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button>
        </form>
        <button className="secondary" disabled={busy} onClick={googleSignIn} style={{width:"100%",marginTop:12}}>Continue with Google</button>
        <p style={{marginTop:18}}>{mode==="login"?"New here?":"Already registered?"} <button onClick={()=>setMode(mode==="login"?"signup":"login")} style={{border:0,background:"none",color:"#137a53",fontWeight:700,cursor:"pointer"}}>{mode==="login"?"Create account":"Sign in"}</button></p>
        <p><Link href="/forgot-password" style={{color:"#137a53",fontWeight:700}}>Forgot password?</Link></p>
        {message && <p role="status" style={{background:"#f5faf7",padding:12,borderRadius:10,overflowWrap:"anywhere"}}>{message}</p>}
      </section>
      <p style={{fontSize:12,color:"#66756e",marginTop:18}}>Google sign-in must be enabled in Supabase Auth before use. New account verification depends on your Supabase email settings.</p>
    </div>
  </main>;
}

const fieldStyle: React.CSSProperties = {display:"block",width:"100%",padding:12,marginTop:7,border:"1px solid #d8e6dd",borderRadius:10,background:"white"};
