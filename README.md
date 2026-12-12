# kayahickin.com

Kaya Hickin's portfolio runs on Next.js 16 (App Router), Tailwind CSS v4 and Framer Motion. Deploy through Vercel.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm test`, `npm run lint` and `npm run build` to check changes.

## Edit the site

- Edit [copy and links](src/data/content.ts), [credentials](src/data/credentials.ts) and [asset references](src/data/assets.ts). Replace [the headshot](public/headshot.jpg) in place.
- [The home page](src/app/page.tsx) passes data to [CommandCenter](src/components/CommandCenter.tsx). Check [ContactBody](src/components/ContactBody.tsx) when changing contact details.
- [The root layout](src/app/layout.tsx) sets metadata. Keep public summaries in [llms.txt](public/llms.txt) and [llms-full.txt](public/llms-full.txt) current.

## Live metrics

Set `FOUNDER_METRICS_ACCESS_TOKEN` server-side in Vercel Production and Preview.
[The server](src/lib/marketing-metrics.ts) revalidates the protected snapshot hourly.
A missing or rejected token or incomplete response triggers fallback values.
[/api/profile-metrics](src/app/api/profile-metrics/route.ts) returns an uncached 503 on fallback.

Keep raw private figures server-side. Home pairs [first-time downloads](src/data/store-reach.ts)
with [GitHub contributions](src/lib/github-contributions.ts) over the last 12 months.
Only the calendar crosses the Home component boundary.
The public feed uses display values for ARR and active paid subscribers. The site rounds
the subscription count down to the nearest thousand.
