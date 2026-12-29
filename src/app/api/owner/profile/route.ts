import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const profileColumns = new Set([
  "name", "display_name", "owner_full_name", "phone", "alternate_phone", "email_address",
  "address", "shop_number", "street_area", "city", "district", "state", "postal_code",
  "google_maps_url", "logo_url", "banner_url", "opening_hours", "weekly_off",
  "store_description", "public_description", "updated_at",
]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Please sign in as the pharmacy owner." }, { status: 401 });

  let body: {
    mode?: string; name?: string; pharmacyId?: string;
    profile?: Record<string, unknown>; licenceId?: string;
    licence?: Record<string, unknown>;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.mode === "create") {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return NextResponse.json({ error: "Registered store name is required." }, { status: 400 });

    const { data: existing } = await supabase.from("pharmacies")
      .select("id").eq("owner_user_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
    if (existing) return NextResponse.json({ pharmacyId: existing.id });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + crypto.randomUUID().slice(0, 8);
    const { data, error } = await supabase.from("pharmacies")
      .insert({ owner_user_id: user.id, name, slug, is_published: false })
      .select("id").single();
    if (error || !data) return NextResponse.json({ error: error?.message ?? "Could not create store profile." }, { status: 400 });
    return NextResponse.json({ pharmacyId: data.id }, { status: 201 });
  }

  if (body.mode !== "save" || !body.pharmacyId) {
    return NextResponse.json({ error: "A valid pharmacy profile is required." }, { status: 400 });
  }

  // Never trust a pharmacy ID from the browser: resolve it against the authenticated owner.
  const { data: ownedPharmacy, error: ownershipError } = await supabase.from("pharmacies")
    .select("id,name,phone,address,city,state,postal_code")
    .eq("id", body.pharmacyId).eq("owner_user_id", user.id).maybeSingle();
  if (ownershipError || !ownedPharmacy) {
    return NextResponse.json({ error: "You are not authorized to edit this pharmacy." }, { status: 403 });
  }

  const profile = Object.fromEntries(Object.entries(body.profile ?? {}).filter(([key]) => profileColumns.has(key)));
  const candidate = { ...ownedPharmacy, ...profile };
  const phone = typeof candidate.phone === "string" ? candidate.phone : "";
  const pin = typeof candidate.postal_code === "string" ? candidate.postal_code : "";
  const phoneDigits = phone.replace(/\D/g, "");
  if (!String(candidate.name ?? "").trim() || !String(candidate.address ?? "").trim() ||
      !String(candidate.city ?? "").trim() || !String(candidate.state ?? "").trim() ||
      !/^\d{6}$/.test(pin)) {
    return NextResponse.json({ error: "Store name, contact number and complete address with a 6-digit PIN code are required." }, { status: 400 });
  }
  if (!/^[+]?\d[\d\s()-]+$/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
    return NextResponse.json({ error: "Enter a valid contact number containing 10 to 15 digits." }, { status: 400 });
  }
  if (Object.keys(profile).length) {
    const { error } = await supabase.from("pharmacies").update(profile)
      .eq("id", ownedPharmacy.id).eq("owner_user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (body.licence && typeof body.licence.licence_number === "string" && body.licence.licence_number.trim()) {
    const allowedLicenceFields = new Set([
      "licence_number", "licence_type", "licence_holder_name", "issued_on", "valid_until", "document_path",
    ]);
    const licence = Object.fromEntries(
      Object.entries(body.licence).filter(([key]) => allowedLicenceFields.has(key)),
    );
    if (typeof licence.document_path === "string" &&
        !licence.document_path.startsWith(ownedPharmacy.id + "/licence/")) {
      return NextResponse.json({ error: "Invalid private licence document path." }, { status: 400 });
    }
    licence.pharmacy_id = ownedPharmacy.id;
    if (body.licenceId) {
      const { data: existingLicence } = await supabase.from("pharmacy_licences")
        .select("id").eq("id", body.licenceId).eq("pharmacy_id", ownedPharmacy.id).maybeSingle();
      if (!existingLicence) return NextResponse.json({ error: "Licence record does not belong to this pharmacy." }, { status: 403 });
      const { error } = await supabase.from("pharmacy_licences").update(licence)
        .eq("id", existingLicence.id).eq("pharmacy_id", ownedPharmacy.id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    } else {
      const { error } = await supabase.from("pharmacy_licences").insert(licence);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  return NextResponse.json({ success: true, pharmacyId: ownedPharmacy.id });
}
