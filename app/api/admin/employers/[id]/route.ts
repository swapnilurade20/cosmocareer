import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import EmployerProfile from "@/models/EmployerProfile";
const schema=z.object({verificationStatus:z.enum(["approved","rejected"]),reviewNote:z.string().max(1000).optional()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){const p=await getCurrentProfile();if(!p?.isActive||p.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid company profile."},{status:400});const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid review decision."},{status:400});try{await connectDB();const d=await EmployerProfile.findByIdAndUpdate(id,{$set:{verificationStatus:parsed.data.verificationStatus,reviewNote:parsed.data.reviewNote??"",reviewedBy:p.id,reviewedAt:new Date()}},{new:true,runValidators:true}).lean();if(!d)return NextResponse.json({error:"Company profile not found."},{status:404});return NextResponse.json({profile:{...d,_id:String(d._id),company_name:d.companyName,verification_status:d.verificationStatus,review_note:d.reviewNote}});}catch(e){console.error("MongoDB employer review:",e);return NextResponse.json({error:"Unable to review company profile."},{status:503});}}
