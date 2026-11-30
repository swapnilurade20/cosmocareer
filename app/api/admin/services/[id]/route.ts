import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  name:z.string().trim().min(3).max(120).optional(), slug:z.string().trim().min(1).max(100).optional(),
  category:z.string().trim().max(100).optional(), shortDescription:z.string().trim().min(10).max(240).optional(),
  description:z.string().max(5000).optional(), deliverables:z.array(z.string().max(200)).max(20).optional(),
  turnaroundDays:z.number().int().min(1).max(365).optional(), price:z.number().min(0).optional(),
  advanceAmount:z.number().min(0).optional(), isPublished:z.boolean().optional(),
}).refine(v=>Object.keys(v).length>0);
const slugify=(s:string)=>s.toLowerCase().trim().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,100);
async function authorize(){const p=await getCurrentProfile();return p?.isActive&&(p.role==="admin"||p.permissions.includes("services.manage"))?p:null;}
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await authorize())return NextResponse.json({error:"Services management permission required."},{status:403});
 const {id}=await params;if(!z.string().uuid().safeParse(id).success)return NextResponse.json({error:"Invalid service id."},{status:400});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid service update."},{status:400});
 const admin=getSupabaseAdmin();
 try{
  const {data:current,error:loadError}=await admin.from("services").select("*").eq("id",id).maybeSingle();if(loadError)throw loadError;
  if(!current)return NextResponse.json({error:"Service not found."},{status:404});
  const v=parsed.data,price=v.price??Number(current.price),advance=v.advanceAmount??Number(current.advance_amount);
  if(advance<0||price<0||advance>price)return NextResponse.json({error:"Price and advance must be valid; advance cannot exceed price."},{status:400});
  const patch:Record<string,unknown>={price,advance_amount:advance};
  if(v.name!==undefined)patch.name=v.name;if(v.slug!==undefined)patch.slug=slugify(v.slug);
  if(v.category!==undefined)patch.category=v.category;if(v.shortDescription!==undefined)patch.short_description=v.shortDescription;
  if(v.description!==undefined)patch.description=v.description;if(v.deliverables!==undefined)patch.deliverables=v.deliverables;
  if(v.turnaroundDays!==undefined)patch.turnaround_days=v.turnaroundDays;if(v.isPublished!==undefined)patch.is_published=v.isPublished;
  const {data,error}=await admin.from("services").update(patch).eq("id",id).select("*").single();
  if(error){if(error.code==="23505")return NextResponse.json({error:"A service with this slug already exists."},{status:409});throw error;}
  return NextResponse.json({service:data});
 }catch(e){console.error("Admin service PATCH:",e);return NextResponse.json({error:"Unable to update service."},{status:503});}
}
export async function DELETE(_req:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await authorize())return NextResponse.json({error:"Services management permission required."},{status:403});
 const {id}=await params;if(!z.string().uuid().safeParse(id).success)return NextResponse.json({error:"Invalid service id."},{status:400});
 try{const {data,error}=await getSupabaseAdmin().from("services").update({is_published:false}).eq("id",id).select("id").maybeSingle();if(error)throw error;if(!data)return NextResponse.json({error:"Service not found."},{status:404});return NextResponse.json({success:true,message:"Service unpublished."});}
 catch(e){console.error("Admin service DELETE:",e);return NextResponse.json({error:"Unable to unpublish service."},{status:503});}
}
