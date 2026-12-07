import mongoose,{Schema,type Model} from "mongoose";
export interface ISiteSetting { key:string; value:unknown; updatedBy?:string }
const schema=new Schema<ISiteSetting>({key:{type:String,required:true,unique:true,index:true},value:{type:Schema.Types.Mixed,required:true},updatedBy:String},{timestamps:true});
const SiteSetting:Model<ISiteSetting>=mongoose.models.SiteSetting||mongoose.model<ISiteSetting>("SiteSetting",schema);
export default SiteSetting;
