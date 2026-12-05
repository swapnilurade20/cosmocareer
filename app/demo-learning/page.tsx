"use client";

import {Suspense, useMemo} from "react";
import {useSearchParams} from "next/navigation";
import Link from "next/link";
import {starterCurriculum} from "@/lib/course-curriculum";

const courseInfo:Record<string,{title:string;summary:string}> = {
 "video-editing":{title:"Video Editing",summary:"Build editing fundamentals, improve sound and visuals, and create a portfolio."},
 "content-creator":{title:"Content Creator",summary:"Find your audience, research topics, write scripts and publish useful content."},
 "ai-video-creation":{title:"AI Video Creation",summary:"Plan storyboards, create AI-assisted media and assemble responsible video projects."}
};

export default function DemoLearningPage(){
 return <Suspense fallback={<main className="section"><div className="container"><p>Loading demo classroom…</p></div></main>}><DemoLearningContent /></Suspense>;
}

function DemoLearningContent(){
 const params=useSearchParams();
 const slug=params.get("course")||"video-editing";
 const course=courseInfo[slug];
 const modules=useMemo(()=>starterCurriculum[slug]||[],[slug]);
 if(!course||!modules.length)return <main className="section"><div className="container"><h1>Demo course not found</h1><Link href="/dashboard">Back to demo dashboard</Link></div></main>;
 return <main className="section"><div className="container" style={{maxWidth:920}}>
  <Link href="/dashboard" className="dashboard-text-link">← Back to demo dashboard</Link>
  <span className="tag" style={{display:"inline-block",marginTop:20}}>COSMOCAREER · DEMO CLASSROOM</span>
  <h1>{course.title}</h1><p className="muted">{course.summary}</p>
  <div className="card" style={{marginTop:20}}><b>Demo access</b><p className="muted" style={{marginBottom:0}}>You can read all sample lessons and try the practice activities. Your progress is not saved in demo mode. Create an account to access personal learning features.</p></div>
  {modules.map((module,index)=><section className="card" key={module.title} style={{marginTop:18}}>
   <span className="tag">MODULE {index+1}</span><h2>{module.title}</h2><p className="muted">{module.description}</p>
   {module.lessons.map((lesson,lessonIndex)=><article key={lesson.title} style={{borderTop:"1px solid #ece9f1",paddingTop:18,marginTop:18}}>
    <div style={{display:"flex",gap:10,justifyContent:"space-between",alignItems:"center",flexWrap:"wrap"}}><h3 style={{margin:0}}>{lesson.title}</h3><span className="muted">{lesson.durationMinutes} min · {lesson.isPreview?"Preview lesson":"Demo lesson"}</span></div>
    <p className="muted">{lesson.description}</p>
    <div style={{whiteSpace:"pre-wrap",lineHeight:1.8,background:"#f8f7fc",padding:16,borderRadius:12}}>{lesson.content}</div>
   </article>)}
  </section>)}
  <div className="card" style={{marginTop:20}}><h2>Ready to continue?</h2><p className="muted">Sign up to create your own learning profile, save progress and access your student dashboard.</p><Link className="btn primary" href="/signup">Create student account →</Link></div>
 </div></main>;
}
