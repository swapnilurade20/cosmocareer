import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Enrollment from "@/models/Enrollment";
import Assignment from "@/models/Assignment";
import AssignmentSubmission from "@/models/AssignmentSubmission";
export async function GET(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  const courseId=req.nextUrl.searchParams.get("courseId");if(!courseId||!mongoose.isValidObjectId(courseId)||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"A valid courseId is required."},{status:400});
  await connectDB();const studentId=new mongoose.Types.ObjectId(profile.id),courseObjectId=new mongoose.Types.ObjectId(courseId);
  const enrollment=await Enrollment.findOne({studentId,courseId:courseObjectId,status:"active"}).select("_id").lean();
  if(!enrollment)return NextResponse.json({error:"Enrolment required."},{status:403});
  const assignments=await Assignment.find({courseId:courseObjectId,isPublished:true}).sort({createdAt:1}).lean();
  const ids=assignments.map(a=>a._id);
  const submissions=ids.length?await AssignmentSubmission.find({studentId,assignmentId:{$in:ids}}).lean():[];
  return NextResponse.json({assignments:assignments.map(a=>({id:String(a._id),course_id:String(a.courseId),module_id:a.moduleId?String(a.moduleId):null,title:a.title,instructions:a.instructions,due_at:a.dueAt,max_score:a.maxScore,created_at:a.createdAt})),submissions:submissions.map(s=>({id:String(s._id),assignment_id:String(s.assignmentId),status:s.status,score:s.score??null,feedback:s.feedback,submitted_at:s.submittedAt,graded_at:s.gradedAt??null,attempt_count:s.attemptCount}))});
 }catch(error){console.error("MongoDB assignments GET:",error);return NextResponse.json({error:"Unable to load assignments."},{status:503});}
}
