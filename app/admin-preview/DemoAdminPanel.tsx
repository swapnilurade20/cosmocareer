"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

type DemoRecord = { id: string; title: string; category: string; status: string; details: string; amount: string };
const seed: Record<string, DemoRecord[]> = {
  crm: [
    {id:"crm-1",title:"Aarav Sharma",category:"Video Editing enquiry",status:"New",details:"Interested in the beginner programme · Website",amount:""},
    {id:"crm-2",title:"Priya Patil",category:"Content Creator",status:"Follow-up",details:"Asked for a counselling call · Instagram",amount:""},
    {id:"crm-3",title:"Rohan Das",category:"AI Video Creation",status:"Counselling",details:"Demo attended · Call back requested",amount:""}
  ],
  students: [
    {id:"stu-1",title:"Aarav Sharma",category:"Video Editing",status:"Active",details:"Course progress: 72%",amount:""},
    {id:"stu-2",title:"Priya Patil",category:"Content Creator",status:"Active",details:"Course progress: 48%",amount:""},
    {id:"stu-3",title:"Meera Joshi",category:"AI Video Creation",status:"On hold",details:"Course progress: 21%",amount:""}
  ],
  courses: [
    {id:"cou-1",title:"Video Editing Mastery",category:"Creative skills",status:"Published",details:"Editing workflow, storytelling and portfolio projects",amount:"4999"},
    {id:"cou-2",title:"Content Creator",category:"Creator economy",status:"Published",details:"Content strategy, scripting and channel growth",amount:"3999"},
    {id:"cou-3",title:"AI Video Creation",category:"AI skills",status:"Draft",details:"AI-assisted image, video and editing workflows",amount:"4999"}
  ],
  batches: [
    {id:"bat-1",title:"Video Editing · Batch 01",category:"Video Editing",status:"Active",details:"25 learners · Evening cohort",amount:""},
    {id:"bat-2",title:"Creator Skills · Batch 02",category:"Content Creator",status:"Upcoming",details:"18 learners · Weekend cohort",amount:""}
  ],
  placements: [
    {id:"pla-1",title:"Junior Video Editor",category:"Candidate: Aarav Sharma",status:"Interview",details:"Sample employer opportunity · Portfolio review pending",amount:"18000"},
    {id:"pla-2",title:"Social Media Executive",category:"Candidate: Priya Patil",status:"Applied",details:"Resume shared with sample employer",amount:"22000"}
  ],
  employers: [
    {id:"emp-1",title:"PixelWorks Studio",category:"Creative agency",status:"Verified",details:"Sample employer profile",amount:""},
    {id:"emp-2",title:"Bright Media",category:"Marketing agency",status:"Pending",details:"Documents awaiting review",amount:""}
  ],
  services: [
    {id:"ser-1",title:"Social Media Management",category:"Marketing",status:"Published",details:"Monthly content calendar and account management",amount:"12000"},
    {id:"ser-2",title:"Video Editing Service",category:"Production",status:"Published",details:"Short-form and long-form editing packages",amount:"5000"}
  ],
  "service-orders": [
    {id:"ord-1",title:"Short video editing package",category:"Customer: Demo Client",status:"In progress",details:"10 short videos · Assigned to demo editor",amount:"5000"},
    {id:"ord-2",title:"Social media monthly plan",category:"Customer: Sample Business",status:"New",details:"Monthly content planning and publishing",amount:"12000"}
  ],
  payments: [
    {id:"pay-1",title:"Course enrolment sample",category:"Video Editing",status:"Paid",details:"Illustrative transaction only · Not a real payment",amount:"4999"},
    {id:"pay-2",title:"Service order sample",category:"Social Media Management",status:"Pending",details:"Illustrative transaction only · Not a real payment",amount:"12000"}
  ],
  "assessment-results": [
    {id:"ass-1",title:"Aarav Sharma",category:"Video Editing MCQ",status:"Completed",details:"8 correct answers out of 10",amount:"8/10"},
    {id:"ass-2",title:"Priya Patil",category:"Content Creator MCQ",status:"Completed",details:"9 correct answers out of 10",amount:"9/10"}
  ],
  workspace: [
    {id:"wrk-1",title:"Learning management",category:"Operations",status:"Available",details:"Courses, lessons, batches and assessments",amount:""},
    {id:"wrk-2",title:"People and support",category:"Operations",status:"Available",details:"Students, counsellors and employer support",amount:""}
  ]
};

const titles: Record<string,string> = {crm:"Central CRM",students:"Student management",courses:"Course management",batches:"Batch management",placements:"Placement CRM",employers:"Employer management",services:"Service catalogue","service-orders":"Service orders",payments:"Payments & transactions","assessment-results":"Assessment results",workspace:"Admin workspace"};
const inputStyle: CSSProperties = {width:"100%",padding:"11px 12px",border:"1px solid #d8deea",borderRadius:10,background:"#fff",color:"#17233b",font:"inherit",boxSizing:"border-box"};
const buttonStyle: React.CSSProperties = {border:0,borderRadius:9,padding:"10px 13px",fontWeight:700,cursor:"pointer",background:"#5146d2",color:"#fff"};
const keyFor = (section:string) => "cosmocareer-admin-demo-v1:"+section;

export default function DemoAdminPanel({section}:{section:string}) {
  const [records,setRecords] = useState<DemoRecord[]>(seed[section] || seed.workspace);
  const [ready,setReady] = useState(false);
  const [query,setQuery] = useState("");
  const [editing,setEditing] = useState("");
  const [draft,setDraft] = useState({title:"",category:"",status:"New",details:"",amount:""});
  const [adding,setAdding] = useState(false);
  const [notice,setNotice] = useState("");
  const title = titles[section] || "Admin tools";
  useEffect(() => {
    try { const saved=localStorage.getItem(keyFor(section)); if(saved) setRecords(JSON.parse(saved)); }
    catch { setRecords(seed[section] || seed.workspace); }
    setReady(true);
  },[section]);
  useEffect(() => { if(ready) localStorage.setItem(keyFor(section),JSON.stringify(records)); },[records,ready,section]);
  const filtered=useMemo(()=>records.filter(r=>(r.title+" "+r.category+" "+r.status+" "+r.details).toLowerCase().includes(query.toLowerCase())),[records,query]);
  function startEdit(record:DemoRecord){setEditing(record.id);setDraft({title:record.title,category:record.category,status:record.status,details:record.details,amount:record.amount});}
  function saveEdit(){if(!draft.title.trim())return;setRecords(old=>old.map(r=>r.id===editing?{...r,...draft,title:draft.title.trim()}:r));setEditing("");setNotice("Demo record updated and saved in this browser.");}
  function addRecord(e:FormEvent){e.preventDefault();if(!draft.title.trim())return;setRecords(old=>[{id:"demo-"+Date.now(),...draft,title:draft.title.trim()},...old]);setDraft({title:"",category:"",status:"New",details:"",amount:""});setAdding(false);setNotice("Demo record added and saved in this browser.");}
  function reset(){if(!window.confirm("Reset this section to its original sample data? Your demo edits in this section will be lost."))return;setRecords(seed[section]||seed.workspace);setEditing("");localStorage.removeItem(keyFor(section));setNotice("This demo section has been reset.");}
  const formFields=<>
    <label style={{display:"grid",gap:5,fontSize:12,fontWeight:700}}>Name / title<input required style={inputStyle} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
    <label style={{display:"grid",gap:5,fontSize:12,fontWeight:700}}>Category / related item<input style={inputStyle} value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}/></label>
    <label style={{display:"grid",gap:5,fontSize:12,fontWeight:700}}>Status<input style={inputStyle} value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}/></label>
    <label style={{display:"grid",gap:5,fontSize:12,fontWeight:700}}>Amount / score<input style={inputStyle} value={draft.amount} onChange={e=>setDraft({...draft,amount:e.target.value})} placeholder="Optional"/></label>
    <label style={{display:"grid",gap:5,fontSize:12,fontWeight:700,gridColumn:"1 / -1"}}>Details / notes<textarea style={{...inputStyle,minHeight:82,resize:"vertical"}} value={draft.details} onChange={e=>setDraft({...draft,details:e.target.value})}/></label>
  </>;
  return <section style={{marginTop:24}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap",background:"#fff",border:"1px solid #e5e9f1",borderRadius:16,padding:18}}>
      <div><b style={{fontSize:18}}>Interactive demo workspace</b><p style={{margin:"5px 0 0",fontSize:13,color:"#68738a"}}>Add, edit and delete sample records. Your changes are saved only in this browser.</p></div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button style={buttonStyle} onClick={()=>{setDraft({title:"",category:"",status:"New",details:"",amount:""});setAdding(true);setEditing("");}}>+ Add record</button><button style={{...buttonStyle,background:"#eef0f8",color:"#344054"}} onClick={reset}>Reset demo data</button></div>
    </div>
    {notice&&<p role="status" style={{color:"#067647",fontSize:13,margin:"10px 2px"}}>{notice}</p>}
    {(adding||editing)&&<form onSubmit={adding?addRecord:e=>{e.preventDefault();saveEdit();}} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12,background:"#fff",border:"1px solid #d9d5ff",borderRadius:16,padding:18,marginTop:14}}>
      <div style={{gridColumn:"1 / -1",fontWeight:800}}>{adding?"Add demo record":"Edit demo record"}</div>{formFields}
      <div style={{gridColumn:"1 / -1",display:"flex",gap:8}}><button type="submit" style={buttonStyle}>Save changes</button><button type="button" style={{...buttonStyle,background:"#eef0f8",color:"#344054"}} onClick={()=>{setAdding(false);setEditing("");}}>Cancel</button></div>
    </form>}
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",margin:"18px 0 10px",flexWrap:"wrap"}}><h2 style={{fontSize:20,margin:0}}>{title} records <span style={{fontSize:13,color:"#68738a",fontWeight:500}}>({filtered.length})</span></h2><input aria-label="Search demo records" placeholder="Search records…" value={query} onChange={e=>setQuery(e.target.value)} style={{...inputStyle,maxWidth:280}}/></div>
    {!ready?<p>Loading demo data…</p>:filtered.length===0?<div style={{background:"#fff",borderRadius:14,padding:24,color:"#68738a"}}>No matching records. Add a new demo record to get started.</div>:<div style={{display:"grid",gap:10}}>
      {filtered.map(record=><article key={record.id} style={{background:"#fff",border:"1px solid #e5e9f1",borderRadius:14,padding:16}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"start"}}><div style={{minWidth:180,flex:1}}><b>{record.title}</b><div style={{fontSize:13,color:"#68738a",marginTop:4}}>{record.category||"No category"} · {record.status}</div>{record.details&&<p style={{fontSize:13,color:"#596579",lineHeight:1.55,margin:"9px 0 0"}}>{record.details}</p>}</div><div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>{record.amount&&<b style={{fontSize:14}}>{record.amount}</b>}<button style={{...buttonStyle,background:"#eef0f8",color:"#344054"}} onClick={()=>startEdit(record)}>Edit</button><button style={{...buttonStyle,background:"#fff1f0",color:"#b42318"}} onClick={()=>{if(window.confirm("Delete this sample demo record?")){setRecords(old=>old.filter(r=>r.id!==record.id));setNotice("Demo record deleted.");}}}>Delete</button></div></div>
      </article>)}
    </div>}
    <div style={{marginTop:18,padding:14,borderRadius:12,background:"#fff8e8",color:"#805b10",fontSize:12,lineHeight:1.6}}>Demo-only workspace. No live student profiles, real payments, production courses, or business records are changed. For real operations, sign in with an authorised administrator account.</div>
  </section>;
}
