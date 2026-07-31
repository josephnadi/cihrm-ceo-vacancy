# CIHRM Ghana CEO Vacancy Website

A website for the Chief Executive Officer vacancy at the Chartered Institute of Human Resource Management, Ghana (CIHRM Ghana) - including an online application form and a password-protected admin dashboard for reviewing applicants.

## About

This site announces the CEO vacancy at CIHRM Ghana (Act 1020) and lets candidates apply directly online by submitting their name, email, and CV. Admins can log in to review submitted applications, download CVs, and mark applications as reviewed.

## Features

- **Public site**: Responsive, animated marketing page describing the role and the institute.
- **Online application form**: Candidates submit name, email, and CV (PDF/Word, max 4MB) directly from the site - no email client required.
- **Admin dashboard**: Password-protected page listing every application, with CV download links and a "reviewed / pending" status you can toggle per applicant.
- **No external database**: Application records and CVs are stored in [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), so everything lives inside your existing Netlify site - no separate database or storage service to provision.

## Technology Stack

- **Frontend**: Plain HTML5, CSS3, vanilla JavaScript, bundled with [Vite](https://vite.dev/)
- **Backend**: [Netlify Functions](https://docs.netlify.com/build/functions/overview/) (serverless)
- **Storage**: Netlify Blobs (application records + uploaded CVs)
- **Auth**: Signed JWT session cookie (`jsonwebtoken`) + bcrypt-hashed admin password (`bcryptjs`)

## Project Structure

```
index.html                          Public marketing site + application form (Vite entry)
admin/index.html                    Admin login page (Vite entry)
admin/dashboard.html                Applications dashboard (Vite entry)
src/styles/                         main.css (public site) and admin.css (admin console)
src/scripts/                        main.js (public site) and admin.js (admin console)
netlify/functions/                  Serverless API (apply, admin login/logout, list/update applications, CV download)
scripts/hash-password.js            Helper to generate an admin password hash
vite.config.js                      Vite multi-page build configuration
netlify.toml                        Netlify build/functions/dev configuration
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Generate admin credentials. Pick a username and password, then run:
   ```bash
   npm run hash-password -- "your-chosen-password"
   ```
   This prints `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, and a random `JWT_SECRET`.

3. Set those three values as environment variables:
   - **Local development**: copy `.env.example` to `.env` and paste in the values.
   - **Production (Netlify)**: add them under Site configuration > Environment variables in the Netlify dashboard, then redeploy.

   | Variable | Purpose |
   |---|---|
   | `ADMIN_USERNAME` | Admin login username |
   | `ADMIN_PASSWORD_HASH` | Bcrypt hash of the admin password (never store the raw password) |
   | `JWT_SECRET` | Random secret used to sign admin session cookies - keep it private |

## Local Development

```bash
npm run dev
```

This runs `netlify dev`, which starts the Vite dev server (hot module reload for `src/`), emulates the Netlify Functions, and emulates Netlify Blobs locally so you can test the full flow (application submission, admin login, review) without touching production data. It opens on `http://localhost:8888` by default.

- Apply as a candidate: go to the homepage, scroll to "How to Apply", and submit the form.
- Review as an admin: go to `/admin/`, log in with the credentials from your `.env`, then review/mark applications on the dashboard.

## Deployment

Deploy to [Netlify](https://www.netlify.com/) as usual (connect the Git repo, or `netlify deploy`). Netlify reads `netlify.toml`, runs `npm run build` (Vite, output to `dist/`), bundles the functions in `netlify/functions/`, and provisions Netlify Blobs for the site automatically - no extra services to configure. Just make sure the three environment variables above are set in the Netlify UI before your first deploy.

## Notes & Limits

- CVs must be PDF, DOC, or DOCX and 4MB or smaller (enforced both client- and server-side).
- The admin dashboard shell (`admin/dashboard.html`) is a static file; access to actual application data and CVs is gated by the API, which requires a valid signed-in session - visiting the page without logging in shows no data.
- Admin sessions last 8 hours, then require logging in again.
- To change the admin password later, just re-run `npm run hash-password -- "new-password"` and update `ADMIN_PASSWORD_HASH` in Netlify.

## License

This website was created for CIHRM Ghana. All rights reserved.

---

**Chartered Institute of Human Resource Management, Ghana**
The only statutory professional body mandated to regulate HR practice in Ghana (Act 1020)
