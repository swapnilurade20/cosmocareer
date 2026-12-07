import {NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){
 const checks={mongodbConfigured:Boolean(process.env.MONGODB_URI),authSecretConfigured:Boolean(process.env.AUTH_SECRET&&process.env.AUTH_SECRET.length>=32),database:"not_checked" as "not_checked"|"connected"|"failed"};
 let status=200;
 if(!checks.mongodbConfigured||!checks.authSecretConfigured){status=503;}
 else{try{await connectDB();await mongoose.connection.db?.admin().ping();checks.database="connected";}catch(error){checks.database="failed";status=503;console.error("Auth health database check failed:",error);}}
 return NextResponse.json({ok:status===200,service:"CosmoCareer authentication",checks}, {status,headers:{"Cache-Control":"no-store, max-age=0"}});
}
