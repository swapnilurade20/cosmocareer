const sections: Record<string, { title: string; description: string; items: string[] }> = {
  crm: { title: "Central CRM", description: "Preview the unified lead and customer relationship workspace.", items: ["Enquiry pipeline", "Lead assignment", "Follow-up tracking", "Conversion reporting"] },\n  students: { title: "Student management", description: "Preview learner profiles, enrolments and progress tracking.", items: ["Student directory", "Course enrolments", "Learning progress", "Certificates"] },
  batches: { title: "Batch management", description: "Preview cohort planning and learner allocation.", items: ["Create learning batches", "Assign courses", "Track batch progress", "Attendance overview"] },
  placements: { title: "Placement CRM", description: "Preview employer opportunities and candidate pipeline.", items: ["Job opportunities", "Candidate applications", "Interview stages", "Placement outcomes"] },
  employers: { title: "Employer verification", description: "Preview employer onboarding and verification workflow.", items: ["Employer profiles", "Company details", "Verification status", "Job posting access"] },
  services: { title: "Service catalogue", description: "Preview service listings, pricing and publication controls.", items: ["Create a service", "Set pricing", "Manage deliverables", "Publish catalogue"] },
  "service-orders": { title: "Service orders", description: "Preview the customer request and fulfilment workflow.", items: ["New requests", "Assign team members", "Track delivery stages", "Payment reconciliation"] },
  payments: { title: "Payments & transactions", description: "Preview payment reporting and transaction summaries.", items: ["Verified revenue", "Successful payments", "Pending transactions", "Export reports"] },
  "assessment-results": { title: "MCQ assessment reports", description: "Preview learner assessment outcomes and performance reporting.", items: ["Quiz attempts", "Course-wise scores", "Learner performance", "Assessment trends"] },
  workspace: { title: "Admin workspace", description: "Preview the administration areas available in CosmoCareer.", items: ["Learning management", "People & support", "Jobs & services", "Reports & analytics"] },
};
export default async function AdminSectionPreview({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.join("/");
  const data = sections[key] || { title: key.split("/").pop()?.replace(/-/g, " ").replace(/\\b\\w/g, (c) => c.toUpperCase()) || "Admin section", description: "Read-only preview of this CosmoCareer administration area.", items: ["Overview", "Management tools", "Activity and reports", "Settings"] };
  return <main style={{ background: "#f4f6fb", minHeight: "75vh", padding: "42px 0 76px", color: "#18233c" }}>
    <div style={{ width: "min(1080px,92%)", margin: "auto" }}>
      <a href="/admin-preview" style={{ color: "#5146d2", fontWeight: 700 }}>← Admin demo overview</a>
      <p style={{ color: "#6257e8", fontSize: 12, fontWeight: 800, letterSpacing: 2, marginTop: 24 }}>COSMOCAREER · READ-ONLY DEMO</p>
      <h1 style={{ fontSize: "clamp(30px,5vw,42px)", margin: "8px 0" }}>{data.title}</h1>
      <p style={{ color: "#68738a", maxWidth: 680 }}>{data.description}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14, marginTop: 28 }}>
        {data.items.map((item, i) => <article key={item} style={{ background: "#fff", border: "1px solid #e5e9f1", borderRadius: 16, padding: 20 }}>
          <span style={{ color: "#6257e8", fontWeight: 800, fontSize: 12 }}>0{i + 1}</span>
          <h2 style={{ fontSize: 18, margin: "10px 0 6px" }}>{item}</h2>
          <p style={{ color: "#68738a", fontSize: 13, lineHeight: 1.6, margin: 0 }}>Illustrative demo section. Live records and management actions are available only to authorised staff.</p>
        </article>)}
      </div>
      <div style={{ background: "#fff", border: "1px solid #e5e9f1", borderRadius: 16, padding: 20, marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>Demo access</h2>
        <p style={{ color: "#68738a", lineHeight: 1.7 }}>You can explore this page without signing in. This preview uses illustrative content only; it does not load student records, payments, or other private data and cannot make changes.</p>
        <a href="/login?next=/admin" style={{ display: "inline-block", background: "#5146d2", color: "#fff", padding: "11px 16px", borderRadius: 9, textDecoration: "none", fontWeight: 700 }}>Sign in for authorised admin access</a>
      </div>
    </div>
  </main>;
}
