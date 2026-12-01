# CosmoCareer — Supabase authentication and staging setup

## Current migration architecture

- Supabase Auth is the credential and session provider.
- The `profiles` table stores account identity details and roles; `staff_permissions` stores staff permissions.
- Course, curriculum, enrolment, lesson progress, quizzes, assignments, certificates, payments, placement, employer, service-order, notification, attendance and related application data are read from or written to the existing Supabase tables by the migrated API routes.
- The application uses the Supabase SSR cookie session. The server-only Supabase service-role client is used only for operations that require elevated access. Never expose its key in browser code or use a `NEXT_PUBLIC_` variable for it.
- MongoDB and its environment variable are being retained as a rollback precaution until the remaining non-API code paths and staging workflows have been audited. Do not delete the MongoDB database or remove its environment variable yet.

## Required Hostinger environment variables

Configure these in the Node.js application environment for the staging deployment:

- `NEXT_PUBLIC_SUPABASE_URL`: the existing Supabase project's URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: the project's publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY`: the project's service-role secret. Server-side only.
- Keep `MONGODB_URI` and `AUTH_SECRET` during the migration/rollback period.
- Keep any existing SMTP and Razorpay variables needed by the contact and payment features.

Never commit environment values to GitHub, paste secret keys into source files, or expose the service-role key in client-side code. If a secret has been shared publicly or in an untrusted screenshot, rotate it.

## Existing Supabase project

Use the existing Supabase project and its existing tables. Do not create a second project or recreate the tables.

1. In Supabase, confirm Authentication → Providers → Email is enabled.
2. In Authentication → URL Configuration, set the Site URL to the staging origin while testing (for example, `https://staging.example.com`) and add the exact staging origin to the allowed redirect URLs if your auth configuration requires it.
3. Decide whether email confirmation is enabled. When it is enabled, the signup page now displays a confirmation instruction instead of sending the user to a protected dashboard without a session.
4. Confirm the deployed staging application has all required environment variables, then restart/redeploy that staging application so the Node.js process receives them.

Do not change the production Site URL or production deployment as part of staging tests.

## Staging verification checklist

- Register a new learner with a unique email address.
- If email confirmation is enabled, verify the confirmation email arrives, open its link, and then sign in.
- If email confirmation is disabled, verify signup creates a usable session and the dashboard opens.
- Sign in, refresh the page, navigate to a protected route, and sign out. Confirm the session persists only while signed in.
- Confirm the new user has exactly one matching `profiles` row with role `student` and an active status.
- Verify student access is restricted to their own profile, enrolments, progress, submissions, applications and notifications.
- Verify staff/admin operations against the actual `staff_permissions` values and database RLS policies.
- Test course enrolment, lesson progress, quiz submission/review, assignment submission/grading and certificate issue/verification.
- Test employer verification, job posting/application and service-order workflows.
- Test Razorpay using test credentials and a captured test payment. Confirm a payment cannot create an enrolment until the server verifies the captured payment.
- Review Hostinger application logs and Supabase Auth/database logs for failed requests and policy errors.

## Important cutover rule

A successful Next.js build confirms compilation only. It does not confirm that the live Supabase schema, RLS policies, email delivery, payment gateway, or user workflows work correctly. Keep production on `main` and do not merge `supabase-rebuild` until staging checks pass and the production cutover is explicitly approved.
