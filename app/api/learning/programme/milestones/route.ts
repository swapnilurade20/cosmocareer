import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Enrollment from "@/models/Enrollment";
import ProgrammeRecord from "@/models/ProgrammeRecord";
const schema=z.object({courseId:z.string().min(1),resumeUrl:z.string().url().max(1000)});
export async function PATCH(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  if(profile.role!=="student")return NextResponse.json({error:"Student account required."},{status:403});
  const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success||!mongoose.isValidObjectId(parsed.data?.courseId)||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Provide a valid course and resume/portfolio URL."},{status:400});
  await connectDB();const studentId=new mongoose.Types.ObjectId(profile.id),courseId=new mongoose.Types.ObjectId(parsed.data.courseId);
  const enrollment=await Enrollment.findOne({studentId,courseId,status:"active"}).select("_id").lean();
  if(!enrollment)return NextResponse.json({error:"Active enrolment required."},{status:403});
  const record=await ProgrammeRecord.findOneAndUpdate({studentId,courseId},{$set:{resumeSubmitted:true,resumeUrl:parsed.data.resumeUrl}},{upsert:true,new:true,runValidators:true}).lean();
  return NextResponse.json({record:{_id:String(record?._id),resumeSubmitted:record?.resumeSubmitted,resumeUrl:record?.resumeUrl}});
 }catch(error){console.error("MongoDB resume milestone:",error);return NextResponse.json({error:"Unable to update your resume milestone."},{status:503});}
}
