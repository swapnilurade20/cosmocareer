import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Quiz from "@/models/Quiz";
import Enrollment from "@/models/Enrollment";
import QuizAttempt from "@/models/QuizAttempt";
const schema=z.object({answers:z.array(z.number().int().nonnegative()).min(1).max(100)});
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  const {id}=await params;const parsed=schema.safeParse(await req.json().catch(()=>null));
  if(!mongoose.isValidObjectId(id)||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid quiz."},{status:400});
  if(!parsed.success)return NextResponse.json({error:"Submit one option index for each question."},{status:400});
  await connectDB();const quiz=await Quiz.findOne({_id:id,isPublished:true}).lean();if(!quiz)return NextResponse.json({error:"Quiz unavailable."},{status:404});
  const studentId=new mongoose.Types.ObjectId(profile.id);
  const enrollment=await Enrollment.findOne({studentId,courseId:quiz.courseId,status:"active"}).select("_id").lean();if(!enrollment)return NextResponse.json({error:"Enrolment required."},{status:403});
  const count=await QuizAttempt.countDocuments({quizId:quiz._id,studentId});if(count>=quiz.attemptsAllowed)return NextResponse.json({error:"No quiz attempts remaining."},{status:409});
  if(!quiz.questions.length||parsed.data.answers.length!==quiz.questions.length)return NextResponse.json({error:"Submit one option index for every quiz question."},{status:400});
  let correct=0;for(let i=0;i<quiz.questions.length;i++){const q=quiz.questions[i],answer=parsed.data.answers[i];if(answer>=q.options.length)return NextResponse.json({error:"An answer option is invalid."},{status:400});if(answer===q.correctOption)correct++;}
  const scorePercent=Math.round(correct/quiz.questions.length*100),passed=scorePercent>=quiz.passPercent;
  const attempt=await QuizAttempt.create({quizId:quiz._id,studentId,answers:parsed.data.answers,scorePercent,passed});
  const review=quiz.questions.map((q,i)=>({correct:parsed.data.answers[i]===q.correctOption,correctOption:q.correctOption,explanation:q.explanation}));
  return NextResponse.json({attempt:{id:String(attempt._id),score_percent:attempt.scorePercent,passed:attempt.passed,submitted_at:attempt.submittedAt},review},{status:201});
 }catch(error){console.error("MongoDB quiz attempt:",error);return NextResponse.json({error:"Unable to submit this quiz right now."},{status:503});}
}
