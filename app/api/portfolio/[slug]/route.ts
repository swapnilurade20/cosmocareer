import {NextRequest,NextResponse} from "next/server";
import {connectDB} from "@/lib/db";
import ResumeProfile from "@/models/ResumeProfile";
import User from "@/models/User";

export async function GET(_req:NextRequest,{params}:{params:Promise<{slug:string}>}){
 try{
  const {slug}=await params;
  if(!/^[a-z0-9-]{1,50}$/.test(slug))return NextResponse.json({error:"Portfolio not found."},{status:404});
  await connectDB();
  const profile=await ResumeProfile.findOne({publicSlug:slug,isPublic:true}).lean();
  if(!profile)return NextResponse.json({error:"This portfolio is private or does not exist."},{status:404});
  const user=await User.findOne({_id:profile.userId,isActive:true,role:"student"}).select("name").lean();
  if(!user)return NextResponse.json({error:"Portfolio not found."},{status:404});
  return NextResponse.json({portfolio:{
   name:user.name,headline:profile.headline,summary:profile.summary,location:profile.location,
   email:profile.showEmail?profile.email:"",phone:profile.showPhone?profile.phone:"",
   website:profile.website,linkedin:profile.linkedin,skills:profile.skills,
   education:profile.education,experience:profile.experience,projects:profile.projects
  }},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Unable to load this portfolio."},{status:500})}
}
