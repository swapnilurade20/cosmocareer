"use client";

import {useMemo,useState} from "react";
import Link from "next/link";

type Question={q:string;o:readonly string[];a:number;e:string};
const questions:Question[]=[
 {q:"What is a content niche?",o:["A specific topic or audience a creator focuses on","A video editing transition","A type of camera lens","A social media password"],a:0,e:"A niche gives your content a clear subject and helps the right audience understand why to follow you."},
 {q:"What should a creator do before planning a month of posts?",o:["Copy a competitor's entire page","Define the audience and content goals","Buy expensive equipment","Post at random times"],a:1,e:"Audience and goals guide topics, formats and the purpose of each post."},
 {q:"What is a strong hook designed to do?",o:["Hide the topic","Capture attention and give viewers a reason to continue","Replace the whole video","Guarantee viral reach"],a:1,e:"A hook quickly establishes relevance, curiosity or value."},
 {q:"Which is the best way to build a useful content calendar?",o:["Plan topics, formats and publishing dates","Choose topics only after posting","Repeat the same caption every day","Ignore audience questions"],a:0,e:"A calendar makes publishing more consistent and connects content to a clear plan."},
 {q:"Which title is generally more useful?",o:["Untitled video 04","A clear, specific title that accurately describes the content","A title unrelated to the video","A title made only of random hashtags"],a:1,e:"Specific and accurate titles set expectations and help the right viewers decide to watch."},
 {q:"What should you review to understand how an audience responds?",o:["Only the creator's follower count","Relevant analytics such as retention, reach, saves and comments","The phone battery level","The number of editing effects"],a:1,e:"Different analytics reveal whether people discover, watch and engage with your content."},
 {q:"What is a call to action (CTA)?",o:["A clear prompt asking viewers to take a relevant next step","A copyright notice","A camera setting","A video file format"],a:0,e:"A CTA might invite viewers to comment, subscribe, visit a link or learn more."},
 {q:"What should you do before using music or footage created by someone else?",o:["Assume everything online is free","Check the licence, permission and platform rules","Remove the creator's name","Use it only if the video is short"],a:1,e:"Copyright and licence conditions apply even to short clips and background music."},
 {q:"A content calendar guarantees that every post will go viral.",o:["True","False"],a:1,e:"Planning improves consistency but cannot guarantee reach or virality."},
 {q:"It is useful to adapt content format and presentation to the audience and platform.",o:["True","False"],a:0,e:"Audience needs and platform formats differ, so thoughtful adaptation can improve clarity and usefulness."}
];
export default function ContentCreatorQuizPage(){
 const [answers,setAnswers]=useState<Record<number,number>>({});
 const [submitted,setSubmitted]=useState(false);
 const [saving,setSaving]=useState(false);
 const [saveMessage,setSaveMessage]=useState("");
 const score=useMemo(()=>questions.reduce((n,q,i)=>n+(answers[i]===q.a?1:0),0),[answers]);
 const reset=()=>{setAnswers({});setSubmitted(false)};
 const submitQuiz=async()=>{setSaving(true);setSaveMessage("");try{const normalized=questions.map((q,i)=>[answers[i]]);const r=await fetch("/api/learning/assessment-results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({assessmentSlug:"content-creator",answers:normalized})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Your result could not be saved.");setSaveMessage("Result saved to your Student Dashboard.");}catch(e){setSaveMessage(e instanceof Error&&e.message==="Sign in required."?"Sign in to save this result to your Student Dashboard.":e instanceof Error?e.message:"Unable to save result.");}finally{setSubmitted(true);setSaving(false);}};
 return <main className="section"><div className="container" style={{maxWidth:900}}>
 <Link href="/courses/content-creator" className="muted">← Back to Content Creation course</Link>
 <div style={{marginTop:24,marginBottom:28}}><span className="tag">COSMOCAREER • COURSE ASSESSMENT</span><h1 style={{fontSize:"clamp(32px,5vw,48px)",margin:"12px 0"}}>Content Creation Fundamentals</h1><p className="muted">10 questions · Beginner level · 60% passing score</p><div style={{height:8,background:"var(--line,#e5e7eb)",borderRadius:99,overflow:"hidden",marginTop:18}}><div style={{height:"100%",width:(Object.keys(answers).length/questions.length*100)+"%",background:"var(--primary,#625ce7)",transition:"width .2s"}}/></div><small className="muted">{Object.keys(answers).length} of {questions.length} answered</small></div>
 {questions.map((q,i)=><section className="card" key={i} style={{marginBottom:16,padding:22}}><span className="tag">QUESTION {i+1}</span><h2 style={{fontSize:19,lineHeight:1.55,margin:"12px 0 16px"}}>{q.q}</h2><div style={{display:"grid",gap:9}}>{q.o.map((option,j)=>{const selected=answers[i]===j;const correct=submitted&&q.a===j;const wrong=submitted&&selected&&!correct;return <button key={option} type="button" disabled={submitted} onClick={()=>setAnswers(p=>({...p,[i]:j}))} style={{textAlign:"left",padding:"13px 15px",borderRadius:12,border:correct?"1px solid #16a34a":wrong?"1px solid #dc2626":selected?"1px solid var(--primary,#625ce7)":"1px solid var(--line,#e5e7eb)",background:correct?"#ecfdf3":wrong?"#fef2f2":selected?"rgba(98,92,231,.08)":"transparent",color:"inherit"}}><b style={{marginRight:10}}>{String.fromCharCode(65+j)}.</b>{option}</button>})}</div>{submitted&&<div style={{marginTop:14,padding:14,borderRadius:12,background:"var(--surface-secondary,#f8fafc)"}}><b>Correct answer: {q.o[q.a]}</b><p className="muted" style={{margin:"6px 0 0"}}>{q.e}</p></div>}</section>)}
 {!submitted?<button className="btn primary" disabled={saving||Object.keys(answers).length!==questions.length} onClick={submitQuiz} style={{width:"100%",justifyContent:"center",padding:16}}>{saving?"Saving result…":"Submit quiz"}</button>:<section className="card" style={{padding:24,textAlign:"center"}}><span className="tag">QUIZ RESULT</span><h2 style={{fontSize:34,margin:"12px 0"}}>{score}/{questions.length}</h2><p style={{fontSize:18,fontWeight:700,color:score>=6?"#15803d":"#b45309"}}>{score>=6?"Congratulations! You passed.":"Keep practising and try again."}</p><p className="muted">Your score: {score*10}% · Passing score: 60%</p><button className="btn primary" onClick={reset}>Retake quiz</button></section>}
 {saveMessage&&<p role="status" className="muted" style={{fontSize:14,marginTop:16}}>{saveMessage} {saveMessage.startsWith("Sign in")&&<Link href="/login">Sign in</Link>}</p>}
 <p className="muted" style={{fontSize:13,marginTop:18}}>Your result is saved to your student account when you are signed in. Guest attempts remain local to this browser.</p>
 </div></main>;
}
