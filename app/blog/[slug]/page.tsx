import {notFound} from "next/navigation";
import posts from "../posts";
export function generateStaticParams(){return posts.map(p=>({slug:p.slug}))}
export default async function BlogArticle({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;const post=posts.find(p=>p.slug===slug);if(!post)notFound();
 return <main data-premium-page="blog-slug" className="section"><article className="container card blog-article" style={{maxWidth:900}}>
  <a href="/blog" className="blog-back">← All articles</a>
  <span className="tag">{post.category}</span><h1>{post.title}</h1>
  <p className="blog-intro">{post.summary}</p>
  <div className="blog-toc"><b>In this guide</b><ol>{post.body.map((_,i)=><li key={i}><a href={"#section-"+i}>Part {i+1}</a></li>)}</ol></div>
  {post.body.map((paragraph,i)=><section className="blog-content-section" id={"section-"+i} key={i}><h2>{["Understand the basics","Build your approach","Take the next step"][i]||"More to consider"}</h2><p>{paragraph}</p></section>)}
  <section className="blog-action"><h2>Try this next</h2><p>Explore your options and turn what you learned into a practical next step.</p><a className="btn primary" href="/career-test">Explore career options</a> <a className="btn" href="/career-roadmap">Build your career roadmap</a></section>
  <p className="blog-disclaimer">This article is general educational information. Verify current course eligibility, professional requirements, platform policies and legal obligations with relevant official sources before making decisions.</p>
  <p style={{marginTop:24}}><a href="/blog">← Back to blog</a></p>
 </article></main>
}