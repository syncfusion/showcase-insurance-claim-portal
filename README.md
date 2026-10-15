# Insurance Claim Portal

The Insurance Claim Portal is a self-service Syncfusion showcase application built as a Syncfusion-powered React client that runs entirely in the browser.

The application demonstrates how a policyholder can file a Car, Home, or Life insurance claim from a single-page workspace — choosing a claim type, entering policyholder and contact information, generating a pre-filled claim PDF, signing it with Syncfusion's PDF Viewer, and downloading the signed document. Every form, picker, viewer, and surface is driven by deterministic local fixtures and module-scoped draft state — there is no Web API, no backend service, and no database required to run or explore the showcase. It showcases how Syncfusion UI components and Syncfusion Code Studio accelerate enterprise application development.

> This is a showcase application with deterministic sample data. It is not intended to be used as a production claims processing system without adding production authentication, authorization, document storage, claim ownership, audit logging, e-signature verification, and operational controls.

## What the showcase includes

- A landing page with claim-type cards (Car, Home, Life) that route into the per-claim details form
- Claim details page with a stepper, claim-type-aware copy, illustration, and a validated Syncfusion form (TextBox, DatePicker, DropDownList, multi-line TextBox)
- Contact information page with permanent address, zip code, email, and phone number fields and per-field validation
- Document generation page that synthesizes an A4 claim PDF on the fly from the draft, renders it inside Syncfusion's PDF Viewer, and exposes a Next-field shortcut and Reset action
- Embedded e-signature flow: the PDF Viewer surfaces a `policyholderSignature` form field; Submit validates that the signature is non-empty before producing the signed blob
- Submission success screen with a one-click download of the signed PDF and a Home return path
- Light/dark theme toggle with a pre-paint inline script that matches the active theme before the React bundle loads
- Lazy-loaded `/sign` route to keep the Syncfusion PDF Viewer (~7.5 MB) out of the entry chunk
- Module-scoped `claimDraft` store that hands claim data from Step 2 to Step 3 to the success screen without lifting state into context

## Technology

| Layer | Technology |
| --- | --- |
| API | None — the application is a static React SPA with no backend, no Web API, and no database |
| React client | React 19, TypeScript, Vite, Syncfusion React UI 34.x (`@syncfusion/ej2-react-buttons`, `@syncfusion/ej2-react-inputs`, `@syncfusion/ej2-react-calendars`, `@syncfusion/ej2-react-dropdowns`, `@syncfusion/ej2-react-pdfviewer`) and `@syncfusion/ej2-pdf` for in-browser PDF generation |
| Data | Deterministic default draft fixtures per claim type, held in a module-scoped store (`src/state/claimDraft.ts`) and seeded into the PDF generator |
| Icons | `lucide-react` (Snowflake, Sun, Moon, Car, House, UsersRound, ArrowLeft, ArrowRight, Download, Home, RefreshCw) |

The UI implementation uses Syncfusion components specifically chosen for the insurance claim workflow:
- TextBox, DatePicker, DropDownList (claim details and contact information forms)
- Button (navigation, primary submit, outline back actions, flat theme toggle)
- PDF Viewer with Annotation, FormFields, Navigation, Magnification, ThumbnailView, TextSearch, TextSelection, Print, and LinkAnnotation (in-browser e-signature on the generated claim PDF)
- `@syncfusion/ej2-pdf` `PdfDocument` API (in-browser PDF synthesis with text boxes, check boxes, and signature fields)

Because every step consumes local draft state directly, the showcase compiles and runs with only Node.js and npm — no service startup, no connection strings, and no CORS configuration are required.

## Why Syncfusion Code Studio and UI components?

This repository is a practical proof of how [Syncfusion Code Studio](https://www.syncfusion.com/code-studio/) and the [Syncfusion component ecosystem](https://www.syncfusion.com/) can accelerate component-rich enterprise development.

- Code Studio can help teams plan features, generate and refine code, debug issues, and create tests with awareness of the existing codebase.
- Production-oriented UI components reduce the amount of custom code required for advanced forms, pickers, calendars, theming, and in-browser document workflows.
- Built-in capabilities such as validation, theming, accessibility, lazy routing, and a fully featured PDF viewer help teams focus on claim-delivery workflows rather than foundational UI infrastructure.

## Repository structure

```text
insurance-claim-portal/
├── frontend/
│   └── react/                       # React 19 + Vite + TypeScript client (Syncfusion EJ2 34.x)
│       ├── src/
│       │   ├── components/          # Shared shell + theme
│       │   │   ├── AppHeader.tsx    # Top app bar with brand and theme toggle
│       │   │   ├── AppHeader.css
│       │   │   ├── ThemeProvider.tsx
│       │   │   └── useTheme.ts
│       │   ├── pages/               # Landing, Claim details, Contact, Document generation
│       │   │   ├── LandingPage.tsx
│       │   │   ├── ClaimDetails.tsx
│       │   │   ├── ContactInformation.tsx
│       │   │   └── DocumentGeneration.tsx
│       │   ├── state/               # Module-scoped draft + theme stores
│       │   │   ├── claimDraft.ts
│       │   │   └── theme.ts
│       │   ├── styles/              # BDS / Sales CRM tokens + Syncfusion overrides
│       │   │   ├── tokens.css
│       │   │   └── syncfusion-overrides.css
│       │   ├── utils/               # In-browser PDF generator
│       │   │   └── generateClaimPdf.ts
│       │   ├── App.tsx              # React Router v7 routes
│       │   ├── main.tsx             # Vite entry, license registration, ThemeProvider
│       │   ├── basePath.ts          # Resolve public base path
│       │   ├── index.css
│       │   └── vite-env.d.ts
│       ├── public/                  # Static assets (illustrations, icons, PDF viewer lib)
│       │   ├── ej2-pdfviewer-lib/   # pdfium.js + pdfium.wasm for the PDF Viewer
│       │   ├── address-banner.png
│       │   ├── claim-illustration.png
│       │   ├── cubeflakes.png
│       │   ├── landing-family.png
│       │   ├── success-final-banner.png
│       │   ├── favicon.svg
│       │   └── icons.svg
│       ├── dist/                    # Production build output (vite build)
│       ├── server.cjs               # Optional Node static server for the built client
│       ├── vite.config.ts           # Vite config with base path
│       ├── package.json
│       ├── eslint.config.js
│       ├── tsconfig.app.json
│       ├── tsconfig.json
│       ├── tsconfig.node.json
│       └── index.html
├── docs/                            # Factory documentation
├── factory/                         # Showcase factory source
└── README.md
```

## Run locally

### Prerequisites

- A current Node.js LTS release and npm
- A valid Syncfusion license or trial where required

### 1. Install dependencies

```bash
cd frontend/react
npm install
```

### 2. Start the React client

```bash
npm run dev
```

- Vite dev server runs at `http://localhost:5173` by default.
- The app is built to be served from the **`/insurance-claim-portal/react/`** base path (set in [vite.config.ts](frontend/react/vite.config.ts)).

The page will hot-reload when you make changes. There is no backend service to start first.

### 3. (Optional) Serve the built React app from the Node static server

```bash
npm run build
npm start            # node server.cjs, listens on 0.0.0.0:8080
```

This is what production hosts use. The Node static server redirects `/` to `/insurance-claim-portal/react/` and serves the Vite `dist/` output with an HTML fallback for React Router routes.

The browser-side Syncfusion license can be injected at build time by setting `VITE_SYNCFUSION_LICENSE_KEY` in `.env.local`.

### 4. (Optional) Preview the production build locally

```bash
npm run preview
```

## Pages

The React app is a single-page workspace mounted at the `/insurance-claim-portal/react/` base path. Routes are defined in [src/App.tsx](frontend/react/src/App.tsx) and page files live in [src/pages](frontend/react/src/pages).

| Route | Page | Description |
| --- | --- | --- |
| `/` (alias `/templates`) | **Landing** | Claim-type chooser with Car, Home, and Life cards and a hero illustration. |
| `/car` | **Claim details (Car)** | Step 1 of 2 — Car insurance claim form with policy number, full name, DOB, gender, and incident details. |
| `/home` | **Claim details (Home)** | Step 1 of 2 — Home insurance claim form with property damage details. |
| `/life` | **Claim details (Life)** | Step 1 of 2 — Life insurance claim form with claim circumstances. |
| `/contact` | **Contact information** | Step 2 of 2 — permanent address, zip code, email, and phone number. |
| `/sign` | **Document generation** | Generates a pre-filled claim PDF, renders it inside the Syncfusion PDF Viewer, captures the `policyholderSignature` form field, and produces the signed blob. |
| `*` | **Redirect** | Any unknown path redirects to `/` (the landing page). |

## Data

**All data in this application is mocked.** There is no Web API or backend service. The per-claim-type default values (policy number, full name, DOB, gender, incident details) live as TypeScript constants inside [src/pages/ClaimDetails.tsx](frontend/react/src/pages/ClaimDetails.tsx) and [src/pages/ContactInformation.tsx](frontend/react/src/pages/ContactInformation.tsx). They are seeded into the module-scoped `claimDraft` store on the user's first interaction and re-read by the PDF generator.

| Source | Purpose |
| --- | --- |
| `src/pages/ClaimDetails.tsx` `DEFAULT_CLAIM_VALUES` | Per-claim-type policy, name, DOB, gender, and incident seed values. |
| `src/pages/ContactInformation.tsx` `DEFAULT_CONTACT_DRAFT` | Permanent address, zip code, email, and phone seed values. |
| `src/state/claimDraft.ts` | Module-scoped `ClaimDraft` store with `getDraft`, `setDraft`, `updateDraft`, `clearDraft`, and per-claim-type form-value accessors. |
| `src/state/theme.ts` | Module-scoped theme store (`light` / `dark`) with `localStorage` persistence under `cubeflakes.theme`. |
| `src/utils/generateClaimPdf.ts` | In-browser `@syncfusion/ej2-pdf` document synthesis — builds the claim PDF, paints labels, drops in text box / check box / signature form fields, and embeds the acknowledgement block. |

The `ClaimDraft` handoff between the forms, the PDF generator, and the success screen is kept outside React state so sibling pages can read the same draft without lifting state into context. Drafts are held only in memory for the current browser session; refreshing the page re-seeds the defaults.

There is no `/api/claims`, `/api/contact`, `/api/sign`, or `/api/document` surface in this codebase.

## Build

```bash
cd frontend/react
npm run build
```

The production bundle is written to the `dist` folder with hashed static asset filenames. The `server.cjs` static server is wired to serve that folder from the `/insurance-claim-portal/react` mount path.

## Resetting demo data

There is no persisted data to reset. The default draft values live as TypeScript constants inside the page files and a hard reload of the React app re-seeds the default claim and contact values. Any in-session changes (form edits, draft state, theme toggle) are discarded when the tab is refreshed.

## Licensing

Syncfusion packages are governed by Syncfusion's licensing terms. Review the [Syncfusion licensing documentation](https://www.syncfusion.com/sales/licensing) before redistributing or deploying the applications. Publishing this source repository does not grant a license to Syncfusion products.

## Intended audience

This showcase is useful for engineering leaders, architects, insurance product teams, and developers evaluating how a self-service insurance claim workspace can be implemented entirely on the frontend with deterministic defaults, in-browser PDF generation, and Syncfusion's PDF Viewer as the e-signature surface — with Syncfusion Code Studio delivering production-ready UI and document workflows.
