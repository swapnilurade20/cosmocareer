"use client";
import {useEffect,useMemo,useState} from "react";

type Track={id:string;name:string;field:string;skills:{name:string;target:number;why:string}[];firstProject:string;course:string;qualification:string};
const tracks:Track[]=[
{id:"video-editor",name:"Video Editor",field:"Creative",skills:[{name:"Editing fundamentals",target:4,why:"Build clean cuts, pacing and story flow."},{name:"Audio and sound design",target:3,why:"Deliver clear dialogue and balanced sound."},{name:"Colour correction",target:3,why:"Create consistent, polished visuals."},{name:"Motion graphics",target:3,why:"Add titles, transitions and simple animation."},{name:"Client communication",target:4,why:"Understand briefs and handle revisions."},{name:"Portfolio development",target:4,why:"Show real examples of your work."}],firstProject:"Edit a 60–90 second story video with captions, clean audio and colour correction.",course:"Video Editing",qualification:"A degree is not always mandatory; practical skill, a strong portfolio and client experience matter."},
{id:"content-creator",name:"Content Creator",field:"Creative",skills:[{name:"Content research",target:4,why:"Find accurate, relevant ideas for an audience."},{name:"Scriptwriting and storytelling",target:4,why:"Keep viewers interested and communicate clearly."},{name:"Video production",target:3,why:"Plan, record and edit usable footage."},{name:"Platform strategy",target:3,why:"Adapt formats to each platform."},{name:"Analytics and insights",target:3,why:"Use performance data to improve content."},{name:"Consistency and planning",target:4,why:"Build a sustainable publishing workflow."}],firstProject:"Plan and publish a 5-part content series; review retention and engagement after each post.",course:"Content Creator",qualification:"Portfolio, communication and platform experience are useful; formal requirements vary by employer."},
{id:"digital-marketer",name:"Digital Marketing Executive",field:"Business",skills:[{name:"Marketing fundamentals",target:4,why:"Understand audience, positioning and funnels."},{name:"SEO and content",target:3,why:"Improve discoverability and useful traffic."},{name:"Social media management",target:4,why:"Plan content and community activity."},{name:"Paid advertising basics",target:3,why:"Understand targeting, budgets and measurement."},{name:"Analytics and reporting",target:3,why:"Measure outcomes and explain performance."},{name:"Copywriting",target:3,why:"Write clear, persuasive marketing messages."}],firstProject:"Create a 30-day campaign plan for a local business with goals, content calendar and measurement.",course:"Content Creator",qualification:"A degree may be preferred by some employers, but practical campaign work and analytical skills are important."},
{id:"business-analyst",name:"Business Analyst",field:"Business & Technology",skills:[{name:"Problem framing",target:4,why:"Translate business issues into clear questions."},{name:"Excel and spreadsheets",target:4,why:"Organise and analyse operational data."},{name:"Data visualisation",target:3,why:"Communicate patterns through charts and dashboards."},{name:"Requirements gathering",target:4,why:"Understand stakeholder needs."},{name:"Process mapping",target:3,why:"Document workflows and improvement areas."},{name:"Communication and documentation",target:4,why:"Explain findings and decisions clearly."}],firstProject:"Analyse a sample sales dataset, identify three insights and present recommendations in a short report.",course:"",qualification:"Many employers prefer a relevant degree or equivalent experience; requirements vary by industry."},
{id:"web-developer",name:"Web Developer",field:"Technology",skills:[{name:"HTML and CSS",target:4,why:"Build accessible page structure and layouts."},{name:"JavaScript / TypeScript",target:4,why:"Create interactive application behaviour."},{name:"React fundamentals",target:3,why:"Build reusable user interface components."},{name:"Backend and APIs",target:3,why:"Connect interfaces to server-side data."},{name:"Databases",target:3,why:"Store and retrieve application information."},{name:"Git and deployment",target:3,why:"Collaborate and publish reliable projects."}],firstProject:"Build and deploy a responsive portfolio website with a working contact form.",course:"",qualification:"A degree can help for some roles; demonstrable projects and technical assessment performance also matter."},
{id:"sales-executive",name:"Sales Executive",field:"Business",skills:[{name:"Product knowledge",target:4,why:"Explain value and answer customer questions."},{name:"Communication",target:4,why:"Build trust and explain solutions."},{name:"Prospecting",target:3,why:"Identify and qualify potential customers."},{name:"Negotiation",target:3,why:"Handle objections and reach fair agreements."},{name:"CRM and follow-up",target:3,why:"Maintain accurate pipeline records."},{name:"Goal management",target:4,why:"Plan activity and manage targets."}],firstProject:"Create a mock sales pipeline of 20 prospects and practise a discovery call and follow-up message.",course:"",qualification:"Requirements differ by sector; some regulated products require specific licences or certifications."}
];

type CareerSuggestion={name:string;field:string;fit:string;skills:string[];firstStep:string;course?:string};
const careerSuggestions:Record<string,CareerSuggestion[]> = {
 "video-editor":[
  {name:"Motion Graphics Designer",field:"Creative technology",fit:"A natural next option if you enjoy visual storytelling and want to create animated titles, explainers and branded visuals.",skills:["After Effects or equivalent","Animation principles","Typography","Visual composition"],firstStep:"Create a 15-second animated title sequence and add it to your portfolio."},
  {name:"Post-production Assistant",field:"Film and media",fit:"A practical entry route if you like editing workflows, organising footage and supporting a production team.",skills:["Media organisation","Editing workflow","Audio basics","Team communication"],firstStep:"Build a sample project folder with organised footage, labels and an edit hand-off note."},
  {name:"YouTube Video Producer",field:"Digital media",fit:"Combines editing with planning, packaging and understanding audience retention.",skills:["Story structure","Editing","Thumbnail basics","Audience analytics"],firstStep:"Produce one complete video package: concept, edit, title, thumbnail and performance hypothesis."}
 ],
 "content-creator":[
  {name:"Scriptwriter / Content Researcher",field:"Media and communication",fit:"A strong adjacent path if you enjoy researching ideas, structuring information and writing stories.",skills:["Research","Fact-checking","Story structure","Writing"],firstStep:"Write a researched 3-minute script with source notes and a clear narrative arc."},
  {name:"Social Media Executive",field:"Marketing",fit:"Suitable if you enjoy publishing consistently, communicating with audiences and learning from platform performance.",skills:["Content calendar","Community management","Copywriting","Analytics"],firstStep:"Prepare a 14-day content calendar for one clearly defined audience."},
  {name:"Video Content Strategist",field:"Digital media",fit:"Blends creative judgement with audience research and content performance analysis.",skills:["Audience research","Content strategy","Retention analysis","Brief writing"],firstStep:"Audit five videos in one niche and propose three evidence-based content experiments."}
 ],
 "digital-marketer":[
  {name:"SEO Executive",field:"Digital marketing",fit:"A focused path if you enjoy research, writing and improving how people discover useful information online.",skills:["Keyword research","On-page SEO","Search Console","Content optimisation"],firstStep:"Create an SEO audit for a small website and prioritise five improvements."},
  {name:"Performance Marketing Associate",field:"Advertising and analytics",fit:"Explore this if you like measurable goals, campaign testing and working with budgets and data.",skills:["Ad platforms","Audience targeting","Budget basics","Conversion tracking"],firstStep:"Build a mock campaign plan with objective, audience, budget and measurement plan."},
  {name:"Marketing Analyst",field:"Business analytics",fit:"A good adjacent option if you prefer analysing campaign results and explaining what drives performance.",skills:["Spreadsheets","Marketing metrics","Visualisation","Reporting"],firstStep:"Analyse a sample campaign dataset and present three insights in a one-page report."}
 ],
 "business-analyst":[
  {name:"Data Analyst",field:"Data and technology",fit:"Consider this if you enjoy working with datasets, finding patterns and communicating evidence.",skills:["Excel","SQL","Data visualisation","Statistics basics"],firstStep:"Analyse a public dataset and create a dashboard with three clear findings."},
  {name:"Product Operations Associate",field:"Product and operations",fit:"A related path if you like improving workflows, coordinating teams and turning feedback into action.",skills:["Process mapping","Documentation","Stakeholder communication","Product metrics"],firstStep:"Map a simple user journey and identify three operational improvements."},
  {name:"Business Operations Executive",field:"Operations",fit:"Suitable if you enjoy solving day-to-day business problems and making processes more efficient.",skills:["Excel","Process improvement","Reporting","Coordination"],firstStep:"Document one routine process and propose a measurable improvement."}
 ],
 "web-developer":[
  {name:"Frontend Developer",field:"Software development",fit:"A focused route if you most enjoy building interfaces and turning designs into usable experiences.",skills:["HTML/CSS","JavaScript","React","Accessibility"],firstStep:"Build and deploy a responsive multi-page website with a working form."},
  {name:"Backend Developer",field:"Software development",fit:"Explore this if you prefer APIs, databases, authentication and application logic.",skills:["Node.js","APIs","Databases","Security basics"],firstStep:"Create a small REST API with validation and database persistence."},
  {name:"QA Automation Tester",field:"Software quality",fit:"A related technology career if you enjoy systematic problem-solving and checking how software behaves.",skills:["Testing fundamentals","JavaScript","Automation tools","Bug reporting"],firstStep:"Write test cases for a sample website and automate three key user flows."}
 ],
 "sales-executive":[
  {name:"Business Development Associate",field:"Business growth",fit:"A close match if you enjoy finding opportunities, building relationships and starting commercial conversations.",skills:["Prospecting","Research","Communication","CRM"],firstStep:"Create a list of 20 relevant prospects and write a personalised outreach message."},
  {name:"Customer Success Associate",field:"Customer experience",fit:"Consider this if you prefer helping customers achieve results and building long-term relationships.",skills:["Listening","Product knowledge","Problem-solving","Follow-up"],firstStep:"Prepare an onboarding checklist and response guide for a sample customer."},
  {name:"Recruitment / Talent Acquisition Associate",field:"People and business",fit:"An alternative if you enjoy conversations, understanding people and matching needs with opportunities.",skills:["Communication","Candidate research","Coordination","Interview basics"],firstStep:"Create a sample role brief and candidate evaluation checklist."}
 ]
};

const ratingLabels=["Not started","Beginner","Basic","Working","Confident","Strong"];
const rating=(n:number)=>ratingLabels[n]||"Not started";
export default function CareerRoadmap(){
 const [trackId,setTrackId]=useState("video-editor");const [levels,setLevels]=useState<Record<string,number>>({});const [hours,setHours]=useState("5");const [saved,setSaved]=useState(false);
 const track=tracks.find(t=>t.id===trackId)||tracks[0];
 useEffect(()=>{try{const raw=localStorage.getItem("cosmocareer-roadmap-v1");if(raw){const d=JSON.parse(raw);if(d.trackId&&tracks.some(t=>t.id===d.trackId))setTrackId(d.trackId);if(d.levels&&typeof d.levels==="object")setLevels(d.levels);if(d.hours)setHours(String(d.hours));}}catch{}},[]);
 const gaps=useMemo(()=>track.skills.map(s=>({...s,current:Math.max(0,Math.min(5,Number(levels[track.id+"-"+s.name]||0))),gap:Math.max(0,s.target-Math.max(0,Math.min(5,Number(levels[track.id+"-"+s.name]||0))))})).sort((a,b)=>b.gap-a.gap),[track,levels]);
 const score=Math.round(track.skills.reduce((n,s)=>n+Math.min(s.target,Number(levels[track.id+"-"+s.name]||0)),0)/track.skills.reduce((n,s)=>n+s.target,0)*100);
 const weeklyPlan=useMemo(()=>{
  const active=gaps.filter(s=>s.gap>0);
  const priority=active.length?active.slice(0,3):gaps.slice(0,2);
  const weeklyHours=Number(hours);
  const sessions=weeklyHours<=2?2:weeklyHours<=5?3:weeklyHours<=8?4:5;
  const minutes=Math.max(30,Math.round((weeklyHours*60)/sessions/5)*5);
  const resource=track.id==="web-developer"?"MDN Web Docs and Microsoft Learn":track.id==="digital-marketer"?"Google Skillshop and HubSpot Academy":track.id==="business-analyst"?"Microsoft Learn and Excel practice datasets":track.id==="video-editor"?"Official editing-software tutorials and royalty-free practice footage":track.id==="content-creator"?"Platform creator education and audience analytics": "Role-specific official documentation and supervised practice";
  const first=priority[0],second=priority[1]||priority[0],third=priority[2]||priority[0];
  const week=(number:number,phase:string,focus:string,learn:string,practice:string,deliverable:string,check:string)=>({number,phase,focus,learn,practice,deliverable,check,sessions,minutes,resource});
  return [
   week(1,"Build the foundation",first.name,
    "Study the core concepts behind "+first.name.toLowerCase()+". Break the topic into small parts and write down unfamiliar terms. Use the suggested resource as a guide, not as a substitute for practice.",
    "Complete two short exercises. Repeat the difficult parts and note what you can now do without help.",
    "A one-page learning note plus two completed practice exercises.",
    "Explain the skill in your own words and complete one beginner task without copying a tutorial."),
   week(2,"Practise with a real task",second.name,
    "Review the basics of "+second.name.toLowerCase()+" and identify how it is used in the target role. Compare a beginner example with a professional example.",
    "Complete one realistic task related to "+track.name+". Ask a peer, mentor or experienced person for feedback and improve the result.",
    "One reviewed practical exercise with feedback notes and a revised version.",
    "Show what changed after feedback and explain why you made those changes."),
   week(3,"Build a role-based project",third.name,
    "Plan the project in small steps. Decide who it is for, what problem it solves and what a good result should look like.",
    "Build the project using the first three weeks of learning. Keep drafts, screenshots, source files or working notes as evidence.",
    "A working first version of this project: "+track.firstProject,
    "A person unfamiliar with your work can understand the purpose and see the result."),
   week(4,"Polish and prepare for opportunities","Portfolio and job readiness",
    "Review your project against the target role. Identify weak areas, correct errors and prepare a concise explanation of your process.",
    "Create a portfolio entry, update your resume and practise answering questions about your project. Research current entry-level job descriptions.",
    "One finished portfolio case study, one resume update and a list of five suitable job or internship requirements to investigate.",
    "Your project has a clear brief, your contribution, tools used, final result and lessons learned.")
  ];
 },[gaps,hours,track]);
 function save(){localStorage.setItem("cosmocareer-roadmap-v1",JSON.stringify({trackId,levels,hours}));setSaved(true);setTimeout(()=>setSaved(false),2500)}
 return <main className="section" style={{background:"#f8f8fc",paddingTop:44}}><div className="container" style={{maxWidth:1050}}>
  <span className="tag">CAREER DEVELOPMENT</span><h1 style={{fontSize:40,margin:"12px 0 8px"}}>Your career roadmap</h1><p className="muted" style={{maxWidth:800}}>Choose a target role, rate your current skills and get a practical learning plan. This is a rule-based self-assessment, not an AI prediction or a job guarantee.</p>
  <section className="card" style={{marginTop:22}}><h2>1. Choose your target career</h2><label style={{display:"block",fontWeight:700}}>Career role<select value={trackId} onChange={e=>setTrackId(e.target.value)} style={control}>{tracks.map(t=><option value={t.id} key={t.id}>{t.name} · {t.field}</option>)}</select></label><p className="muted" style={{marginBottom:0}}><b>Qualification note:</b> {track.qualification}</p></section>
  <section className="card" style={{marginTop:18}}><div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><div><h2 style={{marginBottom:4}}>2. Assess your current skills</h2><p className="muted" style={{margin:0}}>Be honest. You can update these ratings as you improve.</p></div><div style={{fontSize:25,fontWeight:800}}>{score}% <small className="muted" style={{fontSize:12,fontWeight:500}}>skill match</small></div></div><div style={{height:9,background:"#eceaf4",borderRadius:20,overflow:"hidden",margin:"15px 0 20px"}}><div style={{height:"100%",width:score+"%",background:"#6d5bd0",borderRadius:20}}/></div>
   <div style={{display:"grid",gap:14}}>{track.skills.map(s=>{const key=track.id+"-"+s.name;const value=Number(levels[key]||0);return <div key={s.name} style={{borderTop:"1px solid #eee",paddingTop:12}}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><b>{s.name}</b><span className="muted">{rating(value)} · Target {s.target}/5</span></div><p className="muted" style={{fontSize:13,margin:"4px 0 9px"}}>{s.why}</p><input aria-label={"Current level: "+s.name} type="range" min="0" max="5" step="1" value={value} onChange={e=>setLevels(v=>({...v,[key]:Number(e.target.value)}))} style={{width:"100%",accentColor:"#6d5bd0"}}/><div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#777"}}><span>Not started</span><span>Strong</span></div></div>})}</div>
  </section>
  <section className="card" style={{marginTop:18}}><h2>3. Your skill-gap analysis</h2><p className="muted">The gap is the difference between your self-rating and the suggested level for this role. It is a planning guide, not a formal assessment.</p><div style={{display:"grid",gap:10}}>{gaps.map(s=><div key={s.name} style={{display:"grid",gridTemplateColumns:"minmax(130px,1fr) minmax(100px,2fr) 45px",gap:12,alignItems:"center"}}><span style={{fontSize:14,fontWeight:600}}>{s.name}</span><div style={{height:8,background:"#eee",borderRadius:20,overflow:"hidden"}}><div style={{height:"100%",width:(s.current/5*100)+"%",background:"#5c9b83"}}/></div><b style={{fontSize:13,textAlign:"right"}}>{s.current}/5</b></div>)}</div><p style={{marginTop:15,fontWeight:700}}>{gaps.filter(s=>s.gap>0).length?gaps.filter(s=>s.gap>0).length+" skill area(s) to develop.": "You have reached the suggested level in all listed areas. Focus on advanced projects and feedback."}</p></section>
  <section className="card" style={{marginTop:18}}>
   <span className="tag">CAREER OPTIONS BEYOND YOUR FIRST CHOICE</span>
   <h2>Explore careers related to {track.name}</h2>
   <p className="muted">These are alternative directions to investigate, not guaranteed matches. Compare the day-to-day work, qualifications, local opportunities and your own interest before choosing.</p>
   <div className="roadmap-suggestion-grid">{(careerSuggestions[track.id]||[]).map((suggestion,index)=><article className="roadmap-suggestion-card" key={suggestion.name}>
    <span className="roadmap-suggestion-number">OPTION 0{index+1} · {suggestion.field}</span>
    <h3>{suggestion.name}</h3><p>{suggestion.fit}</p>
    <b>Skills to explore</b><div className="roadmap-skill-chips">{suggestion.skills.map(skill=><span key={skill}>{skill}</span>)}</div>
    <div className="roadmap-suggestion-step"><b>Try this first</b><p>{suggestion.firstStep}</p></div>
    {suggestion.course&&<a href="/courses">Explore related learning ↗</a>}
   </article>)}</div>
   <p className="muted" style={{fontSize:13,marginTop:14}}>Also explore careers outside these six tracks through the <a href="/career-guide" style={{fontWeight:700}}>Career Guide</a>. For regulated careers, check the official qualification and licensing requirements.</p>
  </section>
  <section className="card roadmap-plan-card" style={{marginTop:18}}>
   <div className="roadmap-section-heading"><div><span className="tag">YOUR PERSONAL ACTION PLAN</span><h2>4. Your 4-week career sprint</h2><p className="muted">A practical starter plan based on your skill gaps, target role and available study time.</p></div><div className="roadmap-time-total"><b>{hours}</b><span>hours / week</span></div></div>
   <label className="roadmap-hours-control">Time available each week<select value={hours} onChange={e=>setHours(e.target.value)} style={control}><option value="2">2 hours · light pace</option><option value="5">5 hours · steady pace</option><option value="8">8 hours · focused pace</option><option value="12">12 hours · intensive pace</option><option value="15">15+ hours · accelerated pace</option></select></label>
   <div className="roadmap-schedule-note"><b>Your weekly rhythm</b><span>{weeklyPlan[0].sessions} focused sessions · about {weeklyPlan[0].minutes} minutes each · leave time for review and rest.</span></div>
   <div className="roadmap-week-grid">{weeklyPlan.map(w=><article className="roadmap-week-card" key={w.number}>
    <div className="roadmap-week-top"><span>WEEK 0{w.number}</span><small>{w.phase}</small></div><h3>{w.focus}</h3>
    <div className="roadmap-plan-block"><b>Learn</b><p>{w.learn}</p></div>
    <div className="roadmap-plan-block"><b>Do</b><p>{w.practice}</p></div>
    <div className="roadmap-plan-output"><b>Deliverable</b><p>{w.deliverable}</p></div>
    <div className="roadmap-plan-block"><b>Check your progress</b><p>{w.check}</p></div>
    <div className="roadmap-resource"><b>Suggested learning resource</b><span>{w.resource}</span></div>
   </article>)}</div>
   <div className="roadmap-next-90"><div><b>What happens after week 4?</b><p>Repeat the skill assessment. Move to intermediate projects, improve your portfolio, practise interviews and compare your skills with real job descriptions. A realistic 90-day goal is to build evidence of skills and become better prepared to apply—not a promise of employment.</p></div><a href="/placement-support">Explore placement support ↗</a></div>
  </section><section className="card" style={{marginTop:18}}><h2>5. Your first portfolio project</h2><p>{track.firstProject}</p>{track.course&&<p className="muted">Related CosmoCareer learning: <a href="/courses" style={{fontWeight:700}}>{track.course} course catalogue ↗</a></p>}<div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:16}}><button className="btn primary" onClick={save}>Save my roadmap on this device</button><button className="btn" onClick={()=>window.print()}>Print roadmap / Save PDF</button><a className="btn" href="/career-guide">Explore other careers</a></div>{saved&&<p role="status" style={{color:"#15803d",fontWeight:700}}>Roadmap saved on this device.</p>}<p className="muted" style={{fontSize:12,marginTop:12}}>Your ratings are stored in this browser only. They are not uploaded to your account.</p></section>
 </div><style jsx global>{`@media print{.site-header,.site-footer,button,a.btn{display:none!important}body,.section{background:#fff!important}.section{padding:0!important}.card{break-inside:avoid;box-shadow:none!important}}`}</style></main>;
}
const control:React.CSSProperties={display:"block",width:"100%",maxWidth:440,padding:12,marginTop:8,border:"1px solid #d0d5dd",borderRadius:9,background:"#fff",color:"#222"};
