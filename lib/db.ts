import mongoose from "mongoose";
type Cache={conn:typeof mongoose|null;promise:Promise<typeof mongoose>|null};
declare global{var mongooseCache:Cache|undefined}
const cache=global.mongooseCache??(global.mongooseCache={conn:null,promise:null});
export async function connectDB(){
 const uri=process.env.MONGODB_URI;
 if(!uri)throw new Error("MONGODB_URI is not configured");
 if(cache.conn&&mongoose.connection.readyState===1)return cache.conn;
 if(!cache.promise){
  cache.promise=mongoose.connect(uri,{bufferCommands:false})
   .then(connection=>{cache.conn=connection;return connection;})
   .catch(error=>{cache.conn=null;cache.promise=null;throw error;});
 }
 return cache.promise;
}
