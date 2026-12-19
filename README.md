# RentNaija Frontend

React + TypeScript + Vite frontend for the RentNaija property-rental marketplace.

## Requirements
- Node.js 22 or newer
- npm

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the API base URL including `/api/v1`. If omitted, the app uses the production API at `https://capstone-rentnaija.onrender.com/api/v1`.

## Scripts

- `npm run dev` — local development server
- `npm run build` — TypeScript project build and Vite production build
- `npm run lint` — ESLint
- `npm run preview` — preview the production build

## Implemented user journeys

- Registration, login, logout, forgot password and password reset
- Public property discovery, search, listing details and photo galleries
- Seeker enquiries, enquiry history and withdrawal of pending enquiries
- Property creation, editing, photo uploads/deletion, additional-fee disclosure and listing status management
- Availability confirmation and landlord-to-agent property-specific authorization
- Seeker accommodation request creation, editing, closing/reopening and lister browsing
- Personal profile and lister-profile management
- Private identity/authority document upload and verification submission/status
- User blocking and unblocking
- Property reporting and reporter report history
- Administrator queues for verification, lister approvals, reports and duplicate-photo review
- Terms and conditions acceptance status

## Deployment

The production frontend is hosted on Vercel. `vercel.json` rewrites direct route requests to the Vite app entry point so routes such as `/reset-password?token=...` work on refresh and direct navigation.

## Important security notes

- API authorization is enforced by the backend; frontend route guards are only a navigation aid.
- Private verification documents are uploaded through the authenticated backend endpoint and are not made public.
- Duplicate-photo similarity results are advisory signals for human review, not proof of fraud.
- The backend's draft terms are provisional and must not be represented as approved legal wording.

## Search and public trust information

- Property search supports state, LGA, neighbourhood/area, keyword, property type, minimum bedrooms/bathrooms, rent range, rent period and sorting.
- Rent period is sent whenever a rent range or price sort is used, as required by the backend validator.
- The property details page can reveal advertiser contact details to authenticated seekers through the protected contact endpoint.
- Public Privacy Notice and Terms and Conditions pages are available at `/privacy` and `/terms`.
- The privacy page is an MVP transparency notice and still requires formal project-owner/privacy review before launch; the current backend terms are marked draft.

## RentNaija Assistant

The global chat widget is mounted at the application root and appears across public and dashboard routes. It calls the assistant endpoint hosted by the existing RentNaija backend; no separate assistant service is required.

Set these Vercel environment variables:

- `VITE_API_BASE_URL`: RentNaija backend API base URL including `/api/v1` (for example `https://capstone-rentnaija.onrender.com/api/v1`).
- `VITE_SUPPORT_URL`: `/support.html`.
- `VITE_LISTING_URL`: `https://rentnaija-frontend.vercel.app/properties/{id}`.

The support page is available at `/support.html` and uses the RentNaija team contacts supplied in the AI team's support page. The chat requires the user to accept the AI and cross-border processing notice before sending a message. The Gemini API key belongs only in the assistant service's private Render environment; never add it to a `VITE_` variable.
