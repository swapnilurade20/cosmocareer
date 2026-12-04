import type {Metadata} from "next";

export const metadata:Metadata={
  title:"Build skills. Discover your direction. Grow with CosmoCareer",
  description:"Explore career paths, build practical skills, learn creative tools and prepare for your next opportunity with CosmoCareer.",
  alternates:{canonical:"https://growmorex.in/"}
};

const courses=[
  {name:"Video Editing",slug:"video-editing",category:"CREATIVE SKILLS",description:"Learn to shape footage into clear, engaging videos for social media, YouTube and brands.",art:"/course-art/video-editing.svg",skills:["Editing workflow","Sound & colour","Short & long-form"],tone:"lavender",number:"01"},
  {name:"Content Creation",slug:"content-creator",category:"CREATOR ECONOMY",description:"Develop content ideas, write stronger hooks and build a consistent creator workflow.",art:"/course-art/content-creator.svg",skills:["Content strategy","Scripting","Audience growth"],tone:"peach",number:"02"},
  {name:"AI Video Creation",slug:"ai-video-creation",category:"EMERGING TOOLS",description:"Explore AI-assisted visuals, storyboards and video workflows with practical projects.",art:"/course-art/ai-video-creation.svg",skills:["Prompting","AI visuals","Creative workflow"],tone:"mint",number:"03"}
];

const tools=[
  {icon:"⌕",title:"Career discovery",description:"Explore career options based on your interests and strengths.",href:"/career-test",action:"Take the career test",tone:"lavender"},
  {icon:"◎",title:"Career guide",description:"Understand roles, skills, study routes and possible next steps.",href:"/career-guide",action:"Explore careers",tone:"mint"},
  {icon:"↗",title:"Skill gap roadmap",description:"Assess your current skills and create a practical learning plan.",href:"/career-roadmap",action:"Build your roadmap",tone:"peach"},
  {icon:"▤",title:"Resume builder",description:"Create a structured resume and showcase your experience and projects.",href:"/resume-builder",action:"Build a resume",tone:"blue"}
];

const steps=[
  {number:"01",title:"Discover",description:"Explore career directions and identify areas worth investigating."},
  {number:"02",title:"Learn",description:"Build practical knowledge through structured learning resources."},
  {number:"03",title:"Create",description:"Practise your skills and develop projects you can demonstrate."},
  {number:"04",title:"Prepare",description:"Improve your resume, communication and interview readiness."}
];

export default function Home(){
  return <main className="home-refresh">
    <section className="home-hero home-refresh-hero">
      <div className="hero-orb hero-orb-one"/><div className="hero-orb hero-orb-two"/>
      <div className="container home-refresh-hero-grid">
        <div className="hero-copy home-refresh-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot"/> YOUR CAREER. YOUR NEXT CHAPTER.</span>
          <h1>Build skills that move <span>you forward.</span></h1>
          <p>Discover career possibilities, learn practical skills and prepare to turn your next opportunity into progress.</p>
          <div className="hero-actions">
            <a className="btn hero-primary" href="/career-test">Discover your career path <span>↗</span></a>
            <a className="hero-text-link" href="/courses">Explore courses <span>→</span></a>
          </div>
          <div className="home-hero-points">
            <span><i>✓</i> Career exploration</span>
            <span><i>✓</i> Practical learning</span>
            <span><i>✓</i> Career preparation</span>
          </div>
        </div>
        <div className="home-refresh-preview" aria-label="CosmoCareer learning dashboard preview">
          <div className="home-preview-top"><span className="home-preview-logo">C</span><div><b>Your growth space</b><small>A place to plan your next step</small></div><span className="home-preview-menu">•••</span></div>
          <div className="home-preview-welcome"><small>LET'S MAKE PROGRESS</small><h2>Your future is<br/>built step by step.</h2><p>Choose one useful action to begin.</p></div>
          <a href="/career-roadmap" className="home-preview-feature"><span className="home-preview-icon">↗</span><span><b>Build your career roadmap</b><small>Understand your skills and next steps</small></span><strong>→</strong></a>
          <div className="home-preview-bottom"><div><span className="home-preview-dot dot-purple"/> Explore</div><div><span className="home-preview-dot dot-orange"/> Learn</div><div><span className="home-preview-dot dot-green"/> Prepare</div></div>
          <div className="home-preview-float"><span>✦</span><div><b>Start where you are</b><small>Grow at your own pace</small></div></div>
        </div>
      </div>
      <div className="container home-refresh-strip"><span>CAREER DISCOVERY</span><i/><span>SKILL DEVELOPMENT</span><i/><span>PROJECT-BASED PRACTICE</span><i/><span>CAREER READINESS</span></div>
    </section>

    <section className="home-quick-section">
      <div className="container home-quick-inner">
        <div><span className="eyebrow">START HERE</span><h2>What would you like to work on?</h2><p>Choose a starting point. You can explore the rest whenever you're ready.</p></div>
        <div className="home-quick-links">
          <a href="/career-test"><span>⌕</span><b>Find a career direction</b><i>↗</i></a>
          <a href="/courses"><span>▣</span><b>Learn a new skill</b><i>↗</i></a>
          <a href="/resume-builder"><span>▤</span><b>Build my resume</b><i>↗</i></a>
        </div>
      </div>
    </section>

    <section className="section home-video-section home-refresh-video" aria-labelledby="home-video-title">
      <div className="container home-video-layout">
        <div className="home-video-copy">
          <span className="eyebrow">WELCOME TO COSMOCAREER</span>
          <h2 id="home-video-title">A clearer way to take your next step.</h2>
          <p>See how career discovery, practical learning and preparation come together in one place.</p>
          <a className="inline-link" href="/about">Learn about CosmoCareer <span>→</span></a>
        </div>
        <div className="home-video-player">
          <video className="home-intro-video" controls playsInline preload="metadata" controlsList="nodownload" aria-label="CosmoCareer introduction video">
            <source src="/videos/video_2026-12-03_19-38-29.mp4" type="video/mp4"/>
            Sorry, your browser cannot play this video. <a href="/videos/video_2026-12-03_19-38-29.mp4">Open the video directly</a>.
          </video>
          <a className="home-video-fallback" href="/videos/video_2026-12-03_19-38-29.mp4" target="_blank" rel="noreferrer">Video not playing? Open it directly ↗</a>
        </div>
      </div>
    </section>

    <section className="section home-tools-section">
      <div className="container">
        <div className="home-section-heading"><div><span className="eyebrow">TOOLS FOR YOUR NEXT STEP</span><h2>Turn questions into action.</h2><p>Explore practical tools to help you plan, learn and prepare.</p></div><a className="inline-link" href="/dashboard">Open student preview <span>→</span></a></div>
        <div className="home-tools-grid">{tools.map(tool=><a className="home-tool-card" href={tool.href} key={tool.title}><span className={"home-tool-icon "+tool.tone}>{tool.icon}</span><span className="home-tool-arrow">↗</span><h3>{tool.title}</h3><p>{tool.description}</p><b>{tool.action} <span>→</span></b></a>)}</div>
      </div>
    </section>

    <section className="section courses-section home-refresh-courses">
      <div className="container">
        <div className="home-section-heading"><div><span className="eyebrow">LEARN BY DOING</span><h2>Practical skills to explore.</h2><p>Start with a focused learning path and build through practice.</p></div><a className="inline-link" href="/courses">Browse all courses <span>→</span></a></div>
        <div className="course-grid">{courses.map(course=><article className={"modern-course-card "+course.tone} key={course.slug}>
          <a className="course-art-wrap" href={"/courses/"+course.slug} aria-label={"View "+course.name+" course"}><span className="course-number">{course.number}</span><img src={course.art} alt="" loading="lazy"/></a>
          <div className="modern-course-content"><span className="eyebrow">{course.category}</span><h3>{course.name}</h3><p>{course.description}</p><div className="skill-pills">{course.skills.map(skill=><span key={skill}>{skill}</span>)}</div><div className="course-card-bottom"><div><b>Explore the course</b><small>See curriculum and details</small></div><a href={"/courses/"+course.slug} aria-label={"Explore "+course.name}>↗</a></div></div>
        </article>)}</div>
      </div>
    </section>

    <section className="section home-discover-section">
      <div className="container home-discover-grid">
        <div className="home-discover-visual"><div className="home-discover-orbit orbit-one"/><div className="home-discover-orbit orbit-two"/><div className="home-discover-card"><span>✳</span><small>CAREER DISCOVERY</small><b>There is more<br/>than one way<br/>to grow.</b><i>Explore what could be next</i></div><div className="home-discover-bubble">↗</div></div>
        <div className="home-discover-copy"><span className="eyebrow">FIND YOUR DIRECTION</span><h2>Your career journey should start with <em>you.</em></h2><p>Use our career self-assessment to explore interests, strengths and possible directions—including options beyond the courses on this website.</p><ul><li><span>✓</span> Explore career options across different fields</li><li><span>✓</span> Understand skills and study routes to investigate</li><li><span>✓</span> Find learning resources and practical next steps</li></ul><a className="btn primary" href="/career-test">Take the career test <span>↗</span></a><small>A self-assessment for exploration—not a guaranteed career prediction.</small></div>
      </div>
    </section>

    <section className="section home-journey-section">
      <div className="container"><div className="home-section-heading"><div><span className="eyebrow">A SIMPLE, CLEAR PROCESS</span><h2>Move forward, one step at a time.</h2><p>You do not need to figure everything out today. Start with one useful step.</p></div></div>
        <div className="home-steps-grid">{steps.map((step,index)=><article className="home-step-card" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.description}</p></div>{index<3&&<i>→</i>}</article>)}</div>
      </div>
    </section>

    <section className="section home-services-section"><div className="container home-services-panel">
      <div><span className="eyebrow eyebrow-light">FOR CREATORS & BUSINESSES</span><h2>Bring your next creative idea to life.</h2><p>Explore support for video editing, content creation, channel management and AI-assisted creative work.</p><a className="btn hero-primary" href="/services">Explore creative services <span>↗</span></a></div>
      <div className="home-service-list"><a href="/services"><span>▣</span><div><b>Video editing</b><small>Make every frame count</small></div><i>↗</i></a><a href="/services"><span>✳</span><div><b>AI video creation</b><small>Turn concepts into visuals</small></div><i>↗</i></a><a href="/services"><span>◉</span><div><b>Content & channel support</b><small>Build with a clear strategy</small></div><i>↗</i></a></div>
    </div></section>

    <section className="section home-final-section"><div className="container home-final-card"><span className="eyebrow">YOUR NEXT STEP CAN START TODAY</span><h2>Make room for what comes next.</h2><p>Explore a career direction, learn a practical skill or prepare for a new opportunity.</p><div><a className="btn primary" href="/career-test">Get started <span>↗</span></a><a className="btn secondary-btn" href="/contact">Talk to our team</a></div></div></section>
  </main>;
}
