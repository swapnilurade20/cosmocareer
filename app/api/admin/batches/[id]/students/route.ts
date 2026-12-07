import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Batch from "@/models/Batch";
import Enrollment from "@/models/Enrollment";
import User from "@/models/User";
const schema=z.object({studentId:z.string().min(1)});
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){const actor=await getCurrentProfile();if(!actor?.isActive||actor.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});const {id}=await params;const parsed=schema.safeParse(await req.json().catch(()=>null));if(!mongoose.isValidObjectId(id)||!parsed.success||!mongoose.isValidObjectId(parsed.data.studentId))return NextResponse.json({error:"Invalid batch or student."},{status:400});try{await connectDB();const batch=await Batch.findById(id);if(!batch)return NextResponse.json({error:"Batch not found."},{status:404});const student=await User.findOne({_id:parsed.data.studentId,role:"student",isActive:true}).select("_id name email").lean();if(!student)return NextResponse.json({error:"Active student not found."},{status:404});const enrollment=await Enrollment.exists({studentId:student._id,courseId:batch.courseId,status:"active"});if(!enrollment)return NextResponse.json({error:"Student must be enrolled in the batch course first."},{status:409});if(!batch.studentIds.some(x=>String(x)===String(student._id)))batch.studentIds.push(student._id);await batch.save();const members=await User.find({_id:{$in:batch.studentIds}}).select("name email").lean();return NextResponse.json({batch:{id,students:members.map(s=>({student_id:String(s._id),profiles:{id:String(s._id),full_name:s.name,email:s.email}}))}});}catch(e){console.error(e);return NextResponse.json({error:"Unable to add student to batch."},{status:503});}}
