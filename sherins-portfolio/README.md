# Sherin's Portfolio 💗

A scrapbook-diary portfolio for **Sherin Shady — Web Developer**.
Plain HTML, CSS and JavaScript. No build step and no dependencies.

---

## Put it online (GitHub → Vercel)

1. Create a new repository on GitHub (e.g. `sherin-portfolio`).
2. Upload **everything in this folder** (keep the folder structure): `index.html`, `css/`, `js/`, `images/`, `fonts/`, `favicon.svg`, `vercel.json`, `README.md`.
   - In GitHub: **Add file → Upload files**, then drag the contents in.
3. Go to **vercel.com → Add New → Project**, then import the repository.
4. Framework preset: **Other**. Leave the build command and output directory empty.
5. Click **Deploy**. Every time you push changes to GitHub, Vercel redeploys automatically.

To preview on your computer, just double-click `index.html`. Or, for a closer match to the live site, run `npx serve .` inside the folder.

---

## Editing content: `js/content.js`

All the text you'll want to change is in **one file**:

| What | Where in `content.js` |
|---|---|
| Name, title | `owner` |
| Email / Instagram / TikTok links | `contact` |
| Elevate.egp link | `business.url` |
| Graduation + Elevate photos | `images` |
| Projects (name, photo, website link) | `projects` |
| Skills | `skills` |
| Store password hint for FEHE & Flash | `storePassword` |

Tapping a brand card on the projects page opens its `url` in a new tab. If a `url` is empty, the card shows "Link coming soon".

## Swapping photos

| # | Photo | File |
|---|---|---|
| 1 | Graduation (Ch. 1 polaroid) | `images/about/graduation.jpg` |
| 2 | Elevate.egp business photo (Ch. 3) | `images/about/elevate-business.jpg` |
| 3 | SEJÈ | `images/projects/seje.jpg` |
| 4 | Elevate.egp project | `images/projects/elevate.jpg` |
| 5 | Elmanzalawy | `images/projects/elmanzalawy.jpg` |
| 6 | AURE | `images/projects/aure.png` |
| 7 | Little Rainbow | `images/projects/little-rainbow.jpg` |
| 8 | FEHE | `images/projects/fehe.jpg` |
| 9 | Flash | `images/projects/flash.jpg` |

You can replace a photo by overwriting its file with the same name, or by changing its path in `content.js`. If a path is empty or a file is missing, the site shows a labelled **PHOTO PLACEHOLDER** instead of a broken image. Keep photos under ~1200px wide so the site loads quickly.

## Good to know

- **Unpublished stores:** FEHE and Flash are unpublished Shopify stores. Visitors type `elevate` on the Shopify password page (the hint is shown on the projects page; change it with `storePassword` in content.js).
- **Sound:** a page-flip sound plays once, when the book is first opened by a click. It's generated in the browser, so there's no audio file. The mute button's setting is remembered.
- **Navigation:** arrow buttons, folded page corners, keyboard ← →, swipe on mobile, and the **Index** menu. Desktop shows two-page spreads; tablets in portrait mode and phones show one page at a time.

## Files

```
index.html        page shell (top bar, book, controls)
css/style.css     all styles
js/content.js     ✎ your content (edit this one)
js/pages.js       builds each page's layout from content.js
js/book.js        3D book + page-turn engine
js/audio.js       page-flip sound + mute
js/app.js         navigation, index menu, quiz, swipe
images/           your photos
fonts/            self-hosted fonts (open licence)
```
