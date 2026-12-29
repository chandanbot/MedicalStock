"use client";

import { useState } from "react";
import { deletePharmacist, savePharmacist } from "./actions";

type Pharmacist = {
  id: string; full_name: string; qualification: string | null;
  registration_number: string | null; council_name: string | null;
  photo_url: string | null; availability_note: string | null;
  is_profile_public: boolean;
};

const fieldStyle = {
  width: "100%", padding: 11, marginTop: 6, border: "1px solid #d8e6dd",
  borderRadius: 10, background: "white", color: "#17251f"
} as const;

export default function PharmacistManager({ pharmacyId, pharmacists }: { pharmacyId: string; pharmacists: Pharmacist[] }) {
  const [editing, setEditing] = useState<Pharmacist | null>(null);
  return <section className="contact" style={{ marginBottom: 26 }}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
      <div><h2 style={{marginTop:0}}>Registered pharmacist profiles</h2><p>Add accurate details only. Public visibility is optional.</p></div>
      {editing && <button type="button" className="secondary" onClick={()=>setEditing(null)}>Cancel edit</button>}
    </div>
    <form action={savePharmacist} key={editing?.id ?? "new"} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:13,marginTop:18}}>
      <input type="hidden" name="pharmacy_id" value={pharmacyId}/>
      {editing && <input type="hidden" name="pharmacist_id" value={editing.id}/>}
      <label>Full name *<input name="full_name" required minLength={2} maxLength={120} defaultValue={editing?.full_name ?? ""} placeholder="Pharmacist full name" style={fieldStyle}/></label>
      <label>Qualification<input name="qualification" maxLength={120} defaultValue={editing?.qualification ?? ""} placeholder="e.g. D.Pharm / B.Pharm" style={fieldStyle}/></label>
      <label>Registration number<input name="registration_number" maxLength={100} defaultValue={editing?.registration_number ?? ""} style={fieldStyle}/></label>
      <label>Pharmacy council<input name="council_name" maxLength={160} defaultValue={editing?.council_name ?? ""} placeholder="Registration council" style={fieldStyle}/></label>
      <label>Photo URL<input name="photo_url" type="url" maxLength={500} defaultValue={editing?.photo_url ?? ""} placeholder="https://..." style={fieldStyle}/></label>
      <label>Availability note<input name="availability_note" maxLength={300} defaultValue={editing?.availability_note ?? ""} placeholder="e.g. Store hours; confirm directly" style={fieldStyle}/></label>
      <label style={{display:"flex",alignItems:"center",gap:9}}><input type="checkbox" name="is_profile_public" defaultChecked={editing?.is_profile_public ?? false}/> Show profile on public store page</label>
      <div style={{gridColumn:"1 / -1"}}><button className="btn" type="submit">{editing ? "Update pharmacist" : "Add pharmacist"}</button></div>
    </form>
    <div style={{display:"grid",gap:12,marginTop:24}}>
      {pharmacists.length === 0 ? <p>No pharmacist profile added yet.</p> : pharmacists.map(person=><article key={person.id} style={{border:"1px solid #e5eee9",borderRadius:12,padding:14,display:"flex",justifyContent:"space-between",gap:14,flexWrap:"wrap"}}>
        <div><strong>{person.full_name}</strong><p style={{margin:"5px 0",color:"#66756e",fontSize:13}}>{[person.qualification,person.registration_number && `Reg. ${person.registration_number}`,person.council_name].filter(Boolean).join(" · ") || "Details not added"}</p><span className="status">{person.is_profile_public ? "Public profile" : "Private profile"}</span></div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}><button type="button" className="secondary" onClick={()=>setEditing(person)}>Edit</button><form action={deletePharmacist}><input type="hidden" name="pharmacy_id" value={pharmacyId}/><input type="hidden" name="pharmacist_id" value={person.id}/><button className="secondary" type="submit" style={{color:"#a3382b"}}>Delete</button></form></div>
      </article>)}
    </div>
    <p style={{fontSize:12,color:"#66756e",marginTop:16}}>Registration information is owner-entered and is not independently verified by MedicalStock. Do not mark a person as registered unless the details are accurate.</p>
  </section>;
}
