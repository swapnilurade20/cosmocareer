# CosmoCareer — MongoDB Atlas deployment setup

CosmoCareer now uses MongoDB Atlas for authentication, accounts, learning data, payments, placements, services, notifications and global website settings. Supabase is no longer part of the runtime architecture. There are no existing accounts to migrate.

## Required Hostinger environment variables

Set these in the Hostinger Node.js application environment. Never commit real values to GitHub.

- `MONGODB_URI`: MongoDB Atlas connection string, including the database name `cosmocareer`.
- `AUTH_SECRET`: a cryptographically random secret of at least 32 characters.
- `ADMIN_EMAIL`: email address for the first administrator.
- `ADMIN_PASSWORD`: strong initial administrator password, at least 14 characters.
- `ADMIN_NAME`: administrator display name.

Keep any feature-specific values already in use, including Razorpay keys for course checkout, Resend keys for email notifications, and SMTP settings if the contact form uses them.

## MongoDB Atlas network access

1. In MongoDB Atlas, create or select the CosmoCareer database cluster.
2. Create a database user with read/write access to the application database.
3. Add the Hostinger application server's outbound IP address to Network Access. Use the provider's documented outbound IPs; avoid opening access to the whole internet unless there is no fixed-IP alternative and you understand the security trade-off.
4. Copy the connection string and replace the username/password placeholders. URL-encode special characters in the password.
5. Add the completed connection string as `MONGODB_URI` in Hostinger.

## Create the first administrator

After the environment variables are configured, run the repository script from the application directory:

```bash
npm run seed:admin
```

The script creates or resets the administrator account in MongoDB using the server environment values. Do not expose this script through a public API route. After the first successful login, use the admin user-management screen to create staff accounts.

## Deploy and verify

1. Deploy the `main` branch from Hostinger.
2. Confirm the application starts and connects to MongoDB Atlas in Hostinger logs.
3. Run `npm run seed:admin` once to provision the initial admin.
4. Register a student account and verify login, logout and refresh persistence.
5. Test free enrolment, paid checkout with Razorpay test credentials, lesson progress, quizzes, assignments, certificates and verification.
6. Test employer profile review, job posting, job applications, service requests, notifications and admin reports.
7. Test the global light/dark setting from an authenticated admin account and verify it applies to public pages in a separate browser session.

A successful build alone does not verify database connectivity, payment capture, email delivery or end-to-end workflows. Review Hostinger application logs after each test.

## Security notes

- Keep `AUTH_SECRET`, `MONGODB_URI`, `ADMIN_PASSWORD`, Razorpay secrets and email API keys server-side only.
- Do not add these secrets to client-side `NEXT_PUBLIC_*` variables.
- Use a unique strong administrator password and rotate it after any accidental disclosure.
- Back up MongoDB before making production schema or data changes.
