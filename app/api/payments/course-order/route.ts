import {NextRequest,NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Course from "@/models/Course";
import Enrollment from "@/models/Enrollment";
import Payment from "@/models/Payment";
export async function POST(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in before checkout."},{status:401});
  const body=await req.json().catch(()=>({}));const courseId=typeof body.courseId==="string"?body.courseId:"";
  if(!mongoose.isValidObjectId(courseId)||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Choose a valid course."},{status:400});
  await connectDB();const course=await Course.findOne({_id:courseId,isPublished:true}).select("title price").lean();
  if(!course)return NextResponse.json({error:"This course is unavailable."},{status:404});
  const amountRupees=Number(course.price);if(!Number.isFinite(amountRupees)||amountRupees<=0||amountRupees>1000000)return NextResponse.json({error:"This course is not configured for online checkout."},{status:409});
  const studentId=new mongoose.Types.ObjectId(profile.id),courseObjectId=new mongoose.Types.ObjectId(courseId);
  const existing=await Enrollment.findOne({studentId,courseId:courseObjectId,status:"active"}).select("_id").lean();if(existing)return NextResponse.json({error:"You are already enrolled in this course."},{status:409});
  const keyId=process.env.RAZORPAY_KEY_ID,secret=process.env.RAZORPAY_KEY_SECRET;if(!keyId||!secret)return NextResponse.json({error:"Online payments are not configured yet. Please contact support."},{status:503});
  const receipt=("cc_"+randomUUID().replace(/-/g,"")).slice(0,40),amountPaise=Math.round(amountRupees*100);
  const response=await fetch("https://api.razorpay.com/v1/orders",{method:"POST",headers:{Authorization:"Basic "+Buffer.from(keyId+":"+secret).toString("base64"),"Content-Type":"application/json"},body:JSON.stringify({amount:amountPaise,currency:"INR",receipt,notes:{studentId:profile.id,courseId}}),cache:"no-store"});
  const order=await response.json().catch(()=>null);if(!response.ok||!order?.id){console.error("Razorpay order creation failed:",order);return NextResponse.json({error:"Unable to start payment. Please try again."},{status:502});}
  await Payment.create({studentId,courseId:courseObjectId,amount:amountRupees,currency:"INR",status:"created",razorpayOrderId:order.id});
  return NextResponse.json({keyId,orderId:order.id,amount:order.amount,currency:order.currency,courseName:course.title});
 }catch(error){console.error("MongoDB course checkout order failed:",error);return NextResponse.json({error:"Unable to start checkout. Please try again."},{status:503});}
}
