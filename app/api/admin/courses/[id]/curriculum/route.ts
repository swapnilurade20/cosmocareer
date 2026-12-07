import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Course from "@/models/Course";
import CourseModule from "@/models/CourseModule";
const schema=z.object({title:z.string().trim().min(2).max(160),description:z.string().max(3000).default(""),order:z.number().int().min(0).default(0)});
async function permitted(){const p=await getCurrentProfile();return p?.isActive&&p.role==="admin"?p:null;}
export async function GET(_req:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await permitted())return NextResponse.json({error:"Administrator access required."},{status:403});const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid course."},{status:400});try{await connectDB();const rows=await CourseModule.find({courseId:id}).sort({order:1}).lean();return NextResponse.json({modules:rows.map(m=>({...m,id:String(m._id),course_id:String(m.courseId),sort_order:m.order}))});}catch(e){console.error(e);return NextResponse.json({error:"Unable to load curriculum."},{status:503});}}
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await permitted())return NextResponse.json({error:"Administrator access required."},{status:403});const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid course."},{status:400});const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid module details."},{status:400});try{await connectDB();if(!await Course.exists({_id:id}))return NextResponse.json({error:"Course not found."},{status:404});const v=parsed.data;const m=await CourseModule.create({courseId:id,title:v.title,description:v.description,order:v.order,lessons:[]});return NextResponse.json({module:{...m.toObject(),id:String(m._id),course_id:String(m.courseId),sort_order:m.order}},{status:201});}catch(e){console.error(e);return NextResponse.json({error:"Unable to create module."},{status:503});}}
