import DemoAdminPanel from "../DemoAdminPanel";
import DemoAdminTheme from "../DemoAdminTheme";

const sections: Record<string, { title: string; description: string }> = {
  crm: { title: "Central CRM", description: "Manage sample enquiries, lead stages, owners and follow-up notes." },
  students: { title: "Student management", description: "Manage sample learner profiles, enrolments and learning progress." },
  courses: { title: "Course management", description: "Edit sample course listings, pricing, status and descriptions." },
  batches: { title: "Batch management", description: "Manage sample cohorts, course allocation and batch status." },
  placements: { title: "Placement CRM", description: "Manage sample job opportunities and candidate pipeline records." },
  employers: { title: "Employer management", description: "Manage sample employer profiles and verification status." },
  services: { title: "Service catalogue", description: "Manage sample services, descriptions, prices and publication status." },
  "service-orders": { title: "Service orders", description: "Manage sample customer requests and fulfilment status." },
  payments: { title: "Payments & transactions", description: "Explore sample transaction records. No real payment data is used." },
  "assessment-results": { title: "Assessment results", description: "Manage sample MCQ attempts and learner scores." },
  workspace: { title: "Admin workspace", description: "Explore the administration tools available in CosmoCareer." },
};
export default async function AdminSectionPreview({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.join("/");
  const data = sections[key] || { title: key.split("/").pop()?.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Admin section", description: "Interactive sample workspace for this CosmoCareer administration area." };
  return <DemoAdminTheme><main style={{ background: "#f4f6fb", minHeight: "75vh", padding: "38px 0 76px", color: "#18233c" }}>
    <div style={{ width: "min(1080px,92%)", margin: "auto" }}>
      <a href="/admin-preview" style={{ color: "#5146d2", fontWeight: 700 }}>← Admin demo overview</a>
      <p style={{ color: "#6257e8", fontSize: 12, fontWeight: 800, letterSpacing: 2, marginTop: 24 }}>COSMOCAREER · INTERACTIVE DEMO</p>
      <h1 style={{ fontSize: "clamp(30px,5vw,42px)", margin: "8px 0" }}>{data.title}</h1>
      <p style={{ color: "#68738a", maxWidth: 680 }}>{data.description}</p>
      <DemoAdminPanel section={key} />
      <div style={{ background: "#fff", border: "1px solid #e5e9f1", borderRadius: 16, padding: 20, marginTop: 22 }}>
        <h2 style={{ marginTop: 0 }}>Need to manage live records?</h2>
        <p style={{ color: "#68738a", lineHeight: 1.7 }}>Sign in with an authorised administrator account to work with the production database. Demo changes are separate and never sync to live records.</p>
        <a href="/login?next=/admin" style={{ display: "inline-block", background: "#5146d2", color: "#fff", padding: "11px 16px", borderRadius: 9, textDecoration: "none", fontWeight: 700 }}>Admin sign in</a>
      </div>
    </div>
  </main></DemoAdminTheme>;
}
