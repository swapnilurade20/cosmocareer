# CosmoCareer Development Tracker

Last updated: 4 December 2026  
Repository: https://github.com/swapnilurade20/cosmocareer  
Website: https://growmorex.in

## Status legend

- [x] Implemented in the repository (deployment and runtime may still need testing)
- [ ] Not yet implemented or not yet verified
- **P0** = launch-critical; **P1** = next development cycle; **P2** = later enhancement

> Important: A GitHub commit does not prove that Hostinger has deployed it or that it works in production. Verify each feature on the live website before marking it production-ready.

## 1. Launch readiness and quality assurance

| Priority | Task | Status | Acceptance check |
|---|---|---|---|
| P0 | Verify Supabase sign-in, sign-up, sign-out and session persistence | [ ] | Test new and existing accounts on the live site |
| P0 | Verify MongoDB connection and student data persistence | [ ] | Saved profile, assessment and resume data survives reload |
| P0 | Verify role-based access for student, teacher, employee, counsellor, employer and admin | [ ] | Users cannot access another role's protected workspace |
| P0 | Verify dashboard, course pages, MCQ assessments and resume builder on mobile and desktop | [ ] | No broken navigation, layout or console/runtime errors |
| P0 | Verify Hostinger deployment and inspect production logs | [ ] | Latest intended commit is deployed; no build/runtime errors |
| P0 | Add/verify password reset and email verification | [ ] | Complete both flows using real test accounts |
| P0 | Add request validation, rate limiting and secure error handling to sensitive APIs | [ ] | Invalid and abusive requests are rejected safely |
| P0 | Verify privacy policy, terms, refund policy and placement disclaimer | [ ] | Policies are visible before registration/purchase |
| P0 | Set up database backup and recovery procedure | [ ] | A backup can be restored and checked |

## 2. Student experience

| Priority | Feature | Status | Acceptance check |
|---|---|---|---|
| P0 | Student dashboard and preview mode | [x] | Verify live dashboard and guest preview |
| P0 | Course catalogue and course detail pages | [ ] | Verify course content, enrolment and navigation end-to-end |
| P0 | MCQ assessments for Video Editing, Content Creator and AI Video Creation | [x] | Verify all questions, scoring and retakes |
| P0 | Save MCQ results to MongoDB and show them on student dashboard | [x] | Verify authenticated attempts persist and appear correctly |
| P0 | Admin MCQ results report | [x] | Verify permission protection and report accuracy |
| P0 | Resume and portfolio information editor | [x] | Verify save, reload and print-to-PDF |
| P1 | Public student portfolio with private-by-default visibility | [ ] | Student opts in, chooses a public URL and controls displayed contact details |
| P1 | Professional resume templates | [ ] | Student can preview and print multiple layouts |
| P1 | Resume completeness score and improvement suggestions | [ ] | Score is based on filled sections and gives actionable guidance |
| P1 | Multiple resume versions | [ ] | Student can create, rename and manage separate versions |
| P1 | Career roadmap for selected career | [ ] | Roadmap shows skills, learning steps and milestones |
| P1 | Skill-gap analysis | [ ] | Compare current skills with selected career requirements |
| P1 | Job and internship application tracker | [ ] | Student can track applied, interview, offer and rejected statuses |
| P2 | Student community and course discussions | [ ] | Moderated discussions linked to courses |
| P2 | Student notes, bookmarks and downloadable resources | [ ] | Notes and saved resources remain available to the student |

## 3. Learning management system

| Priority | Feature | Status | Acceptance check |
|---|---|---|---|
| P0 | Course video playback | [ ] | Test uploaded and embedded videos on mobile and desktop |
| P1 | Structured curriculum: modules and lessons | [ ] | Students can navigate modules and lessons in order |
| P1 | Lesson completion and course progress tracking | [ ] | Progress updates accurately and persists |
| P1 | Assignments and file submissions | [ ] | Students can submit before/after due dates according to rules |
| P1 | Teacher review, marks and feedback | [ ] | Student can see feedback and resubmit when allowed |
| P1 | Course completion rules | [ ] | Completion requires configured lessons and assessments |
| P1 | Certificate generation and verification | [ ] | Eligible students receive a verifiable certificate |
| P2 | Live classes and attendance | [ ] | Schedule, join details and attendance are recorded |
| P2 | Question bank and reusable quizzes | [ ] | Teachers/admins can create, publish and reuse questions |

## 4. Teacher workspace

| Priority | Feature | Status | Acceptance check |
|---|---|---|---|
| P1 | Teacher profile and assigned courses/batches | [ ] | Teacher sees only assigned learners and courses |
| P1 | Lesson and resource management | [ ] | Authorized teacher can upload and update learning material |
| P1 | Assignment creation and due dates | [ ] | Students in the correct batch can access assignments |
| P1 | Submission review and feedback | [ ] | Teacher can grade, comment and return work |
| P1 | Learner progress and attendance view | [ ] | Reports match student activity |

## 5. Career services and placement

| Priority | Feature | Status | Acceptance check |
|---|---|---|---|
| P1 | Job and internship listings | [ ] | Verified opportunities have clear eligibility and apply details |
| P1 | Placement application pipeline / CRM | [ ] | Staff can track candidates through defined stages |
| P1 | Employer verification | [ ] | Unverified employers cannot publish public jobs |
| P1 | Interview scheduling and status updates | [ ] | Student receives accurate updates |
| P1 | Mock interview and career counselling booking | [ ] | Booking, confirmation and cancellation flow works |
| P2 | Portfolio sharing with employer consent | [ ] | Employer sees only portfolios students choose to share |
| P2 | Placement outcome reporting | [ ] | Reports distinguish placements from interviews and applications |

## 6. Admin and operations

| Priority | Feature | Status | Acceptance check |
|---|---|---|---|
| P0 | Admin workspace and core user/course management | [ ] | Verify permissions and CRUD operations |
| P0 | MCQ assessment reports | [x] | Verify report filters and access permissions |
| P1 | Batch management | [ ] | Create batches, assign students and teachers |
| P1 | Course publishing workflow | [ ] | Draft courses are not visible until published |
| P1 | Staff roles and granular permissions | [ ] | Each role has only the permissions it needs |
| P1 | Service catalogue and service-order workflow | [ ] | Service enquiry/order can be managed end-to-end |
| P1 | Support tickets and complaint tracking | [ ] | Ticket status and response history are retained |
| P2 | Revenue, enrolment and learner analytics | [ ] | Dashboard totals reconcile with source records |
| P2 | Website content management | [ ] | Authorized admin can update public content safely |

## 7. Payments and business operations

| Priority | Feature | Status | Acceptance check |
|---|---|---|---|
| P0 | Select and configure a payment provider (for example, Razorpay) | [ ] | Test mode and production configuration are separated |
| P0 | Server-side payment verification and webhook handling | [ ] | Never grant access based only on a client success screen |
| P0 | Automatic course enrolment after verified payment | [ ] | Duplicate webhook events do not create duplicate enrolments |
| P1 | Receipts, invoices and purchase history | [ ] | Student can view payment records |
| P1 | Coupons, discounts and refunds | [ ] | Server validates eligibility and records each change |
| P1 | Service booking and payment | [ ] | Order status follows verified payment/refund events |
| P2 | Monthly/yearly subscriptions | [ ] | Renewals, cancellations and failed payments are handled |

## 8. Suggested implementation sequence

1. **Stabilise the current build:** verify authentication, database, deployment, dashboard, MCQs and resume saving.
2. **Finish the student profile experience:** public portfolio, privacy controls and resume templates.
3. **Complete the LMS loop:** curriculum, progress, assignments, teacher feedback and certificates.
4. **Build career outcomes:** career roadmap, skill-gap analysis, jobs and application tracking.
5. **Complete operations:** teacher tools, employer tools, placement CRM and admin reporting.
6. **Enable monetisation:** payment verification, enrolment automation, receipts and refunds.
7. **Run launch QA:** security, backups, mobile testing, accessibility, SEO and policy review.

## Definition of done for every feature

- [ ] Code is committed to the intended GitHub branch.
- [ ] Build/type checks pass.
- [ ] API authorization and validation are tested.
- [ ] Data persistence is tested with a real test account.
- [ ] Mobile and desktop UI are checked.
- [ ] Production deployment is confirmed.
- [ ] Live feature is tested and any defects are recorded.

## Current implementation notes

The repository history indicates that the student dashboard preview, three static MCQ assessments, assessment-result persistence/reporting, and the resume builder have been implemented. These are marked as implemented in code, not certified as production-ready. Re-test them after the next deployment. Course playback, certificate flow, payment flow and the broader role workspaces still require end-to-end verification.
