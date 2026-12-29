"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle2, ImagePlus, LoaderCircle, Save, ShieldCheck, UploadCloud } from "lucide-react";

type Pharmacy = {
  id: string; name: string; slug: string; display_name?: string | null; owner_full_name?: string | null;
  phone?: string | null; alternate_phone?: string | null; email_address?: string | null;
  address?: string | null; shop_number?: string | null; street_area?: string | null; city?: string | null;
  district?: string | null; state?: string | null; postal_code?: string | null; google_maps_url?: string | null;
  logo_url?: string | null; banner_url?: string | null; opening_hours?: Record<string, unknown> | null;
  weekly_off?: string | null; public_description?: string | null; store_description?: string | null;
};
type Licence = {
  id: string; licence_number: string; licence_type: string | null; licence_holder_name?: string | null;
  issued_on: string | null; valid_until: string | null; document_path: string | null;
};
type Props = { pharmacy: Pharmacy | null; licence: Licence | null; ownerEmail: string; };

const inputFields = [
  ["name", "Registered medical store name", "text", true],
  ["display_name", "Display name", "text", false],
  ["owner_full_name", "Owner / licence holder full name", "text", false],
  ["phone", "Contact number", "tel", true],
  ["alternate_phone", "Alternate contact number", "tel", false],
  ["email_address", "Email address", "email", false],
  ["address", "Shop address", "text", true],
  ["shop_number", "Shop number", "text", false],
  ["street_area", "Street / area", "text", false],
  ["city", "City", "text", true],
  ["district", "District", "text", false],
  ["state", "State", "text", true],
  ["postal_code", "PIN code", "text", true],
  ["google_maps_url", "Google Maps location URL", "url", false],
] as const;

type FormValues = Record<(typeof inputFields)[number][0], string> & {
  licence_number: string; licence_type: string; licence_holder_name: string; issued_on: string;
  valid_until: string; opening_time: string; closing_time: string; weekly_off: string; store_description: string;
};

function initialValues(pharmacy: Pharmacy | null, licence: Licence | null): FormValues {
  const hours = pharmacy?.opening_hours ?? {};
  return {
    name: pharmacy?.name ?? "", display_name: pharmacy?.display_name ?? "", owner_full_name: pharmacy?.owner_full_name ?? "",
    phone: pharmacy?.phone ?? "", alternate_phone: pharmacy?.alternate_phone ?? "", email_address: pharmacy?.email_address ?? "",
    address: pharmacy?.address ?? "", shop_number: pharmacy?.shop_number ?? "", street_area: pharmacy?.street_area ?? "",
    city: pharmacy?.city ?? "", district: pharmacy?.district ?? "", state: pharmacy?.state ?? "Uttar Pradesh",
    postal_code: pharmacy?.postal_code ?? "", google_maps_url: pharmacy?.google_maps_url ?? "",
    licence_number: licence?.licence_number ?? "", licence_type: licence?.licence_type ?? "",
    licence_holder_name: licence?.licence_holder_name ?? "", issued_on: licence?.issued_on ?? "",
    valid_until: licence?.valid_until ?? "", opening_time: String(hours.opening_time ?? ""),
    closing_time: String(hours.closing_time ?? ""), weekly_off: pharmacy?.weekly_off ?? "",
    store_description: pharmacy?.store_description ?? pharmacy?.public_description ?? "",
  };
}

export default function MedicalStoreProfileForm({ pharmacy, licence, ownerEmail }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() => initialValues(pharmacy, licence));
  const [logoUrl, setLogoUrl] = useState(pharmacy?.logo_url ?? "");
  const [bannerUrl, setBannerUrl] = useState(pharmacy?.banner_url ?? "");
  const [licencePath, setLicencePath] = useState(licence?.document_path ?? "");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [licenceFile, setLicenceFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const completion = useMemo(() => {
    const required = ["name", "phone", "address", "city", "state", "postal_code"] as const;
    return Math.round(required.filter((key) => values[key].trim()).length / required.length * 100);
  }, [values]);

  function update(key: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>, kind: "logo" | "banner" | "licence") {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    const imageTypes = ["image/jpeg", "image/png", "image/webp"];
    const documentTypes = ["application/pdf", "image/jpeg", "image/png"];
    const allowed = kind === "licence" ? documentTypes : imageTypes;
    const maxBytes = kind === "licence" ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (!allowed.includes(file.type) || file.size > maxBytes) {
      setMessage(kind === "licence" ? "Licence file must be PDF/JPG/PNG and maximum 10 MB." : "Image must be JPG/PNG/WEBP and maximum 5 MB.");
      setMessageType("error");
      event.target.value = "";
      return;
    }
    setMessage("");
    if (kind === "logo") setLogoFile(file);
    if (kind === "banner") setBannerFile(file);
    if (kind === "licence") setLicenceFile(file);
  }

  async function uploadFile(client: ReturnType<typeof createClient>, bucket: string, pharmacyId: string, folder: string, file: File) {
    const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
    const path = `${pharmacyId}/${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await client.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type });
    if (error) throw error;
    if (bucket === "pharmacy-private-licences") return path;
    const { data } = client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const phonePattern = /^[+]?\\d[\\d\\s()-]{8,14}$/;
    if (!values.name.trim() || !values.phone.trim() || !values.address.trim() || !values.city.trim() || !values.state.trim() || !values.postal_code.trim()) {
      setMessage("Please complete all required fields: store name, contact number and full address."); setMessageType("error"); return;
    }
    if (!phonePattern.test(values.phone.trim()) || (values.alternate_phone.trim() && !phonePattern.test(values.alternate_phone.trim()))) {
      setMessage("Enter a valid 10–15 digit contact number."); setMessageType("error"); return;
    }
    if (!/^\d{6}$/.test(values.postal_code.trim())) {
      setMessage("PIN code must contain exactly 6 digits."); setMessageType("error"); return;
    }
    if (values.google_maps_url && !/^https?:\/\//i.test(values.google_maps_url)) {
      setMessage("Enter a valid Google Maps URL starting with https://."); setMessageType("error"); return;
    }
    if ((values.licence_type || values.licence_holder_name || values.issued_on || values.valid_until || licenceFile) && !values.licence_number.trim()) {
      setMessage("Enter the drug licence number before saving licence details."); setMessageType("error"); return;
    }
    if (licenceFile && licencePath && !window.confirm("Replace the existing licence document? The new file will be uploaded privately.")) return;
    setBusy(true);
    try {
      const client = createClient();
      let pharmacyId = pharmacy?.id;
      if (!pharmacyId) {
        const { data: { user } } = await client.auth.getUser();
        if (!user) throw new Error("Your owner session has expired. Please sign in again.");
        const slug = values.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + crypto.randomUUID().slice(0, 8);
        const { data, error } = await client.from("pharmacies").insert({
          owner_user_id: user.id,
          name: values.name.trim(), slug, is_published: false,
        }).select("id").single();
        if (error || !data) throw error ?? new Error("Could not create pharmacy profile.");
        pharmacyId = data.id;
      }

      let nextLogo = logoUrl;
      let nextBanner = bannerUrl;
      let nextLicencePath = licencePath;
      if (logoFile) nextLogo = await uploadFile(client, "pharmacy-public-assets", pharmacyId, "logo", logoFile);
      if (bannerFile) nextBanner = await uploadFile(client, "pharmacy-public-assets", pharmacyId, "banner", bannerFile);
      if (licenceFile) nextLicencePath = await uploadFile(client, "pharmacy-private-licences", pharmacyId, "licence", licenceFile);

      const clean = (value: string) => value.trim() || null;
      const updatePayload: Record<string, unknown> = {
        name: values.name.trim(), updated_at: new Date().toISOString(),
        opening_hours: {
          ...(pharmacy?.opening_hours ?? {}),
          ...(values.opening_time.trim() ? { opening_time: values.opening_time.trim() } : {}),
          ...(values.closing_time.trim() ? { closing_time: values.closing_time.trim() } : {}),
        },
      };
      const map: Record<string, keyof FormValues> = {
        display_name: "display_name", owner_full_name: "owner_full_name", phone: "phone",
        alternate_phone: "alternate_phone", email_address: "email_address", address: "address",
        shop_number: "shop_number", street_area: "street_area", city: "city", district: "district",
        state: "state", postal_code: "postal_code", google_maps_url: "google_maps_url",
        weekly_off: "weekly_off", store_description: "store_description",
      };
      for (const [column, key] of Object.entries(map)) {
        if (values[key].trim()) updatePayload[column] = values[key].trim();
      }
      if (nextLogo) updatePayload.logo_url = nextLogo;
      if (nextBanner) updatePayload.banner_url = nextBanner;
      if (values.store_description.trim()) updatePayload.public_description = values.store_description.trim();

      const { error: updateError } = await client.from("pharmacies").update(updatePayload).eq("id", pharmacyId);
      if (updateError) throw updateError;

      if (values.licence_number.trim()) {
        const licencePayload: Record<string, unknown> = {
          pharmacy_id: pharmacyId, licence_number: values.licence_number.trim(),
        };
        if (values.licence_type.trim()) licencePayload.licence_type = values.licence_type.trim();
        if (values.licence_holder_name.trim()) licencePayload.licence_holder_name = values.licence_holder_name.trim();
        if (values.issued_on.trim()) licencePayload.issued_on = values.issued_on.trim();
        if (values.valid_until.trim()) licencePayload.valid_until = values.valid_until.trim();
        if (nextLicencePath) licencePayload.document_path = nextLicencePath;
        const licenceWrite = licence?.id
          ? await client.from("pharmacy_licences").update(licencePayload).eq("id", licence.id)
          : await client.from("pharmacy_licences").insert(licencePayload);
        if (licenceWrite.error) throw licenceWrite.error;
      }

      setLogoUrl(nextLogo); setBannerUrl(nextBanner); setLicencePath(nextLicencePath);
      setLogoFile(null); setBannerFile(null); setLicenceFile(null);
      setMessage("Store profile saved successfully."); setMessageType("success");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save your store profile.");
      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  function cancelChanges() {
    setValues(initialValues(pharmacy, licence));
    setLogoUrl(pharmacy?.logo_url ?? ""); setBannerUrl(pharmacy?.banner_url ?? "");
    setLicencePath(licence?.document_path ?? "");
    setLogoFile(null); setBannerFile(null); setLicenceFile(null);
    setMessage("");
  }

  return <form className="profile-form" onSubmit={handleSubmit}>
    <div className="profile-completion"><div><span className="section-eyebrow">PROFILE COMPLETION</span><b>{completion}% complete</b></div><div className="completion-track"><span style={{ width: `${completion}%` }}/></div><small>Complete the required store details to improve your public profile.</small></div>

    <section className="profile-section"><div className="profile-section-heading"><span>01</span><div><h2>Basic information</h2><p>Your registered and public-facing store identity.</p></div></div>
      <div className="profile-fields">{inputFields.slice(0, 6).map(([key, label, type, required]) => <label className="profile-field" key={key}>{label}{required && <i>*</i>}<input type={type} required={required} value={values[key]} onChange={(e) => update(key, e.target.value)} placeholder={label}/></label>)}</div>
      <div className="profile-upload-grid">
        <label className="profile-upload"><ImagePlus/><b>Store logo</b><small>JPG, PNG or WEBP · 5 MB max</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => chooseFile(e, "logo")}/>{logoFile?.name || (logoUrl ? "Current logo saved" : "Choose logo")}</label>
        <label className="profile-upload"><ImagePlus/><b>Store banner image</b><small>JPG, PNG or WEBP · 5 MB max</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => chooseFile(e, "banner")}/>{bannerFile?.name || (bannerUrl ? "Current banner saved" : "Choose banner")}</label>
      </div>
      {logoUrl && <img className="profile-logo-preview" src={logoUrl} alt="Current store logo"/>}
      {bannerUrl && <img className="profile-banner-preview" src={bannerUrl} alt="Current store banner"/>}
    </section>

    <section className="profile-section"><div className="profile-section-heading"><span>02</span><div><h2>Address information</h2><p>Where customers can find your medical store.</p></div></div>
      <div className="profile-fields">{inputFields.slice(6).map(([key, label, type, required]) => <label className="profile-field" key={key}>{label}{required && <i>*</i>}<input type={type} required={required} value={values[key]} onChange={(e) => update(key, e.target.value)} placeholder={label}/></label>)}</div>
    </section>

    <section className="profile-section"><div className="profile-section-heading"><span>03</span><div><h2>Drug licence information</h2><p>Licence details are private and are never shown on public pharmacy pages.</p></div></div>
      <div className="profile-fields"><label className="profile-field">Drug licence number<input value={values.licence_number} onChange={(e) => update("licence_number", e.target.value)} placeholder="Enter licence number"/></label>
        <label className="profile-field">Licence type<select value={values.licence_type} onChange={(e) => update("licence_type", e.target.value)}><option value="">Select licence type</option><option value="Retail">Retail</option><option value="Wholesale">Wholesale</option><option value="Retail & Wholesale">Retail & Wholesale</option><option value="Other">Other</option></select></label>
        <label className="profile-field">Licence holder name<input value={values.licence_holder_name} onChange={(e) => update("licence_holder_name", e.target.value)} placeholder="Licence holder full name"/></label>
        <label className="profile-field">Licence issue date<input type="date" value={values.issued_on} onChange={(e) => update("issued_on", e.target.value)}/></label>
        <label className="profile-field">Licence expiry date (if applicable)<input type="date" value={values.valid_until} onChange={(e) => update("valid_until", e.target.value)}/></label>
      </div>
      <label className="profile-upload licence-upload"><UploadCloud/><b>Private licence document</b><small>PDF, JPG or PNG · 10 MB max · private storage</small><input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => chooseFile(e, "licence")}/>{licenceFile?.name || (licencePath ? "Existing private document saved" : "Choose licence document")}</label>
      <p className="profile-security-note"><ShieldCheck size={16}/> Licence files are stored in a private Supabase bucket. No public URL is created.</p>
    </section>

    <section className="profile-section"><div className="profile-section-heading"><span>04</span><div><h2>Store operating information</h2><p>Help customers know when your store is open.</p></div></div>
      <div className="profile-fields"><label className="profile-field">Opening time<input type="time" value={values.opening_time} onChange={(e) => update("opening_time", e.target.value)}/></label>
        <label className="profile-field">Closing time<input type="time" value={values.closing_time} onChange={(e) => update("closing_time", e.target.value)}/></label>
        <label className="profile-field">Weekly off<select value={values.weekly_off} onChange={(e) => update("weekly_off", e.target.value)}><option value="">Select weekly off</option>{["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","No weekly off"].map((day) => <option key={day}>{day}</option>)}</select></label>
      </div>
      <label className="profile-field profile-description-field">Store description<textarea rows={4} maxLength={1000} value={values.store_description} onChange={(e) => update("store_description", e.target.value)} placeholder="Describe your pharmacy and services for customers."/></label>
    </section>

    <div className="profile-form-footer"><div><small>Signed in as</small><b>{ownerEmail}</b></div><div className="profile-form-actions"><button type="button" className="button-outline" onClick={cancelChanges} disabled={busy}>Cancel</button><button type="submit" className="button-primary" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={16}/> Saving…</> : <><Save size={16}/> Save changes</>}</button></div></div>
    {message && <p role={messageType === "error" ? "alert" : "status"} className={`profile-message ${messageType}`}>{messageType === "success" && <CheckCircle2 size={17}/>} {message}</p>}
  </form>;
}
