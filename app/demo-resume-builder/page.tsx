"use client";
import {useState} from "react";

export default function DemoResumeBuilder(){
 const [name,setName]=useState("Demo Student");
 const [role,setRole]=useState("Aspiring Content Creator");
 const [email,setEmail]=useState("demo.student@cosmocareer.in");
 const [phone,setPhone]=useState("+91 00000 00000");
 const [summary,setSummary]=useState("Motivated learner building practical skills in communication, digital marketing and content creation. Eager to contribute to a creative team and keep learning.");
 const [skills,setSkills]=useState("Communication, Content Creation, Video Editing, Digital Marketing, AI Tools");
 const [education,setEducation]=useState("Diploma / Degree | Your Institute | 2026");
 const [experience,setExperience]=useState("Add your internship, freelance work, projects or practical experience here.");
 const [template,setTemplate]=useState("classic");
 return <main className="section" style={{background:"#f8f8fc",paddingTop:42}}><div className="container" style={{maxWidth:1100}}>
 <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}><div><span className="tag">DEMO STUDENT TOOL</span><h1 style={{fontSize:36,margin:"10px 0"}}>Resume Builder</h1><p className="muted">Try editing a resume, changing its layout and printing it as a PDF.</p></div><a className="btn" href="/dashboard">← Student dashboard</a></div>
 <div className="card" style={{margin:"20px 0",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:14}}>
 {[[ "Full name",name,setName],["Professional title",role,setRole],["Email",email,setEmail],["Phone",phone,setPhone],["Education",education,setEducation]].map(([label,value,setter]:any)=><label key={label} style={{fontWeight:700,fontSize:13,color:"#4d4960"}}>{label}<input value={value} onChange={e=>setter(e.target.value)} style={{display:"block",width:"100%",padding:11,border:"1px solid #dedbea",borderRadius:9,marginTop:6,color:"#222"}}/></label>)}
 <label style={{fontWeight:700,fontSize:13,color:"#4d4960"}}>Skills (comma separated)<textarea value={skills} onChange={e=>setSkills(e.target.value)} style={{display:"block",width:"100%",padding:11,border:"1px solid #dedbea",borderRadius:9,marginTop:6,minHeight:75,color:"#222"}}/></label>
 <label style={{fontWeight:700,fontSize:13,color:"#4d4960",gridColumn:"1/-1"}}>Professional summary<textarea value={summary} onChange={e=>setSummary(e.target.value)} style={{display:"block",width:"100%",padding:11,border:"1px solid #dedbea",borderRadius:9,marginTop:6,minHeight:100,color:"#222"}}/></label>
 <label style={{fontWeight:700,fontSize:13,color:"#4d4960",gridColumn:"1/-1"}}>Experience and projects<textarea value={experience} onChange={e=>setExperience(e.target.value)} style={{display:"block",width:"100%",padding:11,border:"1px solid #dedbea",borderRadius:9,marginTop:6,minHeight:90,color:"#222"}}/></label>
 <label style={{fontWeight:700,fontSize:13,color:"#4d4960"}}>Resume layout<select value={template} onChange={e=>setTemplate(e.target.value)} style={{display:"block",width:"100%",padding:11,border:"1px solid #dedbea",borderRadius:9,marginTop:6,color:"#222"}}><option value="classic">Classic professional</option><option value="modern">Modern</option><option value="compact">Compact ATS-friendly</option></select></label>
 </div>
 <section className="card" style={{padding:0,overflow:"hidden"}}><div className="no-print" style={{padding:16,borderBottom:"1px solid #eee",display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><div><b>Live resume preview</b><p className="muted" style={{margin:"4px 0 0"}}>Your edits appear below.</p></div><button className="btn primary" onClick={()=>window.print()}>Print / Save as PDF</button></div>
 <article className={"demo-resume-"+template} style={{background:"#fff",color:"#202033",padding:36,minHeight:480}}><h1 style={{fontSize:30,margin:"0 0 4px"}}>{name||"Your Name"}</h1><b style={{color:"#514b70"}}>{role}</b><p style={{fontSize:13,color:"#555",borderBottom:"2px solid #333",paddingBottom:14}}>{email} · {phone}</p><h3>PROFESSIONAL SUMMARY</h3><p style={{lineHeight:1.6,whiteSpace:"pre-wrap"}}>{summary}</p><h3>SKILLS</h3><p style={{lineHeight:1.8}}>{skills.split(",").map(s=>s.trim()).filter(Boolean).join(" · ")}</p><h3>EDUCATION</h3><p>{education}</p><h3>EXPERIENCE & PROJECTS</h3><p style={{whiteSpace:"pre-wrap",lineHeight:1.6}}>{experience}</p></article></section>
 <p className="muted" style={{fontSize:13,marginTop:14}}>Demo mode: this is sample data for testing. It is not saved to a student profile. Sign in to use the full account-based Resume Builder.</p>
 </div><style jsx global>{`@media print{.site-header,.site-footer,.no-print,.section>.container>div:first-child,.section>.container>p{display:none!important}.section{padding:0!important;background:white!important}.demo-resume-classic,.demo-resume-modern,.demo-resume-compact{padding:24px!important;min-height:0!important}}`}</style></main>
}
