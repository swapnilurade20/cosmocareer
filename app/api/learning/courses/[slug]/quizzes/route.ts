import {NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Course from "@/models/Course";
import Enrollment from "@/models/Enrollment";
import Quiz from "@/models/Quiz";
import QuizAttempt from "@/models/QuizAttempt";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
  const {slug}=await params;await connectDB();
  const course=await Course.findOne({slug,isPublished:true}).select("_id").lean();if(!course)return NextResponse.json({error:"Course not found."},{status:404});
  const enrollment=await Enrollment.findOne({studentId:new mongoose.Types.ObjectId(profile.id),courseId:course._id,status:"active"}).select("_id").lean();
  if(!enrollment)return NextResponse.json({error:"Enrolment required."},{status:403});
  const quizzes=await Quiz.find({courseId:course._id,isPublished:true}).sort({createdAt:1}).lean();
  const ids=quizzes.map(q=>q._id);
  const attempts=ids.length?await QuizAttempt.find({studentId:new mongoose.Types.ObjectId(profile.id),quizId:{$in:ids}}).sort({submittedAt:-1}).lean():[];
  return NextResponse.json({quizzes:quizzes.map(q=>{const own=attempts.filter(a=>String(a.quizId)===String(q._id));return {_id:String(q._id),id:String(q._id),title:q.title,pass_percent:q.passPercent,attempts_allowed:q.attemptsAllowed,module_id:q.moduleId?String(q.moduleId):null,questions:q.questions.map((question,index)=>({id:String(question._id??index),prompt:question.prompt,options:question.options})),attemptsUsed:own.length,lastAttempt:own[0]?{id:String(own[0]._id),score_percent:own[0].scorePercent,passed:own[0].passed,submitted_at:own[0].submittedAt,answers:own[0].answers}:null};})});
 }catch(error){console.error("MongoDB quizzes GET:",error);return NextResponse.json({error:"Unable to load quizzes."},{status:503});}
}
