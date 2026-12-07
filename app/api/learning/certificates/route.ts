import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Certificate from "@/models/Certificate";
import Course from "@/models/Course";
export async function GET(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
  await connectDB();
  const certificates=await Certificate.find({studentId:new mongoose.Types.ObjectId(profile.id)}).sort({issuedAt:-1}).populate({path:"courseId",model:Course,select:"title"}).lean();
  return NextResponse.json({certificates:certificates.map(c=>{const course=c.courseId as any;return {certificateNumber:c.certificateNumber,issuedAt:c.issuedAt,status:c.status,course:course?{title:course.title}:null,verificationUrl:new URL("/verify-certificate/"+c.verificationCode,req.nextUrl.origin).toString()};})});
 }catch(error){console.error("MongoDB certificates GET:",error);return NextResponse.json({error:"Unable to load certificates."},{status:503});}
}
