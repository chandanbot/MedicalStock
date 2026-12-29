"use client";

import { ChangeEvent, FormEvent, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Camera, CheckCircle2, FileLock2, LoaderCircle, Plus, Save, ShieldAlert, Trash2, UploadCloud, UserRound } from "lucide-react";

type Pharmacist = {
  id: string; pharmacy_id: string; full_name: string; qualification: string | null;
  registration_number: string | null; council_name: string | null; photo_url: string | null;
  availability_note: string | null; is_profile_public: boolean; gender: string | null;
  date_of_birth: string | null; mobile_number: string | null; email_address: string | null;
  registration_council: string | null; registration_issued_on: string | null;
  registration_renewal_on: string | null; professional_experience: string | null;
  employment_status: string; joining_date: string | null; working_days: string | null;
  working_hours: string | null; current_availability: string | null;
  registration_certificate_path: string | null; qualification_certificate_path: string | null;
  verification_status: "pending" | "verified" | "rejected";
};
type FormValues = Omit<Pharmacist, "id" | "pharmacy_id" | "verification_status" | "created_at" | "updated_at">;
const blank: FormValues = {
  full_name:"",qualification:"",registration_number:"",council_name:"",photo_url:"",
  availability_note:"",is_profile_public:false,gender:"",date_of_birth:"",mobile_number:"",
  email_address:"",registration_council:"",registration_issued_on:"",registration_renewal_on:"",
  professional_experience:"",employment_status:"active",joining_date:"",working_days:"",
  working_hours:"",current_availability:"",registration_certificate_path:"",
  qualification_certificate_path:""
};

function Field({label,children,required=false}:{label:string;children:ReactNode;required?:boolean}) {
  return <label className="pharmacist-field"><span>{label}{required && <i> *</i>}</span>{children}</label>;
}

export default function PharmacistManagement({pharmacyId,initialPharmacists}:{pharmacyId:string;initialPharmacists:Pharmacist[]}) {
  const router=useRouter();
  const [people,setPeople]=useState(initialPharmacists);
  const [editing,setEditing]=useState<Pharmacist|null>(null);
  const [values,setValues]=useState<FormValues>(blank);
  const [photoFile,setPhotoFile]=useState<File|null>(null);
  const [registrationFile,setRegistrationFile]=useState<File|null>(null);
  const [qualificationFile,setQualificationFile]=useState<File|null>(null);
  const [photoPreview,setPhotoPreview]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [messageType,setMessageType]=useState<"success"|"error">("success");
  const [showForm,setShowForm]=useState(false);

  const completion=useMemo(()=>{
    const keys=["full_name","qualification","registration_number","registration_council","mobile_number","employment_status"];
    return Math.round(keys.filter(k=>String(values[k as keyof FormValues]??"").trim()).length/keys.length*100);
  },[values]);

  function update<K extends keyof FormValues>(key:K,value:FormValues[K]){setValues(old=>({...old,[key]:value}));}
  function startNew(){setEditing(null);setValues(blank);setPhotoFile(null);setRegistrationFile(null);setQualificationFile(null);setPhotoPreview("");setMessage("");setShowForm(true);}
  function startEdit(person:Pharmacist){
    setEditing(person);
    const next={...blank} as FormValues;
    (Object.keys(blank) as (keyof FormValues)[]).forEach(key=>{(next as Record<string,unknown>)[key]=person[key] ?? blank[key];});
    next.registration_council=person.registration_council||person.council_name||"";
    setValues(next);setPhotoFile(null);setRegistrationFile(null);setQualificationFile(null);setPhotoPreview(person.photo_url??"");setMessage("");setShowForm(true);
  }
  function handleFile(event:ChangeEvent<HTMLInputElement>,kind:"photo"|"registration"|"qualification"){
    const file=event.target.files?.[0];if(!file)return;
    const isPhoto=kind==="photo";
    const allowed=isPhoto?["image/jpeg","image/png","image/webp"]:["application/pdf","image/jpeg","image/png"];
    const limit=isPhoto?5:10;
    if(!allowed.includes(file.type)||file.size>limit*1024*1024){
      setMessage(isPhoto?"Photo must be JPG, PNG or WEBP and at most 5 MB.":"Certificate must be PDF, JPG or PNG and at most 10 MB.");
      setMessageType("error");event.target.value="";return;
    }
    if(kind==="photo"){setPhotoFile(file);setPhotoPreview(URL.createObjectURL(file));}
    if(kind==="registration")setRegistrationFile(file);
    if(kind==="qualification")setQualificationFile(file);
  }
  async function upload(bucket:string,path:string,file:File){
    const client=createClient();
    const {error}=await client.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type});
    if(error)throw error;
    return bucket==="pharmacy-public-assets"?client.storage.from(bucket).getPublicUrl(path).data.publicUrl:path;
  }
  async function post(profile:Record<string,unknown>,pharmacistId?:string){
    const response=await fetch("/api/owner/pharmacists",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"save",pharmacyId,pharmacistId,profile})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save pharmacist details.");
    return data.pharmacistId as string;
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setMessage("");
    if(values.mobile_number?.trim()){
      const digits=values.mobile_number.replace(/\D/g,"").length;
      if(digits<10||digits>15){setMessage("Mobile number must contain 10–15 digits.");setMessageType("error");return;}
    }
    if(values.email_address?.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email_address)){setMessage("Enter a valid email address.");setMessageType("error");return;}
    if((registrationFile&&editing?.registration_certificate_path)&&!window.confirm("Replace the existing registration certificate?"))return;
    if((qualificationFile&&editing?.qualification_certificate_path)&&!window.confirm("Replace the existing qualification certificate?"))return;
    setBusy(true);
    try{
      const profile:Record<string,unknown>={...values};
      const uploadKey=editing?.id??crypto.randomUUID();
      if(photoFile)profile.photo_url=await upload("pharmacy-public-assets",`${pharmacyId}/pharmacists/${uploadKey}/photo/${crypto.randomUUID()}`,photoFile);
      if(registrationFile)profile.registration_certificate_path=await upload("pharmacist-private-documents",`${pharmacyId}/pharmacists/${uploadKey}/registration/${crypto.randomUUID()}`,registrationFile);
      if(qualificationFile)profile.qualification_certificate_path=await upload("pharmacist-private-documents",`${pharmacyId}/pharmacists/${uploadKey}/qualification/${crypto.randomUUID()}`,qualificationFile);
      const id=await post(profile,editing?.id);
      setMessage("Pharmacist profile saved. Verification remains pending until an authorised reviewer updates it.");
      setMessageType("success");setShowForm(false);setEditing(null);setPhotoFile(null);setRegistrationFile(null);setQualificationFile(null);
      const refresh=await fetch("/api/owner/pharmacists?pharmacyId="+encodeURIComponent(pharmacyId));
      if(refresh.ok){const data=await refresh.json();setPeople(data.pharmacists??[]);}
      router.refresh();
    }catch(error){setMessage(error instanceof Error?error.message:"Unable to save pharmacist.");setMessageType("error");}
    finally{setBusy(false);}
  }
  async function remove(person:Pharmacist){
    if(!window.confirm(`Remove ${person.full_name} from this pharmacy? This cannot be undone.`))return;
    setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/owner/pharmacists",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"delete",pharmacyId,pharmacistId:person.id})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not remove pharmacist.");
      setPeople(old=>old.filter(p=>p.id!==person.id));setMessage("Pharmacist removed.");setMessageType("success");router.refresh();
    }catch(error){setMessage(error instanceof Error?error.message:"Unable to remove pharmacist.");setMessageType("error");}
    finally{setBusy(false);}
  }

  return <div className="pharmacist-management">
    <div className="pharmacist-toolbar"><div><span className="section-eyebrow">PHARMACY TEAM</span><h2>Registered Pharmacists</h2><p>Manage staff records, professional credentials and public profile visibility.</p></div><button className="button-primary" type="button" onClick={startNew}><Plus size={17}/> Add pharmacist</button></div>
    {message&&<div role={messageType==="error"?"alert":"status"} className={`pharmacist-message ${messageType}`}>{messageType==="success"?<CheckCircle2 size={17}/>:<ShieldAlert size={17}/>} {message}</div>}
    {showForm&&<form className="pharmacist-form" onSubmit={submit}>
      <div className="pharmacist-form-heading"><div><span className="section-eyebrow">{editing?"EDIT PROFILE":"NEW REGISTRATION"}</span><h3>{editing?"Update pharmacist details":"Add a pharmacist"}</h3></div><button type="button" className="secondary" onClick={()=>setShowForm(false)}>Cancel</button></div>
      <div className="pharmacist-completion"><div><span>Profile details completed</span><b>{completion}%</b></div><span className="pharmacist-progress"><i style={{width:`${completion}%`}}/></span></div>
      <section className="pharmacist-form-section"><h4>Personal information</h4><div className="pharmacist-fields">
        <Field label="Full name" required><input required minLength={2} maxLength={120} value={values.full_name} onChange={e=>update("full_name",e.target.value)} placeholder="Pharmacist full name"/></Field>
        <Field label="Gender"><select value={values.gender??""} onChange={e=>update("gender",e.target.value)}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></Field>
        <Field label="Date of birth"><input type="date" value={values.date_of_birth??""} onChange={e=>update("date_of_birth",e.target.value)}/></Field>
        <Field label="Mobile number"><input type="tel" value={values.mobile_number??""} onChange={e=>update("mobile_number",e.target.value)} placeholder="10-digit mobile number"/></Field>
        <Field label="Email address"><input type="email" value={values.email_address??""} onChange={e=>update("email_address",e.target.value)} placeholder="name@example.com"/></Field>
      </div><div className="pharmacist-file-grid">
        <label className="pharmacist-file"><Camera/><b>Profile photograph</b><small>JPG, PNG or WEBP · max 5 MB</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>handleFile(e,"photo")}/>{photoPreview&&<img src={photoPreview} alt="Pharmacist preview"/>}</label>
      </div></section>
      <section className="pharmacist-form-section"><h4>Professional information</h4><div className="pharmacist-fields">
        <Field label="Qualification"><select value={values.qualification??""} onChange={e=>update("qualification",e.target.value)}><option value="">Select qualification</option><option>D.Pharm</option><option>B.Pharm</option><option>Pharm.D</option><option>Other</option></select></Field>
        <Field label="Other qualification"><input value={values.qualification==="Other"?"":values.qualification??""} onChange={e=>update("qualification",e.target.value)} placeholder="Specify if other"/></Field>
        <Field label="Pharmacy council registration number"><input maxLength={100} value={values.registration_number??""} onChange={e=>update("registration_number",e.target.value)}/></Field>
        <Field label="Registration council / state"><input maxLength={160} value={values.registration_council??values.council_name??""} onChange={e=>{update("registration_council",e.target.value);update("council_name",e.target.value);}} placeholder="State Pharmacy Council"/></Field>
        <Field label="Registration issue date"><input type="date" value={values.registration_issued_on??""} onChange={e=>update("registration_issued_on",e.target.value)}/></Field>
        <Field label="Registration renewal / validity date"><input type="date" value={values.registration_renewal_on??""} onChange={e=>update("registration_renewal_on",e.target.value)}/></Field>
        <Field label="Professional experience"><input value={values.professional_experience??""} onChange={e=>update("professional_experience",e.target.value)} placeholder="e.g. 4 years"/></Field>
      </div></section>
      <section className="pharmacist-form-section"><h4>Employment information</h4><div className="pharmacist-fields">
        <Field label="Employment status"><select value={values.employment_status??"active"} onChange={e=>update("employment_status",e.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option><option value="on_leave">On leave</option><option value="contract">Contract</option></select></Field>
        <Field label="Joining date"><input type="date" value={values.joining_date??""} onChange={e=>update("joining_date",e.target.value)}/></Field>
        <Field label="Working days"><input value={values.working_days??""} onChange={e=>update("working_days",e.target.value)} placeholder="e.g. Monday–Saturday"/></Field>
        <Field label="Working hours"><input value={values.working_hours??""} onChange={e=>update("working_hours",e.target.value)} placeholder="e.g. 9:00 AM – 6:00 PM"/></Field>
        <Field label="Current availability"><select value={values.current_availability??""} onChange={e=>update("current_availability",e.target.value)}><option value="">Not specified</option><option>Available during listed hours</option><option>Temporarily unavailable</option><option>Contact store to confirm</option></select></Field>
        <Field label="Availability note"><input value={values.availability_note??""} onChange={e=>update("availability_note",e.target.value)} placeholder="Optional note"/></Field>
      </div></section>
      <section className="pharmacist-form-section"><h4>Verification & certificates</h4><div className="pharmacist-verification"><span className={`verification-pill ${editing?.verification_status??"pending"}`}>{editing?.verification_status??"pending"}</span><p>Verification is controlled separately. Saving this form never marks a pharmacist as verified.</p></div><div className="pharmacist-file-grid">
        <label className="pharmacist-file"><UploadCloud/><b>Registration certificate</b><small>Private · PDF, JPG or PNG · max 10 MB</small><input type="file" accept="application/pdf,image/jpeg,image/png" onChange={e=>handleFile(e,"registration")}/>{editing?.registration_certificate_path&&<small>Existing certificate uploaded</small>}{registrationFile&&<small>{registrationFile.name}</small>}</label>
        <label className="pharmacist-file"><FileLock2/><b>Qualification certificate</b><small>Private · PDF, JPG or PNG · max 10 MB</small><input type="file" accept="application/pdf,image/jpeg,image/png" onChange={e=>handleFile(e,"qualification")}/>{editing?.qualification_certificate_path&&<small>Existing certificate uploaded</small>}{qualificationFile&&<small>{qualificationFile.name}</small>}</label>
      </div><label className="pharmacist-public-toggle"><input type="checkbox" checked={values.is_profile_public} onChange={e=>update("is_profile_public",e.target.checked)}/> Allow verified profile details to appear publicly. Personal email, mobile and documents remain private.</label></section>
      <div className="pharmacist-form-footer"><span><ShieldAlert size={16}/> Verification stays <b>Pending</b> unless reviewed by an authorised verifier.</span><button className="button-primary" type="submit" disabled={busy}>{busy?<LoaderCircle className="spin"/>:<Save size={16}/>} {busy?"Saving…":"Save pharmacist"}</button></div>
    </form>}
    <div className="pharmacist-card-grid">{people.length?people.map(person=><article className="pharmacist-admin-card" key={person.id}>
      {person.photo_url?<img className="pharmacist-admin-photo" src={person.photo_url} alt={person.full_name}/>:<div className="pharmacist-admin-photo placeholder"><UserRound size={32}/></div>}
      <div className="pharmacist-admin-info"><div className="pharmacist-admin-title"><h3>{person.full_name}</h3><span className={`verification-pill ${person.verification_status}`}>{person.verification_status}</span></div><p>{person.qualification||"Qualification not added"}{person.registration_number? ` · Reg. ${person.registration_number}`:""}</p><small>{person.employment_status.replace("_"," ")} · {person.current_availability||"Availability not specified"}</small></div>
      <div className="pharmacist-admin-actions"><button type="button" className="secondary" onClick={()=>startEdit(person)}>Edit</button><button type="button" className="secondary danger" disabled={busy} onClick={()=>remove(person)}><Trash2 size={15}/> Remove</button></div>
    </article>):<div className="pharmacist-empty"><UserRound size={34}/><h3>No pharmacist information has been added yet.</h3><p>Add your first pharmacist to maintain professional and employment details securely.</p><button className="button-primary" type="button" onClick={startNew}><Plus size={16}/> Add pharmacist</button></div>}</div>
  </div>;
}
