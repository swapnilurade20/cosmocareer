import mongoose,{Schema,type Model} from "mongoose";

export interface ICourseAssessmentAttempt {
 studentId:mongoose.Types.ObjectId;
 courseId:mongoose.Types.ObjectId;
 courseSlug:string;
 assessmentSlug:string;
 assessmentTitle:string;
 answers:number[][];
 score:number;
 totalQuestions:number;
 scorePercent:number;
 passed:boolean;
 submittedAt:Date;
}
const schema=new Schema<ICourseAssessmentAttempt>({
 studentId:{type:Schema.Types.ObjectId,ref:"User",required:true,index:true},
 courseId:{type:Schema.Types.ObjectId,ref:"Course",required:true,index:true},
 courseSlug:{type:String,required:true,index:true},
 assessmentSlug:{type:String,required:true},
 assessmentTitle:{type:String,required:true},
 answers:{type:[[Number]],default:[]},
 score:{type:Number,min:0,required:true},
 totalQuestions:{type:Number,min:1,required:true},
 scorePercent:{type:Number,min:0,max:100,required:true},
 passed:{type:Boolean,required:true},
 submittedAt:{type:Date,default:Date.now,index:true}
},{timestamps:true});
schema.index({studentId:1,courseSlug:1,submittedAt:-1});
const CourseAssessmentAttempt:Model<ICourseAssessmentAttempt>=mongoose.models.CourseAssessmentAttempt||mongoose.model<ICourseAssessmentAttempt>("CourseAssessmentAttempt",schema);
export default CourseAssessmentAttempt;
