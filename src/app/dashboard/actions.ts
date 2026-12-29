"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const pharmacySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().toLowerCase().min(3).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  postal_code: z.string().trim().max(12).optional()
});

const medicineSchema = z.object({
  name: z.string().trim().min(2).max(160),
  brand_name: z.string().trim().max(120).optional(),
  generic_name: z.string().trim().max(120).optional(),
  manufacturer: z.string().trim().max(120).optional(),
  strength: z.string().trim().max(80).optional(),
  dosage_form: z.string().trim().max(80).optional(),
  pack_size: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  status: z.enum(["in_stock", "low_stock", "out_of_stock", "unknown"])
});

function optional(value: FormDataEntryValue | null) {
  const result = String(value ?? "").trim();
  return result.length ? result : undefined;
}

async function getOwnerContext() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { supabase, user };
}

export async function createPharmacy(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const parsed = pharmacySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    phone: optional(formData.get("phone")),
    address: optional(formData.get("address")),
    city: optional(formData.get("city")),
    state: optional(formData.get("state")) ?? "Uttar Pradesh",
    postal_code: optional(formData.get("postal_code"))
  });
  if (!parsed.success) redirect("/dashboard?error=invalid-store");

  const { error } = await supabase.from("pharmacies").insert({
    ...parsed.data,
    owner_user_id: user.id
  });
  if (error) {
    const code = error.code === "23505" ? "slug-taken" : "store-save-failed";
    redirect(`/dashboard?error=${code}`);
  }
  revalidatePath("/dashboard");
  redirect("/dashboard?success=store-created");
}

export async function addMedicine(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const pharmacyId = String(formData.get("pharmacy_id") ?? "");
  const parsed = medicineSchema.safeParse({
    name: formData.get("name"),
    brand_name: optional(formData.get("brand_name")),
    generic_name: optional(formData.get("generic_name")),
    manufacturer: optional(formData.get("manufacturer")),
    strength: optional(formData.get("strength")),
    dosage_form: optional(formData.get("dosage_form")),
    pack_size: optional(formData.get("pack_size")),
    category: optional(formData.get("category")),
    status: formData.get("status") ?? "unknown"
  });
  if (!z.string().uuid().safeParse(pharmacyId).success || !parsed.success) {
    redirect("/dashboard?error=invalid-medicine");
  }

  const { data: pharmacy, error: pharmacyError } = await supabase
    .from("pharmacies").select("id").eq("id", pharmacyId).eq("owner_user_id", user.id).maybeSingle();
  if (pharmacyError || !pharmacy) redirect("/dashboard?error=not-authorized");

  const { data: medicine, error } = await supabase.from("medicines").insert({
    pharmacy_id: pharmacyId,
    name: parsed.data.name,
    brand_name: parsed.data.brand_name ?? null,
    generic_name: parsed.data.generic_name ?? null,
    manufacturer: parsed.data.manufacturer ?? null,
    strength: parsed.data.strength ?? null,
    dosage_form: parsed.data.dosage_form ?? null,
    pack_size: parsed.data.pack_size ?? null,
    category: parsed.data.category ?? null
  }).select("id").single();

  if (error || !medicine) redirect("/dashboard?error=medicine-save-failed");

  const { error: stockError } = await supabase.from("medicine_stock").insert({
    medicine_id: medicine.id,
    status: parsed.data.status,
    updated_by: user.id
  });
  if (stockError) {
    await supabase.from("medicines").delete().eq("id", medicine.id).eq("pharmacy_id", pharmacyId);
    redirect("/dashboard?error=stock-save-failed");
  }

  await supabase.from("stock_update_history").insert({
    pharmacy_id: pharmacyId,
    medicine_id: medicine.id,
    new_status: parsed.data.status,
    note: "Initial stock status",
    changed_by: user.id
  });
  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/dashboard?success=medicine-added");
}

export async function updateMedicineStock(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const medicineId = String(formData.get("medicine_id") ?? "");
  const nextStatus = formData.get("status");
  const statusResult = z.enum(["in_stock", "low_stock", "out_of_stock", "unknown"]).safeParse(nextStatus);
  if (!z.string().uuid().safeParse(medicineId).success || !statusResult.success) {
    redirect("/dashboard?error=invalid-stock");
  }
  const status = statusResult.data;

  const { data: medicine } = await supabase.from("medicines")
    .select("id,pharmacy_id").eq("id", medicineId).maybeSingle();
  if (!medicine) redirect("/dashboard?error=medicine-not-found");

  const { data: pharmacy } = await supabase.from("pharmacies")
    .select("id").eq("id", medicine.pharmacy_id).eq("owner_user_id", user.id).maybeSingle();
  if (!pharmacy) redirect("/dashboard?error=not-authorized");

  const { data: previous } = await supabase.from("medicine_stock")
    .select("status").eq("medicine_id", medicineId).maybeSingle();

  const { error } = await supabase.from("medicine_stock").upsert({
    medicine_id: medicineId,
    status,
    updated_by: user.id,
    last_updated_at: new Date().toISOString()
  }, { onConflict: "medicine_id" });
  if (error) redirect("/dashboard?error=stock-update-failed");

  await supabase.from("stock_update_history").insert({
    pharmacy_id: medicine.pharmacy_id,
    medicine_id: medicineId,
    previous_status: previous?.status ?? null,
    new_status: status,
    changed_by: user.id
  });

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/dashboard?success=stock-updated");
}

export async function deleteMedicine(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const medicineId = String(formData.get("medicine_id") ?? "");
  if (!z.string().uuid().safeParse(medicineId).success) redirect("/dashboard?error=invalid-medicine");

  const { data: medicine } = await supabase.from("medicines")
    .select("id,pharmacy_id").eq("id", medicineId).maybeSingle();
  if (!medicine) redirect("/dashboard?error=medicine-not-found");

  const { data: pharmacy } = await supabase.from("pharmacies")
    .select("id").eq("id", medicine.pharmacy_id).eq("owner_user_id", user.id).maybeSingle();
  if (!pharmacy) redirect("/dashboard?error=not-authorized");

  const { error } = await supabase.from("medicines").delete().eq("id", medicineId).eq("pharmacy_id", pharmacy.id);
  if (error) redirect("/dashboard?error=medicine-delete-failed");

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/dashboard?success=medicine-deleted");
}


const pharmacyUpdateSchema = pharmacySchema.extend({
  public_description: z.string().trim().max(1000).optional(),
  whatsapp: z.string().trim().max(30).optional()
});

export async function updatePharmacy(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const pharmacyId = String(formData.get("pharmacy_id") ?? "");
  const parsed = pharmacyUpdateSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    phone: optional(formData.get("phone")),
    address: optional(formData.get("address")),
    city: optional(formData.get("city")),
    state: optional(formData.get("state")) ?? "Uttar Pradesh",
    postal_code: optional(formData.get("postal_code")),
    whatsapp: optional(formData.get("whatsapp")),
    public_description: optional(formData.get("public_description"))
  });
  if (!z.string().uuid().safeParse(pharmacyId).success || !parsed.success) {
    redirect("/dashboard?error=invalid-store");
  }

  const { error } = await supabase.from("pharmacies")
    .update({
      ...parsed.data,
      phone: parsed.data.phone ?? null,
      address: parsed.data.address ?? null,
      city: parsed.data.city ?? null,
      state: parsed.data.state ?? "Uttar Pradesh",
      postal_code: parsed.data.postal_code ?? null,
      whatsapp: parsed.data.whatsapp ?? null,
      public_description: parsed.data.public_description ?? null,
      updated_at: new Date().toISOString()
    })
    .eq("id", pharmacyId)
    .eq("owner_user_id", user.id);
  if (error) redirect("/dashboard?error=store-save-failed");

  revalidatePath("/dashboard");
  revalidatePath(`/store/${parsed.data.slug}`);
  redirect("/dashboard?success=store-updated");
}


const pharmacistSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  qualification: z.string().trim().max(120).optional(),
  registration_number: z.string().trim().max(100).optional(),
  council_name: z.string().trim().max(160).optional(),
  photo_url: z.string().trim().url().max(500).optional(),
  availability_note: z.string().trim().max(300).optional(),
  is_profile_public: z.boolean()
});

export async function savePharmacist(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const pharmacyId = String(formData.get("pharmacy_id") ?? "");
  const pharmacistId = optional(formData.get("pharmacist_id"));
  const parsed = pharmacistSchema.safeParse({
    full_name: formData.get("full_name"),
    qualification: optional(formData.get("qualification")),
    registration_number: optional(formData.get("registration_number")),
    council_name: optional(formData.get("council_name")),
    photo_url: optional(formData.get("photo_url")),
    availability_note: optional(formData.get("availability_note")),
    is_profile_public: formData.get("is_profile_public") === "on"
  });
  if (!z.string().uuid().safeParse(pharmacyId).success || !parsed.success ||
      (pharmacistId && !z.string().uuid().safeParse(pharmacistId).success)) {
    redirect("/dashboard?error=invalid-pharmacist");
  }

  const { data: pharmacy } = await supabase.from("pharmacies")
    .select("id,slug").eq("id", pharmacyId).eq("owner_user_id", user.id).maybeSingle();
  if (!pharmacy) redirect("/dashboard?error=not-authorized");

  const values = {
    ...parsed.data,
    qualification: parsed.data.qualification ?? null,
    registration_number: parsed.data.registration_number ?? null,
    council_name: parsed.data.council_name ?? null,
    photo_url: parsed.data.photo_url ?? null,
    availability_note: parsed.data.availability_note ?? null,
    pharmacy_id: pharmacyId,
    updated_at: new Date().toISOString()
  };
  const result = pharmacistId
    ? await supabase.from("pharmacists").update(values).eq("id", pharmacistId).eq("pharmacy_id", pharmacyId)
    : await supabase.from("pharmacists").insert(values);
  if (result.error) redirect("/dashboard?error=pharmacist-save-failed");

  revalidatePath("/dashboard");
  revalidatePath(`/store/${pharmacy.slug}`);
  redirect("/dashboard?success=pharmacist-saved");
}

export async function deletePharmacist(formData: FormData) {
  const { supabase, user } = await getOwnerContext();
  const pharmacyId = String(formData.get("pharmacy_id") ?? "");
  const pharmacistId = String(formData.get("pharmacist_id") ?? "");
  if (!z.string().uuid().safeParse(pharmacyId).success || !z.string().uuid().safeParse(pharmacistId).success) {
    redirect("/dashboard?error=invalid-pharmacist");
  }
  const { data: pharmacy } = await supabase.from("pharmacies")
    .select("id,slug").eq("id", pharmacyId).eq("owner_user_id", user.id).maybeSingle();
  if (!pharmacy) redirect("/dashboard?error=not-authorized");
  const { error } = await supabase.from("pharmacists").delete()
    .eq("id", pharmacistId).eq("pharmacy_id", pharmacyId);
  if (error) redirect("/dashboard?error=pharmacist-delete-failed");
  revalidatePath("/dashboard");
  revalidatePath(`/store/${pharmacy.slug}`);
  redirect("/dashboard?success=pharmacist-deleted");
}
