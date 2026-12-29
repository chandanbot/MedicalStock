import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const fields = ["name","brand_name","generic_name","manufacturer","strength","dosage_form","pack_size","category","composition","unit","medicine_photo_url","mrp","selling_price","purchase_price","minimum_stock_alert","requires_prescription","is_listed"] as const;
async function getOwnedPharmacy(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, pharmacyId: string) {
  return supabase.from("pharmacies").select("id,slug").eq("id",pharmacyId).eq("owner_user_id",userId).maybeSingle();
}
export async function GET(request: Request) {
  const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Please sign in again."},{status:401});
  const pharmacyId=new URL(request.url).searchParams.get("pharmacyId");
  if(!pharmacyId)return NextResponse.json({error:"Pharmacy is required."},{status:400});
  const {data:pharmacy}=await getOwnedPharmacy(supabase,user.id,pharmacyId);
  if(!pharmacy)return NextResponse.json({error:"Not authorised."},{status:403});
  const [mr,br,hr,pr]=await Promise.all([
    supabase.from("medicines").select("*,medicine_stock(quantity,status,last_updated_at)").eq("pharmacy_id",pharmacyId).order("name"),
    supabase.from("medicine_batches").select("*").eq("pharmacy_id",pharmacyId).order("expiry_date"),
    supabase.from("stock_movements").select("*").eq("pharmacy_id",pharmacyId).order("created_at",{ascending:false}).limit(100),
    supabase.from("medicine_publication_history").select("*").eq("pharmacy_id",pharmacyId).order("published_at",{ascending:false}).limit(20)
  ]);
  const error=mr.error||br.error||hr.error||pr.error;
  if(error)return NextResponse.json({error:error.message},{status:400});
  return NextResponse.json({medicines:mr.data??[],batches:br.data??[],movements:hr.data??[],publications:pr.data??[]});
}
export async function POST(request: Request) {
  const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Please sign in again."},{status:401});
  let body:Record<string,unknown>; try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}
  const pharmacyId=typeof body.pharmacyId==="string"?body.pharmacyId:"";
  const {data:pharmacy}=await getOwnedPharmacy(supabase,user.id,pharmacyId);
  if(!pharmacy)return NextResponse.json({error:"You cannot manage this pharmacy."},{status:403});
  if(body.action==="delete"){
    if(typeof body.medicineId!=="string")return NextResponse.json({error:"Medicine is required."},{status:400});
    const {error}=await supabase.from("medicines").delete().eq("id",body.medicineId).eq("pharmacy_id",pharmacyId);
    if(error)return NextResponse.json({error:error.message},{status:400});
  }else if(body.action==="save"){
    const raw=body.medicine&&typeof body.medicine==="object"?body.medicine as Record<string,unknown>:{};
    const medicine=Object.fromEntries(Object.entries(raw).filter(([key])=>(fields as readonly string[]).includes(key)));
    const name=typeof medicine.name==="string"?medicine.name.trim():"";
    if(name.length<2||name.length>160)return NextResponse.json({error:"Medicine name must be 2–160 characters."},{status:400});
    const min=Number(medicine.minimum_stock_alert??5);
    if(!Number.isInteger(min)||min<0)return NextResponse.json({error:"Minimum stock alert must be a non-negative whole number."},{status:400});
    for(const key of ["mrp","selling_price","purchase_price"] as const){
      const value=medicine[key];
      if(value!==null&&value!==undefined&&value!==""&&(!Number.isFinite(Number(value))||Number(value)<0))return NextResponse.json({error:"Prices must be zero or greater."},{status:400});
      if(value==="")medicine[key]=null;
    }
    medicine.name=name; medicine.minimum_stock_alert=min;
    if(typeof medicine.is_listed!=="boolean")medicine.is_listed=true;
    if(typeof medicine.requires_prescription!=="boolean")medicine.requires_prescription=false;
    if(typeof body.medicineId==="string"){
      const {data:existing}=await supabase.from("medicines").select("id").eq("id",body.medicineId).eq("pharmacy_id",pharmacyId).maybeSingle();
      if(!existing)return NextResponse.json({error:"Medicine not found for this pharmacy."},{status:404});
      const {error}=await supabase.from("medicines").update({...medicine,updated_at:new Date().toISOString()}).eq("id",body.medicineId).eq("pharmacy_id",pharmacyId);
      if(error)return NextResponse.json({error:error.message},{status:400});
    }else{
      const {data:duplicate}=await supabase.from("medicines").select("id").eq("pharmacy_id",pharmacyId).ilike("name",name).limit(1).maybeSingle();
      if(duplicate)return NextResponse.json({error:"A medicine with this name already exists in this pharmacy. Edit the existing record if this is the same product."},{status:409});
      const {data:created,error}=await supabase.from("medicines").insert({...medicine,pharmacy_id:pharmacyId,is_public_approved:false}).select("id").single();
      if(error||!created)return NextResponse.json({error:error?.message??"Could not create medicine."},{status:400});
      const {error:stockError}=await supabase.rpc("adjust_medicine_batch_stock",{p_pharmacy_id:pharmacyId,p_medicine_id:created.id,p_batch_id:null,p_mode:"correct",p_quantity:0,p_reason:"Initial stock ledger created",p_batch_number:null,p_expiry_date:null,p_purchase_price:null});
      if(stockError)return NextResponse.json({error:"Medicine saved, but initial stock ledger could not be initialized: "+stockError.message},{status:400});
    }
  }else if(body.action==="adjust"){
    const {data,error}=await supabase.rpc("adjust_medicine_batch_stock",{
      p_pharmacy_id:pharmacyId,p_medicine_id:body.medicineId,p_batch_id:body.batchId??null,
      p_mode:body.mode,p_quantity:body.quantity,p_reason:body.reason,
      p_batch_number:body.batchNumber??null,p_expiry_date:body.expiryDate??null,p_purchase_price:body.purchasePrice??null
    });
    if(error)return NextResponse.json({error:error.message},{status:400});
    revalidatePath("/"); revalidatePath("/store/"+pharmacy.slug); revalidatePath("/owner/dashboard/stock");
    return NextResponse.json({success:true,result:data});
  }else if(body.action==="publish"){
    const {data,error}=await supabase.rpc("publish_pharmacy_medicine_stock",{p_pharmacy_id:pharmacyId,p_note:body.note??null});
    if(error)return NextResponse.json({error:error.message},{status:400});
    revalidatePath("/"); revalidatePath("/store/"+pharmacy.slug); revalidatePath("/owner/dashboard/stock");
    return NextResponse.json({success:true,result:data});
  }else return NextResponse.json({error:"Unsupported action."},{status:400});
  revalidatePath("/owner/dashboard/medicines"); revalidatePath("/owner/dashboard/stock");
  revalidatePath("/"); revalidatePath("/store/"+pharmacy.slug);
  return NextResponse.json({success:true});
}
