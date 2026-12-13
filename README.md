# Basavaraj Rahutar · Portfolio & Admin Dashboard

A handcrafted personal portfolio for **Basavaraj Rahutar**, a BCA student and aspiring web
developer. It is fully responsive, has a dark/light theme, a Supabase-backed contact form,
and a private admin dashboard for reading messages and managing the account.

No framework, no build step — just HTML, CSS and JavaScript, deployed on Vercel.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=111)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=111)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

**Live site:** [portfolio-nine-blue-fyavjss07g.vercel.app](https://portfolio-nine-blue-fyavjss07g.vercel.app)

**Admin:** [`/admin`](https://portfolio-nine-blue-fyavjss07g.vercel.app/admin) — private, password-protected, not indexed by search engines.

![Portfolio preview](docs/preview.jpg)

---

## Contents

- [What this project is](#what-this-project-is)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Adding a project](#adding-a-project)
- [Editing other content](#editing-other-content)
- [Backend setup (Supabase)](#backend-setup-supabase)
- [Admin panel guide](#admin-panel-guide)
- [How email validation works](#how-email-validation-works)
- [Security model](#security-model)
- [Deploy to Vercel](#deploy-to-vercel)
- [Troubleshooting](#troubleshooting)
- [Customising](#customising)
- [Roadmap](#roadmap)
- [License](#license)
- [Contact](#contact)
- [Before-publish checklist](#before-publish-checklist)

---

## What this project is

The site has two halves:

| Part | Who sees it | What it does |
| --- | --- | --- |
| **Public portfolio** (`index.html`) | Everyone | Presents who I am, my journey, skills and projects, with a contact form |
| **Admin dashboard** (`admin.html`) | Only me | Sign in, read messages, mark them read, delete them, change username and password |

The contact form saves messages to **Supabase** (a hosted Postgres database). If Supabase is
unreachable, the form falls back to sending the message by email with **FormSubmit**, so a
visitor's message is never lost.

---

## Features

### Public portfolio

- Responsive from **320 px phones** to large desktops — tested at 320, 360, 390, 414, 768,
  1024 and 1440 px with no horizontal scrolling.
- **Dark / light theme** remembered in `localStorage` (dark by default).
- Typing animation, scroll reveals, scroll progress bar, mobile menu, smooth anchor links.
- Accessible: skip link, visible focus styles, ARIA labels, reduced-motion support, semantic
  headings.
- Works without JavaScript for reading content; the contact form falls back to a normal
  HTML form post.

### Contact form

- Saves to **Supabase** (`messages` table) with Row Level Security.
- Retries once on a flaky connection, then falls back to **email**.
- Tells the visitor which route was used: “in my inbox” vs “emailed to me”.
- **Email checks:** format, disposable domains, typo detection, example/test domains, and a
  live DNS lookup that the domain can receive mail.
- Hidden honeypot field plus input length limits to reduce spam.

### Admin dashboard

- Sign in with **username or email**.
- Inbox with total / unread / today counters.
- Open a message to read it (automatically marks it read).
- Mark read/unread, mark all as read, unread-only filter, delete.
- Reply opens the visitor's address in your email app.
- Account settings: change **username**, **display name** and **password**.
- After a password change, this device stays signed in and other devices are signed out.

### Security & privacy

- **Row Level Security**: visitors can only *insert* messages. Only the admin email can read,
  update or delete them.
- An `admins` allow-list in the database decides who is an administrator — even if someone
  creates an account, they cannot read the inbox.
- The **anon/publishable key** is safe to be public; it is not a password.
- The **service_role / secret** key is never used in this project.
- `/admin` sends `noindex` headers and is disallowed in `robots.txt`.

---

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Markup | HTML5 | Semantic, fast, no build step |
| Styling | CSS3 (custom properties) | One stylesheet, themeable with CSS variables |
| Behaviour | Vanilla JavaScript (ES5-friendly) | Works on older phones, no dependencies |
| Database & auth | [Supabase](https://supabase.com) | Postgres + Row Level Security + email auth |
| Email fallback | [FormSubmit](https://formsubmit.co) | Keeps the form working if the database is down |
| Hosting | [Vercel](https://vercel.com) | Automatic deploys from GitHub, clean URLs |
| Fonts | Google Fonts | Cinzel, DM Sans, Space Grotesk |

---

## Project structure

```text
myportfolio/
├── index.html              Public portfolio page
├── styles.css              All public styles + responsive rules
├── script.js               Theme, menu, typing, scroll effects, contact form
│
├── admin.html              Private admin page (login + dashboard)
├── admin.css               Admin-only styles (reuses tokens from styles.css)
├── admin.js                Supabase auth, inbox, profile, password change
│
├── supabase-config.js      Project URL, anon key, admin email, login username
├── supabase/
│   └── schema.sql          Tables, RLS policies, functions, trigger
│
├── docs/
│   └── preview.jpg         Screenshot used in this README
│
├── vercel.json             Clean URLs + security headers
├── robots.txt              Keeps /admin out of search engines
├── .gitignore              OS/editor noise
└── README.md               This file
```

> **Deployable folder:** the contents of this folder are the website. Push **this** folder to
> GitHub — not its parent directory.

---

## Run it locally

You can preview the design by double-clicking `index.html`.

For the contact form, login and admin dashboard, run a tiny local server (Node.js is enough —
no packages are installed):

```powershell
# from this folder
npx serve .
```

Then open the address it prints (usually `http://localhost:3000`).

Other options:

```powershell
python -m http.server 5173
# or, with Node 18+
npx http-server . -p 5173
```

> Opening `admin.html` directly from disk may block the Supabase library in some browsers.
> A local server avoids that.

---

## Adding a project

Projects live in **`index.html`**. Each project is one `<article class="project-card">`
block. Adding a project means copying that block and editing the text — no JavaScript or
database changes are needed.

### Where to add it

1. Open `index.html`.
2. Search for this comment:

   ```html
   <!-- ================= PROJECTS ================= -->
   ```

3. Inside that section you will find `<div class="projects__grid">`.
4. Look for the comment:

   ```html
   <!-- Add the next project right here (copy the article above). -->
   ```

5. Paste your new card **above** that comment.

### Copy-paste template

Copy the existing card, or use this template and replace the highlighted parts:

```html
<article class="project-card reveal">
  <div class="project-card__top">
    <span class="project-card__num">02</span>
    <span class="project-card__status">Live</span>
  </div>

  <h3 class="project-card__title">Project name</h3>

  <p class="project-card__desc">
    One or two sentences about what the project does and what you learned
    while building it.
  </p>

  <ul class="project-card__tags">
    <li>HTML</li>
    <li>CSS</li>
    <li>JavaScript</li>
  </ul>

  <div class="project-card__links">
    <a href="https://your-live-demo.com" target="_blank" rel="noopener noreferrer">Live demo ↗</a>
    <a href="https://github.com/basavarajrahutar2007/your-repo" target="_blank" rel="noopener noreferrer">Source code ↗</a>
  </div>
</article>
```

### What each part means

| Part | What to change |
| --- | --- |
| `project-card__num` | Display number: `02`, `03`, `04`… (cosmetic only) |
| `project-card__status` | `Live`, `In progress`, `Open source` or `Archived` |
| `project-card__title` | The project name |
| `project-card__desc` | 1–2 clear sentences. Say what it does, not just “a website” |
| `project-card__tags` | One `<li>` per technology; 3–6 tags works best |
| `project-card__links` | Live demo and/or source code. Delete a line if it does not exist |

### Tips

- Keep descriptions short — two lines reads better than two paragraphs.
- Add the **live demo** first, then the source code. Recruiters click the demo.
- If you do not have a hosted demo, link the GitHub repository only.
- Renumbering is optional; the number is just a label.
- Do not rename the CSS classes — they control layout and colours.
- The **Projects** link in the navigation menu already points to `#projects`; it works as
  soon as cards exist.

### Removing a project

Delete the whole `<article class="project-card"> … </article>` block (from the opening tag
to its closing tag). Nothing else needs to change.

---

## Editing other content

Everything is in plain HTML/CSS/JS. Use this map:

| What you want to change | File and place |
| --- | --- |
| Hero name, headline, description | `index.html` → `<!-- ================= HERO ================= -->` |
| Typing roles (“Aspiring Web Developer”, …) | `script.js` → `var roles = [...]` |
| About text and quick facts | `index.html` → `<!-- ================= ABOUT ================= -->` |
| Journey timeline | `index.html` → `<!-- ================= JOURNEY ================= -->` |
| Skills cards and levels | `index.html` → `<!-- ================= SKILLS ================= -->` |
| Projects | `index.html` → `<!-- ================= PROJECTS ================= -->` |
| Contact text, email, WhatsApp | `index.html` → `<!-- ================= CONTACT ================= -->` |
| Social links (GitHub, LinkedIn, email) | `index.html` → search `github.com/basavarajrahutar2007` |
| Colours and fonts | `styles.css` → `:root { ... }` at the top |
| Contact form email fallback | `index.html` → form `action="https://formsubmit.co/..."` and `script.js` → `FORM_ENDPOINT` |
| Admin email / backup username | `supabase-config.js` → `adminEmail`, `loginUsername` |

Section numbers (`01 / About`, `02 / Journey`, …) are written by hand. If you insert a new
section, update the numbers and add a matching `<a class="nav-link" href="#your-id">` link
in the navbar.

---

## Backend setup (Supabase)

You only do this once. It takes about 10 minutes.

### 1. Create the project

1. Sign in at <https://supabase.com> → **New project**.
2. Name it `portfolio`, choose the closest region (Mumbai / Singapore for India), and save
   the database password somewhere safe.
3. Wait for provisioning to finish.

### 2. Run the schema

1. Open **SQL Editor → New query**.
2. Copy **all** of `supabase/schema.sql` and paste it in.
3. Click **Run**. It should end with “Success. No rows returned”.

This creates:

- `public.messages` — the contact-form inbox
- `public.admin_profiles` — username and display name
- `public.admins` — the allow-list of administrator emails
- `public.is_admin()` and `public.get_login_email()` — security helpers
- Row Level Security policies and a trigger that creates a profile for each new auth user

The script is safe to run again.

### 3. Create the admin user

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter:

   - **Email:** `basavarajrahutar@gmail.com`
   - **Password:** a strong password that you keep private
   - **Auto Confirm User:** ON

3. Click **Create user**.

If you do not see the auto-confirm switch, open the user's `⋮` menu afterwards and choose
**Confirm email**.

> Supabase Auth signs in with an email internally. The login form also accepts the username
> **Basavaraj** and maps it to this email behind the scenes.

### 4. Give the user the username “Basavaraj”

Run this once in **SQL Editor** (the trigger names the profile after the email, so this
renames it):

```sql
update public.admin_profiles
set username = 'basavaraj', display_name = 'Basavaraj'
where id = (
  select id from auth.users
  where email = 'basavarajrahutar@gmail.com'
);
```

### 5. Turn off public sign-ups

**Authentication → Sign In / Providers → Email**:

- Keep **Enable Email provider** ON.
- Turn **Allow new users to sign up** OFF.
- Save.

The `admins` allow-list is a second safety layer: even if an account is created, it cannot
read messages unless its email is in `public.admins`.

### 6. Connect the site

1. Supabase → **Project Settings → API**.
2. Copy the **Project URL** and the **anon / publishable** key.
3. Paste them into `supabase-config.js`:

```js
window.BR_SUPABASE = {
  url: "https://YOUR-PROJECT-REF.supabase.co",
  anonKey: "YOUR-ANON-PUBLIC-KEY",
  adminEmail: "basavarajrahutar@gmail.com",
  loginUsername: "basavaraj",
  siteUrl: ""
};
```

The anon key is designed to be public. **Never** put the `service_role` / secret key in this
project.

### 7. Test

1. Open the site in a **private window** (so you are signed out).
2. Send a message from the contact form.
3. Open `/admin`, sign in, and confirm it appears.

### If something is still missing: one-shot repair

These are the four most common setup gaps. Safe to re-run:

```sql
-- 1. Anonymous visitors may INSERT (but not read) messages
grant usage on schema public to anon, authenticated;
grant insert on public.messages to anon;
grant usage, select on all sequences in schema public to anon, authenticated;

drop policy if exists "Anyone can send a message" on public.messages;
create policy "Anyone can send a message"
  on public.messages
  for insert
  to anon, authenticated
  with check (is_read = false);

-- 2. Make the first auth user an administrator
insert into public.admins (email)
select email from auth.users order by created_at asc limit 1
on conflict (email) do nothing;

insert into public.admin_profiles (id, username, display_name)
select id, 'basavaraj', 'Basavaraj'
from auth.users order by created_at asc limit 1
on conflict (id) do update
  set username = excluded.username,
      display_name = excluded.display_name,
      updated_at = now();

-- 3. Strict email format at the database level
alter table public.messages drop constraint if exists messages_email_shape;
alter table public.messages add constraint messages_email_shape
  check (email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$');

notify pgrst, 'reload schema';
```

Verify it worked:

```sql
select email from public.admins;
select username from public.admin_profiles;
select id, email from auth.users;
```

You should see your email in `admins`, `basavaraj` in `admin_profiles`, and your user in
`auth.users`.

---

## Admin panel guide

Open `/admin` (or `admin.html` locally) and sign in with **Basavaraj** and your password.

### Messages

- **Unread** messages have a gold left border and a filled dot.
- **Read message** expands the full text and marks it read.
- **Mark read / Mark unread** toggles the state without opening it.
- **Unread only** filters the list.
- **Mark all as read** clears the unread counter.
- **Delete** removes the message permanently (with a confirmation).
- **Refresh** reloads the inbox.

### Account

- **Profile:** change your username and display name. The username is what you type on the
  login screen; changing it does **not** change the email.
- **Change password:** enter the current password, then the new one twice (8+ characters).
  The page re-checks the current password first, then signs out your other devices.

### Forgot the password?

Use **Supabase → Authentication → Users → (your user) → Reset password / Send recovery**.
Supabase emails the address on the account. If email delivery is unavailable, delete the user
and create it again; your messages are not linked to the auth user.

---

## How email validation works

The contact form tries hard to accept only real-looking addresses:

1. **Format check** — valid `name@domain.tld` structure.
2. **Typo hints** — `gmial.com`, `gmail.con`, `yaho.com`, `hotmal.com` and similar common
   mistakes are caught with a “Did you mean…?” message.
3. **Disposable inboxes** — mailinator, 10minutemail, yopmail, guerrillamail and similar
   temporary services are rejected.
4. **DNS check** — asks Google's public DNS whether the domain has mail servers (MX) or an
   address record. `someone@fake.xyz` fails here.
5. **Database check** — a Postgres constraint rejects malformed addresses even if someone
   calls the API directly.

**One honest limitation:** no website can prove that a *specific mailbox* exists without
sending it a confirmation link. The DNS check proves the **domain** accepts mail. If you want
true mailbox verification, a double opt-in confirmation email would be the next step.

If the DNS service is blocked or offline, the form **fails open** and still sends the
message — it does not punish a real visitor for a network problem.

---

## Security model

```text
Visitor (anon role)
  └── INSERT into messages       ✅ allowed
  └── SELECT / UPDATE / DELETE   ❌ blocked by RLS and grants

Admin (authenticated role + email in public.admins)
  └── SELECT / UPDATE / DELETE   ✅ allowed
  └── is_admin()                 ✅ true

Stranger with a self-created account
  └── is_admin()                 ❌ false
  └── inbox access               ❌ blocked
  └── admin page signs them out
```

- The public site never receives the service-role key.
- The admin email is checked inside the signed-in JWT (`auth.jwt() ->> 'email'`).
- `get_login_email()` is a `SECURITY DEFINER` function, so visitors can look up their login
  email without being able to read the profiles table.
- Sign-ups are disabled in Supabase Auth.

---

## Deploy to Vercel

The repository is connected to Vercel; pushing to `main` deploys automatically.

### Push with GitHub Desktop (no Git CLI needed)

1. Install [GitHub Desktop](https://desktop.github.com) and sign in.
2. **File → Add local repository…** → choose this folder.
3. Review the changes, write a commit message, and click **Commit to main**.
4. Click **Push origin**.

### Vercel settings

1. Open the Vercel project → **Settings → General**.
2. Framework Preset: **Other**.
3. Build Command: **empty**.
4. Output Directory: **empty** (or `.`).
5. Install Command: **empty**.
6. Root Directory: `./`.

After deployment:

- Public site: <https://portfolio-nine-blue-fyavjss07g.vercel.app>
- Admin: <https://portfolio-nine-blue-fyavjss07g.vercel.app/admin>
- `vercel.json` adds clean URLs and security headers, and marks `/admin` as `noindex`.

Vercel invalidates its cache on every new deployment, so a hard-refresh (`Ctrl+F5`) is only
needed if your browser kept an old copy.

### Custom domain (optional)

Vercel → **Settings → Domains** → add your domain and follow the DNS instructions.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Admin page says “Connect Supabase” | `supabase-config.js` still has placeholders. Paste the URL and anon key. |
| “Could not reach Supabase” | Check the Project URL; disable VPN/ad-blockers for `*.supabase.co`. |
| “Wrong username or password” | Try the email `basavarajrahutar@gmail.com`. Make sure the user exists and is confirmed. |
| “This account is not on the administrator list” | Add the exact auth email to `public.admins` (run the one-shot repair above). |
| “Email not confirmed” | Authentication → Users → `⋮` → **Confirm email**. |
| Your own messages appear, visitors' do not | You are signed in as `authenticated`; visitors are `anon`. Run the grants in the one-shot repair. |
| “Permission denied for table messages” | The `anon` role lacks `INSERT`. Run the one-shot repair. |
| “The database tables are missing” | Run `supabase/schema.sql` in the SQL Editor. |
| “A database function is missing” | Re-run `supabase/schema.sql` (it uses `create or replace`). |
| “new row violates row-level security policy” | Re-run the insert policy; hard-refresh the site (`Ctrl+F5`) to drop old cached JS. |
| “permission denied for function is_admin” | Re-run the grants at the end of `schema.sql`. |
| `/admin` returns 404 on Vercel | Make sure `admin.html` was pushed. Clean URLs are enabled in `vercel.json`. |
| CSS looks wrong on Vercel | File names are case-sensitive on Linux. Keep them lowercase. |
| Changes do not appear | Wait for the Vercel deployment, then hard-refresh (`Ctrl+F5`). |
| Form says “emailed to me” | Supabase was unreachable, so the fallback email path was used. Check the inbox and the Supabase status. |
| “That email address cannot receive mail” | The visitor's domain has no MX/A record (typo or fake domain). That is intentional. |

---

## Customising

- **Colours and fonts:** `styles.css` → `:root` variables (and the `[data-theme="light"]`
  block).
- **Footer / contact details:** `index.html` → footer and contact sections.
- **Project cards:** see [Adding a project](#adding-a-project).
- **Admin email allow-list:** `public.admins` in Supabase **and** `adminEmail` in
  `supabase-config.js`.
- **Backup login username:** `loginUsername` in `supabase-config.js` (keeps you from locking
  yourself out after a rename).
- **Email fallback address:** the form `action` in `index.html` and `FORM_ENDPOINT` in
  `script.js`.
- **Favicon:** the inline SVG data URI in the `<head>` of `index.html` and `admin.html`.

---

## Roadmap

- [ ] Move project cards to a small `projects.js` data array (easier once there are 10+).
- [ ] Optional project screenshots inside each card.
- [ ] Optional double opt-in email verification for the contact form.
- [ ] More sections as the journey grows (certifications, blog, resume download).

---

## License

This is a personal portfolio. The **content, photographs and personal information** belong to
Basavaraj Rahutar. Please do not reuse the personal content as your own. The general layout
and code are shared for learning — a credit or link back is appreciated.

---

## Contact

- **Email:** [basavarajrahutar@gmail.com](mailto:basavarajrahutar@gmail.com)
- **GitHub:** [@basavarajrahutar2007](https://github.com/basavarajrahutar2007)
- **LinkedIn:** [Basavaraj Rahutar](https://www.linkedin.com/in/basavaraj-rahutar-a938463b2/)

---

## Before-publish checklist

- [x] Live site URL at the top of this README points to the real Vercel domain.
- [ ] `supabase-config.js` has the real **Project URL** and **anon key**.
- [ ] `supabase/schema.sql` has been run successfully.
- [ ] Admin user exists, is **confirmed**, and its email is in `public.admins`.
- [ ] Username is set to `basavaraj` (step 4).
- [ ] Public sign-ups are **OFF**.
- [ ] Password has been changed from the initial one.
- [ ] Files pushed to GitHub; Vercel deployment is green.
- [ ] The live site shows the **Projects** section (proof the newest build is deployed).
- [ ] Contact form tested from a **private window**.
- [ ] `/admin` login tested.
- [ ] Site checked on a phone: no sideways scrolling.
