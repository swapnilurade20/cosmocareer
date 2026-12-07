import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ServiceOrder from "@/models/ServiceOrder";
import { getCurrentProfile } from "@/lib/supabase/profile";
export async function GET(){try{const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Sign in required."},{status:401});await connectDB();const orders=await ServiceOrder.find({customerId:profile.id}).sort({createdAt:-1}).limit(100).lean();return NextResponse.json({orders:orders.map(o=>({_id:String(o._id),serviceName:o.serviceName,status:o.status,createdAt:o.createdAt,totalAmount:o.totalAmount,advanceRequired:o.advanceRequired,paymentStatus:o.paymentStatus,brief:o.brief,advancePaid:o.advancePaid?o.advanceRequired:0,balancePaid:o.balancePaid?Math.max(0,o.totalAmount-o.advanceRequired):0}))});}catch(e){console.error("MongoDB service orders GET:",e);return NextResponse.json({error:"Unable to load your service orders."},{status:503});}}
