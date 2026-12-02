# Cardiovascular Diseases — CardioPharma Hub Starter project

This is a collaborative cardiology knowledge-library starter. Public visitors can read published content. Registered contributors can submit articles. New submissions remain `pending` until an administrator reviews and publishes them.

## Files
- `index.html` — site structure and dialogs
- `style.css` — responsive medical-style design
- `app.js` — interface, Supabase connection, sign-in, submissions, review tools
- `schema.sql` — database tables, signup profile trigger, and Row Level Security policies

## Recommended beginner setup

### 1. Open the code editor
Use Visual Studio Code: https://code.visualstudio.com/
Download and install it, then open this project folder (`cardio_pharma_hub`).

### 2. Create the shared database
1. Go to https://supabase.com/ and create a free project.
2. In your project, open **SQL Editor** → **New query**.
3. Open `schema.sql`, copy all its contents, paste into SQL Editor, and click **Run**.
4. Open **Project Settings** → **API** (sometimes shown as **Data API / API Keys**).
5. Copy the **Project URL** and the **anon / publishable public key**. Never use the `service_role` or secret key in browser code.

### 3. Connect the website
1. Open `app.js` in VS Code.
2. At the top, replace:
   - `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE`
   - `PASTE_YOUR_SUPABASE_ANON_PUBLIC_KEY_HERE`
3. Save the file.

The public/anon key is intended for browser use when Row Level Security is configured correctly. Never paste a service-role key into `app.js`.

### 4. Test it on your computer
The easiest way is the **Live Server** extension in VS Code:
1. Open Extensions (four squares icon).
2. Search for `Live Server` by Ritwick Dey and install it.
3. Right-click `index.html` → **Open with Live Server**.
4. Create an account, sign in, and submit a test article.

If email confirmation is enabled in Supabase, confirm your email before signing in. For initial testing you can adjust the email confirmation setting in Supabase Authentication settings.

### 5. Make yourself the site administrator
1. Create your own account through the site.
2. In Supabase, open **Table Editor** → `profiles`.
3. Find your row by email and change `is_admin` from `false` to `true`.
4. Sign out and sign back in. The header should show **إدارة الموقع**.
5. Use that button to approve or reject pending contributions.

Only trusted editors should be administrators. Contributors should remain ordinary users.

### 6. Publish it online
A beginner-friendly option is Netlify:
1. Create an account at https://www.netlify.com/
2. Drag the whole project folder into Netlify's manual deploy area (or connect a GitHub repository).
3. Netlify gives you a public website link to share with classmates.
4. In Supabase Authentication → URL Configuration, add your deployed Netlify URL to **Site URL** and **Redirect URLs**.
5. Test signup, email confirmation, login, and submissions from the deployed link.

## Current content structure
The first focus is **Arrhythmia**. Starter disease names include:
- Wolff-Parkinson-White Syndrome
- Atrial Fibrillation
- Atrial Flutter
- Supraventricular Tachycardia
- AVNRT / AVRT
- Ventricular Tachycardia / Ventricular Fibrillation
- Bradyarrhythmias
- Long QT Syndrome

These are navigation labels only; add medically reviewed information and sources through the contribution form. Contributors can also enter a new disease name.

## Important safety and quality notes
- This starter does not contain clinical recommendations or validated treatment pathways.
- Require credible references for every submission and review content before publishing.
- Do not upload patient-identifiable information.
- The site is an educational resource, not a diagnostic or prescribing tool.
- Before public launch, ask a qualified clinical reviewer to review the database rules and content workflow.
