import {NextRequest,NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "node:crypto";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Payment from "@/models/Payment";
import Enrollment from "@/models/Enrollment";
import Course from "@/models/Course";
import User from "@/models/User";
import { sendCosmoEmail } from "@/lib/email";
import { notifyAdmins } from "@/lib/notify";
export async function POST(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  const body=await req.json().catch(()=>({}));const orderId=typeof body.razorpay_order_id==="string"?body.razorpay_order_id:"";const paymentId=typeof body.razorpay_payment_id==="string"?body.razorpay_payment_id:"";const signature=typeof body.razorpay_signature==="string"?body.razorpay_signature:"";
  if(!orderId||!paymentId||!signature)return NextResponse.json({error:"Payment details are incomplete."},{status:400});
  const secret=process.env.RAZORPAY_KEY_SECRET,keyId=process.env.RAZORPAY_KEY_ID;if(!secret||!keyId)return NextResponse.json({error:"Payment verification is not configured."},{status:503});
  if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
  await connectDB();const studentId=new mongoose.Types.ObjectId(profile.id);
  const payment=await Payment.findOne({razorpayOrderId:orderId,studentId});
  if(!payment)return NextResponse.json({error:"Payment order not found for your account."},{status:404});
  if(payment.status==="paid"){await Enrollment.findOneAndUpdate({studentId,courseId:payment.courseId},{$set:{status:"active",source:"payment",enrolledAt:new Date(),completedAt:null}},{upsert:true,new:true,runValidators:true});return NextResponse.json({success:true,alreadyProcessed:true});}
  if(payment.status!=="created")return NextResponse.json({error:"This payment order cannot be verified."},{status:409});
  const expected=createHmac("sha256",secret).update(orderId+"|"+paymentId).digest();let supplied:Buffer;try{supplied=Buffer.from(signature,"hex");}catch{supplied=Buffer.alloc(0);}
  if(supplied.length!==expected.length||!timingSafeEqual(expected,supplied))return NextResponse.json({error:"Payment signature could not be verified."},{status:400});
  const verifyResponse=await fetch("https://api.razorpay.com/v1/payments/"+encodeURIComponent(paymentId),{headers:{Authorization:"Basic "+Buffer.from(keyId+":"+secret).toString("base64")},cache:"no-store"});
  const details=await verifyResponse.json().catch(()=>null),expectedPaise=Math.round(Number(payment.amount)*100);
  if(!verifyResponse.ok||details?.order_id!==orderId||details?.status!=="captured"||details?.amount!==expectedPaise||details?.currency!=="INR")return NextResponse.json({error:"Payment is not yet captured. If money was deducted, contact support with your payment ID."},{status:409});
  payment.status="paid";payment.razorpayPaymentId=paymentId;payment.razorpaySignature=signature;payment.paidAt=new Date();await payment.save();
  await Enrollment.findOneAndUpdate({studentId,courseId:payment.courseId},{$set:{status:"active",source:"payment",enrolledAt:new Date(),completedAt:null}},{upsert:true,new:true,runValidators:true});
  try { const [student,course]=await Promise.all([User.findById(studentId).select("name email").lean(),Course.findById(payment.courseId).select("title").lean()]); if(student?.email) await sendCosmoEmail({to:student.email,name:student.name,subject:"Payment successful — course access activated",heading:"You are enrolled!",message:"Your payment of INR "+payment.amount+" was verified. Your course "+(course?.title||"") +" is now available in your dashboard.",actionUrl:new URL("/dashboard",req.nextUrl.origin).toString(),actionLabel:"Open my courses"}); await notifyAdmins({subject:"CosmoCareer payment received",heading:"New verified course payment",message:"Student: "+(student?.name||"Unknown")+" ("+(student?.email||"")+")\nCourse: "+(course?.title||"Unknown")+"\nAmount: INR "+payment.amount+"\nPayment ID: "+paymentId,actionPath:"/admin/payments"}); } catch(emailError) { console.error("Payment confirmation email failed:",emailError); }
  return NextResponse.json({success:true});
 }catch(error){console.error("MongoDB course payment verification failed:",error);return NextResponse.json({error:"We could not confirm enrolment yet. Please contact support before making another payment."},{status:503});}
}
