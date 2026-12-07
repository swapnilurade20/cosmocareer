import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import PlacementJob from "@/models/PlacementJob";
const schema=z.object({isPublished:z.boolean()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){const p=await getCurrentProfile();if(!p?.isActive||!(p.role==="admin"||p.permissions.includes("placements.manage")))return NextResponse.json({error:"Placement management permission required."},{status:403});const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid job."},{status:400});const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid publication update."},{status:400});try{await connectDB();const job=await PlacementJob.findByIdAndUpdate(id,{$set:{isPublished:parsed.data.isPublished}},{new:true,runValidators:true}).lean();if(!job)return NextResponse.json({error:"Job not found."},{status:404});return NextResponse.json({job:{...job,_id:String(job._id),is_published:job.isPublished}});}catch(e){console.error(e);return NextResponse.json({error:"Unable to update job."},{status:503});}}
