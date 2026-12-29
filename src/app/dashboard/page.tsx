import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addMedicine, createPharmacy, deleteMedicine, updateMedicineStock, updatePharmacy } from "./actions";
import PharmacistManager from "./pharmacist-manager";

type DashboardProps = {
  searchParams: Promise<{ success?: string; error?: string }>;
};

const inputStyle = {
  width: "100%", padding: 11, marginTop: 6, border: "1px solid #d8e6dd",
  borderRadius: 10, background: "white", color: "#17251f"
} as const;

const statusLabels: Record<string, string> = {
  in_stock: "In stock", low_stock: "Low stock",
  out_of_stock: "Out of stock", unknown: "Not updated"
};

const messages: Record<string, string> = {
  "store-created": "Store profile created successfully.",
  "store-updated": "Store profile updated successfully.",
  "medicine-added": "Medicine added successfully.",
  "stock-updated": "Stock status updated.",
  "medicine-deleted": "Medicine removed.",
  "invalid-store": "Please check the store details and try again.",
  "slug-taken": "This store URL is already taken. Choose another URL.",
  "store-save-failed": "Could not save the store profile.",
  "invalid-medicine": "Please check the medicine details.",
  "not-authorized": "You are not allowed to change this store.",
  "medicine-save-failed": "Could not save the medicine.",
  "stock-save-failed": "Medicine saved, but stock status could not be saved.",
  "invalid-stock": "Invalid stock status.",
  "medicine-not-found": "Medicine not found.",
  "stock-update-failed": "Could not update stock.",
  "medicine-delete-failed": "Could not delete the medicine.",
  "pharmacist-saved": "Pharmacist profile saved.",
  "pharmacist-deleted": "Pharmacist profile deleted.",
  "invalid-pharmacist": "Please check the pharmacist details.",
  "pharmacist-save-failed": "Could not save the pharmacist profile.",
  "pharmacist-delete-failed": "Could not delete the pharmacist profile."
};

export default async function DashboardPage({ searchParams }: DashboardProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const { data: pharmacy } = await supabase
    .from("pharmacies")
    .select("id,name,slug,is_published,phone,whatsapp,address,city,state,postal_code,public_description")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  const { data: pharmacists } = pharmacy
    ? await supabase.from("pharmacists").select("id,full_name,qualification,registration_number,council_name,photo_url,availability_note,is_profile_public").eq("pharmacy_id", pharmacy.id).order("full_name")
    : { data: [] };

  const { data: medicines } = pharmacy
    ? await supabase.from("medicines")
        .select("id,name,brand_name,generic_name,strength,dosage_form,medicine_stock(status,last_updated_at)")
        .eq("pharmacy_id", pharmacy.id)
        .order("name")
    : { data: [] };

  return <main className="section soft" style={{ minHeight: "100vh" }}>
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <Link className="brand" href="/"><span className="mark">✚</span>Medical Stock</Link>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: "#66756e", fontSize: 13 }}>{user.email}</span>
          <form action="/auth/signout" method="post"><button className="secondary">Sign out</button></form>
        </div>
      </div>

      <div className="heading" style={{ marginTop: 44 }}>
        <span className="tag">Owner dashboard</span>
        <h1 style={{ fontSize: 42 }}>Manage your pharmacy</h1>
        <p>Update your store profile, medicine catalogue and stock availability.</p>
      </div>

      {params.success && messages[params.success] && <p role="status" style={{ background: "#e4f6e9", color: "#17643f", padding: 13, borderRadius: 12 }}>{messages[params.success]}</p>}
      {params.error && messages[params.error] && <p role="alert" style={{ background: "#fff1ef", color: "#a3382b", padding: 13, borderRadius: 12 }}>{messages[params.error]}</p>}

      {!pharmacy ? <section className="contact" style={{ maxWidth: 760 }}>
        <h2 style={{ marginTop: 0 }}>Create your store profile</h2>
        <p>Enter your medical store details. You can add licence and pharmacist information in the next setup step.</p>
        <form action={createPharmacy} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14, marginTop: 22 }}>
          <label>Store name *<input name="name" required minLength={2} maxLength={120} placeholder="e.g. City Medical Stock" style={inputStyle}/></label>
          <label>Website URL name *<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" minLength={3} maxLength={60} placeholder="city-medical-store" style={inputStyle}/></label>
          <label>Phone number<input name="phone" maxLength={30} placeholder="Store contact number" style={inputStyle}/></label>
          <label>Address<input name="address" maxLength={300} placeholder="Shop / street address" style={inputStyle}/></label>
          <label>City<input name="city" maxLength={100} placeholder="City" style={inputStyle}/></label>
          <label>State<input name="state" defaultValue="Uttar Pradesh" maxLength={100} style={inputStyle}/></label>
          <label>PIN code<input name="postal_code" maxLength={12} placeholder="PIN code" style={inputStyle}/></label>
          <div style={{ gridColumn: "1 / -1" }}><button className="btn" type="submit">Save store profile</button></div>
        </form>
      </section> : <>
        <section className="cards" style={{ marginBottom: 26 }}>
          <article className="card"><div className="symbol">🏪</div><h3>{pharmacy.name}</h3><p>{[pharmacy.address, pharmacy.city, pharmacy.state, pharmacy.postal_code].filter(Boolean).join(", ") || "Address not added yet"}</p></article>
          <article className="card"><div className="symbol">💊</div><h3>{medicines?.length ?? 0} medicines</h3><p>Medicines currently listed in your catalogue.</p></article>
          <article className="card"><div className="symbol">🌐</div><h3>{pharmacy.is_published ? "Published" : "Not published"}</h3><p>Public store website status. Publishing controls will be added next.</p></article>
        </section>

        <section className="contact" style={{ marginBottom: 26 }}>
          <h2 style={{ marginTop: 0 }}>Store profile settings</h2>
          <p>Keep your public store details accurate. Only add information you are authorized to publish.</p>
          <form action={updatePharmacy} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14, marginTop: 20 }}>
            <input type="hidden" name="pharmacy_id" value={pharmacy.id}/>
            <label>Store name *<input name="name" required minLength={2} maxLength={120} defaultValue={pharmacy.name} style={inputStyle}/></label>
            <label>Website URL name *<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" minLength={3} maxLength={60} defaultValue={pharmacy.slug} style={inputStyle}/></label>
            <label>Phone number<input name="phone" maxLength={30} defaultValue={pharmacy.phone ?? ""} style={inputStyle}/></label>
            <label>WhatsApp number<input name="whatsapp" maxLength={30} defaultValue={pharmacy.whatsapp ?? ""} placeholder="Country code + number" style={inputStyle}/></label>
            <label>Address<input name="address" maxLength={300} defaultValue={pharmacy.address ?? ""} style={inputStyle}/></label>
            <label>City<input name="city" maxLength={100} defaultValue={pharmacy.city ?? ""} style={inputStyle}/></label>
            <label>State<input name="state" maxLength={100} defaultValue={pharmacy.state ?? "Uttar Pradesh"} style={inputStyle}/></label>
            <label>PIN code<input name="postal_code" maxLength={12} defaultValue={pharmacy.postal_code ?? ""} style={inputStyle}/></label>
            <label style={{ gridColumn: "1 / -1" }}>Public description<textarea name="public_description" maxLength={1000} rows={3} defaultValue={pharmacy.public_description ?? ""} placeholder="Short description of your pharmacy" style={inputStyle}/></label>
            <div style={{ gridColumn: "1 / -1" }}><button className="btn" type="submit">Save store details</button></div>
          </form>
          <p style={{fontSize:12,marginTop:14}}>Public page URL: <strong>/store/{pharmacy.slug}</strong>. It will become visible only after the store is published.</p>
        </section>

        <PharmacistManager pharmacyId={pharmacy.id} pharmacists={pharmacists ?? []} />

        <section className="contact" style={{ marginBottom: 26 }}>
          <h2 style={{ marginTop: 0 }}>Add a medicine</h2>
          <p>Enter product information and its current stock status. Avoid entering patient information.</p>
          <form action={addMedicine} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 13, marginTop: 20 }}>
            <input type="hidden" name="pharmacy_id" value={pharmacy.id}/>
            <label>Medicine name *<input name="name" required minLength={2} maxLength={160} placeholder="Medicine name" style={inputStyle}/></label>
            <label>Brand name<input name="brand_name" maxLength={120} placeholder="Brand" style={inputStyle}/></label>
            <label>Generic name<input name="generic_name" maxLength={120} placeholder="Generic name" style={inputStyle}/></label>
            <label>Manufacturer<input name="manufacturer" maxLength={120} placeholder="Manufacturer" style={inputStyle}/></label>
            <label>Strength<input name="strength" maxLength={80} placeholder="e.g. 500 mg" style={inputStyle}/></label>
            <label>Dosage form<input name="dosage_form" maxLength={80} placeholder="Tablet / syrup" style={inputStyle}/></label>
            <label>Pack size<input name="pack_size" maxLength={80} placeholder="e.g. 10 tablets" style={inputStyle}/></label>
            <label>Category<input name="category" maxLength={80} placeholder="e.g. General" style={inputStyle}/></label>
            <label>Stock status<select name="status" defaultValue="unknown" style={inputStyle}><option value="unknown">Not updated</option><option value="in_stock">In stock</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option></select></label>
            <div style={{ gridColumn: "1 / -1" }}><button className="btn" type="submit">Add medicine</button></div>
          </form>
        </section>

        <section className="contact">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h2 style={{ margin: 0 }}>Medicine catalogue</h2><span className="status">{medicines?.length ?? 0} items</span>
          </div>
          {!medicines?.length ? <p style={{ marginTop: 18 }}>No medicines added yet. Use the form above to add your first medicine.</p> :
            <div style={{ overflowX: "auto", marginTop: 18 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
                <thead><tr style={{ background: "#f5faf7" }}>{["Medicine","Details","Stock status","Actions"].map(label=><th key={label} style={{ padding: 12, borderBottom: "1px solid #e5eee9" }}>{label}</th>)}</tr></thead>
                <tbody>{medicines.map((medicine) => {
                  const stock = Array.isArray(medicine.medicine_stock) ? medicine.medicine_stock[0] : medicine.medicine_stock;
                  return <tr key={medicine.id}>
                    <td style={{ padding: 12, borderBottom: "1px solid #edf2ee", fontWeight: 700 }}>{medicine.name}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #edf2ee", color: "#66756e" }}>{[medicine.brand_name, medicine.generic_name, medicine.strength, medicine.dosage_form].filter(Boolean).join(" · ") || "—"}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #edf2ee" }}>
                      <form action={updateMedicineStock} style={{ display: "flex", gap: 7, minWidth: 190 }}>
                        <input type="hidden" name="medicine_id" value={medicine.id}/>
                        <select name="status" defaultValue={stock?.status ?? "unknown"} aria-label={`Stock status for ${medicine.name}`} style={{ ...inputStyle, marginTop: 0, padding: 8 }}>
                          {Object.entries(statusLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
                        </select>
                        <button className="secondary" type="submit" style={{ padding: "8px 11px" }}>Save</button>
                      </form>
                    </td>
                    <td style={{ padding: 12, borderBottom: "1px solid #edf2ee" }}>
                      <form action={deleteMedicine}><input type="hidden" name="medicine_id" value={medicine.id}/><button type="submit" className="secondary" style={{ color: "#a3382b", padding: "8px 11px" }}>Delete</button></form>
                    </td>
                  </tr>;
                })}</tbody>
              </table>
            </div>}
        </section>
      </>}
      <p style={{ marginTop: 24 }}><Link href="/" className="secondary">View public website</Link></p>
      <p style={{ color: "#66756e", fontSize: 12, marginTop: 18 }}>Stock information may change and should be verified before publication. This dashboard is an initial build and has not yet been production-tested.</p>
    </div>
  </main>;
}
