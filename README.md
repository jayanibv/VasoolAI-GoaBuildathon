# VasoolAI

A payment recovery workspace for Indian micro and small businesses, built for the Goa Buildathon. Turn invoice details into a dated interest ledger, review missing evidence and prepare a payment reminder or demand notice.

**[GitHub repository](https://github.com/jayanibv/VasoolAI-GoaBuildathon)** · [Run locally](#run-locally) · [Deploy on Vercel](#deploy-on-vercel) · [Calculation assumptions](#calculation-assumptions)

## Explore the app

| Page | What you can do |
| --- | --- |
| Overview · `/` | Track outstanding principal, accrued interest, estimated buyer tax impact and evidence readiness. Create, switch, edit or delete cases. |
| Intake · `/intake` | Enter facts manually, compare fields across invoices, delivery records and Udyam certificates, or preview a voice recording before transcription. |
| Audit · `/audit` | Review seven checks, explore the payment timeline, simulate up to 180 extra days and export the monthly ledger as CSV. |
| Studio · `/studio` | Prepare a CFO reminder, demand notice or ODR dossier. Copy text, print to PDF or download Markdown. The dossier also supports JSON. |

**Ask VasoolAI** answers questions about the active case. Navigation labels and recording prompts support English, Hindi, Marathi and Konkani. Voice intake also accepts a Hinglish hint.

### Three-minute demo

1. Open **Zuari Precision Components**. The fixed reporting date of 29 April 2026 shows 142 days overdue. The estimated claim is ₹16,01,150.07 on ₹14,80,000 principal.
2. Open the delay simulator. Change the number of days, settlement percentage or rate. The simulation leaves the saved invoice unchanged.
3. Switch to **Kaveri Agro Traders**. Inspect the NIC 46 warning and the commercial recovery wording in Studio.
4. Switch to **PixelCraft Studio** to explore the payment deadline without mutually agreed written terms.
5. Choose **New recovery case** before trying your own documents. **Reset demos** replaces all saved cases after confirmation.

## Run locally

Use Node.js 24 and pnpm 11.25.0. The project uses Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, Framer Motion, PDF.js and the Google Gen AI SDK.

```sh
git clone https://github.com/jayanibv/VasoolAI-GoaBuildathon.git
cd VasoolAI-GoaBuildathon
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). No database or API key is required for the demo cases, manual entry, text PDF parsing, calculations, local chat answers, templates or exports.

### Optional Gemini setup

Copy `.env.example` to `.env.local` in the project root. Set the following values and restart the server.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side key for document understanding, voice transcription, drafting and chat. Obtain one through [Google AI Studio](https://aistudio.google.com/apikey). |
| `GEMINI_MODEL` | Optional model override. The app defaults to `gemini-3.5-flash`. Choose a model available to your account that supports the input formats you use. |

Keep keys out of Git and browser bundles. Never prefix the key with `NEXT_PUBLIC_`. The settings dialog also accepts a temporary session key that clears on reload.

### Verify the build

```sh
pnpm test
pnpm build
pnpm start
```

The tests cover monthly rests, partial periods, rounding, screening, credit terms, objections, fixed reporting dates and daily forecasts. Stop the development server before running the production server on the same port.

## Deploy on Vercel

1. Sign in to the intended Vercel account and select the correct team. Open [New Project](https://vercel.com/new).
2. Under **Import Git Repository**, connect the GitHub account that owns the repository. Select **jayanibv/VasoolAI-GoaBuildathon** and click **Import**. If it is missing, grant the Vercel GitHub app access to this repository.
3. Choose **Next.js**, leave the root at `./` and use Node.js **24.x**. Leave install, build and output settings on automatic. The repository includes a pnpm lockfile and a build script.
4. To use the pinned pnpm version, set `ENABLE_EXPERIMENTAL_COREPACK` to `1`. For a public demo, start without a shared Gemini key. For protected deployments, add `GEMINI_API_KEY` as a sensitive Production variable if AI features are needed.
5. Click **Deploy**. When ready, open the generated URL and check the Zuari audit, CSV export and Studio preview. The production branch should be `main`.
6. After changing environment variables, create a new deployment. For a failed build, check the first error in the deployment logs and confirm Node and pnpm versions.

See Vercel’s [Git integration](https://vercel.com/docs/git), [package manager settings](https://vercel.com/docs/package-managers) and [environment variable guide](https://vercel.com/docs/environment-variables).

## Architecture and data handling

- [Case state](context/VasoolContext.tsx) stores fields, notes, filenames and extracted facts in unencrypted browser local storage. Each browser and origin has separate data. Local cases do not automatically transfer to a deployed URL.
- [Intake](app/input.ts) parses common labels in the first 40 pages of text PDFs. The app accepts files up to 8 MiB each. Hosting request limits may be lower after encoding. Microphone access requires HTTPS or localhost.
- [API routes](app/api/%5Baction%5D/route.ts) handle POST requests to `/api/extract`, `/api/transcribe`, `/api/draft-recovery` and `/api/chat`. AI mode sends relevant content to Google. Only submit documents you are authorized to share.
- Original files stay in memory until refresh. Exports contain filenames and case data. Keep original evidence separately.
- [Calculation engine](lib/msmedEngine.ts) computes dates and financial figures. [Recovery templates](lib/cases.ts) combine those results with case facts and optional AI wording. The app does not send demands or file claims automatically.

**Public deployment caution.** The app has no account authentication. The built-in API rate limit is process-local. Protect access and add shared usage limits before enabling a server-funded key for public visitors. Use synthetic cases for public demonstrations.

## Calculation assumptions

- The payment clock uses delivery or the recorded resolution of a timely objection. The engine applies 15 days without written terms and caps written credit at 45 days.
- Section 16 estimates use three times the entered bank rate, monthly anniversaries capped at month end, proportional partial periods and paise rounding. The default 6.75% is a scenario input. There is no live RBI feed or historical payment reconciliation.
- Cases with no fixed reporting date refresh daily at midnight in India. The forecast compares two ledger dates. Fixed-date and settled cases contribute no projected increase.
- The buyer tax estimate uses a single financial year-end and an assumed 25.17% rate. It illustrates potential deduction timing, not a guaranteed penalty.
- Eligibility flags and evidence scores are preliminary checks. Verify documents, applicable law, rate changes and payment dates with qualified professionals before relying on a claim.
