import {NextRequest,NextResponse} from "next/server";
import {SESSION_COOKIE,readSession} from "@/lib/session";
import {connectDB} from "@/lib/db";
import ResumeProfile from "@/models/ResumeProfile";
import User from "@/models/User";

async function getStudent(req:NextRequest){
 const token=req.cookies.get(SESSION_COOKIE)?.value;
 const session=token?await readSession(token):null;
 if(!session)return null;
 await connectDB();
 const user=await User.findOne({_id:session.userId,isActive:true,role:"student"}).select("_id name email phone");
 return user;
}
const clean=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
const cleanList=(v:unknown,maxItems:number,fields:string[])=>{
 if(!Array.isArray(v))return [];
 return v.slice(0,maxItems).map(item=>{
  const row:Record<string,string>={};
  for(const field of fields)row[field]=clean((item as Record<string,unknown>)?.[field],field==="details"?1000:300);
  return row;
 });
};
export async function GET(req:NextRequest){
 try{
  const user=await getStudent(req);
  if(!user)return NextResponse.json({error:"Please sign in with a student account."},{status:401});
  const profile=await ResumeProfile.findOne({userId:user._id}).lean();
  return NextResponse.json({profile:profile||{headline:"",summary:"",location:"",phone:user.phone||"",email:user.email,website:"",linkedin:"",skills:[],education:[],experience:[],projects:[]}});
 }catch{return NextResponse.json({error:"Could not load your resume."},{status:500})}
}
export async function PUT(req:NextRequest){
 try{
  const user=await getStudent(req);
  if(!user)return NextResponse.json({error:"Please sign in with a student account."},{status:401});
  const body=await req.json().catch(()=>null);
  if(!body||typeof body!=="object")return NextResponse.json({error:"Invalid resume details."},{status:400});
  const skills=Array.isArray(body.skills)?body.skills.slice(0,40).map((x:unknown)=>clean(x,60)).filter(Boolean):[];
  const data={
   headline:clean(body.headline,140),summary:clean(body.summary,1500),location:clean(body.location,120),
   phone:clean(body.phone,30),email:clean(body.email,254),website:clean(body.website,300),linkedin:clean(body.linkedin,300),
   skills,
   education:cleanList(body.education,10,["qualification","institution","year","details"]),
   experience:cleanList(body.experience,10,["role","company","period","details"]),
   projects:cleanList(body.projects,20,["name","link","details"])
  };
  if(data.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return NextResponse.json({error:"Enter a valid email address."},{status:400});
  const profile=await ResumeProfile.findOneAndUpdate({userId:user._id},{$set:data,$setOnInsert:{userId:user._id}},{new:true,upsert:true,runValidators:true}).lean();
  return NextResponse.json({profile,message:"Resume saved successfully."});
 }catch{return NextResponse.json({error:"Could not save your resume. Please try again."},{status:500})}
}
