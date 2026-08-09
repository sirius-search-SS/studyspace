<div align="center">

<img src="assets/favicon.svg" width="72" alt="StudySpace logo">

# StudySpace

**Your Study Life, Organized.**

A production-ready marketing site for a student planner and study management SaaS.
No build step, no dependencies — plain HTML, CSS and JavaScript.

[Live demo](https://your-username.github.io/studyspace/) · [Report an issue](../../issues)

</div>

---

## What this is

A complete, deployable landing page built around one goal: **free account registrations**, with app downloads as the secondary conversion. Every section earns its place in that funnel.

The centrepiece isn't a static mockup image — it's a **live dashboard rendered in HTML**, with exam countdowns that tick against the real clock, an animated progress ring, and a four-view product preview you can click through. Nothing to re-export when the copy changes.

## Preview

<img src="assets/og-image.png" width="100%" alt="StudySpace landing page preview">

## Features

| Section | What it does |
|---|---|
| Sticky navigation | Blur-backed header, full mobile menu, shadow on scroll |
| Hero | Live dashboard + phone mockup, dual CTA, inline proof points |
| Trusted by students | School wordmarks for social proof |
| Features | All ten product features as icon cards |
| Product preview | Tabbed Planner / Calendar / Notes / Progress views, keyboard navigable |
| Benefits | Before / after comparison |
| Statistics | Counters that animate once on scroll |
| Testimonials | Three student quotes with ratings |
| Pricing | Free vs Premium, with monthly / yearly toggle |
| FAQ | Native `<details>` accordion — works without JavaScript |
| Final CTA | Email capture with validation + app store links |
| Footer | Product, resources, support and company links |

**Also included:** Open Graph and Twitter cards, JSON-LD `SoftwareApplication` schema, `robots.txt`, `sitemap.xml`, web manifest, skip link, visible focus rings, `prefers-reduced-motion` support, and a print stylesheet.

## Quick start

```bash
git clone https://github.com/your-username/studyspace.git
cd studyspace
```

Open `index.html` in a browser. That's it.

For a local server (recommended, so the manifest and relative paths behave):

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then visit `http://localhost:8000`.

## Deploy

### GitHub Pages (included)

Push to `main`. The workflow in `.github/workflows/deploy.yml` publishes the site automatically.

One-time setup: **Settings → Pages → Source → GitHub Actions**.

### Netlify / Vercel / Cloudflare Pages

Connect the repo and deploy. There is no build command and the publish directory is the repository root.

| Setting | Value |
|---|---|
| Build command | *(leave empty)* |
| Publish directory | `.` |

## Project structure

```
studyspace/
├── index.html              # Every section, in order
├── css/
│   └── styles.css          # Design tokens + all styles
├── js/
│   └── main.js             # Nav, tabs, countdowns, counters, form
├── assets/
│   ├── favicon.svg
│   └── og-image.png        # 1200×630 social card
├── .github/workflows/
│   └── deploy.yml          # GitHub Pages
├── 404.html
├── robots.txt
├── sitemap.xml
├── site.webmanifest
└── LICENSE
```

## Customization

### Colors and shape

Everything visual comes from custom properties at the top of `css/styles.css`:

```css
:root{
  --indigo:#4F46E5;   /* Primary   */
  --cyan:#06B6D4;     /* Secondary */
  --amber:#F59E0B;    /* Accent    */
  --bg:#F8FAFC;       /* Background */
  --surface:#FFFFFF;  /* Cards     */
  --text:#111827;
  --border:#E5E7EB;
}
```

Change those seven values and the whole site re-skins — gradients, pills, buttons, charts and all.

### Typography

Poppins Bold for headings, Inter Regular for body, loaded from Google Fonts in `<head>`. Swap the `<link>` and the `--display` / `--body` variables to change both.

### Connecting the signup form

`js/main.js` validates the email and shows a success message. Replace the comment marked *"Connect a real endpoint here"* with your own call:

```js
await fetch('https://api.yoursite.com/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: value })
});
```

Formspree, Buttondown, ConvertKit, Mailchimp and Supabase all accept a POST like this.

### Analytics

Every call-to-action carries a `data-cta` attribute (`hero`, `nav`, `pricing-free`, `pricing-premium`). `main.js` already pushes a `cta_click` event to `window.dataLayer` when it exists — add GTM, Plausible or PostHog and the tracking is live.

### Before you publish

- [ ] Replace `studyspace.example.com` in `index.html`, `robots.txt` and `sitemap.xml` with your domain
- [ ] Point the app store links at your real listings
- [ ] Connect the signup form to a real endpoint
- [ ] Swap the placeholder school names in the *Trusted by students* section
- [ ] Replace testimonials with real ones (and get permission)
- [ ] Confirm the statistics are accurate before claiming them

## Browser support

Chrome, Edge, Firefox and Safari — current and previous versions. Degrades cleanly: without JavaScript, every section still renders and the FAQ still opens.

## Accessibility

Semantic landmarks, a skip link, ARIA on the tabs and menu, visible keyboard focus, text contrast meeting WCAG AA, and full support for `prefers-reduced-motion`.

## License

MIT — see [LICENSE](LICENSE). Fonts are licensed separately under the SIL Open Font License.
