import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Career discovery, practical skills and your next opportunity",
  description: "Discover career paths, build practical skills through guided courses, create a portfolio and prepare for your next opportunity with CosmoCareer.",
  alternates: { canonical: "https://growmorex.in/" }
};

const courses = [
  { name: "Video Editing", slug: "video-editing", category: "CREATIVE SKILLS", description: "Shape raw footage into polished stories for creators, brands and businesses.", art: "/course-art/video-editing.svg", skills: ["Editing workflow", "Sound & colour", "Short and long-form"] },
  { name: "Content Creation", slug: "content-creator", category: "CREATOR ECONOMY", description: "Build a repeatable process for ideas, scripting, publishing and audience growth.", art: "/course-art/content-creator.svg", skills: ["Content strategy", "Scripting & hooks", "Audience growth"] },
  { name: "AI Video Creation", slug: "ai-video-creation", category: "EMERGING TOOLS", description: "Plan and produce thoughtful AI-assisted videos, from concept to final edit.", art: "/course-art/ai-video-creation.svg", skills: ["Prompting", "AI visuals & clips", "Editing & review"] }
];
const steps = [
  { number: "01", title: "Discover", body: "Explore career directions and understand which paths are worth investigating." },
  { number: "02", title: "Learn", body: "Build useful skills with structured lessons and guided practice." },
  { number: "03", title: "Create", body: "Apply what you learn through projects and portfolio work." },
  { number: "04", title: "Prepare", body: "Strengthen your resume, communication and interview readiness." }
];

export default function Home() {
  return <main className="premium-home" data-premium-page="home">
    <section className="ph-hero">
      <div className="ph-hero-glow" aria-hidden="true" />
      <div className="container ph-hero-grid">
        <div className="ph-hero-copy">
          <span className="ph-eyebrow"><i /> CAREER GROWTH, MADE PRACTICAL</span>
          <h1>Build skills.<br /><em>Move forward.</em></h1>
          <p className="ph-lead">Find a career direction, learn practical skills and create work that shows what you can do.</p>
          <div className="ph-actions">
            <a className="ph-button ph-button-light" href="/career-test">Discover your direction <span>↗</span></a>
            <a className="ph-link-light" href="/courses">Explore courses <span>→</span></a>
          </div>
          <div className="ph-hero-note"><span className="ph-note-icon">✳</span><span><b>One platform. Clear next steps.</b><small>Career exploration · Learning · Career readiness</small></span></div>
        </div>
        <div className="ph-hero-art" aria-label="A preview of the CosmoCareer learning journey">
          <div className="ph-art-orbit ph-art-orbit-a" /><div className="ph-art-orbit ph-art-orbit-b" />
          <div className="ph-path-card">
            <div className="ph-path-top"><span>YOUR CAREER JOURNEY</span><span className="ph-live-dot">● YOUR PACE</span></div>
            <h2>Turn curiosity<br />into capability.</h2>
            <p>Small, practical steps can open new possibilities.</p>
            <div className="ph-path-list">
              <div><span className="ph-path-number">01</span><span><b>Explore interests</b><small>Understand what energises you</small></span><span className="ph-path-arrow">↗</span></div>
              <div><span className="ph-path-number">02</span><span><b>Build a skill</b><small>Learn through guided practice</small></span><span className="ph-path-arrow">↗</span></div>
              <div><span className="ph-path-number">03</span><span><b>Show your work</b><small>Create projects and a portfolio</small></span><span className="ph-path-arrow">↗</span></div>
            </div>
          </div>
          <div className="ph-floating-card ph-floating-top"><span>✦</span><b>Learn by doing</b></div>
          <div className="ph-floating-card ph-floating-bottom"><span>✓</span><b>Progress with purpose</b></div>
        </div>
      </div>
      <div className="container ph-hero-footer"><span>CAREER DISCOVERY</span><i /><span>PRACTICAL LEARNING</span><i /><span>PORTFOLIO BUILDING</span><i /><span>CAREER READINESS</span></div>
    </section>

    <section className="ph-value-strip"><div className="container ph-value-grid">
      <article><span className="ph-value-icon">⌕</span><div><b>Find your direction</b><p>Explore options beyond one fixed career path.</p></div></article>
      <article><span className="ph-value-icon">▤</span><div><b>Learn useful skills</b><p>Build capability with guided, practical courses.</p></div></article>
      <article><span className="ph-value-icon">↗</span><div><b>Prepare for what’s next</b><p>Turn learning into projects and career readiness.</p></div></article>
    </div></section>

    <section className="ph-discover section"><div className="container ph-split">
      <div className="ph-discover-visual"><div className="ph-discover-panel"><span className="ph-eyebrow">START WITH YOUR INTERESTS</span><h2>There is more<br />than one way<br /><em>to grow.</em></h2><div className="ph-interest-chips"><span>Technology</span><span>Creative</span><span>Business</span><span>People</span><span>Finance</span><span>And more</span></div><small>Explore paths at your own pace</small></div></div>
      <div className="ph-section-copy"><span className="ph-eyebrow">CAREER DISCOVERY</span><h2>A career path that starts with <em>you.</em></h2><p>Not sure what to study or where to begin? Use our career self-assessment to explore your interests, compare career ideas and identify practical next steps.</p><ul className="ph-check-list"><li>Explore roles across different industries</li><li>See typical study and skill pathways</li><li>Discover careers beyond our current courses</li></ul><a className="ph-button ph-button-primary" href="/career-test">Take the career test <span>↗</span></a><small className="ph-disclaimer">A self-assessment for exploration—not a guaranteed career prediction.</small></div>
    </div></section>

    <section className="ph-courses section"><div className="container">
      <div className="ph-section-heading"><div><span className="ph-eyebrow">PRACTICAL LEARNING PATHS</span><h2>Skills worth building.</h2><p>Focused programmes designed around practice, projects and progress.</p></div><a className="ph-text-link" href="/courses">View all courses <span>→</span></a></div>
      <div className="ph-course-grid">{courses.map((course, index) => <article className="ph-course-card" key={course.slug}>
        <div className={"ph-course-art ph-course-art-" + index}><span>{course.category}</span><img src={course.art} alt="" loading="lazy" /></div>
        <div className="ph-course-body"><span className="ph-course-index">0{index + 1} / LEARNING PATH</span><h3>{course.name}</h3><p>{course.description}</p><div className="ph-skill-tags">{course.skills.map(skill => <span key={skill}>{skill}</span>)}</div><a className="ph-course-link" href={"/courses/" + course.slug}>Explore programme <span>↗</span></a></div>
      </article>)}</div>
      <p className="ph-course-footnote">Review the course page for current fees, curriculum, access terms and support arrangements before enrolling.</p>
    </div></section>

    <section className="ph-process section"><div className="container">
      <div className="ph-section-heading"><div><span className="ph-eyebrow">A CLEAR WAY FORWARD</span><h2>From curious to confident.</h2><p>Take one useful step at a time. Build momentum through action.</p></div></div>
      <div className="ph-steps">{steps.map((step, index) => <article key={step.number}><span className="ph-step-number">{step.number}</span><div className="ph-step-line" /><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
    </div></section>

    <section className="ph-services section"><div className="container ph-services-panel">
      <div className="ph-services-copy"><span className="ph-eyebrow ph-eyebrow-light">CREATIVE SERVICES</span><h2>Good ideas deserve<br /><em>great execution.</em></h2><p>Creative and digital support for creators and businesses—from video editing to channel management and AI-assisted content.</p><a className="ph-button ph-button-light" href="/services">Explore services <span>↗</span></a></div>
      <div className="ph-service-list"><a href="/services/video-editing"><span>01</span><b>Video editing</b><i>↗</i></a><a href="/services/youtube-channel-management"><span>02</span><b>YouTube channel support</b><i>↗</i></a><a href="/services/digital-ads"><span>03</span><b>Digital advertising</b><i>↗</i></a><a href="/services/ai-ads"><span>04</span><b>AI-assisted creative</b><i>↗</i></a></div>
    </div></section>

    <section className="ph-final section"><div className="container ph-final-panel"><span className="ph-eyebrow">YOUR NEXT STEP STARTS HERE</span><h2>Make room for what’s next.</h2><p>Explore a career direction, find a skill to build or talk to our team before you decide.</p><div><a className="ph-button ph-button-primary" href="/career-test">Find your direction <span>↗</span></a><a className="ph-button ph-button-outline" href="/contact">Talk to our team</a></div></div></section>
  </main>;
}
