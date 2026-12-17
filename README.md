# Wedding Site

Beachy, white & light-blue wedding site. React + Vite + Tailwind + Framer Motion (same stack as [kennion-gubler-portfolio](../kennion-gubler-portfolio)).

## Run it

```
npm install
npm run dev
```

## Customize

Almost everything lives in **`src/data/content.js`**:

- `couple` — names, date, venue, location
- `story` — the short blurb in the hero
- `playlistUrl` — link to a real Spotify/Apple Music playlist
- `gallery` — photo list (see below)
- `registry` — your Zola registry link + the highlight cards shown on the site
- `faqs` — question/answer pairs
- `rsvp.endpoint` — where RSVPs are sent (see below)
- `contactEmail` — shown in the footer

### Adding real photos

1. Drop image files into `src/assets/gallery/`.
2. In `src/data/content.js`, import them at the top (e.g. `import photo1 from '../assets/gallery/photo1.jpg'`).
3. In `content.js`, add a `{ src: photo1, alt: '…' }` line to `gallery`.

### Registry links

The site uses a single Zola universal registry (store gifts from anywhere plus cash/honeymoon funds). Set `registry.url` in `content.js` to your Zola link (e.g. `https://www.zola.com/registry/avaandkennion`). Until it's set, the cards show "Coming soon" instead of dead links; once it's set, every card and the "Shop our Zola registry" button open it in a new tab. No backend required.

### RSVPs

The RSVP button in the nav walks guests through name, attending, dietary restrictions, kids (with their own dietary restrictions), mailing address, email and phone. Each RSVP is added as a row in your Google Sheet by a small Apps Script: follow the setup steps at the top of `google-apps-script/rsvp.gs`, then paste the web app URL into `rsvp.endpoint` in `content.js`. Columns are matched to your sheet's headers by name, so their order doesn't matter.

## Deploy

`npm run build` outputs a static site to `dist/`. Ship it to GitHub Pages, Netlify, or Vercel like any static Vite app.
