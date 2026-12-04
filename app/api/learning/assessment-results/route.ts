import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {requireLearner} from "@/lib/learner";
import Course from "@/models/Course";
import CourseAssessmentAttempt from "@/models/CourseAssessmentAttempt";

const assessments:Record<string,{courseSlug:string;title:string;answers:number[][]}>={
 "video-editing":{courseSlug:"video-editing",title:"Video Editing Fundamentals",answers:[[0],[1],[2],[0],[1],[0,1],[1],[0],[1],[0]]},
 "content-creator":{courseSlug:"content-creator",title:"Content Creation Fundamentals",answers:[[0],[1],[1],[0],[1],[1],[0],[1],[1],[0]]},
 "ai-video-creation":{courseSlug:"ai-video-creation",title:"AI Video Creation Fundamentals",answers:[[0],[1],[0],[1],[1],[1],[1],[0],[1],[0]]}
};

export async function GET(req:NextRequest){
 const auth=await requireLearner(req);if("error" in auth)return auth.error;
 const attempts=await CourseAssessmentAttempt.find({studentId:auth.user._id}).sort({submittedAt:-1}).limit(100).populate({path:"courseId",select:"title slug"}).lean();
 return NextResponse.json({attempts});
}
export async function POST(req:NextRequest){
 const auth=await requireLearner(req);if("error" in auth)return auth.error;
 let body:any;try{body=await req.json()}catch{return NextResponse.json({error:"Invalid request body."},{status:400})}
 const assessment=assessments[String(body?.assessmentSlug||"")];
 if(!assessment)return NextResponse.json({error:"Unknown course assessment."},{status:400});
 const answers=body?.answers;
 if(!Array.isArray(answers)||answers.length!==assessment.answers.length||answers.some((v:unknown)=>!Array.isArray(v)||v.some((n:unknown)=>!Number.isInteger(n)||Number(n)<0||Number(n)>5)))return NextResponse.json({error:"Please answer all questions before submitting."},{status:400});
 const course=await Course.findOne({slug:assessment.courseSlug}).select("_id title slug").lean();
 if(!course)return NextResponse.json({error:"Course record was not found. Please contact support."},{status:404});
 const score=assessment.answers.reduce((total,correct,index)=>{
  const selected=[...answers[index] as number[]].sort((a,b)=>a-b);
  const expected=[...correct].sort((a,b)=>a-b);
  return total+(selected.length===expected.length&&selected.every((value,i)=>value===expected[i])?1:0);
 },0);
 const totalQuestions=assessment.answers.length;
 const scorePercent=Math.round(score/totalQuestions*100);
 const attempt=await CourseAssessmentAttempt.create({studentId:auth.user._id,courseId:course._id,courseSlug:assessment.courseSlug,assessmentSlug:body.assessmentSlug,assessmentTitle:assessment.title,answers,score,totalQuestions,scorePercent,passed:scorePercent>=60});
 return NextResponse.json({attempt:{_id:attempt._id,assessmentTitle:attempt.assessmentTitle,courseSlug:attempt.courseSlug,score:attempt.score,totalQuestions:attempt.totalQuestions,scorePercent:attempt.scorePercent,passed:attempt.passed,submittedAt:attempt.submittedAt}},{status:201});
}
