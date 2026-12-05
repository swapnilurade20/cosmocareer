import type { Metadata } from "next";
import "./globals.css";
import "./premium.css";
import WebMCPRegistration from "@/components/webmcp-registration";

const siteUrl = "https://growmorex.in";
const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "EducationalOrganization"],
      "@id": siteUrl + "/#organization",
      "name": "CosmoCareer",
      "url": siteUrl,
      "description": "Career discovery, practical skills learning, placement resources and creative services.",
      "email": "hello@growmorex.in",
      "contactPoint": [{ "@type": "ContactPoint", "contactType": "customer support", "email": "hello@growmorex.in", "availableLanguage": ["English", "Hindi", "Marathi"] }]
    },
    { "@type": "WebSite", "@id": siteUrl + "/#website", "url": siteUrl, "name": "CosmoCareer", "publisher": { "@id": siteUrl + "/#organization" }, "inLanguage": "en-IN" }
  ]
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "CosmoCareer | Career Discovery, Courses & Career Growth", template: "%s | CosmoCareer" },
  description: "Explore career options, build practical skills through courses, and discover career-readiness resources and creative services.",
  openGraph: { type: "website", url: siteUrl, title: "CosmoCareer | Discover. Learn. Grow.", description: "Career discovery, practical learning and career readiness.", siteName: "CosmoCareer" },
  robots: { index: true, follow: true }
};

const navLinks = [
  { href: "/courses", label: "Courses" },
  { href: "/career-test", label: "Career test" },
  { href: "/career-guide", label: "Career guide" },
  { href: "/services", label: "Services" }
];
const exploreLinks = [
  { href: "/placement-support", label: "Placement support" },
  { href: "/blog", label: "Insights" },
  { href: "/about", label: "About us" },
  { href: "/faq", label: "FAQs" },
  { href: "/contact", label: "Contact" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }} /></head>
      <body>
        <WebMCPRegistration />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header premium-header">
          <div className="nav-shell premium-nav-shell">
            <a className="brand premium-brand" href="/" aria-label="CosmoCareer home">
              <span className="brand-mark">C</span><span>cosmo<span className="brand-accent">career</span></span>
            </a>
            <nav className="main-nav premium-main-nav" aria-label="Main navigation">
              {navLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
              <details className="more-nav premium-more-nav"><summary>More</summary><div className="more-menu">{exploreLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</div></details>
            </nav>
            <div className="nav-actions premium-nav-actions">
              <a className="nav-login" href="/login">Log in</a><a className="btn primary nav-cta" href="/signup">Create account <span aria-hidden="true">↗</span></a>
            </div>
            <details className="premium-mobile-menu"><summary aria-label="Open navigation"><span></span><span></span><span></span></summary><nav aria-label="Mobile navigation">{navLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}{exploreLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}<a href="/login">Log in</a><a className="mobile-signup" href="/signup">Create account ↗</a></nav></details>
          </div>
        </header>
        <div id="main-content">{children}</div>
        <footer className="site-footer premium-footer">
          <div className="footer-main premium-footer-main">
            <div className="premium-footer-brand"><a className="brand footer-brand" href="/"><span className="brand-mark">C</span><span>cosmo<span className="brand-accent">career</span></span></a><p>Find your direction. Build practical skills. Move forward with confidence.</p><a href="mailto:hello@growmorex.in">hello@growmorex.in</a></div>
            <div><b>Explore</b><a href="/career-test">Career test</a><a href="/career-guide">Career guide</a><a href="/courses">Courses</a><a href="/blog">Insights</a></div>
            <div><b>For learners</b><a href="/dashboard">Student dashboard</a><a href="/placement-support">Placement support</a><a href="/services">Creative services</a><a href="/contact">Contact support</a></div>
            <div><b>Company</b><a href="/about">About us</a><a href="/faq">FAQs</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms & conditions</a><a href="/refund-policy">Refund policy</a></div>
          </div>
          <div className="footer-bottom premium-footer-bottom"><span>© {new Date().getFullYear()} CosmoCareer. All rights reserved.</span><span>Discover. Learn. Grow.</span></div>
        </footer>
      </body>
    </html>
  );
}
