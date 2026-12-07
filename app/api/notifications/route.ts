import { NextRequest,NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET(){
  try{
    const profile=await getCurrentProfile();
    if(!profile)return NextResponse.json({error:"Sign in required."},{status:401});
    if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
    await connectDB();
    const userId=new mongoose.Types.ObjectId(profile.id);
    const [rows,unread]=await Promise.all([
      Notification.find({userId}).sort({createdAt:-1}).limit(100).lean(),
      Notification.countDocuments({userId,readAt:null}),
    ]);
    return NextResponse.json({notifications:rows.map(n=>({_id:String(n._id),title:n.title,message:n.message,href:n.href,category:n.category,readAt:n.readAt,createdAt:n.createdAt})),unread});
  }catch(e){console.error("MongoDB notifications GET:",e);return NextResponse.json({error:"Unable to load notifications."},{status:503});}
}
export async function PATCH(req:NextRequest){
  try{
    const profile=await getCurrentProfile();
    if(!profile)return NextResponse.json({error:"Sign in required."},{status:401});
    if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
    const body=await req.json().catch(()=>null);
    await connectDB();
    const userId=new mongoose.Types.ObjectId(profile.id);
    if(body?.markAllRead===true){await Notification.updateMany({userId,readAt:null},{$set:{readAt:new Date()}});return NextResponse.json({success:true});}
    const id=typeof body?.id==="string"?body.id:"";
    if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"A valid notification id is required."},{status:400});
    await Notification.updateOne({_id:id,userId,readAt:null},{$set:{readAt:new Date()}});
    return NextResponse.json({success:true});
  }catch(e){console.error("MongoDB notifications PATCH:",e);return NextResponse.json({error:"Unable to update notification."},{status:503});}
}
