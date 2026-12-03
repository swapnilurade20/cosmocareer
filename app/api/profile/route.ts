import {NextRequest,NextResponse} from "next/server";
import {SESSION_COOKIE,readSession} from "@/lib/session";
import {connectDB} from "@/lib/db";
import User from "@/models/User";

export async function PATCH(req:NextRequest){
 const token=req.cookies.get(SESSION_COOKIE)?.value;
 const session=token?await readSession(token):null;
 if(!session)return NextResponse.json({error:"Please sign in again."},{status:401});
 const body=await req.json().catch(()=>null);
 if(!body||typeof body!=="object")return NextResponse.json({error:"Invalid profile details."},{status:400});
 const name=typeof body.name==="string"?body.name.trim():"";
 const phone=typeof body.phone==="string"?body.phone.trim():"";
 const preferredLanguage=body.preferredLanguage;
 if(name.length<2||name.length>100)return NextResponse.json({error:"Name must be between 2 and 100 characters."},{status:400});
 if(phone.length>20|| (phone && !/^[+()\d\s.-]{7,20}$/.test(phone)))return NextResponse.json({error:"Enter a valid phone number."},{status:400});
 if(preferredLanguage!=="en"&&preferredLanguage!=="hi")return NextResponse.json({error:"Choose a supported language."},{status:400});
 await connectDB();
 const user=await User.findOneAndUpdate({_id:session.userId,isActive:true},{$set:{name,phone,preferredLanguage}},{new:true,runValidators:true}).select("name email phone role preferredLanguage");
 if(!user)return NextResponse.json({error:"Account not found."},{status:404});
 return NextResponse.json({user:{name:user.name,email:user.email,phone:user.phone||"",role:user.role,preferredLanguage:user.preferredLanguage}});
}
