"use client";

import {useMemo,useState} from "react";
import Link from "next/link";

type Question={q:string;o:readonly string[];a:number;e:string};
const questions:Question[]=[
 {q:"What is a prompt in an AI creation tool?",o:["An instruction describing the result you want","A video export setting","A computer password","A copyright certificate"],a:0,e:"A prompt gives the AI tool instructions or context for generating an output."},
 {q:"Which prompt is usually more useful for generating a visual?",o:["Make something","A detailed description of subject, setting, style, framing and mood","Do it quickly","Surprise me with anything"],a:1,e:"Specific details help communicate the intended visual and reduce ambiguity."},
 {q:"What is a storyboard used for?",o:["Planning scenes and the sequence of a video","Increasing internet speed","Storing passwords","Measuring microphone volume"],a:0,e:"A storyboard maps the key shots and helps keep a video coherent."},
 {q:"Why should AI-generated clips be reviewed before publishing?",o:["They are always factually correct","They may contain visual errors, inconsistencies or misleading details","Reviewing reduces resolution","AI clips cannot be edited"],a:1,e:"AI outputs can include artifacts or inaccuracies, so human review is essential."},
 {q:"What helps maintain consistency across multiple AI-generated scenes?",o:["Changing the character description every time","Using consistent character, setting and style references","Removing all scene descriptions","Randomising every prompt"],a:1,e:"Repeated visual details and references help scenes feel like parts of one story."},
 {q:"What should you do when an AI voice imitates a real person's voice?",o:["Publish without checking","Obtain appropriate consent and follow applicable rules","Claim the person recorded it","Use it for any purpose"],a:1,e:"Voice likeness can raise consent, privacy and deception concerns. Use authorised voices transparently."},
 {q:"Which workflow is most sensible for a short AI-assisted video?",o:["Publish the first output immediately","Plan, generate assets, edit, review and then publish","Generate random clips with no story","Skip audio and quality checks"],a:1,e:"A planned workflow combines AI generation with editing, quality control and a clear narrative."},
 {q:"What does an AI video tool's export resolution describe?",o:["The dimensions/detail level of the output video","The number of subscribers","The length of the prompt","The creator's internet password"],a:0,e:"Resolution describes the pixel dimensions of the exported video."},
 {q:"AI-generated images and voices are automatically free of copyright, consent and platform-policy concerns.",o:["True","False"],a:1,e:"Rights and platform policies still matter. Check tool terms, licences, permissions and disclosure requirements."},
 {q:"Human judgement and storytelling remain important when using AI video tools.",o:["True","False"],a:0,e:"AI can assist production, but people remain responsible for creative decisions, accuracy and ethical publishing."}
];
export default function AIVideoCreationQuizPage(){
 const [answers,setAnswers]=useState<Record<number,number>>({});
 const [submitted,setSubmitted]=useState(false);
 const score=useMemo(()=>questions.reduce((n,q,i)=>n+(answers[i]===q.a?1:0),0),[answers]);
 const reset=()=>{setAnswers({});setSubmitted(false)};
 return <main className="section"><div className="container" style={{maxWidth:900}}>
 <Link href="/courses/ai-video-creation" className="muted">← Back to AI Video Creation course</Link>
 <div style={{marginTop:24,marginBottom:28}}><span className="tag">COSMOCAREER • COURSE ASSESSMENT</span><h1 style={{fontSize:"clamp(32px,5vw,48px)",margin:"12px 0"}}>AI Video Creation Fundamentals</h1><p className="muted">10 questions · Beginner level · 60% passing score</p><div style={{height:8,background:"var(--line,#e5e7eb)",borderRadius:99,overflow:"hidden",marginTop:18}}><div style={{height:"100%",width:(Object.keys(answers).length/questions.length*100)+"%",background:"var(--primary,#625ce7)",transition:"width .2s"}}/></div><small className="muted">{Object.keys(answers).length} of {questions.length} answered</small></div>
 {questions.map((q,i)=><section className="card" key={i} style={{marginBottom:16,padding:22}}><span className="tag">QUESTION {i+1}</span><h2 style={{fontSize:19,lineHeight:1.55,margin:"12px 0 16px"}}>{q.q}</h2><div style={{display:"grid",gap:9}}>{q.o.map((option,j)=>{const selected=answers[i]===j;const correct=submitted&&q.a===j;const wrong=submitted&&selected&&!correct;return <button key={option} type="button" disabled={submitted} onClick={()=>setAnswers(p=>({...p,[i]:j}))} style={{textAlign:"left",padding:"13px 15px",borderRadius:12,border:correct?"1px solid #16a34a":wrong?"1px solid #dc2626":selected?"1px solid var(--primary,#625ce7)":"1px solid var(--line,#e5e7eb)",background:correct?"#ecfdf3":wrong?"#fef2f2":selected?"rgba(98,92,231,.08)":"transparent",color:"inherit"}}><b style={{marginRight:10}}>{String.fromCharCode(65+j)}.</b>{option}</button>})}</div>{submitted&&<div style={{marginTop:14,padding:14,borderRadius:12,background:"var(--surface-secondary,#f8fafc)"}}><b>Correct answer: {q.o[q.a]}</b><p className="muted" style={{margin:"6px 0 0"}}>{q.e}</p></div>}</section>)}
 {!submitted?<button className="btn primary" disabled={Object.keys(answers).length!==questions.length} onClick={()=>setSubmitted(true)} style={{width:"100%",justifyContent:"center",padding:16}}>Submit quiz</button>:<section className="card" style={{padding:24,textAlign:"center"}}><span className="tag">QUIZ RESULT</span><h2 style={{fontSize:34,margin:"12px 0"}}>{score}/{questions.length}</h2><p style={{fontSize:18,fontWeight:700,color:score>=6?"#15803d":"#b45309"}}>{score>=6?"Congratulations! You passed.":"Keep practising and try again."}</p><p className="muted">Your score: {score*10}% · Passing score: 60%</p><button className="btn primary" onClick={reset}>Retake quiz</button></section>}
 <p className="muted" style={{fontSize:13,marginTop:18}}>Demo assessment: answers are checked in your browser. Results are not yet saved to a student account.</p>
 </div></main>;
}
