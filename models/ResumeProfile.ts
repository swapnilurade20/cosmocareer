import mongoose,{Schema,type Model} from "mongoose";

export interface IResumeProfile {
 userId:mongoose.Types.ObjectId;
 headline:string; summary:string; location:string; phone:string; email:string; website:string; linkedin:string;
 skills:string[];
 education:{qualification:string;institution:string;year:string;details:string}[];
 experience:{role:string;company:string;period:string;details:string}[];
 projects:{name:string;link:string;details:string}[];
 publicSlug:string; isPublic:boolean; showEmail:boolean; showPhone:boolean;
 updatedAt?:Date;
}
const schema=new Schema<IResumeProfile>({
 userId:{type:Schema.Types.ObjectId,ref:"User",required:true,unique:true,index:true},
 headline:{type:String,default:"",maxlength:140},summary:{type:String,default:"",maxlength:1500},
 location:{type:String,default:"",maxlength:120},phone:{type:String,default:"",maxlength:30},
 email:{type:String,default:"",maxlength:254},website:{type:String,default:"",maxlength:300},linkedin:{type:String,default:"",maxlength:300},
 skills:{type:[String],default:[]},
 education:{type:[new Schema({qualification:{type:String,default:"",maxlength:160},institution:{type:String,default:"",maxlength:160},year:{type:String,default:"",maxlength:40},details:{type:String,default:"",maxlength:500}},{_id:false})],default:[]},
 experience:{type:[new Schema({role:{type:String,default:"",maxlength:160},company:{type:String,default:"",maxlength:160},period:{type:String,default:"",maxlength:80},details:{type:String,default:"",maxlength:1000}},{_id:false})],default:[]},
 projects:{type:[new Schema({name:{type:String,default:"",maxlength:160},link:{type:String,default:"",maxlength:300},details:{type:String,default:"",maxlength:1000}},{_id:false})],default:[]},
 publicSlug:{type:String,default:"",maxlength:50,index:true},isPublic:{type:Boolean,default:false},
 showEmail:{type:Boolean,default:false},showPhone:{type:Boolean,default:false}
},{timestamps:true});
const ResumeProfile:Model<IResumeProfile>=mongoose.models.ResumeProfile||mongoose.model<IResumeProfile>("ResumeProfile",schema);
export default ResumeProfile;
