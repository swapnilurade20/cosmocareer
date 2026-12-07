import {NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import EmployerProfile from "@/models/EmployerProfile";
import User from "@/models/User";
export async function GET(){const p=await getCurrentProfile();if(!p?.isActive||p.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});try{await connectDB();const rows=await EmployerProfile.find().sort({createdAt:-1}).populate({path:"ownerId",model:User,select:"name email phone isActive"}).lean();return NextResponse.json({profiles:rows.map(x=>{const u=x.ownerId as any;return {...x,_id:String(x._id),ownerId:u?{id:String(u._id),full_name:u.name,email:u.email,phone:u.phone,is_active:u.isActive}:null,company_name:x.companyName,company_description:x.companyDescription,contact_name:x.contactName,contact_phone:x.contactPhone,verification_status:x.verificationStatus,review_note:x.reviewNote,created_at:x.createdAt};})});}catch(e){console.error("MongoDB admin employers:",e);return NextResponse.json({error:"Unable to load employer profiles."},{status:503});}}
