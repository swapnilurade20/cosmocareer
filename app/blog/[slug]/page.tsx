import {notFound} from "next/navigation";
import posts from "../posts";
export function generateStaticParams(){return posts.map(p=>({slug:p.slug}))}
export default async function BlogArticle({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;const post=posts.find(p=>p.slug===slug);if(!post)notFound();
 return <main data-premium-page="blog-slug" className="section"><article className="container card blog-article" style={{maxWidth:900}}>
  <a href="/blog" className="blog-back">← All articles</a>
  <span className="tag">{post.category}</span><h1>{post.title}</h1><div className="blog-meta">CosmoCareer Editorial <span>•</span> {post.readTime}</div>
  <p className="blog-intro">{post.intro}</p>
  <div className="blog-toc"><b>In this guide</b><ol>{post.sections.map((s,i)=><li key={i}><a href={"#section-"+i}>{s.heading}</a></li>)}</ol></div>
  {post.sections.map((section,i)=><section className="blog-content-section" id={"section-"+i} key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((p,j)=><p key={j}>{p}</p>)}{section.bullets&&<ul>{section.bullets.map(b=><li key={b}>{b}</li>)}</ul>}</section>)}
  <section className="blog-takeaways"><h2>Key takeaways</h2><ul>{post.takeaways.map(item=><li key={item}>{item}</li>)}</ul></section>
  <section className="blog-action"><h2>Try this next</h2><p>{post.action}</p><a className="btn primary" href="/career-roadmap">Build your career roadmap</a> <a className="btn" href="/resume-builder">Open resume builder</a></section>
  <p className="blog-disclaimer">This article is general educational information. Verify current course eligibility, professional requirements, platform policies and legal obligations with relevant official sources before making decisions.</p>
  <p style={{marginTop:24}}><a href="/blog">← Back to blog</a></p>
 </article></main>
}