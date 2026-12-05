import posts from "./posts";
export default function BlogPage(){return <main data-premium-page="blog" className="section"><div className="container blog-index">
 <span className="tag">COSMOCAREER BLOG</span><h1>Practical knowledge for your next career move.</h1>
 <p className="muted blog-index-intro">Detailed, student-friendly guides on career planning, creative skills, interviews, resumes and starting freelance work.</p>
 <div className="blog-index-grid">{posts.map((p,i)=><article className="card blog-index-card" key={p.slug}><span className="tag">{p.category}</span><div className="blog-card-number">GUIDE 0{i+1} <span>•</span> {p.readTime}</div><h2>{p.title}</h2><p className="muted">{p.summary}</p><a className="btn primary" href={"/blog/"+p.slug}>Read full guide ↗</a></article>)}</div>
 <section className="card blog-cta"><h2>Turn what you learn into a plan</h2><p className="muted">Explore career options, identify skill gaps and create a practical next step.</p><a className="btn primary" href="/career-test">Take the career test</a> <a className="btn" href="/career-roadmap">Explore career roadmap</a></section>
 </div></main>}