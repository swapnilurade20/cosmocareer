import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  name: z.string().trim().min(3).max(120), slug: z.string().trim().max(100).optional(),
  category: z.string().trim().min(1).max(100), shortDescription: z.string().trim().min(10).max(240),
  description: z.string().max(5000).default(""), deliverables: z.array(z.string().max(200)).max(20).default([]),
  turnaroundDays: z.number().int().min(1).max(365).default(7), price: z.number().min(0),
  advanceAmount: z.number().min(0), isPublished: z.boolean().default(false),
}).refine(v => v.advanceAmount <= v.price);
const slugify = (s: string) => s.toLowerCase().trim().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0,100);
async function authorize() { const p=await getCurrentProfile(); return p?.isActive&&(p.role==="admin"||p.permissions.includes("services.manage"))?p:null; }
export async function GET() {
  if (!await authorize()) return NextResponse.json({error:"Services management permission required."},{status:403});
  try { const {data,error}=await getSupabaseAdmin().from("services").select("*").order("created_at",{ascending:false}); if(error)throw error; return NextResponse.json({services:data??[]}); }
  catch(e){console.error("Admin services GET:",e);return NextResponse.json({error:"Unable to load services."},{status:503});}
}
export async function POST(req:NextRequest) {
  const p=await authorize(); if(!p)return NextResponse.json({error:"Services management permission required."},{status:403});
  const parsed=schema.safeParse(await req.json().catch(()=>null)); if(!parsed.success)return NextResponse.json({error:"Enter valid service details. Advance cannot exceed price."},{status:400});
  const v=parsed.data,slug=slugify(v.slug||v.name);
  if(!slug)return NextResponse.json({error:"A valid service slug is required."},{status:400});
  try {
    const {data,error}=await getSupabaseAdmin().from("services").insert({
      name:v.name,slug,category:v.category,short_description:v.shortDescription,description:v.description,
      deliverables:v.deliverables,turnaround_days:v.turnaroundDays,price:v.price,advance_amount:v.advanceAmount,is_published:v.isPublished,
    }).select("*").single();
    if(error){if(error.code==="23505")return NextResponse.json({error:"A service with this slug already exists."},{status:409});throw error;}
    return NextResponse.json({service:data},{status:201});
  }catch(e){console.error("Admin services POST:",e);return NextResponse.json({error:"Unable to create service."},{status:503});}
}
