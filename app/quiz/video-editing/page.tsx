"use client";

import {useMemo,useState} from "react";
import Link from "next/link";

type SingleQuestion={kind:"single";q:string;o:readonly string[];a:number;e:string};
type MultiQuestion={kind:"multi";q:string;o:readonly string[];a:readonly number[];e:string};
type BooleanQuestion={kind:"boolean";q:string;a:boolean;e:string};
type Question=SingleQuestion|MultiQuestion|BooleanQuestion;
type Answer=number|number[]|boolean;

const questions:Question[]=[
 {kind:"single",q:"What is the main purpose of a video editing timeline?",o:["Arrange and edit video and audio clips","Increase camera sensor size","Improve internet speed","Change the computer operating system"],a:0,e:"The timeline organizes clips, layers and their timing in a project."},
 {kind:"single",q:"What does FPS mean in video production?",o:["File Processing Size","Frames Per Second","Final Pixel Scale","Film Production Software"],a:1,e:"FPS describes how many individual frames are displayed each second."},
 {kind:"single",q:"Which format is widely used for exporting videos for online platforms?",o:["PSD","DOCX","MP4","XLSX"],a:2,e:"MP4 is a widely supported video container format used for online delivery."},
 {kind:"single",q:"What is a J-cut in video editing?",o:["The next shot's audio starts before its video appears","The video freezes at the end of a clip","The entire video plays in reverse","The image gradually becomes brighter"],a:0,e:"A J-cut introduces the upcoming shot's audio before its picture."},
 {kind:"single",q:"What is the primary purpose of proxy files in video editing?",o:["Replace original footage permanently","Make editing smoother using lower-resolution copies","Add subtitles automatically","Increase original camera resolution"],a:1,e:"Proxy media reduces editing workload while retaining links to original footage."},
 {kind:"multi",q:"Which TWO actions can help improve dialogue audio quality?",o:["Reduce unwanted background noise","Adjust dialogue volume to a consistent level","Sharpen every video frame","Increase video resolution"],a:[0,1],e:"Careful noise reduction and consistent dialogue levels can improve speech clarity."},
 {kind:"single",q:"What is the purpose of keyframes in video editing?",o:["Store project passwords","Control changes in properties over time","Delete unused media files","Convert every video into an image"],a:1,e:"Keyframes define property values at different points, allowing animation or gradual changes."},
 {kind:"single",q:"What is the main difference between colour correction and colour grading?",o:["Correction balances footage; grading creates a visual style","Correction adds subtitles; grading adds transitions","Correction edits audio; grading edits video speed","They have exactly the same purpose"],a:0,e:"Correction aims for balanced, consistent footage; grading shapes its creative look."},
 {kind:"boolean",q:"A proxy file is always the final full-resolution video export.",a:false,e:"Proxies are typically lower-resolution editing copies. Final exports are rendered separately."},
 {kind:"boolean",q:"A J-cut allows the audio of the upcoming shot to begin before its video appears.",a:true,e:"In a J-cut, the next shot's audio leads into its video."}
];

export default function VideoEditingQuizPage(){
 const [answers,setAnswers]=useState<Record<number,Answer>>({});
 const [submitted,setSubmitted]=useState(false);
 const [saving,setSaving]=useState(false);
 const [saveMessage,setSaveMessage]=useState("");
 const score=useMemo(()=>questions.reduce((total,q,i)=>{
  const answer=answers[i];
  if(q.kind==="multi"){
   const selected=Array.isArray(answer)?answer:[];
   const correct=q.a;
   return total+(selected.length===correct.length&&correct.every(value=>selected.includes(value))?1:0);
  }
  return total+(answer===q.a?1:0);
 },0),[answers]);
 const choose=(index:number,value:number|boolean,multi:boolean)=>{
  if(submitted)return;
  setAnswers(previous=>{
   const current=previous[index];
   if(!multi)return {...previous,[index]:value};
   const selected=Array.isArray(current)?current:[];
   const next=selected.includes(value as number)?selected.filter(item=>item!==value):[...selected,value as number];
   return {...previous,[index]:next};
  });
 };
 const reset=()=>{setAnswers({});setSubmitted(false);};
 const submitQuiz=async()=>{setSaving(true);setSaveMessage("");try{const normalized=questions.map((q,i)=>{const answer=answers[i];if(q.kind==="multi")return Array.isArray(answer)?answer:[];if(q.kind==="boolean")return [answer===true?0:1];return typeof answer==="number"?[answer]:[]});const r=await fetch("/api/learning/assessment-results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({assessmentSlug:"video-editing",answers:normalized})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Your result could not be saved.");setSaveMessage("Result saved to your Student Dashboard.");}catch(e){setSaveMessage(e instanceof Error&&e.message==="Sign in required."?"Sign in to save this result to your Student Dashboard.":e instanceof Error?e.message:"Unable to save result.");}finally{setSubmitted(true);setSaving(false);}};
 return <main className="section"><div className="container" style={{maxWidth:900}}>
  <Link href="/courses/video-editing" className="muted">← Back to Video Editing course</Link>
  <div style={{marginTop:24,marginBottom:28}}>
   <span className="tag">COSMOCAREER • COURSE ASSESSMENT</span>
   <h1 style={{fontSize:"clamp(32px,5vw,48px)",margin:"12px 0"}}>Video Editing Fundamentals</h1>
   <p className="muted">10 questions · Beginner to advanced · 60% passing score</p>
   <div style={{height:8,background:"var(--line,#e5e7eb)",borderRadius:99,overflow:"hidden",marginTop:18}}>
    <div style={{height:"100%",width:(Object.keys(answers).length/questions.length*100)+"%",background:"var(--primary,#625ce7)",transition:"width .2s"}}/>
   </div>
   <small className="muted">{Object.keys(answers).length} of {questions.length} answered</small>
  </div>
  {questions.map((q,index)=>{
   const options=q.kind==="boolean"?["True","False"]:[...q.o];
   const selectedAnswer=answers[index];
   return <section className="card" key={index} style={{marginBottom:16,padding:22}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,marginBottom:12}}>
     <span className="tag">QUESTION {index+1}</span>
     <small className="muted">{q.kind==="multi"?"Select 2":q.kind==="boolean"?"True / False":"Single answer"}</small>
    </div>
    <h2 style={{fontSize:19,lineHeight:1.55,marginBottom:16}}>{q.q}</h2>
    <div style={{display:"grid",gap:9}}>
     {options.map((option,optionIndex)=>{
      const value:Answer=q.kind==="boolean"?optionIndex===0:optionIndex;
      const selected=q.kind==="multi"?Array.isArray(selectedAnswer)&&selectedAnswer.includes(optionIndex):selectedAnswer===value;
      const correct=submitted&&(q.kind==="multi"?q.a.includes(optionIndex):q.kind==="boolean"?q.a===(optionIndex===0):q.a===optionIndex);
      const wrong=submitted&&selected&&!correct;
      return <button type="button" key={option} disabled={submitted} onClick={()=>choose(index,value,q.kind==="multi")} style={{textAlign:"left",padding:"13px 15px",borderRadius:12,border:correct?"1px solid #16a34a":wrong?"1px solid #dc2626":selected?"1px solid var(--primary,#625ce7)":"1px solid var(--line,#e5e7eb)",background:correct?"#ecfdf3":wrong?"#fef2f2":selected?"rgba(98,92,231,.08)":"transparent",color:"inherit",cursor:submitted?"default":"pointer"}}>
       <span style={{fontWeight:700,marginRight:10}}>{q.kind==="boolean"?(optionIndex===0?"T":"F"):String.fromCharCode(65+optionIndex)+"."}</span>{option}
      </button>;
     })}
    </div>
    {submitted&&<div style={{marginTop:14,padding:14,borderRadius:12,background:"var(--surface-secondary,#f8fafc)"}}>
     <b>{q.kind==="multi"?"Correct answers: "+q.a.map(value=>String.fromCharCode(65+value)).join(", "):"Correct answer: "+(q.kind==="boolean"?(q.a?"True":"False"):q.o[q.a]??"Not available")}</b>
     <p className="muted" style={{margin:"6px 0 0"}}>{q.e}</p>
    </div>}
   </section>;
  })}
  {!submitted?<button className="btn primary" disabled={saving||Object.keys(answers).length!==questions.length} onClick={submitQuiz} style={{width:"100%",justifyContent:"center",padding:16}}>{saving?"Saving result…":"Submit quiz"}</button>:<section className="card" style={{padding:24,textAlign:"center"}}>
   <span className="tag">QUIZ RESULT</span><h2 style={{fontSize:34,margin:"12px 0"}}>{score}/{questions.length}</h2>
   <p style={{fontSize:18,fontWeight:700,color:score>=6?"#15803d":"#b45309"}}>{score>=6?"Congratulations! You passed.":"Keep practising and try again."}</p>
   <p className="muted">Your score: {score*10}% · Passing score: 60%</p>
   <button className="btn primary" onClick={reset}>Retake quiz</button>
  </section>}
  {saveMessage&&<p role="status" className="muted" style={{fontSize:14,marginTop:16}}>{saveMessage} {saveMessage.startsWith("Sign in")&&<Link href="/login">Sign in</Link>}</p>}
 <p className="muted" style={{fontSize:13,marginTop:18}}>Your result is saved to your student account when you are signed in. Guest attempts remain local to this browser.</p>
 </div></main>;
}
