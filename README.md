# Duddy Marketplace

Marketplace for apps built on [duddy.io](https://duddy.io).

Developers make their Duddy project public and it shows up here. Customers can browse apps, and after
logging in with their Duddy account they can:

- contact the developer
- get the app as an APK
- take a copy and edit it in Duddy

Built with Next.js 16 (App Router), JavaScript and Tailwind CSS 4.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000

Note: `npm run dev` and `npm run build` need a good amount of free RAM. If it crashes on start, close
other programs and try again.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home: search, sponsored spotlight, premium developers, top charts, categories |
| `/apps` | All apps with search, category filter and sorting |
| `/apps/[slug]` | App details: screenshots, overview, features, reviews, developer |
| `/developers` | Developer list (premium first) |
| `/developers/[slug]` | Developer profile |
| `/login` | Login with Duddy |
| `/publish` | How to list an app, premium placement |

## Folder structure

- `app/` : pages and API routes
- `components/` : UI components
- `lib/data/` : sample apps, developers and categories (json files)
- `lib/marketplace.js` : all data reads go through this file, replace sample data with the Duddy API here
- `lib/duddy.js` : Duddy login, messages and project copy
- `lib/session.js` : login session cookie

## Duddy integration (pending)

Right now the data is sample data and login works in demo mode, because the Duddy API details are not
available yet. To connect it:

1. Copy `.env.example` to `.env.local`
2. Fill the `DUDDY_*` OAuth values for login
3. Fill `DUDDY_API_URL` and `DUDDY_API_KEY` for messages and project copy
4. Update the API paths in `lib/duddy.js` (`/marketplace/messages` and `/marketplace/clones` are placeholders)

Demo login is off in production unless `DUDDY_DEMO_LOGIN=true`.

## Sponsored listings

- `sponsored: true` on an app shows it in the spotlight on the home page
- `premium: true` on a developer shows them in the Premium developers row and at the top of the developer list
