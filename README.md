# Wordloom — AI writing assistant

Wordloom is a full writing platform inspired by tools like QuillBot, with its own name, logo and design.
It includes:

| Tool | What it does |
| --- | --- |
| **Paraphraser** | Rewrites text in 10 modes: Standard, Fluency, Natural, Simple, Formal, Academic, Professional, Creative, Concise, Expand. Highlights changed words, side-by-side on desktop, stacked on phones. |
| **Grammar Checker** | Finds spelling, grammar and punctuation mistakes. Accept one suggestion or all of them, copy the corrected text, and see a readability score. |
| **AI Summarizer** | Short, medium or detailed summaries, plus bullet points, key ideas and the main argument. |
| **Translator** | 20 languages with a swap button and copy button. |
| **Writing Assistant** | Improve paragraphs, rewrite essays, improve introductions and conclusions, change tone, smooth transitions, shorten, expand and generate alternative sentence structures. |
| **Accounts** | Sign up, sign in, sign out, password reset, a dashboard and saved writing history you can reopen. |
| **Plans** | Free and Premium plans, with limits enforced on the server and Stripe subscriptions. |

**Tech stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide icons, Supabase (accounts and database), Stripe (payments), and Anthropic Claude or OpenAI for the AI.

---

## How the pieces fit together (plain-language version)

- **The website** (pages and buttons) lives in `src/app` and `src/components`.
- **The AI requests** never happen in the visitor's browser. The browser sends text to the site's own server routes (`src/app/api/ai/...`), and *the server* talks to the AI company using your secret key. Your key is never sent to visitors.
- **Demo mode:** if you haven't added an AI key yet, the site still works using built-in rules (word swaps, grammar rules, an extractive summarizer and a small translation glossary). Every tool page shows a yellow **Demo mode** banner so nobody is misled. Add a key and the banner turns into a green **AI connected** badge.
- **Supabase** stores user accounts, plans and history. Without it, the tools still work but sign-up pages explain that accounts aren't set up.
- **Stripe** handles Premium payments. Without it, the Upgrade button explains that payments aren't connected. No fake payments.

All three services are optional, so you can deploy first and add them one by one.

---

## 1. Run it on your own computer

You need **Node.js 20 or newer**. Download it from https://nodejs.org (pick the "LTS" version) and install it.

Then open a terminal (on Windows: *Command Prompt* or *PowerShell*; on Mac: *Terminal*) and run these commands one at a time:

```bash
# 1. Download the project (replace with your own repository address if different)
git clone https://github.com/rootnicco-ship-it/Quillbotreplica.git
cd Quillbotreplica

# 2. Install the building blocks the project uses (takes a minute)
npm install

# 3. Create your private settings file from the example
cp .env.example .env.local        # on Windows Command Prompt use:  copy .env.example .env.local

# 4. Start the site
npm run dev
```

Open **http://localhost:3000** in your browser. You'll see the site in demo mode. Press `Ctrl + C` in the terminal to stop it.

Other useful commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development; reloads when you edit files. |
| `npm run build` | Checks everything and builds the production version (this is what Vercel runs). |
| `npm start` | Runs the production build locally (run `npm run build` first). |
| `npm run lint` | Checks the code for common mistakes. |

---

## 2. Turn on real AI (recommended)

1. Create an API key with **one** of these providers:
   - Anthropic (Claude): https://console.anthropic.com → *API Keys* → *Create Key*
   - OpenAI: https://platform.openai.com/api-keys → *Create new secret key*
2. Open `.env.local` in a text editor and paste the key after the `=` sign, for example:
   ```
   AI_PROVIDER=anthropic
   ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
   ```
3. Stop the site (`Ctrl + C`) and start it again with `npm run dev`.

The tool pages will now show **AI connected**. Optional: set `AI_MODEL` to choose a specific model. The defaults are `claude-haiku-4-5` (Anthropic) and `gpt-4o-mini` (OpenAI), which are fast and inexpensive.

> ⚠️ Never put real keys in `.env.example`, in your code, or anywhere on GitHub. `.env.local` is already excluded from Git by `.gitignore`.

---

## 3. Turn on accounts and saved history (Supabase)

1. Go to https://supabase.com, sign up, and click **New project**. Pick any name and a strong database password. Wait about two minutes for it to finish.
2. In your project, open **SQL Editor** → **New query**. Open the file [`supabase/schema.sql`](supabase/schema.sql) from this project, copy everything, paste it in, and press **Run**. This creates the `profiles` and `history` tables with security rules so each user can only see their own data.
3. Open **Project Settings → API** (sometimes called *API Keys*) and copy these into `.env.local`:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (secret, only needed for Stripe)
4. Open **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` while testing, then change it to your live address (e.g. `https://your-site.vercel.app`).
   - **Redirect URLs**: add `http://localhost:3000/**` and `https://your-site.vercel.app/**`.
5. Restart `npm run dev`. Sign up, confirm the email Supabase sends you, and you'll land on your dashboard.

**Tip for testing Premium without Stripe:** in the SQL Editor, run
`update public.profiles set plan = 'premium' where email = 'you@example.com';`

---

## 4. Turn on Premium payments (Stripe)

1. Create an account at https://stripe.com. Keep **Test mode** switched on while you set things up.
2. **Product catalog → Add product**: name it "Wordloom Premium". Add a **recurring** price of $9.99/month, then add a second price of $79.99/year. Copy each price ID (they start with `price_`) into `STRIPE_PRICE_ID_MONTHLY` and `STRIPE_PRICE_ID_YEARLY`.
3. **Developers → API keys**: copy the **Secret key** (`sk_test_...`) into `STRIPE_SECRET_KEY`.
4. **Developers → Webhooks → Add endpoint** (do this after deploying, step 5):
   - Endpoint URL: `https://your-site.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy the **Signing secret** (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
5. **Settings → Billing → Customer portal**: click **Activate** so subscribers can manage or cancel from their dashboard.
6. Test with card number `4242 4242 4242 4242`, any future date and any CVC.

The webhook needs `SUPABASE_SERVICE_ROLE_KEY` so it can mark the user as Premium after payment.

---

## 5. Put it online with GitHub + Vercel

GitHub Pages can't run this site, because it only hosts plain files and this project needs server routes (for the AI, accounts and payments). **Vercel** runs Next.js sites for free and connects directly to GitHub.

1. Go to https://vercel.com and choose **Sign up with GitHub**.
2. Click **Add New… → Project**, find **Quillbotreplica** and click **Import**.
3. Leave the framework as **Next.js** and the build settings as they are.
4. Open **Environment Variables** and add every value from your `.env.local` (same names, same values). You can skip any service you haven't set up yet.
5. Click **Deploy**. After a minute or two you get a live address like `https://quillbotreplica.vercel.app`.
6. Go back and update the addresses that point to your site:
   - `NEXT_PUBLIC_SITE_URL` in Vercel (then redeploy: **Deployments → ⋯ → Redeploy**)
   - Supabase **Site URL** and **Redirect URLs**
   - Stripe webhook endpoint URL

From now on, every time you push a change to the `main` branch on GitHub, Vercel rebuilds and updates the live site automatically.

> **Important:** whenever you add or change an environment variable in Vercel, redeploy so the site picks it up. Variables starting with `NEXT_PUBLIC_` are baked in at build time.

---

## Limits and security

- **Daily limits** per tool and plan, and **maximum text length** per request, are set in [`src/lib/config.ts`](src/lib/config.ts) (`PLAN_LIMITS`). Change the numbers there.
- Every visitor is also limited to **20 requests per minute** (`BURST_LIMIT`).
- Signed-in usage is counted exactly from the database. Anonymous usage is counted in server memory per IP address, which is best effort on serverless hosting.
- All input is validated on the server with [zod](https://zod.dev). Premium-only modes are checked on the server too, so they can't be unlocked by editing the page.
- API keys are read only in server files (`src/lib/server/*`, marked `server-only`), so they can't end up in browser code.
- The database uses row-level security: users can read and delete only their own history, and can't change their own plan.

## Project structure

```
├── supabase/schema.sql          Database tables and security rules (run once in Supabase)
├── .env.example                 Every setting the app reads, with explanations
├── next.config.ts               Next.js settings and security headers
└── src/
    ├── proxy.ts                 Keeps login sessions fresh; protects /dashboard
    ├── app/                     Pages and server routes
    │   ├── page.tsx             Homepage
    │   ├── paraphraser/ grammar-checker/ summarizer/ translator/ writing-assistant/
    │   ├── pricing/ dashboard/ login/ signup/ forgot-password/ reset-password/
    │   ├── privacy/ terms/      Legal pages (replace with your own wording)
    │   ├── auth/callback        Handles email confirmation and reset links
    │   ├── auth/signout         Signs the user out
    │   └── api/
    │       ├── ai/*             One route per tool; all share lib/server/handle-tool.ts
    │       ├── me               Who is signed in, plan, and which services are connected
    │       ├── history          List, open and delete saved history
    │       └── stripe/*         Checkout, billing portal and webhook
    ├── components/              Reusable interface pieces (navbar, tools, pricing, auth…)
    ├── hooks/                   Small React helpers (calling tools, loading history)
    └── lib/
        ├── config.ts            Brand, modes, languages, plans, limits, prices
        ├── server/              Server-only code: AI provider, limits, Stripe, prompts
        ├── demo/                The rule-based demo engines used when no AI key is set
        └── supabase/            Supabase clients for the browser and server
```

## Customizing

- **Name and tagline:** `BRAND` in `src/lib/config.ts`.
- **Colors and fonts:** the `@theme` block at the top of `src/app/globals.css`.
- **Logo:** `src/components/layout/logo.tsx` and `src/app/icon.svg` (browser tab icon).
- **Prices shown on the site:** `PRICING` in `src/lib/config.ts` (keep them in sync with Stripe).
- **AI instructions for each mode:** `MODE_GUIDE` and `ASSIST_GUIDE` in `src/lib/server/tools.ts`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Tool pages still say "Demo mode" after adding a key | Restart `npm run dev`, or redeploy on Vercel after adding the variable. |
| "The AI provider rejected the API key" | The key was copied incorrectly or has no credit. Create a new one. |
| Sign-up pages say accounts aren't set up | `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing. Add them and restart/redeploy. |
| "Could not load your history" | Run `supabase/schema.sql` in the Supabase SQL Editor. |
| Confirmation email link goes to localhost | Update **Site URL** in Supabase → Authentication → URL Configuration. |
| Paid but still on Free | Check the Stripe webhook URL, its signing secret and `SUPABASE_SERVICE_ROLE_KEY`. Stripe → Webhooks shows each delivery attempt. |

## A note on responsible use

Paraphrased text still needs a citation when it is based on someone else's ideas. Encourage users to follow their school's rules on AI tools.
