import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const allowedFields = new Set([
  "full_name","qualification","registration_number","council_name","photo_url","availability_note",
  "is_profile_public","gender","date_of_birth","mobile_number","email_address","registration_council",
  "registration_issued_on","registration_renewal_on","professional_experience","employment_status",
  "joining_date","working_days","working_hours","current_availability",
  "registration_certificate_path","qualification_certificate_path"
]);
const privatePathFields = ["registration_certificate_path","qualification_certificate_path"] as const;

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const pharmacyId = new URL(request.url).searchParams.get("pharmacyId");
  if (!pharmacyId) return NextResponse.json({ error: "Pharmacy is required." }, { status: 400 });
  const { data: pharmacy } = await supabase.from("pharmacies").select("id")
    .eq("id", pharmacyId).eq("owner_user_id", user.id).maybeSingle();
  if (!pharmacy) return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  const { data, error: listError } = await supabase.from("pharmacists").select("*")
    .eq("pharmacy_id", pharmacy.id).order("full_name");
  if (listError) return NextResponse.json({ error: listError.message }, { status: 400 });
  return NextResponse.json({ pharmacists: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  let body: { pharmacyId?: string; pharmacistId?: string; mode?: string; profile?: Record<string, unknown> };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const pharmacyId = typeof body.pharmacyId === "string" ? body.pharmacyId : "";
  if (!pharmacyId) return NextResponse.json({ error: "Pharmacy is required." }, { status: 400 });
  const { data: pharmacy } = await supabase.from("pharmacies")
    .select("id,slug").eq("id", pharmacyId).eq("owner_user_id", user.id).maybeSingle();
  if (!pharmacy) return NextResponse.json({ error: "You cannot manage pharmacists for this pharmacy." }, { status: 403 });

  if (body.mode === "delete") {
    if (!body.pharmacistId) return NextResponse.json({ error: "Pharmacist record is required." }, { status: 400 });
    const { error } = await supabase.from("pharmacists").delete()
      .eq("id", body.pharmacistId).eq("pharmacy_id", pharmacy.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidatePath("/owner/dashboard/pharmacist");
    revalidatePath("/");
    revalidatePath(`/store/${pharmacy.slug}`);
    return NextResponse.json({ success: true });
  }

  if (body.mode !== "save") return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  const profile = Object.fromEntries(Object.entries(body.profile ?? {}).filter(([key]) => allowedFields.has(key)));
  let existingProfile: { full_name: string; mobile_number: string | null; email_address: string | null } | null = null;
  if (body.pharmacistId) {
    const { data } = await supabase.from("pharmacists").select("full_name,mobile_number,email_address")
      .eq("id", body.pharmacistId).eq("pharmacy_id", pharmacy.id).maybeSingle();
    if (!data) return NextResponse.json({ error: "Pharmacist record was not found for this pharmacy." }, { status: 404 });
    existingProfile = data;
  }
  for (const [key,value] of Object.entries(profile)) {
    if (typeof value === "string" && value.trim() === "" && key !== "full_name") profile[key] = null;
  }
  const fullName = typeof profile.full_name === "string" ? profile.full_name.trim() : existingProfile?.full_name ?? "";
  if (fullName.length < 2 || fullName.length > 120) {
    return NextResponse.json({ error: "Enter the pharmacist's full name (2–120 characters)." }, { status: 400 });
  }
  const mobile = typeof profile.mobile_number === "string" ? profile.mobile_number : existingProfile?.mobile_number ?? "";
  if (mobile.trim()) {
    const digits = mobile.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) return NextResponse.json({ error: "Mobile number must contain 10–15 digits." }, { status: 400 });
  }
  const email = typeof profile.email_address === "string" ? profile.email_address : existingProfile?.email_address ?? "";
  if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (typeof profile.employment_status === "string" &&
      !["active","inactive","on_leave","contract"].includes(profile.employment_status)) {
    return NextResponse.json({ error: "Invalid employment status." }, { status: 400 });
  }
  for (const field of privatePathFields) {
    const path = profile[field];
    if (typeof path === "string" && path && !path.startsWith(pharmacy.id + "/pharmacists/")) {
      return NextResponse.json({ error: "Invalid private certificate path." }, { status: 400 });
    }
  }
  // Verification fields are deliberately not accepted from the browser.
  profile.updated_at = new Date().toISOString();

  let result;
  if (body.pharmacistId) {
    result = await supabase.from("pharmacists").update(profile)
      .eq("id", body.pharmacistId).eq("pharmacy_id", pharmacy.id).select("id").single();
  } else {
    result = await supabase.from("pharmacists").insert({ ...profile, pharmacy_id: pharmacy.id })
      .select("id").single();
  }
  if (result.error || !result.data) return NextResponse.json({ error: result.error?.message ?? "Could not save pharmacist." }, { status: 400 });

  revalidatePath("/owner/dashboard/pharmacist");
  revalidatePath("/");
  revalidatePath(`/store/${pharmacy.slug}`);
  return NextResponse.json({ success: true, pharmacistId: result.data.id });
}
