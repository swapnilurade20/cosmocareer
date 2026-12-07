import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Assignment from "@/models/Assignment";
import AssignmentSubmission from "@/models/AssignmentSubmission";
import User from "@/models/User";
export async function GET(_req:NextRequest,{params}:{params:Promise<{id:string}>}){const p=await getCurrentProfile();if(!p?.isActive||!(p.role==="admin"||p.permissions.includes("courses.manage")))return NextResponse.json({error:"Course management permission required."},{status:403});const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid assignment."},{status:400});try{await connectDB();if(!await Assignment.exists({_id:id}))return NextResponse.json({error:"Assignment not found."},{status:404});const rows=await AssignmentSubmission.find({assignmentId:id}).sort({submittedAt:1}).populate({path:"studentId",model:User,select:"name email"}).lean();return NextResponse.json({submissions:rows.map(s=>{const u=s.studentId as any;return {...s,_id:String(s._id),assignment_id:String(s.assignmentId),submission_text:s.text,attachment_url:s.attachmentUrl,submitted_at:s.submittedAt,attempt_count:s.attemptCount,graded_at:s.gradedAt,graded_by:s.gradedBy,profiles:u?{id:String(u._id),full_name:u.name,email:u.email}:null};})});}catch(e){console.error(e);return NextResponse.json({error:"Unable to load submissions."},{status:503});}}
