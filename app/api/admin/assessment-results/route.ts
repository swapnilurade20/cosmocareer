import {NextRequest,NextResponse} from "next/server";
import {requirePermission} from "@/lib/admin";
import CourseAssessmentAttempt from "@/models/CourseAssessmentAttempt";
export async function GET(req:NextRequest){
 const auth=await requirePermission(req,"enrollments.read");if("error" in auth)return auth.error;
 const attempts=await CourseAssessmentAttempt.find().populate("studentId","name email").populate("courseId","title slug").sort({submittedAt:-1}).limit(500).lean();
 return NextResponse.json({attempts});
}
