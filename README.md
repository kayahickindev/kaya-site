# [kayahickin.com](https://kayahickin.com/)

[Kaya Hickin](https://kayahickin.com/about) is the co-founder and CTO of MyFutureSelf. His [portfolio](https://kayahickin.com/work) runs on Next.js 16 (App Router), Tailwind CSS v4 and Framer Motion. Deploy through Vercel.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm test`, `npm run lint` and `npm run build` to check changes.

After building, run `npm start -- --hostname 127.0.0.1 --port 3461`. In a second terminal run `node tests/discovery.mjs` to verify the sitemap, page metadata, structured data, case study links and preview images in the original HTTP responses.

## Edit the site

- Edit [copy and links](src/data/content.ts), [credentials](src/data/credentials.ts) and [asset references](src/data/assets.ts). Replace [the headshot](public/headshot.jpg) in place.
- [The home page](src/app/page.tsx) renders [CommandCenter](src/components/CommandCenter.tsx). Check [ContactBody](src/components/ContactBody.tsx) when changing contact details.
- [The root layout](src/app/layout.tsx) sets metadata. Keep public summaries in [llms.txt](public/llms.txt) and [llms-full.txt](public/llms-full.txt) current.

## LinkedIn visits

The website button uses `/linkedin` and the Featured card uses `/linkedin/work`.
Both serve the original pages without a redirect. Compare these exact paths in
Vercel Web Analytics when enabled. Request logs also include preview bots and
repeat requests. LinkedIn displays the same button in multiple places, so its
path cannot isolate clicks from the profile header.

## Live metrics

Set `FOUNDER_METRICS_ACCESS_TOKEN` server-side in Vercel Production and Preview.
[The server](src/lib/marketing-metrics.ts) revalidates the protected snapshot hourly.
A missing or rejected token or incomplete response triggers fallback values.
[/api/profile-metrics](src/app/api/profile-metrics/route.ts) returns an uncached 503 on fallback.

Keep raw private figures server-side. Home, Work and the text profiles show a
[user estimate](src/data/store-reach.ts) based on first installs from the App Store
and Google Play, rounded down to the nearest thousand. Someone who installs
on both platforms can count twice.
The public feed uses display values for ARR and active paid subscribers. The site rounds
the subscription count down to the nearest thousand.
