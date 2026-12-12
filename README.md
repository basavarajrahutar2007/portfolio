# Basavaraj Rahutar — Portfolio + Supabase Backend

A responsive portfolio (phone / tablet / laptop / desktop) with a real backend:

- **Public site** — the portfolio everyone can visit.
- **Contact form** — saves messages to **Supabase**, with an automatic email fallback.
- **Private admin page** — sign in, read messages, mark them read, delete them, change your password and username.
- **Security** — Supabase Row Level Security. Only your account can read the inbox.

No build step, no `npm install`, no framework. It is plain HTML, CSS and JavaScript, and it deploys on Vercel as a static site.

---

## 1. What is in this folder

| File | Purpose |
| --- | --- |
| `index.html` | The public portfolio |
| `styles.css` | Public design + responsive rules |
| `script.js` | Theme, mobile menu, typing effect, contact form |
| `admin.html` | Private admin page (login + inbox) |
| `admin.css` | Admin page design |
| `admin.js` | Login, messages, profile, password change |
| `supabase-config.js` | Your Supabase URL + public anon key |
| `supabase/schema.sql` | Database tables, security rules, login helper |
| `vercel.json` | Clean URLs + security headers |
| `robots.txt` | Keeps search engines out of `/admin` |
| `.gitignore` | Keeps OS junk out of Git |

> **Important:** the deployable folder is this folder
> (`C:\Users\Basav\OneDrive\Desktop\my\myportfolio`). Push **this** folder's contents
> to GitHub, not its parent folder.

---

## 2. Create the Supabase project (5 minutes)

1. Go to <https://supabase.com> and sign in.
2. Click **New project**.
   - Name: `portfolio`
   - Database password: choose a strong database password and save it somewhere safe.
   - Region: choose the closest to you (for India, **Mumbai / ap-south-1** or **Singapore**).
3. Wait for the project to finish provisioning.

---

## 3. Run the database schema

1. In the Supabase dashboard, open **SQL Editor** (left sidebar).
2. Click **New query**.
3. Open `supabase/schema.sql` from this folder, copy **everything**, paste it into the editor.
4. Click **Run** (or press `Ctrl+Enter`).
5. It should finish without errors. This creates:
   - `messages` — the contact-form inbox
   - `admin_profiles` — your username
   - `admins` — the allow-list of admin emails
   - `is_admin()` and `get_login_email()` — security helpers
   - all Row Level Security policies

> The SQL is safe to run again later.

---

## 4. Create your admin user

1. Open **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Use exactly:

   - **Email:** `basavarajrahutar@gmail.com`
   - **Password:** the password you chose (the one from our chat)
   - Turn **Auto Confirm User** ON (or confirm the email afterwards from the user menu).

4. Click **Create user**.

If the dashboard does not show an "Auto Confirm User" switch, create the user and then
open the three-dot menu next to the user → **Confirm email**.

### Give the user the username "Basavaraj"

The database trigger creates your profile from the email, so its username would
temporarily be `basavarajrahutar`. Run this once in **SQL Editor → New query**:

```sql
update public.admin_profiles
set username = 'basavaraj', display_name = 'Basavaraj'
where id = (
  select id from auth.users
  where email = 'basavarajrahutar@gmail.com'
);
```

Now the username **Basavaraj** (typed in any capitalisation) works on its own.

### If you get "not on the administrator list"

Signing in and being sent straight back out means the `public.admins`
allow-list does not contain your auth user's email. This happens if the user
was created with a slightly different email (for example `rahutar` instead of
`rahatar`). Run this in **SQL Editor**, replacing the email with the exact one
shown in **Authentication → Users**:

```sql
-- 1. See every auth user and its email
select id, email, email_confirmed_at
from auth.users
order by created_at;

-- 2. Allow that email in, and give it the username
insert into public.admins (email)
values ('basavarajrahutar@gmail.com')   -- <-- your exact auth email
on conflict (email) do nothing;

insert into public.admin_profiles (id, username, display_name)
select id, 'basavaraj', 'Basavaraj'
from auth.users
where lower(email) = lower('basavarajrahutar@gmail.com')  -- <-- same email
on conflict (id) do update
  set username = excluded.username,
      display_name = excluded.display_name,
      updated_at = now();
```

You must keep the **same email in both places**. The username only decides what
you type on the login screen; `public.admins` decides who can read the inbox.

> **Why the email?** Supabase Auth signs in with an email internally.
> The admin page lets you type the username **Basavaraj**, and it maps it to this email
> automatically. You never type the email on a normal day.

---

## 5. Turn off public sign-ups (very important)

If sign-ups stay on, other people could create accounts.

1. Go to **Authentication → Sign In / Providers → Email**.
2. Keep **Enable Email provider** ON.
3. Turn **Allow new users to sign up** OFF.
4. Save.

The SQL also adds a second safety layer (`public.admins`): even if a sign-up slips through,
that account cannot read your messages, and the admin page signs it out.

---

## 6. Connect the site to Supabase

1. In Supabase, open **Project Settings → API** (or **API Keys**).
2. Copy:
   - **Project URL** — looks like `https://abcdefghijklmnop.supabase.co`
   - **anon / public** key — a long `eyJ...` value.
     (Newer dashboards call this the **Publishable key**, `sb_publishable_...`.
     Either one works with this project.)
3. Open `supabase-config.js` and replace the two placeholders:

```js
window.BR_SUPABASE = {
  url: "https://abcdefghijklmnop.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....",
  adminEmail: "basavarajrahutar@gmail.com",
  loginUsername: "basavaraj",
  siteUrl: ""
};
```

4. Save the file.
5. Push to GitHub (section 9) so Vercel rebuilds.

### Is the anon key safe in a public repo?

**Yes.** The anon/publishable key is designed to be public. It is not a password.
Your data is protected by the Row Level Security policies in `schema.sql`.

**Never** put the `service_role` / secret key in this project. That key bypasses all security.

---

## 7. Test locally before deploying

**Easiest:** double-click `index.html` to view the public site, and open `admin.html`
for the admin page.

If your browser blocks the Supabase library from a `file://` page, run a tiny local server
(Node.js is already installed on your PC):

```powershell
cd "C:\Users\Basav\OneDrive\Desktop\my\myportfolio"
npx serve .
```

Then open the address it prints (usually `http://localhost:3000`).

### Test checklist

- [ ] The public page opens on your phone; no sideways scrolling.
- [ ] The theme button works.
- [ ] The mobile menu opens and closes.
- [ ] Send a test message from the contact form.
- [ ] Open `admin.html`. Sign in with **Basavaraj** and your password.
- [ ] The test message appears in the inbox (unread).
- [ ] Open it, mark it unread, mark it read, delete it.
- [ ] In **Account**, change the password.
- [ ] Sign out and sign in with the new password.

---

## 8. How it works

### When a visitor uses the contact form

```
Visitor's browser
   │  fills the form
   ▼
script.js  ──►  Supabase  ──►  public.messages  (INSERT only)
   │
   └── if Supabase is not configured / unreachable
          └── FormSubmit  ──►  your email inbox
```

- The public site can **only insert** into `messages`. It cannot read it.
- Row Level Security enforces this even if someone calls the API directly.
- The form still works without JavaScript through the `action="https://formsubmit.co/..."` fallback.

### When you sign in

```
admin.html
   │  username "Basavaraj"
   ▼
admin.js → RPC get_login_email("basavaraj")
   │            └── looks up the email in admin_profiles
   ▼
Supabase Auth signInWithPassword(email, password)
   │
   ▼
JWT session stored in the browser
   │
   ▼
SELECT messages  ──►  RLS checks is_admin()
                       (JWT email must be in public.admins)
```

- `admin_profiles` stores your username and display name.
- `get_login_email()` is a `SECURITY DEFINER` function: it can read the email mapping
  without exposing the `admin_profiles` table to visitors.
- `is_admin()` checks the email inside your signed-in JWT against `public.admins`.
- If the JWT is missing/expired, supabase-js refreshes it automatically.

### Changing your password

The Account form:

1. Re-checks your **current** password with `signInWithPassword`.
2. Calls `auth.updateUser({ password })`.
3. Signs out your other devices (`scope: 'others'`) but keeps this one signed in.

The new password is stored by Supabase Auth as a secure hash — never in this repo.

---

## 9. Deploy with GitHub + Vercel

Your local folder is already a Git repository with this remote:

```
https://github.com/basavarajrahutar2007/portfolio.git
```

**Git is not installed on this PC**, so use **GitHub Desktop** (free):

1. Download and install **GitHub Desktop**: <https://desktop.github.com>
2. Sign in with the GitHub account that owns the repository.
3. **File → Add local repository…**
4. Choose:
   `C:\Users\Basav\OneDrive\Desktop\my\myportfolio`
5. GitHub Desktop shows the changed files.
6. Commit with a message such as:
   `Add Supabase backend, admin panel and mobile fixes`
7. Click **Push origin**.

If GitHub Desktop says the repository cannot be found, check
**Repository → Repository settings → Remote** and make sure it is
`https://github.com/basavarajrahutar2007/portfolio.git`.
If that repository does not exist on GitHub yet, create it first (name: `portfolio`).

### Vercel

You said Vercel is already connected to this GitHub repository.

1. Open your Vercel project → **Settings → General**.
2. Framework Preset: **Other**.
3. Build Command: **leave empty**.
4. Output Directory: **leave empty** (or `.`).
5. Install Command: **leave empty**.
6. Root Directory: **`./`**.
7. Push the commit (step 7 above). Vercel deploys automatically.

After the deployment finishes:

- Public site: `https://your-project.vercel.app`
- Admin page: `https://your-project.vercel.app/admin`

`vercel.json` enables clean URLs (`/admin` instead of `/admin.html`) and adds
safe security headers. The admin page is also marked `noindex`, so Google will
not list it.

### Share it

Send `https://your-project.vercel.app` to friends. Do **not** send `/admin`;
that page is only for you. (Anyone who finds it still needs your password.)

---

## 10. Daily use

### Read messages

Open `https://your-project.vercel.app/admin` and sign in.

- Unread messages have a gold left border.
- **Read message** expands the full text (it marks the message as read).
- **Reply** opens your email app with the visitor's address.
- **Delete** removes it permanently.
- **Mark all as read** clears the unread counter.
- **Unread only** filters the list.

### Change your password

**Admin → Account → Change password.**

Enter the current password, then the new one twice. Use at least 8 characters.
After saving, the new password is active immediately.

### Change your username

**Admin → Account → Profile.** The username is lowercase letters, numbers,
`.`, `_` or `-`, 3–32 characters.

> `supabase-config.js` keeps `loginUsername: "basavaraj"` as a backup so you can
> never lock yourself out. If you rename your username and want the old one to stop
> working, change `loginUsername` in that file to the new name (or `""`) and redeploy.

### Forgot your password?

Use **Supabase → Authentication → Users → (your user) → Reset password /
Send recovery**. Supabase will email the address on the account.

If email delivery is unavailable, you can delete the user and create it again with a
new password. Your messages are **not** deleted (they are not linked to the auth user),
and the profile is recreated automatically on the next login.

---

## 11. Troubleshooting

| Problem | Fix |
| --- | --- |
| Admin page says "Connect Supabase" | `supabase-config.js` still has the placeholders. Paste the URL and anon key. |
| "Could not reach Supabase" | Check the Project URL. Disable ad-blockers/VPN for `*.supabase.co`. |
| "Wrong username or password" | Use the email `basavarajrahutar@gmail.com` instead of the username to test. Check the user exists and is confirmed. |
| "This account is not on the administrator list" | Login worked, but the `public.admins` table does not contain your auth user's exact email. Run the SQL in section 4 ("Give the user the username") and the snippet below. |
| "This account is not confirmed" | Authentication → Users → user menu → **Confirm email**. |
| "The database tables are missing" | Run `supabase/schema.sql` again in the SQL Editor. |
| Contact form shows an email link | Supabase insert failed. Check the schema, the policies, and the browser console. The message may still have arrived by FormSubmit. |
| Messages from visitors don't appear, but your own do | You submit while signed in (`authenticated`); visitors are `anon`. Run `grant insert on public.messages to anon;` and `grant usage, select on all sequences in schema public to anon, authenticated;` (see README troubleshooting, "anonymous insert"). |
| "new row violates row-level security policy" | Re-run `supabase/schema.sql`; the insert policy is missing or `is_read` was sent by an old cached JS file. Hard-refresh with `Ctrl+F5`. |
| "permission denied for function is_admin" | Re-run the grants at the end of `schema.sql`. |
| `/admin` shows 404 on Vercel | Make sure `admin.html` was pushed. `cleanUrls` is already enabled. |
| CSS looks fine locally but broken on Vercel | File names are lowercase and must match exactly (Linux is case-sensitive). |
| Old config still used after editing | Hard-refresh (`Ctrl+F5`), or wait for the Vercel deployment to finish. |

### Repair: visitors cannot submit the form

Symptom: your own test messages appear in the inbox, but messages from friends
do not. Your browser is signed in as the admin (`authenticated`), while friends
are anonymous visitors (`anon`). If the `anon` grant is missing, their inserts
are rejected with `42501 permission denied for table messages`.

Run this once in **SQL Editor**:

```sql
grant usage on schema public to anon, authenticated;
grant insert on public.messages to anon;
grant usage, select on all sequences in schema public to anon, authenticated;

drop policy if exists "Anyone can send a message" on public.messages;
create policy "Anyone can send a message"
  on public.messages
  for insert
  to anon, authenticated
  with check (is_read = false);

notify pgrst, 'reload schema';
```

Test from a private/incognito window (so you are signed out) — the form should
now save and the message should appear in the inbox.

### One-shot repair (recommended if anything is still off)

This safe-to-re-run script fixes all four common setup gaps at once:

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

-- 2. Make your FIRST auth user the administrator, with username "basavaraj"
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

-- 4. Delete my automated diagnostic rows
delete from public.messages
where email in ('anontest@example.com', 'finaltest@gmail.com')
   or name ilike 'Rapid test%';

notify pgrst, 'reload schema';
```

If your account is not the oldest auth user (for example, you created a test
account first), replace the two `select email from auth.users order by created_at asc limit 1`
lines with `select email from auth.users where email = 'your@email.com'`.

Verify afterwards:

```sql
select email from public.admins;
select username from public.admin_profiles;
select email from auth.users;
```

### Why did messages arrive only sometimes?

The form has two delivery paths: the **inbox** (Supabase) and an **email
fallback** (FormSubmit). An older version showed the same “message received”
text for both, so a message delivered by email looked like it had vanished.
The page now:

1. Retries the Supabase save once on a flaky connection.
2. Only falls back to email if the retry also fails.
3. Tells the visitor which path was used (“in my inbox” vs “emailed to me”).

Other causes of intermittent delivery, now fixed:

- **Stale cached JavaScript** from an earlier deployment — hard-refresh the
  live site with `Ctrl+F5` (or `Cmd+Shift+R` on Mac) after every push.
- **Spam trap autofill** — the hidden field was renamed to a random name so
  mobile autofill cannot fill it and silently discard a real message.
- **Anonymous permission** — the visitor role now has `INSERT` and the correct
  policy (step 1 above).

### Email checking: what “real email” means

The form now rejects malformed addresses, disposable inboxes
(mailinator, 10minutemail, yopmail…), example test domains, and common
misspellings (`gmial.com`, `gmail.con`, `yahoo.co`…). It also asks public DNS
whether the domain has mail servers, so `name@gmial.com` or `name@fake.xyz`
cannot slip through.

One honest limitation: **no website can prove a specific mailbox exists**
without sending it a confirmation link. The DNS check proves the *domain*
accepts mail. If you want true mailbox verification, add a double opt-in
confirmation email — tell me and I can wire that up.

---

## 12. Customising

- **Text / links / social URLs:** `index.html`.
- **Colours and fonts:** the `:root` variables at the top of `styles.css`.
- **Admin email allow-list:** `public.admins` (SQL) **and** `adminEmail` in `supabase-config.js`.
- **Contact form email fallback:** the `action="https://formsubmit.co/..."` in `index.html`
  and `FORM_ENDPOINT` in `script.js`.
- **Backup login username:** `loginUsername` in `supabase-config.js`.

---

## 13. Final checklist

- [ ] Supabase project created
- [ ] `supabase/schema.sql` run successfully
- [ ] Admin user created with `basavarajrahutar@gmail.com` + your password, and confirmed
- [ ] Public sign-ups turned off
- [ ] Project URL + anon key pasted into `supabase-config.js`
- [ ] Files pushed to GitHub
- [ ] Vercel deployment successful
- [ ] Public site opens on a phone
- [ ] Contact form inserts a message
- [ ] `/admin` login works
- [ ] Password changed to your own new one
