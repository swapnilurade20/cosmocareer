import {NextResponse} from "next/server";
import {connectDB} from "@/lib/db";
import Certificate from "@/models/Certificate";
import User from "@/models/User";
import Course from "@/models/Course";
export async function GET(_req:Request,{params}:{params:Promise<{code:string}>}){
 try{
  const {code}=await params;if(!/^[a-f0-9]{32,64}$/i.test(code))return NextResponse.json({valid:false,error:"Certificate not found or revoked."},{status:404});
  await connectDB();const certificate=await Certificate.findOne({verificationCode:code,status:"valid"}).populate({path:"studentId",model:User,select:"name"}).populate({path:"courseId",model:Course,select:"title"}).lean();
  if(!certificate)return NextResponse.json({valid:false,error:"Certificate not found or revoked."},{status:404});
  const student=certificate.studentId as any,course=certificate.courseId as any;
  return NextResponse.json({valid:true,certificateNumber:certificate.certificateNumber,studentName:student?.name??"Learner",courseTitle:course?.title??"Course",issuedAt:certificate.issuedAt});
 }catch(error){console.error("MongoDB certificate verification:",error);return NextResponse.json({valid:false,error:"Certificate verification is temporarily unavailable."},{status:503});}
}
